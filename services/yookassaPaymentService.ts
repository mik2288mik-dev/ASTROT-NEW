import type { PurchasesSnapshot } from '../lib/oneTimeProducts';
import type { YooKassaPurchaseKind } from '../lib/yookassaPayments';
import type { PremiumEntitlementSnapshot } from '../types';
import { apiFetch } from './apiClient';

const CAPABILITIES_CACHE_TTL_MS = 60_000;
const PENDING_STORAGE_KEY = 'nebo.yookassa.pending.v1';
const PENDING_TTL_MS = 60 * 60_000;

let cachedCapabilities: { yookassa: boolean; cachedAt: number } | null = null;

export function clearYooKassaCapabilitiesCache(): void {
  cachedCapabilities = null;
}

export async function canUseYooKassaPayment(options?: {
  forceRefresh?: boolean;
}): Promise<boolean> {
  if (
    !options?.forceRefresh
    && cachedCapabilities
    && Date.now() - cachedCapabilities.cachedAt < CAPABILITIES_CACHE_TTL_MS
  ) {
    return cachedCapabilities.yookassa;
  }
  try {
    const response = await apiFetch('/api/payments/capabilities', { method: 'GET' }, 8_000);
    if (!response.ok) return false;
    const body = await response.json().catch(() => ({}));
    const enabled = body?.yookassa === true;
    cachedCapabilities = { yookassa: enabled, cachedAt: Date.now() };
    return enabled;
  } catch {
    return false;
  }
}

export type PendingYooKassaCheckout = {
  paymentId: string;
  kind: YooKassaPurchaseKind;
  productId: string;
  createdAt: number;
};

export function readPendingYooKassaPayment(): PendingYooKassaCheckout | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(PENDING_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingYooKassaCheckout;
    if (!parsed?.paymentId || Date.now() - Number(parsed.createdAt) > PENDING_TTL_MS) {
      window.localStorage.removeItem(PENDING_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writePendingYooKassaPayment(item: PendingYooKassaCheckout): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PENDING_STORAGE_KEY, JSON.stringify(item));
  } catch {
    // Storage may be unavailable in private browsing contexts.
  }
}

export function clearPendingYooKassaPayment(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(PENDING_STORAGE_KEY);
  } catch {
    // Ignore storage cleanup errors.
  }
}

export type YooKassaCheckoutResult =
  | {
      ok: true;
      paymentId: string;
      status: string;
      confirmationUrl: string;
      amountRub: number;
      currency: 'RUB';
      kind: YooKassaPurchaseKind;
      productId: string;
    }
  | { ok: false; reason: string };

export async function createYooKassaCheckout(input: {
  kind: YooKassaPurchaseKind;
  productId: string;
  returnUrl?: string;
  idempotenceKey?: string;
  customerEmail?: string | null;
  customerPhone?: string | null;
}): Promise<YooKassaCheckoutResult> {
  try {
    const response = await apiFetch(
      '/api/payments/yookassa/create',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      },
      12_000,
    );
    const body = await response.json().catch(() => ({}));
    if (!response.ok || !body?.paymentId || !body?.confirmationUrl) {
      return {
        ok: false,
        reason: String(body?.error || 'YOOKASSA_CREATE_FAILED'),
      };
    }

    writePendingYooKassaPayment({
      paymentId: String(body.paymentId),
      kind: input.kind,
      productId: input.productId,
      createdAt: Date.now(),
    });

    return {
      ok: true,
      paymentId: String(body.paymentId),
      status: String(body.status || 'pending'),
      confirmationUrl: String(body.confirmationUrl),
      amountRub: Number(body.amountRub),
      currency: 'RUB',
      kind: input.kind,
      productId: input.productId,
    };
  } catch {
    return { ok: false, reason: 'YOOKASSA_NETWORK_ERROR' };
  }
}

export type YooKassaPollResult =
  | {
      status: 'completed';
      paymentId: string;
      kind: YooKassaPurchaseKind;
      productId: string;
      entitlement?: PremiumEntitlementSnapshot;
      snapshot?: PurchasesSnapshot;
      giftCode?: string | null;
    }
  | { status: 'cancelled' | 'refunded'; paymentId: string }
  | { status: 'pending' | 'failed'; paymentId: string; reason: string };

const wait = (ms: number) => new Promise<void>((resolve) => {
  globalThis.setTimeout(resolve, ms);
});

export async function pollYooKassaPaymentStatus(
  paymentId: string,
  options?: { intervalMs?: number; timeoutMs?: number },
): Promise<YooKassaPollResult> {
  const normalizedId = String(paymentId || '').trim();
  if (!normalizedId) {
    return { status: 'failed', paymentId: '', reason: 'YOOKASSA_PAYMENT_ID_REQUIRED' };
  }
  const intervalMs = Math.max(200, options?.intervalMs ?? 1_500);
  const timeoutMs = Math.max(intervalMs, options?.timeoutMs ?? 20_000);
  const deadline = Date.now() + timeoutMs;

  for (;;) {
    try {
      const response = await apiFetch(
        `/api/payments/yookassa/status?paymentId=${encodeURIComponent(normalizedId)}`,
        { method: 'GET' },
        10_000,
      );
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        const reason = String(body?.error || 'YOOKASSA_STATUS_FAILED');
        if (response.status === 403 || response.status === 404 || response.status === 422 || response.status === 503) {
          return { status: 'failed', paymentId: normalizedId, reason };
        }
      } else {
        const paymentStatus = String(body?.status || '').toLowerCase();
        if (paymentStatus === 'succeeded' && body?.granted === true) {
          clearPendingYooKassaPayment();
          return {
            status: 'completed',
            paymentId: normalizedId,
            kind: body.kind,
            productId: String(body.productId || ''),
            entitlement: body.entitlement,
            snapshot: body.snapshot,
            giftCode: body.giftCode ?? null,
          };
        }
        if (paymentStatus === 'canceled') {
          clearPendingYooKassaPayment();
          return { status: 'cancelled', paymentId: normalizedId };
        }
        if (paymentStatus === 'refunded' || body?.refunded === true) {
          clearPendingYooKassaPayment();
          return { status: 'refunded', paymentId: normalizedId };
        }
      }
    } catch {
      // Transient network errors keep polling within the bounded window.
    }

    const remaining = deadline - Date.now();
    if (remaining <= 0) {
      return {
        status: 'pending',
        paymentId: normalizedId,
        reason: 'YOOKASSA_CONFIRMATION_PENDING',
      };
    }
    await wait(Math.min(intervalMs, remaining));
  }
}
