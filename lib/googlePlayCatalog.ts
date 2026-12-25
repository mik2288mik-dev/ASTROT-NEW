import { ONE_TIME_PRODUCTS, type OneTimeProductId } from './oneTimeProducts';
import type { PremiumPlanId } from './premiumPricing';

export type GooglePlayProductType = 'subs' | 'inapp';

export type GooglePlaySubscriptionPlanId = Extract<
  PremiumPlanId,
  'premium_month' | 'premium_quarter' | 'premium_year'
>;

export type GooglePlaySubscriptionCatalogEntry = {
  planId: GooglePlaySubscriptionPlanId;
  sku: string;
  productType: 'subs';
  basePlanId: string;
  introOfferId: string | null;
  supportsIntroOffer: boolean;
  period: 'P1M' | 'P3M' | 'P1Y';
  days: number;
  fallbackPriceUsd: number;
  fallbackPriceEur: number;
};

export type GooglePlayOneTimeCatalogEntry = {
  productId: OneTimeProductId;
  sku: string;
  productType: 'inapp';
  consumable: boolean;
  fallbackPriceUsd: number;
  fallbackPriceEur: number;
};

function resolveSkuOverride(envNames: string[], defaultSku: string): string {
  for (const name of envNames) {
    const value = String(process.env[name] || '').trim();
    if (value && !value.includes('_REQUIRED')) return value;
  }
  return defaultSku;
}

export const GOOGLE_PLAY_SUBSCRIPTION_PLANS: Record<
  GooglePlaySubscriptionPlanId,
  GooglePlaySubscriptionCatalogEntry
> = {
  premium_month: {
    planId: 'premium_month',
    sku: resolveSkuOverride(
      ['NEXT_PUBLIC_GOOGLE_PLAY_PRODUCT_PREMIUM_MONTH', 'GOOGLE_PLAY_PRODUCT_PREMIUM_MONTH'],
      'premium_month',
    ),
    productType: 'subs',
    basePlanId: 'monthly-base',
    introOfferId: 'monthly-intro',
    supportsIntroOffer: true,
    period: 'P1M',
    days: 30,
    fallbackPriceUsd: 4.99,
    fallbackPriceEur: 4.99,
  },
  premium_quarter: {
    planId: 'premium_quarter',
    sku: resolveSkuOverride(
      ['NEXT_PUBLIC_GOOGLE_PLAY_PRODUCT_PREMIUM_QUARTER', 'GOOGLE_PLAY_PRODUCT_PREMIUM_QUARTER'],
      'premium_quarter',
    ),
    productType: 'subs',
    basePlanId: 'quarterly-base',
    introOfferId: null,
    supportsIntroOffer: false,
    period: 'P3M',
    days: 90,
    fallbackPriceUsd: 9.99,
    fallbackPriceEur: 9.99,
  },
  premium_year: {
    planId: 'premium_year',
    sku: resolveSkuOverride(
      ['NEXT_PUBLIC_GOOGLE_PLAY_PRODUCT_PREMIUM_YEAR', 'GOOGLE_PLAY_PRODUCT_PREMIUM_YEAR'],
      'premium_year',
    ),
    productType: 'subs',
    basePlanId: 'yearly-base',
    introOfferId: null,
    supportsIntroOffer: false,
    period: 'P1Y',
    days: 365,
    fallbackPriceUsd: 32.99,
    fallbackPriceEur: 32.99,
  },
};

const ONE_TIME_FALLBACK_PRICES: Record<OneTimeProductId, { usd: number; eur: number }> = {
  natal_full: { usd: 1.99, eur: 1.99 },
  year_ahead: { usd: 4.99, eur: 4.99 },
  season_ahead: { usd: 1.99, eur: 1.99 },
  questions_10: { usd: 2.99, eur: 2.99 },
  questions_3: { usd: 0.99, eur: 0.99 },
  astro_unlimited_7d: { usd: 3.99, eur: 3.99 },
  astro_unlimited_30d: { usd: 7.99, eur: 7.99 },
  person_reading: { usd: 0.99, eur: 0.99 },
  poster_sky: { usd: 0.99, eur: 0.99 },
  eso_year: { usd: 14.99, eur: 14.99 },
  eso_month: { usd: 0.99, eur: 0.99 },
  spread_one: { usd: 1.99, eur: 1.99 },
  spread_3: { usd: 0.99, eur: 0.99 },
  tips_149: { usd: 0.99, eur: 0.99 },
  tips_199: { usd: 2.99, eur: 2.99 },
  tips_597: { usd: 7.99, eur: 7.99 },
  tips_995: { usd: 12.99, eur: 12.99 },
  gift_plus_1m: { usd: 4.99, eur: 4.99 },
  gift_plus_3m: { usd: 9.99, eur: 9.99 },
  gift_plus_12m: { usd: 32.99, eur: 32.99 },
};

function buildOneTimeCatalog(): Record<OneTimeProductId, GooglePlayOneTimeCatalogEntry> {
  const entries = {} as Record<OneTimeProductId, GooglePlayOneTimeCatalogEntry>;
  for (const productId of Object.keys(ONE_TIME_PRODUCTS) as OneTimeProductId[]) {
    const product = ONE_TIME_PRODUCTS[productId];
    const fallback = ONE_TIME_FALLBACK_PRICES[productId];
    entries[productId] = {
      productId,
      sku: productId,
      productType: 'inapp',
      consumable: product.consumable,
      fallbackPriceUsd: fallback.usd,
      fallbackPriceEur: fallback.eur,
    };
  }
  return entries;
}

export const GOOGLE_PLAY_ONE_TIME_PRODUCTS: Record<
  OneTimeProductId,
  GooglePlayOneTimeCatalogEntry
> = buildOneTimeCatalog();

export function isGooglePlaySubscriptionPlanId(
  value: unknown,
): value is GooglePlaySubscriptionPlanId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(GOOGLE_PLAY_SUBSCRIPTION_PLANS, value);
}

export function getGooglePlaySubscriptionEntry(
  planId: string,
): GooglePlaySubscriptionCatalogEntry | null {
  return isGooglePlaySubscriptionPlanId(planId) ? GOOGLE_PLAY_SUBSCRIPTION_PLANS[planId] : null;
}

export function getGooglePlaySubscriptionBySku(
  sku: string,
): GooglePlaySubscriptionCatalogEntry | null {
  const normalized = String(sku || '').trim();
  if (!normalized) return null;
  for (const entry of Object.values(GOOGLE_PLAY_SUBSCRIPTION_PLANS)) {
    if (entry.sku === normalized || entry.planId === normalized) return entry;
  }
  return null;
}

export function getGooglePlayOneTimeEntry(
  productId: string,
): GooglePlayOneTimeCatalogEntry | null {
  if (typeof productId !== 'string') return null;
  return (GOOGLE_PLAY_ONE_TIME_PRODUCTS as Record<string, GooglePlayOneTimeCatalogEntry>)[productId] || null;
}

export function getGooglePlayOneTimeBySku(
  sku: string,
): GooglePlayOneTimeCatalogEntry | null {
  const normalized = String(sku || '').trim();
  if (!normalized) return null;
  for (const entry of Object.values(GOOGLE_PLAY_ONE_TIME_PRODUCTS)) {
    if (entry.sku === normalized || entry.productId === normalized) return entry;
  }
  return null;
}

export function isGooglePlaySubscriptionSku(sku: string): boolean {
  return getGooglePlaySubscriptionBySku(sku) !== null;
}

export function isGooglePlayOneTimeSku(sku: string): boolean {
  return getGooglePlayOneTimeBySku(sku) !== null;
}

export function getAllGooglePlaySubscriptionSkus(): string[] {
  return Object.values(GOOGLE_PLAY_SUBSCRIPTION_PLANS).map((entry) => entry.sku);
}

export function getAllGooglePlayOneTimeSkus(): string[] {
  return Object.values(GOOGLE_PLAY_ONE_TIME_PRODUCTS).map((entry) => entry.sku);
}

export function formatGooglePlayFallbackPrice(
  entry: Pick<GooglePlaySubscriptionCatalogEntry | GooglePlayOneTimeCatalogEntry, 'fallbackPriceUsd' | 'fallbackPriceEur'>,
  currency: 'USD' | 'EUR' = 'USD',
): string {
  if (currency === 'EUR') {
    return `${entry.fallbackPriceEur.toFixed(2)} EUR`;
  }
  return `$${entry.fallbackPriceUsd.toFixed(2)}`;
}
