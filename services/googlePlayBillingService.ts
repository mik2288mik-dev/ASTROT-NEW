import { Capacitor, registerPlugin } from '@capacitor/core';
import {
  canUseGooglePlayBilling as canUseGooglePlayChannel,
  resolveDistributionChannel,
} from '../lib/distributionChannel';
import {
  getAllGooglePlayOneTimeSkus,
  getAllGooglePlaySubscriptionSkus,
  getGooglePlayOneTimeEntry,
  getGooglePlaySubscriptionEntry,
  type GooglePlayProductType,
  type GooglePlaySubscriptionPlanId,
} from '../lib/googlePlayCatalog';
import type { OneTimeProductId, PurchasesSnapshot } from '../lib/oneTimeProducts';
import type { PremiumPlanId } from '../lib/premiumPricing';
import { isValidUserId } from '../lib/userId';
import { PREMIUM_ENTITLEMENT_STATES, type UserProfile } from '../types';
import { apiFetch } from './apiClient';
import type { OneTimePurchaseResult } from './oneTimePurchaseService';
import type { PaymentEntitlementSnapshot, PaymentResult } from './paymentProvider';

export type GooglePlayPricingPhase = {
  formattedPrice: string;
  priceAmountMicros: number;
  priceCurrencyCode: string;
  billingPeriod: string;
  billingCycleCount?: number;
  recurrenceMode?: number;
};

export type GooglePlaySubscriptionOffer = {
  offerToken: string;
  basePlanId: string;
  offerId?: string | null;
  offerTags?: string[];
  pricingPhases: GooglePlayPricingPhase[];
};

export type GooglePlayProduct = {
  productId: string;
  productType: GooglePlayProductType | string;
  title?: string;
  name?: string;
  description?: string;
  formattedPrice?: string;
  priceAmountMicros?: number;
  priceCurrencyCode?: string;
  offerToken?: string;
  offers?: GooglePlaySubscriptionOffer[];
};

export type GooglePlayNativePurchase = {
  status: 'PURCHASED' | 'PENDING' | 'CANCELLED' | 'UNSPECIFIED' | string;
  productId?: string;
  productIds?: string[];
  productType?: string;
  purchaseToken?: string;
  orderId?: string;
  purchaseTime?: number;
  purchaseState?: number;
  isAcknowledged?: boolean;
  isAutoRenewing?: boolean;
  obfuscatedAccountId?: string;
};

type GooglePlayBillingBridge = {
  isAvailable(): Promise<{ available: boolean; subscriptionsSupported?: boolean; reason?: string }>;
  getProducts(options: {
    productIds: string[];
    productType: GooglePlayProductType;
  }): Promise<{ products: GooglePlayProduct[] }>;
  purchaseSubscription(options: {
    productId: string;
    offerToken?: string;
    obfuscatedAccountId: string;
  }): Promise<GooglePlayNativePurchase>;
  purchaseProduct(options: {
    productId: string;
    obfuscatedAccountId: string;
  }): Promise<GooglePlayNativePurchase>;
  acknowledgePurchase(options: { purchaseToken: string }): Promise<{ acknowledged: boolean }>;
  consumePurchase(options: { purchaseToken: string }): Promise<{ consumed: boolean; purchaseToken?: string }>;
  queryPurchases(options: { productType: GooglePlayProductType }): Promise<{ purchases: GooglePlayNativePurchase[] }>;
  openSubscriptionManagement(): Promise<{ opened: boolean }>;
};

const GooglePlayBilling = registerPlugin<GooglePlayBillingBridge>('GooglePlayBilling');

export const GOOGLE_PLAY_CATALOG_TIMEOUT_MS = 10_000;
export const GOOGLE_PLAY_VALIDATION_TIMEOUT_MS = 15_000;
const CATALOG_CACHE_TTL_MS = 10 * 60_000;

const productCache = new Map<string, { product: GooglePlayProduct; cachedAt: number }>();
const inFlightPayments = new Map<string, Promise<PaymentResult>>();

const ENTITLEMENT_STATES = new Set<PaymentEntitlementSnapshot['state']>([
  ...PREMIUM_ENTITLEMENT_STATES,
]);

const TERMINAL_BACKEND_ERRORS = new Set([
  'GOOGLE_PLAY_ACCOUNT_ID_REQUIRED',
  'GOOGLE_PLAY_PURCHASE_TOKEN_REQUIRED',
  'GOOGLE_PLAY_PRODUCT_NOT_ALLOWED',
  'GOOGLE_PLAY_PURCHASE_PRODUCT_MISMATCH',
  'GOOGLE_PLAY_PURCHASE_ACCOUNT_REQUIRED',
  'GOOGLE_PLAY_PURCHASE_USER_MISMATCH',
  'GOOGLE_PLAY_PURCHASE_OWNED_BY_ANOTHER_USER',
  'GOOGLE_PLAY_PURCHASE_CANCELED',
]);

export function canUseGooglePlayBilling(
  channel = resolveDistributionChannel(),
  enabledValue = process.env.NEXT_PUBLIC_GOOGLE_PLAY_BILLING_ENABLED,
): boolean {
  return canUseGooglePlayChannel(channel, enabledValue) && Capacitor.getPlatform() === 'android';
}

function bridge(): GooglePlayBillingBridge | null {
  if (!canUseGooglePlayBilling()) return null;
  return GooglePlayBilling;
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, errorCode: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(errorCode)), timeoutMs);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

function cacheKey(productType: GooglePlayProductType, productId: string): string {
  return `${productType}:${productId}`;
}

export function getCachedGooglePlayProduct(
  productType: GooglePlayProductType,
  productId: string,
): GooglePlayProduct | null {
  const hit = productCache.get(cacheKey(productType, productId));
  if (!hit) return null;
  if (Date.now() - hit.cachedAt > CATALOG_CACHE_TTL_MS) {
    productCache.delete(cacheKey(productType, productId));
    return null;
  }
  return hit.product;
}

export function clearGooglePlayProductCache(): void {
  productCache.clear();
}

function parseEntitlement(value: unknown): PaymentEntitlementSnapshot | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>;
  const { state, isPremium, source, startsAt, endsAt, autoRenew, productId, period } = raw;
  if (
    typeof state !== 'string'
    || !ENTITLEMENT_STATES.has(state as PaymentEntitlementSnapshot['state'])
    || typeof isPremium !== 'boolean'
    || !(typeof source === 'string' || source === null)
    || !(typeof startsAt === 'string' || startsAt === null)
    || !(typeof endsAt === 'string' || endsAt === null)
    || !(typeof autoRenew === 'boolean' || autoRenew === null)
    || !(typeof productId === 'string' || productId === null)
    || !(typeof period === 'string' || period === null)
  ) {
    return null;
  }
  return {
    state: state as PaymentEntitlementSnapshot['state'],
    isPremium,
    source,
    startsAt,
    endsAt,
    autoRenew,
    productId,
    period,
  };
}

export async function loadGooglePlaySubscriptionProducts(options?: {
  timeoutMs?: number;
  forceRefresh?: boolean;
}): Promise<Partial<Record<GooglePlaySubscriptionPlanId, GooglePlayProduct>>> {
  const native = bridge();
  if (!native) return {};
  const skus = getAllGooglePlaySubscriptionSkus();
  if (!skus.length) return {};

  const now = Date.now();
  if (!options?.forceRefresh) {
    const cachedAll = skus.every((sku) => getCachedGooglePlayProduct('subs', sku) !== null);
    if (cachedAll) {
      const result: Partial<Record<GooglePlaySubscriptionPlanId, GooglePlayProduct>> = {};
      for (const planId of ['premium_month', 'premium_quarter', 'premium_year'] as const) {
        const entry = getGooglePlaySubscriptionEntry(planId);
        const item = entry ? getCachedGooglePlayProduct('subs', entry.sku) : null;
        if (item) result[planId] = item;
      }
      return result;
    }
  }

  const response = await withTimeout(
    native.getProducts({ productIds: skus, productType: 'subs' }),
    options?.timeoutMs ?? GOOGLE_PLAY_CATALOG_TIMEOUT_MS,
    'GOOGLE_PLAY_CATALOG_TIMEOUT',
  );
  const bySku = new Map<string, GooglePlayProduct>();
  for (const product of response.products || []) {
    bySku.set(product.productId, product);
    productCache.set(cacheKey('subs', product.productId), { product, cachedAt: now });
  }

  const mapped: Partial<Record<GooglePlaySubscriptionPlanId, GooglePlayProduct>> = {};
  for (const planId of ['premium_month', 'premium_quarter', 'premium_year'] as const) {
    const entry = getGooglePlaySubscriptionEntry(planId);
    const product = entry ? bySku.get(entry.sku) : undefined;
    if (product) mapped[planId] = product;
  }
  return mapped;
}

export async function loadGooglePlayOneTimeProducts(options?: {
  productIds?: OneTimeProductId[];
  timeoutMs?: number;
  forceRefresh?: boolean;
}): Promise<Partial<Record<OneTimeProductId, GooglePlayProduct>>> {
  const native = bridge();
  if (!native) return {};
  const targetSkus = options?.productIds
    ? options.productIds
        .map((id) => getGooglePlayOneTimeEntry(id)?.sku)
        .filter((sku): sku is string => Boolean(sku))
    : getAllGooglePlayOneTimeSkus();
  if (!targetSkus.length) return {};

  const response = await withTimeout(
    native.getProducts({ productIds: targetSkus, productType: 'inapp' }),
    options?.timeoutMs ?? GOOGLE_PLAY_CATALOG_TIMEOUT_MS,
    'GOOGLE_PLAY_CATALOG_TIMEOUT',
  );
  const now = Date.now();
  const mapped: Partial<Record<OneTimeProductId, GooglePlayProduct>> = {};
  for (const product of response.products || []) {
    productCache.set(cacheKey('inapp', product.productId), { product, cachedAt: now });
    const entry = getGooglePlayOneTimeEntry(product.productId);
    if (entry) mapped[entry.productId] = product;
  }
  return mapped;
}

function selectPreferredOfferToken(
  product: GooglePlayProduct | undefined,
  supportsIntroOffer: boolean,
  preferredOfferId: string | null,
): string | undefined {
  const offers = product?.offers || [];
  if (!offers.length) return product?.offerToken;
  if (supportsIntroOffer) {
    if (preferredOfferId) {
      const exact = offers.find((offer) => offer.offerId === preferredOfferId);
      if (exact?.offerToken) return exact.offerToken;
    }
    const anyIntro = offers.find((offer) => Boolean(offer.offerId));
    if (anyIntro?.offerToken) return anyIntro.offerToken;
  }
  const baseOffer = offers.find((offer) => !offer.offerId);
  return baseOffer?.offerToken || offers[0]?.offerToken || product?.offerToken;
}

async function validateSubscriptionWithBackend(
  purchase: GooglePlayNativePurchase,
  productId: string,
  native: GooglePlayBillingBridge,
): Promise<PaymentResult> {
  if (!purchase.purchaseToken) {
    return { status: 'failed', reason: 'GOOGLE_PLAY_PURCHASE_TOKEN_REQUIRED' };
  }
  try {
    const response = await apiFetch(
      '/api/payments/google-play/validate',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          purchaseToken: purchase.purchaseToken,
        }),
      },
      GOOGLE_PLAY_VALIDATION_TIMEOUT_MS,
    );
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      const reason = String(body?.error || 'GOOGLE_PLAY_VALIDATION_FAILED');
      if (TERMINAL_BACKEND_ERRORS.has(reason)) {
        return { status: 'failed', reason };
      }
      return { status: 'pending', reason };
    }
    const entitlement = parseEntitlement(body?.entitlement);
    if (!entitlement) {
      return { status: 'pending', reason: 'GOOGLE_PLAY_ENTITLEMENT_SNAPSHOT_INVALID' };
    }
    if (body?.purchaseActive === true && entitlement.isPremium) {
      if (!purchase.isAcknowledged) {
        void native.acknowledgePurchase({ purchaseToken: purchase.purchaseToken }).catch(() => undefined);
      }
      return { status: 'completed', entitlement };
    }
    return {
      status: 'inactive',
      reason: 'GOOGLE_PLAY_PREMIUM_NOT_CONFIRMED',
      entitlement,
    };
  } catch {
    return { status: 'pending', reason: 'GOOGLE_PLAY_VALIDATION_NETWORK_ERROR' };
  }
}

async function performGooglePlaySubscriptionPayment(
  profile: UserProfile,
  planId: PremiumPlanId,
): Promise<PaymentResult> {
  const native = bridge();
  if (!native) return { status: 'unavailable', reason: 'GOOGLE_PLAY_BILLING_NOT_AVAILABLE' };
  if (!isValidUserId(profile.id)) {
    return { status: 'unavailable', reason: 'GOOGLE_PLAY_ACCOUNT_ID_REQUIRED' };
  }
  const catalogEntry = getGooglePlaySubscriptionEntry(planId);
  if (!catalogEntry) {
    return { status: 'unavailable', reason: 'GOOGLE_PLAY_PRODUCT_NOT_CONFIGURED' };
  }

  try {
    const availability = await native.isAvailable();
    if (!availability.available || availability.subscriptionsSupported === false) {
      return {
        status: 'unavailable',
        reason: availability.reason || 'GOOGLE_PLAY_BILLING_UNAVAILABLE',
      };
    }

    const products = await native.getProducts({
      productIds: [catalogEntry.sku],
      productType: 'subs',
    });
    const product = products.products?.find((item) => item.productId === catalogEntry.sku);
    if (!product) {
      return { status: 'unavailable', reason: 'GOOGLE_PLAY_PRODUCT_UNAVAILABLE' };
    }
    productCache.set(cacheKey('subs', product.productId), { product, cachedAt: Date.now() });

    const offerToken = selectPreferredOfferToken(
      product,
      catalogEntry.supportsIntroOffer,
      catalogEntry.introOfferId,
    );

    const purchase = await native.purchaseSubscription({
      productId: catalogEntry.sku,
      offerToken,
      obfuscatedAccountId: String(profile.id),
    });

    const status = String(purchase?.status || '').toUpperCase();
    if (status === 'CANCELLED') return { status: 'cancelled' };
    if (status === 'PENDING') {
      return { status: 'pending', reason: 'GOOGLE_PLAY_PURCHASE_PENDING' };
    }
    if (!purchase?.purchaseToken) {
      return { status: 'failed', reason: 'GOOGLE_PLAY_PURCHASE_TOKEN_MISSING' };
    }

    return validateSubscriptionWithBackend(purchase, catalogEntry.sku, native);
  } catch (error: any) {
    const reason = String(error?.message || error?.code || 'GOOGLE_PLAY_PURCHASE_FAILED');
    if (reason === 'GOOGLE_PLAY_PURCHASE_CANCELLED') {
      return { status: 'cancelled' };
    }
    return { status: 'failed', reason };
  }
}

export function requestGooglePlayPayment(
  profile: UserProfile,
  planId: PremiumPlanId,
): Promise<PaymentResult> {
  const key = `gp:${String(profile.id || 'anon')}:subs`;
  const existing = inFlightPayments.get(key);
  if (existing) return existing;
  const run = performGooglePlaySubscriptionPayment(profile, planId).finally(() => {
    if (inFlightPayments.get(key) === run) inFlightPayments.delete(key);
  });
  inFlightPayments.set(key, run);
  return run;
}

async function validateOneTimeWithBackend(
  purchase: GooglePlayNativePurchase,
  productId: OneTimeProductId,
  native: GooglePlayBillingBridge,
): Promise<OneTimePurchaseResult> {
  if (!purchase.purchaseToken) {
    return { status: 'failed', reason: 'GOOGLE_PLAY_PURCHASE_TOKEN_REQUIRED' };
  }
  try {
    const response = await apiFetch(
      '/api/payments/google-play/product',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          purchaseToken: purchase.purchaseToken,
        }),
      },
      GOOGLE_PLAY_VALIDATION_TIMEOUT_MS,
    );
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      const reason = String(body?.error || 'GOOGLE_PLAY_PRODUCT_VALIDATION_FAILED');
      if (TERMINAL_BACKEND_ERRORS.has(reason)) {
        return { status: 'failed', reason };
      }
      return { status: 'pending', reason };
    }

    if (!body?.snapshot || typeof body.snapshot !== 'object' || Array.isArray(body.snapshot)) {
      return { status: 'pending', reason: 'GOOGLE_PLAY_PRODUCT_VALIDATION_FAILED' };
    }
    const entry = getGooglePlayOneTimeEntry(productId);
    const consumable = typeof body?.consumable === 'boolean'
      ? body.consumable
      : Boolean(entry?.consumable);

    if (consumable) {
      void native.consumePurchase({ purchaseToken: purchase.purchaseToken }).catch(() => undefined);
    } else if (!purchase.isAcknowledged) {
      void native.acknowledgePurchase({ purchaseToken: purchase.purchaseToken }).catch(() => undefined);
    }

    return {
      status: 'completed',
      snapshot: body.snapshot as PurchasesSnapshot,
      giftCode: body.giftCode ?? null,
    };
  } catch {
    return { status: 'pending', reason: 'GOOGLE_PLAY_VALIDATION_NETWORK_ERROR' };
  }
}

export async function buyGooglePlayOneTimeProduct(
  userId: string,
  productId: OneTimeProductId,
): Promise<OneTimePurchaseResult> {
  const native = bridge();
  if (!native) return { status: 'unavailable', reason: 'GOOGLE_PLAY_BILLING_NOT_AVAILABLE' };
  if (!isValidUserId(userId)) {
    return { status: 'unavailable', reason: 'GOOGLE_PLAY_ACCOUNT_ID_REQUIRED' };
  }
  const entry = getGooglePlayOneTimeEntry(productId);
  if (!entry) return { status: 'unavailable', reason: 'GOOGLE_PLAY_PRODUCT_NOT_CONFIGURED' };

  try {
    const availability = await native.isAvailable();
    if (!availability.available) {
      return {
        status: 'unavailable',
        reason: availability.reason || 'GOOGLE_PLAY_BILLING_UNAVAILABLE',
      };
    }

    const purchase = await native.purchaseProduct({
      productId: entry.sku,
      obfuscatedAccountId: String(userId),
    });

    const status = String(purchase?.status || '').toUpperCase();
    if (status === 'CANCELLED') return { status: 'cancelled' };
    const result: OneTimePurchaseResult = status === 'PENDING'
      ? { status: 'pending', reason: 'GOOGLE_PLAY_PURCHASE_PENDING' }
      : await validateOneTimeWithBackend(purchase, productId, native);
    if (result.status !== 'pending' || !purchase.purchaseToken) return result;
    return { ...result, recheck: async () => {
      const current = await native.queryPurchases({ productType: 'inapp' });
      const matched = current.purchases.find((item) => item.purchaseToken === purchase.purchaseToken
        && (item.productId || item.productIds?.[0]) === entry.sku
        && String(item.status).toUpperCase() === 'PURCHASED');
      return matched ? validateOneTimeWithBackend(matched, productId, native) : result;
    } };
  } catch (error: any) {
    const reason = String(error?.message || error?.code || 'GOOGLE_PLAY_PURCHASE_FAILED');
    if (reason === 'GOOGLE_PLAY_PURCHASE_CANCELLED') return { status: 'cancelled' };
    return { status: 'failed', reason };
  }
}

export async function restoreGooglePlayPurchases(
  userId: string,
  onOneTime?: (result: OneTimePurchaseResult) => void,
): Promise<PaymentResult[]> {
  const native = bridge();
  if (!native) return [{ status: 'unavailable', reason: 'GOOGLE_PLAY_BILLING_NOT_AVAILABLE' }];
  if (!isValidUserId(userId)) {
    return [{ status: 'unavailable', reason: 'GOOGLE_PLAY_ACCOUNT_ID_REQUIRED' }];
  }

  try {
    const [subsRes, inappRes] = await Promise.all([
      native.queryPurchases({ productType: 'subs' }),
      native.queryPurchases({ productType: 'inapp' }).catch(() => ({ purchases: [] })),
    ]);

    const results: PaymentResult[] = [];
    for (const purchase of subsRes.purchases || []) {
      const sku = purchase.productId || purchase.productIds?.[0] || '';
      if (!sku || !purchase.purchaseToken) continue;
      if (String(purchase.status || '').toUpperCase() === 'PENDING') {
        results.push({ status: 'pending', reason: 'GOOGLE_PLAY_PURCHASE_PENDING' });
        continue;
      }
      results.push(await validateSubscriptionWithBackend(purchase, sku, native));
    }

    for (const purchase of inappRes.purchases || []) {
      const sku = purchase.productId || purchase.productIds?.[0] || '';
      const entry = getGooglePlayOneTimeEntry(sku);
      if (!entry || !purchase.purchaseToken) continue;
      if (String(purchase.status || '').toUpperCase() !== 'PURCHASED') continue;
      const result = await validateOneTimeWithBackend(purchase, entry.productId, native);
      onOneTime?.(result);
    }

    return results;
  } catch (error: any) {
    return [{
      status: 'failed',
      reason: String(error?.message || error?.code || 'GOOGLE_PLAY_RESTORE_FAILED'),
    }];
  }
}

export async function openGooglePlaySubscriptionManagement(): Promise<boolean> {
  const native = bridge();
  if (!native) return false;
  try {
    const result = await native.openSubscriptionManagement();
    return result.opened === true;
  } catch {
    return false;
  }
}
