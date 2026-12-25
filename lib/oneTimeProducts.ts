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

export type OneTimeProductCopy = {
  title: string;
  text: string;
};

export type OneTimeProduct = {
  id: OneTimeProductId;
  consumable: boolean;
  priceRub: number;
  originalPriceRub?: number;
  title: string;
  text: string;
  en?: OneTimeProductCopy;
  es?: OneTimeProductCopy;
  image: string;
  grant: OneTimeGrant;
};

export const ONE_TIME_PRODUCTS: Record<OneTimeProductId, OneTimeProduct> = {
  natal_full: {
    id: 'natal_full', consumable: false, priceRub: 99, originalPriceRub: 490,
    title: 'Натальная карта целиком', text: 'Все главы о тебе, навсегда',
    en: { title: 'Full birth chart', text: 'All chapters about you, yours forever' },
    es: { title: 'Carta natal completa', text: 'Todos los capítulos sobre ti, para siempre' },
    image: '/assets/shop/gift.webp', grant: { kind: 'unlock', unlock: 'natal' },
  },
  year_ahead: {
    id: 'year_ahead', consumable: false, priceRub: 299, originalPriceRub: 690,
    title: 'Год вперёд', text: 'Прогноз по твоей карте на 12 месяцев, навсегда',
    en: { title: 'Year ahead', text: '12-month forecast based on your chart, yours forever' },
    es: { title: 'Año por delante', text: 'Pronóstico de 12 meses según tu carta, para siempre' },
    image: '/assets/shop/gift.webp', grant: { kind: 'unlock', unlock: 'year' },
  },
  season_ahead: {
    id: 'season_ahead', consumable: true, priceRub: 99,
    title: 'Сезон вперёд', text: 'Личный прогноз по твоей карте на 3 месяца',
    en: { title: 'Season ahead', text: 'Personal 3-month forecast based on your chart' },
    es: { title: 'Temporada por delante', text: 'Pronóstico personal de 3 meses según tu carta' },
    image: '/assets/shop/gift.webp', grant: { kind: 'season_days', days: 90 },
  },
  questions_10: {
    id: 'questions_10', consumable: true, priceRub: 149, originalPriceRub: 290,
    title: '10 вопросов Астрологу NEBO', text: 'Ответы по твоей карте и расклады в чате, не сгорают',
    en: { title: '10 questions for NEBO Astrologer', text: 'Answers from your chart and chat spreads, never expire' },
    es: { title: '10 preguntas al Astrólogo NEBO', text: 'Respuestas según tu carta y tiradas en el chat, no caducan' },
    image: '/assets/shop/gift.webp', grant: { kind: 'credit', credit: 'questions', amount: 10 },
  },
  questions_3: {
    id: 'questions_3', consumable: true, priceRub: 49, originalPriceRub: 99,
    title: '3 вопроса Астрологу NEBO', text: 'Три вопроса по твоей карте, не сгорают',
    en: { title: '3 questions for NEBO Astrologer', text: 'Three questions based on your chart, never expire' },
    es: { title: '3 preguntas al Astrólogo NEBO', text: 'Tres preguntas sobre tu carta, no caducan' },
    image: '/assets/shop/gift.webp', grant: { kind: 'credit', credit: 'questions', amount: 3 },
  },
  astro_unlimited_7d: {
    id: 'astro_unlimited_7d', consumable: true, priceRub: 199,
    title: 'Безлимитный чат с Астрологом · 7 дней', text: 'Вопросы по карте, календарю и расклады прямо в чате без дневного лимита 5/день (до 60 сообщений в сутки)',
    en: { title: 'Unlimited Astrologer chat · 7 days', text: 'Ask about your chart, calendar, and spreads in chat without the 5/day cap (up to 60 messages a day)' },
    es: { title: 'Chat ilimitado con el Astrólogo · 7 días', text: 'Preguntas sobre tu carta, calendario y tiradas en el chat sin el límite de 5 al día (hasta 60 mensajes diarios)' },
    image: '/assets/shop/gift.webp', grant: { kind: 'astro_days', days: 7 },
  },
  astro_unlimited_30d: {
    id: 'astro_unlimited_30d', consumable: true, priceRub: 490, originalPriceRub: 790,
    title: 'Безлимитный чат с Астрологом · 30 дней', text: 'Личный астролог в кармане на целый месяц без дневного лимита 5/день (до 60 сообщений в сутки)',
    en: { title: 'Unlimited Astrologer chat · 30 days', text: 'Your personal astrologer in your pocket for a full month without the 5/day cap (up to 60 messages a day)' },
    es: { title: 'Chat ilimitado con el Astrólogo · 30 días', text: 'Tu astrólogo personal en el bolsillo durante un mes entero sin el límite de 5 al día (hasta 60 mensajes diarios)' },
    image: '/assets/shop/gift.webp', grant: { kind: 'astro_days', days: 30 },
  },
  person_reading: {
    id: 'person_reading', consumable: true, priceRub: 49, originalPriceRub: 290,
    title: 'Полный разбор пары', text: 'Полная совместимость двух карт, остаётся навсегда',
    en: { title: 'Full compatibility reading', text: 'Complete comparison of two birth charts, yours forever' },
    es: { title: 'Lectura completa de pareja', text: 'Compatibilidad completa de dos cartas natales, para siempre' },
    image: '/assets/shop/gift.webp', grant: { kind: 'credit', credit: 'person', amount: 1 },
  },
  poster_sky: {
    id: 'poster_sky', consumable: true, priceRub: 49, originalPriceRub: 249,
    title: 'Постер твоей карты', text: 'Файл для печати и обои на телефон',
    en: { title: 'Birth chart poster', text: 'Print-ready file and phone wallpaper' },
    es: { title: 'Póster de tu carta', text: 'Archivo listo para imprimir y fondo de pantalla' },
    image: '/assets/shop/gift.webp', grant: { kind: 'credit', credit: 'poster', amount: 1 },
  },
  eso_year: {
    id: 'eso_year', consumable: false, priceRub: 999,
    title: 'Вся эзотерика на год', text: 'Таро, руны и числа имени без ограничений на 12 месяцев',
    en: { title: 'All tarot and runes for a year', text: 'Unlimited tarot, runes, and name numbers for 12 months' },
    es: { title: 'Todo tarot y runas por un año', text: 'Tarot, runas y números del nombre sin límites durante 12 meses' },
    image: '/assets/shop/eso-year.webp', grant: { kind: 'eso_days', days: 365 },
  },
  eso_month: {
    id: 'eso_month', consumable: true, priceRub: 49, originalPriceRub: 99,
    title: 'Вся эзотерика на месяц', text: 'Таро, руны и числа имени без ограничений на 30 дней',
    en: { title: 'All tarot and runes for a month', text: 'Unlimited tarot, runes, and name numbers for 30 days' },
    es: { title: 'Todo tarot y runas por un mes', text: 'Tarot, runas y números del nombre sin límites durante 30 días' },
    image: '/assets/shop/eso-year.webp', grant: { kind: 'eso_days', days: 30 },
  },
  spread_one: {
    id: 'spread_one', consumable: true, priceRub: 99,
    title: 'Расклад таро или рун', text: 'Один расклад на твой вопрос, не сгорает',
    en: { title: 'Tarot or rune spread', text: 'One spread for your question, never expires' },
    es: { title: 'Tirada de tarot o runas', text: 'Una tirada para tu pregunta, no caduca' },
    image: '/assets/shop/spread.webp', grant: { kind: 'credit', credit: 'spread', amount: 1 },
  },
  spread_3: {
    id: 'spread_3', consumable: true, priceRub: 49, originalPriceRub: 99,
    title: '3 расклада таро или рун', text: 'Три расклада на твои вопросы, не сгорают',
    en: { title: '3 tarot or rune spreads', text: 'Three spreads for your questions, never expire' },
    es: { title: '3 tiradas de tarot o runas', text: 'Tres tiradas para tus preguntas, no caducan' },
    image: '/assets/shop/spread.webp', grant: { kind: 'credit', credit: 'spread', amount: 3 },
  },
  tips_149: {
    id: 'tips_149', consumable: true, priceRub: 49, originalPriceRub: 149,
    title: 'Поддержать NEBO', text: 'Угостить команду кофе. Ничего не открывает, просто спасибо',
    en: { title: 'Support NEBO', text: 'Buy the team a coffee. Does not unlock anything, just a thank you' },
    es: { title: 'Apoyar a NEBO', text: 'Invita un café al equipo. No desbloquea nada, es solo un gracias' },
    image: '/assets/shop/tips.webp', grant: { kind: 'thanks' },
  },
  tips_199: {
    id: 'tips_199', consumable: true, priceRub: 199,
    title: 'Поддержать NEBO · 1 чашка кофе', text: 'Угостить команду одной чашкой кофе. Все функции и так с тобой',
    en: { title: 'Support NEBO · 1 coffee', text: 'Buy the team a cup of coffee. All features are already yours' },
    es: { title: 'Apoyar a NEBO · 1 café', text: 'Invita al equipo a un café. Todas las funciones ya son tuyas' },
    image: '/assets/shop/tips.webp', grant: { kind: 'thanks' },
  },
  tips_597: {
    id: 'tips_597', consumable: true, priceRub: 597,
    title: 'Поддержать NEBO · 3 чашки кофе', text: 'Угостить всю команду тремя чашками кофе. Спасибо за поддержку',
    en: { title: 'Support NEBO · 3 coffees', text: 'Buy the whole team three coffees. Thank you for the support' },
    es: { title: 'Apoyar a NEBO · 3 cafés', text: 'Invita a todo el equipo a tres cafés. Gracias por el apoyo' },
    image: '/assets/shop/tips.webp', grant: { kind: 'thanks' },
  },
  tips_995: {
    id: 'tips_995', consumable: true, priceRub: 995,
    title: 'Поддержать NEBO · 5 чашек кофе', text: 'Большой кофейный запас для команды NEBO. Огромное спасибо',
    en: { title: 'Support NEBO · 5 coffees', text: 'A big coffee boost for the NEBO team. Thank you so much' },
    es: { title: 'Apoyar a NEBO · 5 cafés', text: 'Una gran reserva de café para el equipo de NEBO. Muchísimas gracias' },
    image: '/assets/shop/tips.webp', grant: { kind: 'thanks' },
  },
  gift_plus_1m: {
    id: 'gift_plus_1m', consumable: true, priceRub: 249,
    title: 'Подарить Premium на месяц', text: 'Получишь код подарка и отправишь его другу',
    en: { title: 'Gift 1 month of Premium', text: 'Get a gift code you can send to a friend' },
    es: { title: 'Regalar 1 mes de Premium', text: 'Recibirás un código de regalo para enviar a un amigo' },
    image: '/assets/shop/gift.webp', grant: { kind: 'gift_code', days: 30, months: 1 },
  },
  gift_plus_3m: {
    id: 'gift_plus_3m', consumable: true, priceRub: 599,
    title: 'Подарить Premium на 3 месяца', text: 'Получишь код подарка и отправишь его другу',
    en: { title: 'Gift 3 months of Premium', text: 'Get a gift code you can send to a friend' },
    es: { title: 'Regalar 3 meses de Premium', text: 'Recibirás un código de regalo para enviar a un amigo' },
    image: '/assets/shop/gift.webp', grant: { kind: 'gift_code', days: 90, months: 3 },
  },
  gift_plus_12m: {
    id: 'gift_plus_12m', consumable: true, priceRub: 1690,
    title: 'Подарить Premium на год', text: 'Получишь код подарка и отправишь его другу',
    en: { title: 'Gift 1 year of Premium', text: 'Get a gift code you can send to a friend' },
    es: { title: 'Regalar 1 año de Premium', text: 'Recibirás un código de regalo para enviar a un amigo' },
    image: '/assets/shop/gift.webp', grant: { kind: 'gift_code', days: 365, months: 12 },
  },
};

export function getLocalizedOneTimeProduct(
  id: OneTimeProductId,
  lang: 'ru' | 'en' | 'es' = 'ru',
): OneTimeProductCopy {
  const product = ONE_TIME_PRODUCTS[id];
  if (lang === 'en' && product.en) return product.en;
  if (lang === 'es' && product.es) return product.es;
  return { title: product.title, text: product.text };
}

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
