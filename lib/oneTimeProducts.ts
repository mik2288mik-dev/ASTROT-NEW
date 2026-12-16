/**
 * One-time RuStore products (created in the RuStore console, app 2063750823).
 * Client-safe: the shop reads titles and prices from here, the server reads what each purchase grants.
 * Every product here is delivered by the app; ids match the console exactly.
 */

export type OneTimeProductId =
  | 'natal_full'
  | 'year_ahead'
  | 'season_ahead'
  | 'questions_10'
  | 'questions_3'
  | 'astro_unlimited_7d'
  | 'astro_unlimited_30d'
  | 'person_reading'
  | 'poster_sky'
  | 'eso_year'
  | 'eso_month'
  | 'spread_one'
  | 'spread_3'
  | 'tips_149'
  | 'tips_199'
  | 'tips_597'
  | 'tips_995'
  | 'gift_plus_1m'
  | 'gift_plus_3m'
  | 'gift_plus_12m';

export type OneTimeGrant =
  | { kind: 'eso_days'; days: number }
  | { kind: 'season_days'; days: number }
  | { kind: 'astro_days'; days: number }
  | { kind: 'credit'; credit: 'spread' | 'questions' | 'person' | 'poster'; amount: number }
  | { kind: 'unlock'; unlock: 'natal' | 'year' }
  | { kind: 'gift_code'; days: number; months: number }
  | { kind: 'thanks' };

export type OneTimeProduct = {
  id: OneTimeProductId;
  consumable: boolean;
  priceRub: number;
  originalPriceRub?: number;
  title: string;
  text: string;
  image: string;
  grant: OneTimeGrant;
};

export const ONE_TIME_PRODUCTS: Record<OneTimeProductId, OneTimeProduct> = {
  natal_full: {
    id: 'natal_full', consumable: false, priceRub: 99, originalPriceRub: 490,
    title: 'Натальная карта целиком', text: 'Все главы о тебе, навсегда',
    image: '/assets/shop/gift.webp', grant: { kind: 'unlock', unlock: 'natal' },
  },
  year_ahead: {
    id: 'year_ahead', consumable: false, priceRub: 299, originalPriceRub: 690,
    title: 'Год вперёд', text: 'Прогноз по твоей карте на 12 месяцев, навсегда',
    image: '/assets/shop/gift.webp', grant: { kind: 'unlock', unlock: 'year' },
  },
  season_ahead: {
    id: 'season_ahead', consumable: true, priceRub: 99,
    title: 'Сезон вперёд', text: 'Личный прогноз по твоей карте на 3 месяца',
    image: '/assets/shop/gift.webp', grant: { kind: 'season_days', days: 90 },
  },
  questions_10: {
    id: 'questions_10', consumable: true, priceRub: 149, originalPriceRub: 290,
    title: '10 вопросов Астрологу NEBO', text: 'Ответы по твоей карте и расклады в чате, не сгорают',
    image: '/assets/shop/gift.webp', grant: { kind: 'credit', credit: 'questions', amount: 10 },
  },
  questions_3: {
    id: 'questions_3', consumable: true, priceRub: 49, originalPriceRub: 99,
    title: '3 вопроса Астрологу NEBO', text: 'Три вопроса по твоей карте, не сгорают',
    image: '/assets/shop/gift.webp', grant: { kind: 'credit', credit: 'questions', amount: 3 },
  },
  astro_unlimited_7d: {
    id: 'astro_unlimited_7d', consumable: true, priceRub: 199,
    title: 'Безлимитный чат с Астрологом · 7 дней', text: 'Вопросы по карте, календарю и расклады прямо в чате без дневного лимита 5/день (до 60 сообщений в сутки)',
    image: '/assets/shop/gift.webp', grant: { kind: 'astro_days', days: 7 },
  },
  astro_unlimited_30d: {
    id: 'astro_unlimited_30d', consumable: true, priceRub: 490, originalPriceRub: 790,
    title: 'Безлимитный чат с Астрологом · 30 дней', text: 'Личный астролог в кармане на целый месяц без дневного лимита 5/день (до 60 сообщений в сутки)',
    image: '/assets/shop/gift.webp', grant: { kind: 'astro_days', days: 30 },
  },
  person_reading: {
    id: 'person_reading', consumable: true, priceRub: 49, originalPriceRub: 290,
    title: 'Полный разбор пары', text: 'Полная совместимость двух карт, остаётся навсегда',
    image: '/assets/shop/gift.webp', grant: { kind: 'credit', credit: 'person', amount: 1 },
  },
  poster_sky: {
    id: 'poster_sky', consumable: true, priceRub: 49, originalPriceRub: 249,
    title: 'Постер твоей карты', text: 'Файл для печати и обои на телефон',
    image: '/assets/shop/gift.webp', grant: { kind: 'credit', credit: 'poster', amount: 1 },
  },
  eso_year: {
    id: 'eso_year', consumable: false, priceRub: 999,
    title: 'Вся эзотерика на год', text: 'Таро, руны и числа имени без ограничений на 12 месяцев',
    image: '/assets/shop/eso-year.webp', grant: { kind: 'eso_days', days: 365 },
  },
  eso_month: {
    id: 'eso_month', consumable: true, priceRub: 49, originalPriceRub: 99,
    title: 'Вся эзотерика на месяц', text: 'Таро, руны и числа имени без ограничений на 30 дней',
    image: '/assets/shop/eso-year.webp', grant: { kind: 'eso_days', days: 30 },
  },
  spread_one: {
    id: 'spread_one', consumable: true, priceRub: 99,
    title: 'Расклад таро или рун', text: 'Один расклад на твой вопрос, не сгорает',
    image: '/assets/shop/spread.webp', grant: { kind: 'credit', credit: 'spread', amount: 1 },
  },
  spread_3: {
    id: 'spread_3', consumable: true, priceRub: 49, originalPriceRub: 99,
    title: '3 расклада таро или рун', text: 'Три расклада на твои вопросы, не сгорают',
    image: '/assets/shop/spread.webp', grant: { kind: 'credit', credit: 'spread', amount: 3 },
  },
  tips_149: {
    id: 'tips_149', consumable: true, priceRub: 49, originalPriceRub: 149,
    title: 'Поддержать NEBO', text: 'Угостить команду кофе. Ничего не открывает, просто спасибо',
    image: '/assets/shop/tips.webp', grant: { kind: 'thanks' },
  },
  tips_199: {
    id: 'tips_199', consumable: true, priceRub: 199,
    title: 'Поддержать NEBO · 1 чашка кофе', text: 'Угостить команду одной чашкой кофе. Все функции и так с тобой',
    image: '/assets/shop/tips.webp', grant: { kind: 'thanks' },
  },
  tips_597: {
    id: 'tips_597', consumable: true, priceRub: 597,
    title: 'Поддержать NEBO · 3 чашки кофе', text: 'Угостить всю команду тремя чашками кофе. Спасибо за поддержку',
    image: '/assets/shop/tips.webp', grant: { kind: 'thanks' },
  },
  tips_995: {
    id: 'tips_995', consumable: true, priceRub: 995,
    title: 'Поддержать NEBO · 5 чашек кофе', text: 'Большой кофейный запас для команды NEBO. Огромное спасибо',
    image: '/assets/shop/tips.webp', grant: { kind: 'thanks' },
  },
  gift_plus_1m: {
    id: 'gift_plus_1m', consumable: true, priceRub: 249,
    title: 'Подарить Premium на месяц', text: 'Получишь код подарка и отправишь его другу',
    image: '/assets/shop/gift.webp', grant: { kind: 'gift_code', days: 30, months: 1 },
  },
  gift_plus_3m: {
    id: 'gift_plus_3m', consumable: true, priceRub: 599,
    title: 'Подарить Premium на 3 месяца', text: 'Получишь код подарка и отправишь его другу',
    image: '/assets/shop/gift.webp', grant: { kind: 'gift_code', days: 90, months: 3 },
  },
  gift_plus_12m: {
    id: 'gift_plus_12m', consumable: true, priceRub: 1690,
    title: 'Подарить Premium на год', text: 'Получишь код подарка и отправишь его другу',
    image: '/assets/shop/gift.webp', grant: { kind: 'gift_code', days: 365, months: 12 },
  },
};

export function isOneTimeProductId(value: unknown): value is OneTimeProductId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(ONE_TIME_PRODUCTS, value);
}

/** What the person owns, as the server reports it. */
export type PurchasesSnapshot = {
  /** ISO date until which tarot, runes and name numbers are open without Plus. */
  esoUntil: string | null;
  /** ISO date until which the 3-month season forecast is open without Plus. */
  seasonAheadUntil?: string | null;
  /** ISO date until which unlimited Astrologer NEBO chat pass is active. */
  astroUntil?: string | null;
  spreadCredits: number;
  natalFull?: boolean;
  yearAhead?: boolean;
  questionCredits?: number;
  personCredits?: number;
  posterCredits?: number;
  giftCodes: Array<{ code: string; months: number; redeemed: boolean; createdAt: string }>;
};

export const EMPTY_PURCHASES: PurchasesSnapshot = { esoUntil: null, seasonAheadUntil: null, spreadCredits: 0, giftCodes: [] };

export function hasEsoAccess(snapshot: PurchasesSnapshot | null, now = new Date()): boolean {
  return Boolean(snapshot?.esoUntil && Date.parse(snapshot.esoUntil) > now.getTime());
}

export function hasSeasonAheadAccess(snapshot: PurchasesSnapshot | null, now = new Date()): boolean {
  return Boolean(snapshot?.seasonAheadUntil && Date.parse(snapshot.seasonAheadUntil) > now.getTime());
}

/** Gift codes look like NEBO-7K3M-Q9XA: no 0/O/1/I so they are easy to type from a message. */
export const GIFT_CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export function normalizeRedeemCode(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, '');
}
