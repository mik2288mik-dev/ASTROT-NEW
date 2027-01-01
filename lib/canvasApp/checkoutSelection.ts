import type { PremiumPlanId } from '../premiumPricing';
import type { OneTimeProductId } from '../oneTimeProducts';

const planIds: Record<string, PremiumPlanId> = {
  month: 'premium_month', quarter: 'premium_quarter', year: 'premium_year',
};
const giftIds: Record<string, OneTimeProductId> = {
  m: 'gift_plus_1m', q: 'gift_plus_3m', y: 'gift_plus_12m',
};
const products: Record<string, OneTimeProductId> = {
  spread: 'spread_3', spread3: 'spread_3', spreadOne: 'spread_one', runes: 'spread_3', numbers: 'eso_month', esoteric60: 'eso_month', esoYear: 'eso_year',
  tips: 'tips_199', tips1: 'tips_199', tips3: 'tips_597', tips5: 'tips_995', tips149: 'tips_149',
  buyNatal: 'natal_full', season: 'season_ahead', season3: 'season_ahead', year: 'year_ahead',
  packs: 'questions_3', packs10: 'questions_10', astro7: 'astro_unlimited_7d', astro30: 'astro_unlimited_30d',
  buyPair: 'person_reading', poster: 'poster_sky',
};

function selection<T>(options: Record<string, T>, key: unknown): T | undefined {
  return typeof key === 'string' && Object.prototype.hasOwnProperty.call(options, key) ? options[key] : undefined;
}

// Only the selected option identifies a product. Translated copy and prices may change.
export function canvasCheckoutSelection(kind: string, target: unknown) {
  const view = target as { plan?: unknown; giftPlan?: unknown } | null;
  return {
    planLabel: kind === 'plus' ? selection(planIds, view?.plan) : undefined,
    product: kind === 'gift' ? selection(giftIds, view?.giftPlan) : selection(products, kind),
  };
}
