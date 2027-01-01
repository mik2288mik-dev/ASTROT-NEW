import { Capacitor, registerPlugin } from '@capacitor/core';
import { useCallback, useEffect, useSyncExternalStore } from 'react';
import {
  canUseGooglePlayBilling,
  canUseRuStorePay,
  resolveDistributionChannel,
} from '../lib/distributionChannel';
import { EMPTY_PURCHASES, isOneTimeProductId, type OneTimeProductId, type PurchasesSnapshot } from '../lib/oneTimeProducts';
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
  acknowledgementState?: string;
  sandbox?: boolean;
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
  | { status: 'pending'; reason: string; recheck?: () => Promise<OneTimePurchaseResult> }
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

type PendingPurchase = { productId: OneTimeProductId; orderId: string; invoiceId?: string; purchaseId?: string; sandbox?: boolean; startedAt: number };

const pendingKey = (userId: string) => `nebo.onetime.pending.v1:${userId}`;
const PENDING_TTL_MS = 3 * 24 * 60 * 60_000;
// Keep retries on the same invoice even when the WebView denies writes or runs out of space.
const unsavedPending = new Map<string, PendingPurchase[]>();

function readPending(userId: string): PendingPurchase[] {
  try {
    const parsed = unsavedPending.get(userId) ?? JSON.parse(window.localStorage.getItem(pendingKey(userId)) || '[]');
    return Array.isArray(parsed) ? parsed.filter((item) => item && item.orderId && Date.now() - Number(item.startedAt) < PENDING_TTL_MS) : [];
  } catch {
    return [];
  }
}

function writePending(userId: string, items: PendingPurchase[]) {
  try {
    window.localStorage.setItem(pendingKey(userId), JSON.stringify(items));
    unsavedPending.delete(userId);
  } catch {
    unsavedPending.set(userId, items);
  }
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
  'RUSTORE_SANDBOX_NOT_ALLOWED', 'RUSTORE_INVOICE_CLOSED', 'RUSTORE_INVOICE_ID_MISMATCH',
  'RUSTORE_PURCHASE_ID_MISMATCH', 'RUSTORE_PURCHASE_APP_MISMATCH',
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

// A checkout may retry its own order only. A full restore can contain unrelated
// purchases (including an older invoice for the same consumable).
function pendingOrder(userId: string, item: PendingPurchase, reason: string): OneTimePurchaseResult {
  return { status: 'pending', reason, recheck: async () => {
    const pending = readPending(userId).find((row) => row.orderId === item.orderId
      && row.productId === item.productId && (!item.invoiceId || item.invoiceId === row.invoiceId));
    if (!pending) return { status: 'pending', reason };
    return recheckOrder(userId, pending);
  } };
}

async function recheckOrder(userId: string, pending: PendingPurchase): Promise<OneTimePurchaseResult> {
  if (pending.invoiceId) return validate(userId, pending);
  const recovered = await bridge()?.getPurchases().catch(() => null);
  const item = recovered?.purchases?.find((purchase) => purchase.orderId === pending.orderId && purchase.productId === pending.productId);
  if (item && ['CANCELLED', 'EXPIRED', 'REJECTED', 'REVERSED', 'REFUNDED'].includes(String(item.status).toUpperCase())) {
    dropPending(userId, pending.orderId);
    return { status: 'cancelled' };
  }
  if (!item?.invoiceId) return pendingOrder(userId, pending, 'RUSTORE_INVOICE_PENDING');
  const tracked = { ...pending, invoiceId: String(item.invoiceId), purchaseId: item.purchaseId, sandbox: item.sandbox };
  upsertPending(userId, tracked);
  return validate(userId, tracked);
}

async function validate(userId: string, item: PendingPurchase): Promise<OneTimePurchaseResult> {
  if (!item.invoiceId) return pendingOrder(userId, item, 'RUSTORE_INVOICE_PENDING');
  try {
    const response = await apiFetch('/api/payments/rustore/product', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productId: item.productId,
        invoiceId: item.invoiceId,
        ...(item.sandbox === true ? { sandbox: true } : {}),
      }),
    }, 15_000);
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      const reason = String(body?.error || 'PRODUCT_VALIDATION_FAILED');
      if (TERMINAL_ERRORS.has(reason)) {
        // The SDK may return another NEBO account's order. Leave it unacknowledged for its owner.
        if (reason === 'RUSTORE_INVOICE_CLOSED' || reason === 'RUSTORE_INVOICE_ID_REQUIRED'
          || reason === 'RUSTORE_PURCHASE_USER_MISMATCH' || reason === 'RUSTORE_PURCHASE_OWNED_BY_ANOTHER_USER') {
          dropPending(userId, item.orderId);
        }
        return { status: 'failed', reason };
      }
      return pendingOrder(userId, item, reason);
    }
    if (!body?.snapshot || typeof body.snapshot !== 'object' || Array.isArray(body.snapshot)) {
      return pendingOrder(userId, item, 'PRODUCT_VALIDATION_FAILED');
    }
    dropPending(userId, item.orderId);
    setSnapshot({ ...EMPTY_PURCHASES, ...body.snapshot }, userId);
    if (item.purchaseId) void bridge()?.acknowledgePurchase({ purchaseId: item.purchaseId }).catch(() => undefined);
    return { status: 'completed', snapshot: body.snapshot, giftCode: body.giftCode ?? null };
  } catch {
    return pendingOrder(userId, item, 'NETWORK');
  }
}

/** Finishes purchases that were paid but not delivered (the app closed, the network dropped). */
export async function resumePendingPurchases(userId: string): Promise<OneTimePurchaseResult[]> {
  if (resolveDistributionChannel() === 'google_play') {
    const region = await getInstalledPlayRegionMode().catch(() => 'ru' as const);
    if (region === 'international') {
      const restored: OneTimePurchaseResult[] = [];
      await restoreGooglePlayPurchases(userId, (result) => restored.push(result)).catch(() => undefined);
      await refreshPurchases(userId).catch(() => null);
      return restored;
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
  const native = bridge();
  let known: NativeProductPurchase[] = [];
  if (native) {
    known = await native.getPurchases().then((result) => result.purchases || []).catch(() => []);
  }
  const seenInvoices = new Set<string>();
  const results: OneTimePurchaseResult[] = [];
  for (const item of pending) {
    let current = item;
    const found = known.find((purchase) => purchase.productId === item.productId && (
      (purchase.orderId && purchase.orderId === item.orderId)
      || (item.invoiceId && purchase.invoiceId && String(purchase.invoiceId) === item.invoiceId)
    ));
    if (found) {
      current = {
        ...item,
        invoiceId: current.invoiceId || (found.invoiceId ? String(found.invoiceId) : undefined),
        purchaseId: current.purchaseId || found.purchaseId,
        ...(typeof found.sandbox === 'boolean' ? { sandbox: found.sandbox } : {}),
      };
      upsertPending(userId, current);
    }
    if (!current.invoiceId) continue;
    seenInvoices.add(current.invoiceId);
    results.push(await validate(userId, current));
  }
  // Recover any unacknowledged one-time purchases reported by RuStore even if localStorage was cleared.
  for (const purchase of known) {
    const type = String(purchase.productType || '').toUpperCase();
    if (type !== 'CONSUMABLE_PRODUCT' && type !== 'NON_CONSUMABLE_PRODUCT') continue;
    if (!isOneTimeProductId(purchase.productId) || !purchase.invoiceId) continue;
    const invoiceId = String(purchase.invoiceId);
    if (seenInvoices.has(invoiceId)) continue;
    const ack = String(purchase.acknowledgementState || '').toUpperCase();
    const st = String(purchase.status || '').toUpperCase();
    if (ack === 'ACKNOWLEDGED' || ['CANCELLED', 'REVERSED', 'REFUNDED', 'EXPIRED', 'REJECTED'].includes(st)) continue;
    seenInvoices.add(invoiceId);
    const recovered: PendingPurchase = {
      productId: purchase.productId,
      orderId: purchase.orderId || `recovered:${invoiceId}`,
      invoiceId,
      purchaseId: purchase.purchaseId,
      ...(typeof purchase.sandbox === 'boolean' ? { sandbox: purchase.sandbox } : {}),
      startedAt: Date.now(),
    };
    upsertPending(userId, recovered);
    results.push(await validate(userId, recovered));
  }
  return results;
}

const activeRuStoreOrders = new Map<string, Promise<OneTimePurchaseResult>>();

/** Double taps join the original checkout. A retry reconciles the invoice first. */
export function buyOneTimeProduct(userId: string, productId: OneTimeProductId): Promise<OneTimePurchaseResult> {
  if (resolveDistributionChannel() !== 'rustore') return performOneTimePurchase(userId, productId);
  const key = `${userId}:${productId}`;
  const current = activeRuStoreOrders.get(key);
  if (current) return current;
  const order = performOneTimePurchase(userId, productId).finally(() => activeRuStoreOrders.delete(key));
  activeRuStoreOrders.set(key, order);
  return order;
}

async function performOneTimePurchase(userId: string, productId: OneTimeProductId): Promise<OneTimePurchaseResult> {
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
  const pending = readPending(userId).find((item) => item.productId === productId);
  if (pending) return recheckOrder(userId, pending);
  const availability = await native.getAvailability().catch(() => ({ available: false, reason: 'RUSTORE_NOT_AVAILABLE' }));
  if (!availability.available) return { status: 'unavailable', reason: availability.reason || 'RUSTORE_NOT_AVAILABLE' };

  const orderId = crypto.randomUUID();
  const order = { productId, orderId, startedAt: Date.now() };
  upsertPending(userId, order);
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
          ...(typeof matched.sandbox === 'boolean' ? { sandbox: matched.sandbox } : {}),
          startedAt: Date.now(),
        };
        upsertPending(userId, recovered);
        return validate(userId, recovered);
      }
      return pendingOrder(userId, order, reason);
    } catch {
      // Cannot verify order state right now; keep pending for resumePendingPurchases().
      return pendingOrder(userId, order, reason);
    }
  }
  const normalizedStatus = String(result.status || '').trim().toUpperCase();
  if (normalizedStatus === 'CANCELLED') {
    dropPending(userId, orderId);
    return { status: 'cancelled' };
  }
  if (!result.invoiceId) {
    if (normalizedStatus === 'PROCESSING' || normalizedStatus === 'PENDING' || normalizedStatus === 'INVOICE_CREATED') {
      return pendingOrder(userId, order, 'RUSTORE_INVOICE_PENDING');
    }
    dropPending(userId, orderId);
    return { status: 'cancelled' };
  }
  const item: PendingPurchase = {
    productId,
    orderId,
    invoiceId: String(result.invoiceId),
    purchaseId: result.purchaseId,
    ...(typeof result.sandbox === 'boolean' ? { sandbox: result.sandbox } : {}),
    startedAt: Date.now(),
  };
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
