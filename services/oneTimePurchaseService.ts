import { Capacitor, registerPlugin } from '@capacitor/core';
import { useCallback, useEffect, useSyncExternalStore } from 'react';
import {
  canUseGooglePlayBilling,
  canUseRuStorePay,
  resolveDistributionChannel,
} from '../lib/distributionChannel';
import { EMPTY_PURCHASES, type OneTimeProductId, type PurchasesSnapshot } from '../lib/oneTimeProducts';
import { getInstalledPlayRegionMode } from './accountAuthService';
import { apiFetch } from './apiClient';
import {
  buyGooglePlayOneTimeProduct,
  restoreGooglePlayPurchases,
} from './googlePlayBillingService';
import {
  canUseYooKassaPayment,
  createYooKassaCheckout,
  pollYooKassaPaymentStatus,
  readPendingYooKassaPayment,
} from './yookassaPaymentService';

type NativeProductPurchase = {
  productId: string;
  orderId?: string;
  purchaseId?: string;
  invoiceId?: string;
  productType?: string;
  status?: string;
};

type OneTimeBridge = {
  getAvailability(): Promise<{ available: boolean; reason?: string }>;
  purchaseProduct(options: { productId: string; appUserId: string; orderId: string }): Promise<NativeProductPurchase>;
  acknowledgePurchase(options: { purchaseId: string }): Promise<{ state: string }>;
  getPurchases(): Promise<{ purchases: NativeProductPurchase[] }>;
};

const RuStorePay = registerPlugin<OneTimeBridge>('RuStorePay');

function bridge(): OneTimeBridge | null {
  if (!canUseRuStorePay() || Capacitor.getPlatform() !== 'android') return null;
  return RuStorePay;
}

export function canBuyOneTimeProducts(): boolean {
  if (bridge() !== null) return true;
  if (canUseGooglePlayBilling() && Capacitor.getPlatform() === 'android') return true;
  return false;
}

export type OneTimePurchaseResult =
  | { status: 'completed'; snapshot: PurchasesSnapshot; giftCode: string | null }
  | { status: 'cancelled' }
  | { status: 'pending'; reason: string }
  | { status: 'unavailable' | 'failed'; reason: string };

// ───────────── what the person owns ─────────────

let snapshot: PurchasesSnapshot = EMPTY_PURCHASES;
let loadedFor: string | null = null;
const listeners = new Set<() => void>();

function setSnapshot(next: PurchasesSnapshot, userId: string) {
  snapshot = next;
  loadedFor = userId;
  listeners.forEach((listener) => listener());
}

export function setCachedPurchasesSnapshot(next: PurchasesSnapshot, userId: string): void {
  setSnapshot({ ...EMPTY_PURCHASES, ...next }, userId);
}

export async function refreshPurchases(userId: string): Promise<PurchasesSnapshot> {
  const response = await apiFetch('/api/me/purchases', { method: 'GET' }, 10_000);
  if (!response.ok) throw new Error('PURCHASES_UNAVAILABLE');
  const body = await response.json() as PurchasesSnapshot;
  setSnapshot({ ...EMPTY_PURCHASES, ...body }, userId);
  return snapshot;
}

/** The person's one-time purchases, loaded once per account and kept fresh after each buy. */
export function usePurchases(userId: string | undefined): [PurchasesSnapshot, () => void] {
  const subscribe = useCallback((notify: () => void) => { listeners.add(notify); return () => { listeners.delete(notify); }; }, []);
  const current = useSyncExternalStore(subscribe, () => (loadedFor === userId ? snapshot : EMPTY_PURCHASES), () => EMPTY_PURCHASES);
  const reload = useCallback(() => { if (userId) void refreshPurchases(userId).catch(() => undefined); }, [userId]);
  useEffect(() => { if (userId && loadedFor !== userId) reload(); }, [userId, reload]);
  return [current, reload];
}

/** Spends one bought spread on the server. */
export async function spendSpreadCredit(userId: string, operationId?: string): Promise<boolean> {
  const response = await apiFetch('/api/me/purchases', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'use_spread', ...(operationId ? { operationId } : {}) }),
  }, 10_000);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    if (operationId && (response.status !== 409 || body.error !== 'NO_SPREAD_CREDITS')) throw new Error('SPREAD_CREDIT_STATUS_UNKNOWN');
    return false;
  }
  setSnapshot({ ...EMPTY_PURCHASES, ...(await response.json()) }, userId);
  return true;
}

// ───────────── purchases that did not finish ─────────────

type PendingPurchase = { productId: OneTimeProductId; orderId: string; invoiceId?: string; purchaseId?: string; startedAt: number };

const pendingKey = (userId: string) => `nebo.onetime.pending.v1:${userId}`;
const PENDING_TTL_MS = 3 * 24 * 60 * 60_000;

function readPending(userId: string): PendingPurchase[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(pendingKey(userId)) || '[]');
    return Array.isArray(parsed) ? parsed.filter((item) => item && item.orderId && Date.now() - Number(item.startedAt) < PENDING_TTL_MS) : [];
  } catch {
    return [];
  }
}

function writePending(userId: string, items: PendingPurchase[]) {
  try { window.localStorage.setItem(pendingKey(userId), JSON.stringify(items)); } catch { /* storage may be unavailable */ }
}

function upsertPending(userId: string, item: PendingPurchase) {
  writePending(userId, [...readPending(userId).filter((other) => other.orderId !== item.orderId), item]);
}

function dropPending(userId: string, orderId: string) {
  writePending(userId, readPending(userId).filter((item) => item.orderId !== orderId));
}

const TERMINAL_ERRORS = new Set([
  'RUSTORE_PRODUCT_NOT_ALLOWED', 'RUSTORE_INVOICE_ID_REQUIRED', 'RUSTORE_PURCHASE_PRODUCT_MISMATCH',
  'RUSTORE_PURCHASE_USER_MISMATCH', 'RUSTORE_PURCHASE_OWNED_BY_ANOTHER_USER', 'RECOVERY_IDENTITY_REQUIRED',
]);

const PRE_SHEET_NATIVE_ERRORS = new Set([
  'RUSTORE_PURCHASE_ARGUMENTS_REQUIRED',
  'RUSTORE_PRODUCT_NOT_PUBLISHED',
  'RUSTORE_PRODUCT_NOT_ONE_TIME',
  'RUSTORE_PRODUCTS_FAILED',
]);

const ONE_TIME_PREFLIGHT_TIMEOUT_MS = 10_000;

async function hasOneTimeRecoveryIdentity(): Promise<boolean | null> {
  try {
    const response = await apiFetch('/api/auth/identities', { method: 'GET' }, ONE_TIME_PREFLIGHT_TIMEOUT_MS);
    if (!response.ok) return null;
    const payload = await response.json().catch(() => ({}));
    if (!Array.isArray(payload?.identities)) return null;
    return payload.identities.some((identity: any) => (
      ['vk', 'yandex', 'google', 'email'].includes(identity?.provider)
    ));
  } catch {
    return null;
  }
}

async function validate(userId: string, item: PendingPurchase): Promise<OneTimePurchaseResult> {
  if (!item.invoiceId) return { status: 'pending', reason: 'RUSTORE_INVOICE_PENDING' };
  try {
    const response = await apiFetch('/api/payments/rustore/product', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: item.productId, invoiceId: item.invoiceId }),
    }, 15_000);
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      const reason = String(body?.error || 'PRODUCT_VALIDATION_FAILED');
      if (TERMINAL_ERRORS.has(reason)) {
        dropPending(userId, item.orderId);
        return { status: 'failed', reason };
      }
      return { status: 'pending', reason };
    }
    dropPending(userId, item.orderId);
    setSnapshot({ ...EMPTY_PURCHASES, ...body.snapshot }, userId);
    if (item.purchaseId) void bridge()?.acknowledgePurchase({ purchaseId: item.purchaseId }).catch(() => undefined);
    return { status: 'completed', snapshot: body.snapshot, giftCode: body.giftCode ?? null };
  } catch {
    return { status: 'pending', reason: 'NETWORK' };
  }
}

/** Finishes purchases that were paid but not delivered (the app closed, the network dropped). */
export async function resumePendingPurchases(userId: string): Promise<OneTimePurchaseResult[]> {
  if (resolveDistributionChannel() === 'google_play') {
    const region = await getInstalledPlayRegionMode().catch(() => 'ru' as const);
    if (region === 'international') {
      await restoreGooglePlayPurchases(userId).catch(() => undefined);
      const refreshed = await refreshPurchases(userId).catch(() => null);
      return refreshed ? [{ status: 'completed', snapshot: refreshed, giftCode: null }] : [];
    }
    const pendingYk = readPendingYooKassaPayment();
    if (pendingYk && pendingYk.kind === 'one_time') {
      const poll = await pollYooKassaPaymentStatus(pendingYk.paymentId, { intervalMs: 1_000, timeoutMs: 8_000 });
      if (poll.status === 'completed' && poll.snapshot) {
        setSnapshot({ ...EMPTY_PURCHASES, ...poll.snapshot }, userId);
        return [{ status: 'completed', snapshot: poll.snapshot, giftCode: poll.giftCode ?? null }];
      }
      if (poll.status === 'pending') return [{ status: 'pending', reason: poll.reason }];
    }
    return [];
  }
  const pending = readPending(userId);
  if (!pending.length) return [];
  const native = bridge();
  let known: NativeProductPurchase[] = [];
  if (native && pending.some((item) => !item.invoiceId)) {
    known = await native.getPurchases().then((result) => result.purchases).catch(() => []);
  }
  const results: OneTimePurchaseResult[] = [];
  for (const item of pending) {
    let current = item;
    if (!current.invoiceId) {
      const found = known.find((purchase) => purchase.orderId === item.orderId && purchase.invoiceId);
      if (!found) continue;
      current = { ...item, invoiceId: String(found.invoiceId), purchaseId: found.purchaseId };
      upsertPending(userId, current);
    }
    results.push(await validate(userId, current));
  }
  return results;
}

/** Buys a one-time product through the active store rail and delivers it after server verification. */
export async function buyOneTimeProduct(userId: string, productId: OneTimeProductId): Promise<OneTimePurchaseResult> {
  if (!userId) return { status: 'unavailable', reason: 'ACCOUNT_REQUIRED' };
  if (resolveDistributionChannel() === 'google_play') {
    const region = await getInstalledPlayRegionMode().catch(() => 'ru' as const);
    if (region === 'international') {
      const result = await buyGooglePlayOneTimeProduct(userId, productId);
      if (result.status === 'completed') setSnapshot({ ...EMPTY_PURCHASES, ...result.snapshot }, userId);
      return result;
    }
    const ykReady = await canUseYooKassaPayment();
    if (!ykReady) return { status: 'unavailable', reason: 'YOOKASSA_NOT_CONFIGURED' };
    const checkout = await createYooKassaCheckout({ kind: 'one_time', productId });
    if (!checkout.ok) return { status: 'failed', reason: checkout.reason };
    if (typeof window !== 'undefined') {
      const opened = window.open(checkout.confirmationUrl, '_blank', 'noopener');
      if (!opened) window.location.assign(checkout.confirmationUrl);
    }
    return { status: 'pending', reason: 'YOOKASSA_CHECKOUT_OPENED' };
  }
  const native = bridge();
  if (!native) return { status: 'unavailable', reason: 'RUSTORE_ONLY' };
  const recoveryIdentity = await hasOneTimeRecoveryIdentity();
  if (recoveryIdentity === false) return { status: 'unavailable', reason: 'RECOVERY_IDENTITY_REQUIRED' };
  if (recoveryIdentity === null) return { status: 'unavailable', reason: 'RECOVERY_IDENTITY_CHECK_FAILED' };
  const availability = await native.getAvailability().catch(() => ({ available: false, reason: 'RUSTORE_NOT_AVAILABLE' }));
  if (!availability.available) return { status: 'unavailable', reason: availability.reason || 'RUSTORE_NOT_AVAILABLE' };

  const orderId = crypto.randomUUID();
  upsertPending(userId, { productId, orderId, startedAt: Date.now() });
  let result: NativeProductPurchase;
  try {
    result = await native.purchaseProduct({ productId, appUserId: userId, orderId });
  } catch (error) {
    const reason = String((error as { message?: string; code?: string })?.message || (error as { code?: string })?.code || 'RUSTORE_PURCHASE_FAILED');
    if (PRE_SHEET_NATIVE_ERRORS.has(reason)) {
      dropPending(userId, orderId);
      return { status: 'failed', reason };
    }
    // Probe RuStore once to see whether an order was actually created before claiming pending.
    try {
      const existing = await native.getPurchases();
      const matched = (existing?.purchases || []).find((purchase) => purchase.orderId === orderId);
      if (!matched) {
        dropPending(userId, orderId);
        return { status: 'failed', reason };
      }
      const matchedStatus = String(matched.status || '').trim().toUpperCase();
      if (matchedStatus === 'CANCELLED' || matchedStatus === 'REVERSED' || matchedStatus === 'REFUNDED') {
        dropPending(userId, orderId);
        return { status: 'cancelled' };
      }
      if (matched.invoiceId) {
        const recovered: PendingPurchase = {
          productId,
          orderId,
          invoiceId: String(matched.invoiceId),
          purchaseId: matched.purchaseId,
          startedAt: Date.now(),
        };
        upsertPending(userId, recovered);
        return validate(userId, recovered);
      }
      return { status: 'pending', reason };
    } catch {
      // Cannot verify order state right now; keep pending for resumePendingPurchases().
      return { status: 'pending', reason };
    }
  }
  const normalizedStatus = String(result.status || '').trim().toUpperCase();
  if (normalizedStatus === 'CANCELLED') {
    dropPending(userId, orderId);
    return { status: 'cancelled' };
  }
  if (!result.invoiceId) {
    if (normalizedStatus === 'PROCESSING' || normalizedStatus === 'PENDING' || normalizedStatus === 'INVOICE_CREATED') {
      return { status: 'pending', reason: 'RUSTORE_INVOICE_PENDING' };
    }
    dropPending(userId, orderId);
    return { status: 'cancelled' };
  }
  const item: PendingPurchase = { productId, orderId, invoiceId: String(result.invoiceId), purchaseId: result.purchaseId, startedAt: Date.now() };
  upsertPending(userId, item);
  return validate(userId, item);
}

/** «Ввести код»: a Plus gift code or a promo code. */
export async function redeemPlusCode(code: string): Promise<{ ok: true; days: number } | { ok: false; reason: string }> {
  try {
    const response = await apiFetch('/api/me/redeem-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    }, 15_000);
    const body = await response.json().catch(() => ({}));
    if (!response.ok) return { ok: false, reason: String(body?.error || 'REDEEM_FAILED') };
    return { ok: true, days: Number(body.days) || 0 };
  } catch {
    return { ok: false, reason: 'NETWORK' };
  }
}
