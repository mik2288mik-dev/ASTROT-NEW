export type RuStoreSubscriptionPeriodLike = {
  type: 'TrialPeriod' | 'PromoPeriod' | 'MainPeriod' | 'GracePeriod' | 'HoldPeriod' | string;
  duration: string;
  currency?: string;
  price?: number;
};

export type RuStoreProductLike = {
  productId: string;
  title?: string;
  amountLabel?: string;
  price?: number;
  currency?: string;
  type?: string;
  subscriptionInfo?: {
    periods: RuStoreSubscriptionPeriodLike[];
  };
};

export type RuStoreSubscriptionPricing = {
  mainPriceLabel: string | null;
  mainDuration: string | null;
  introPriceLabel: string | null;
  introDuration: string | null;
  introKind: 'promo' | 'trial' | null;
};

function hasValidPeriodDuration(duration: unknown): duration is string {
  return typeof duration === 'string' && duration.trim().length > 0;
}

function formatGroupedRubles(amount: number): string {
  const whole = Math.trunc(amount);
  const grouped = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const fraction = Math.round((amount - whole) * 100);
  return fraction > 0 ? `${grouped},${String(fraction).padStart(2, '0')}` : grouped;
}

export function formatRuStoreMinorPrice(priceMinor: number, currency?: string): string {
  const major = Math.round(priceMinor) / 100;
  const code = String(currency || 'RUB').trim().toUpperCase();
  if (code === 'RUB' || code === 'RUR' || code === '') {
    return `${formatGroupedRubles(major)} ₽`;
  }
  return `${formatGroupedRubles(major)} ${code}`;
}

/**
 * Extracts authoritative recurring (MainPeriod) and introductory (PromoPeriod / TrialPeriod)
 * terms from a RuStore Pay SDK Product. Never confuses a PromoPeriod amountLabel with the
 * recurring MainPeriod renewal price.
 */
export function extractRuStoreSubscriptionPricing(product: RuStoreProductLike): RuStoreSubscriptionPricing {
  const periods = product.subscriptionInfo?.periods || [];
  const mainPeriod = periods.find((period) => period.type === 'MainPeriod' && hasValidPeriodDuration(period.duration));
  const promoPeriod = periods.find((period) => period.type === 'PromoPeriod' && hasValidPeriodDuration(period.duration));
  const trialPeriod = periods.find((period) => period.type === 'TrialPeriod' && hasValidPeriodDuration(period.duration));
  const hasIntro = Boolean(promoPeriod || trialPeriod);
  const mainPriceLabel = typeof mainPeriod?.price === 'number' && Number.isFinite(mainPeriod.price) && mainPeriod.price > 0
    ? formatRuStoreMinorPrice(mainPeriod.price, mainPeriod.currency || product.currency)
    : (!hasIntro && product.amountLabel ? product.amountLabel : (product.amountLabel || null));

  let introPriceLabel: string | null = null;
  let introDuration: string | null = null;
  let introKind: 'promo' | 'trial' | null = null;
  if (promoPeriod) {
    introKind = 'promo';
    introDuration = promoPeriod.duration.trim();
    introPriceLabel = typeof promoPeriod.price === 'number' && Number.isFinite(promoPeriod.price) && promoPeriod.price >= 0
      ? formatRuStoreMinorPrice(promoPeriod.price, promoPeriod.currency || product.currency)
      : (product.amountLabel || null);
  } else if (trialPeriod) {
    introKind = 'trial';
    introDuration = trialPeriod.duration.trim();
    introPriceLabel = typeof trialPeriod.price === 'number' && Number.isFinite(trialPeriod.price) && trialPeriod.price > 0
      ? formatRuStoreMinorPrice(trialPeriod.price, trialPeriod.currency || product.currency)
      : '0 ₽';
  }

  return {
    mainPriceLabel,
    mainDuration: mainPeriod?.duration?.trim() || null,
    introPriceLabel,
    introDuration,
    introKind,
  };
}
