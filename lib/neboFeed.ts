import fs from 'fs';
import path from 'path';
import rawPostsData from '../data/neboFeedPosts.json';
import rawPostsEnData from '../data/neboFeedPosts.en.json';
import rawPostsEsData from '../data/neboFeedPosts.es.json';
import rawShortsData from '../data/neboFeedShorts.json';
import rawAstroViral50EnData from '../data/neboFeedAstroViral50.en.json';
import rawAstroViral50EsData from '../data/neboFeedAstroViral50.es.json';

export type NeboFeedCtaScreen = 'today' | 'moon' | 'pair' | 'mine';
export type NeboFeedLanguage = 'ru' | 'en' | 'es';

export interface NeboFeedPost {
  id: string;
  publishedAt: string;
  dateKey: string;
  timeMsk: string;
  category: string;
  title: string;
  body: string;
  imageUrl: string | null;
  emoji: string | null;
  kind: 'event' | 'editorial' | 'short';
  ctaScreen?: string;
  pushHighlight?: boolean;
  pushTitle?: string;
  pushBody?: string;
  lang?: NeboFeedLanguage;
  reactionCounts?: Record<string, number>;
  myReaction?: string | null;
  commentCount?: number;
}

export interface GetNeboFeedOptions {
  lang?: unknown;
  days?: number;
  now?: Date;
  dateKey?: string;
  nowMskMinutes?: number;
}

interface RawFeedImage {
  local_path?: string | null;
  status?: string;
  alt?: string | null;
}

interface RawFeedPost {
  id: string;
  event_date?: string | null;
  publish_date?: string | null;
  publish_time_msk?: string | null;
  category?: string | null;
  title: string;
  body: string;
  kind?: string | null;
  image?: RawFeedImage | string | null;
  pushHighlight?: boolean;
  pushTitle?: string;
  pushBody?: string;
}

interface RawFeedShort {
  id: string;
  date?: string | null;
  timeMsk?: string | null;
  category: string;
  emoji?: string | null;
  title: string;
  body: string;
  image?: RawFeedImage | string | null;
  ctaScreen?: NeboFeedCtaScreen | string | null;
  pushHighlight?: boolean;
  pushTitle?: string;
  pushBody?: string;
}

export const NEBO_FEED_START_DATE = '2026-12-01';

const MAX_POSTS_PER_DAY = 3;
const DEFAULT_RECENT_DAYS = 14;
const MSK_OFFSET_MS = 3 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const PUBLIC_IMAGE_PREFIX = '/assets/nebo-feed/';
const DEFAULT_TIME_SLOTS = ['09:00', '13:00', '18:00'] as const;

export function normalizeNeboFeedLanguage(value: unknown): NeboFeedLanguage {
  const candidate = Array.isArray(value) ? value[0] : value;
  if (typeof candidate !== 'string') return 'ru';
  const normalized = candidate.trim().toLowerCase().split(/[-_,\s;]/)[0];
  if (normalized === 'en') return 'en';
  if (normalized === 'es') return 'es';
  return 'ru';
}

const CATEGORY_EMOJI_MAP: Record<string, string> = {
  // RU
  'Сезон': '🍂',
  'Луна и небо': '🌙',
  'Небо': '🌙',
  'Любопытное': '💡',
  'Традиции': '🏮',
  'Астрологический календарь': '✨',
  'Астрофакт': '✨',
  'Астроновости': '🔥',
  'Добрые события': '💛',
  'Наука': '🔭',
  'Культура': '🎭',
  'Природа': '🌿',
  'Космос': '🌌',
  'Уют': '☕',
  'История': '📜',
  'Отношения': '💞',
  'Памятная дата': '🕯️',
  'Мир': '🌍',
  'Праздник дня': '🎉',
  'Денежные приметы': '🪙',
  'Приметы': '🪙',
  'Зодиак': '♈',
  'Нумерология': '🔢',
  'Редакция': '✨',
  // EN
  'Season': '🍂',
  'Moon & Sky': '🌙',
  'Sky': '🌙',
  'Curious': '💡',
  'Traditions': '🏮',
  'Astro Calendar': '✨',
  'Astro Fact': '✨',
  'Astro News': '🔥',
  'Good Vibes': '💛',
  'Science': '🔭',
  'Culture': '🎭',
  'Nature': '🌿',
  'Space': '🌌',
  'Cozy': '☕',
  'History': '📜',
  'Relationships': '💞',
  'Memorial Day': '🕯️',
  'World': '🌍',
  'Holiday': '🎉',
  'Money Lore': '🪙',
  'Signs & Lore': '🪙',
  'Zodiac': '♈',
  'Numerology': '🔢',
  'Editorial': '✨',
  // ES
  'Temporada': '🍂',
  'Luna y cielo': '🌙',
  'Cielo': '🌙',
  'Curiosidades': '💡',
  'Tradiciones': '🏮',
  'Calendario astro': '✨',
  'Dato astro': '✨',
  'Astronoticias': '🔥',
  'Buenas fechas': '💛',
  'Ciencia': '🔭',
  'Cultura': '🎭',
  'Naturaleza': '🌿',
  'Espacio': '🌌',
  'Bienestar': '☕',
  'Historia': '📜',
  'Relaciones': '💞',
  'Fecha memorable': '🕯️',
  'Mundo': '🌍',
  'Celebración': '🎉',
  'Señales de dinero': '🪙',
  'Señales': '🪙',
  'Zodiaco': '♈',
  'Numerología': '🔢',
  'Redacción': '✨',
};

const CATEGORY_CTA_MAP: Record<string, NeboFeedCtaScreen> = {
  // RU
  'Луна и небо': 'moon',
  'Небо': 'moon',
  'Космос': 'moon',
  'Отношения': 'pair',
  'Астрологический календарь': 'today',
  'Астрофакт': 'today',
  'Астроновости': 'today',
  // EN
  'Moon & Sky': 'moon',
  'Sky': 'moon',
  'Space': 'moon',
  'Relationships': 'pair',
  'Astro Calendar': 'today',
  'Astro Fact': 'today',
  'Astro News': 'today',
  // ES
  'Luna y cielo': 'moon',
  'Cielo': 'moon',
  'Espacio': 'moon',
  'Relaciones': 'pair',
  'Calendario astro': 'today',
  'Dato astro': 'today',
  'Astronoticias': 'today',
};

const RAW_POSTS_BY_LANG: Record<NeboFeedLanguage, RawFeedPost[]> = {
  ru: Array.isArray(rawPostsData) ? (rawPostsData as RawFeedPost[]) : [],
  en: Array.isArray(rawPostsEnData) ? (rawPostsEnData as RawFeedPost[]) : [],
  es: Array.isArray(rawPostsEsData) ? (rawPostsEsData as RawFeedPost[]) : [],
};

const BASE_SHORTS_RU: RawFeedShort[] = Array.isArray(rawShortsData)
  ? (rawShortsData as RawFeedShort[])
  : [];

const ASTRO_VIRAL_50_EN: RawFeedShort[] = Array.isArray(rawAstroViral50EnData)
  ? (rawAstroViral50EnData as RawFeedShort[])
  : [];

const ASTRO_VIRAL_50_ES: RawFeedShort[] = Array.isArray(rawAstroViral50EsData)
  ? (rawAstroViral50EsData as RawFeedShort[])
  : [];

let cachedAllShortsByLang: Partial<Record<NeboFeedLanguage, RawFeedShort[]>> = {};

function loadOptionalShortsFile(fileName: string): RawFeedShort[] {
  const filePath = path.join(process.cwd(), 'data', fileName);
  try {
    if (!fs.existsSync(filePath)) return [];
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is RawFeedShort =>
        Boolean(item)
        && typeof item === 'object'
        && typeof (item as RawFeedShort).id === 'string'
        && typeof (item as RawFeedShort).title === 'string'
        && typeof (item as RawFeedShort).body === 'string',
    );
  } catch {
    return [];
  }
}

function getRawPosts(lang: NeboFeedLanguage): RawFeedPost[] {
  return RAW_POSTS_BY_LANG[lang] ?? RAW_POSTS_BY_LANG.ru;
}

function getAllShorts(lang: NeboFeedLanguage = 'ru'): RawFeedShort[] {
  const cached = cachedAllShortsByLang[lang];
  if (cached) {
    return cached;
  }

  let sources: RawFeedShort[];
  if (lang === 'en') {
    sources = [...ASTRO_VIRAL_50_EN];
  } else if (lang === 'es') {
    sources = [...ASTRO_VIRAL_50_ES];
  } else {
    sources = [
      ...BASE_SHORTS_RU,
      ...loadOptionalShortsFile('neboFeedViral130.json'),
      ...loadOptionalShortsFile('neboFeedAstroViral50.json'),
    ];
  }

  const merged: RawFeedShort[] = [];
  const seenIds = new Set<string>();
  for (const item of sources) {
    if (!item.id || seenIds.has(item.id)) continue;
    seenIds.add(item.id);
    merged.push(item);
  }
  cachedAllShortsByLang[lang] = merged;
  return merged;
}

let cachedAvailableImages: Set<string> | null = null;

function getAvailableImageFiles(): Set<string> {
  if (cachedAvailableImages) {
    return cachedAvailableImages;
  }
  const dir = path.join(process.cwd(), 'public', 'assets', 'nebo-feed');
  const files = new Set<string>();
  try {
    if (fs.existsSync(dir)) {
      for (const entry of fs.readdirSync(dir)) {
        if (!entry.startsWith('.')) {
          files.add(entry);
        }
      }
    }
  } catch {
    // If filesystem is unreadable, treat as no images available so we never emit broken URLs.
  }
  cachedAvailableImages = files;
  return files;
}

export function getCategoryEmoji(category: string | null | undefined): string {
  if (!category) return '✨';
  return CATEGORY_EMOJI_MAP[category] || '✨';
}

function resolveImageUrl(image: RawFeedPost['image']): string | null {
  const rawPath = typeof image === 'string'
    ? image
    : (image && typeof image.local_path === 'string' ? image.local_path : null);
  if (!rawPath) return null;

  const trimmed = rawPath.trim();
  if (!trimmed) return null;

  const basename = path.posix.basename(trimmed.replace(/\\/g, '/'));
  if (!basename || basename === '.' || basename === '..') return null;

  const available = getAvailableImageFiles();
  if (!available.has(basename)) return null;

  return `${PUBLIC_IMAGE_PREFIX}${basename}`;
}

function normalizeTimeMsk(time: string | null | undefined, fallback: string): string {
  if (typeof time === 'string' && /^\d{2}:\d{2}$/.test(time.trim())) {
    const [hh, mm] = time.trim().split(':').map(Number);
    if (hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59) {
      return time.trim();
    }
  }
  return fallback;
}

function parseTimeToMinutes(timeMsk: string): number {
  const [hh, mm] = timeMsk.split(':').map(Number);
  if (!Number.isFinite(hh) || !Number.isFinite(mm)) return 0;
  return hh * 60 + mm;
}

function parseDateKeyToDayIndex(dateKey: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) return 0;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return Math.floor(Date.UTC(year, month - 1, day) / DAY_MS);
}

function formatDayIndexToDateKey(dayIndex: number): string {
  return new Date(dayIndex * DAY_MS).toISOString().slice(0, 10);
}

function positiveMod(value: number, mod: number): number {
  if (mod <= 0) return 0;
  return ((value % mod) + mod) % mod;
}

function buildPublishedAt(dateKey: string, timeMsk: string): string {
  return `${dateKey}T${timeMsk}:00+03:00`;
}

const MONTH_LABELS: Record<NeboFeedLanguage, readonly string[]> = {
  ru: [
    'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
    'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
  ],
  en: [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ],
  es: [
    'ene', 'feb', 'mar', 'abr', 'may', 'jun',
    'jul', 'ago', 'sep', 'oct', 'nov', 'dic',
  ],
};

const RELATIVE_DAY_LABELS: Record<NeboFeedLanguage, { today: string; yesterday: string }> = {
  ru: { today: 'Сегодня', yesterday: 'Вчера' },
  en: { today: 'Today', yesterday: 'Yesterday' },
  es: { today: 'Hoy', yesterday: 'Ayer' },
};

/**
 * Formats a `YYYY-MM-DD` date key into a localized label (`Today`/`Yesterday` when
 * `todayDateKey` is provided, otherwise a compact localized date such as `Dec 25` or `25 dic`).
 */
export function formatNeboFeedDateLabel(
  dateKey: string,
  lang: NeboFeedLanguage = 'ru',
  todayDateKey?: string,
): string {
  const normalizedLang = normalizeNeboFeedLanguage(lang);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) return dateKey;

  if (todayDateKey && /^\d{4}-\d{2}-\d{2}$/.test(todayDateKey)) {
    const diff = parseDateKeyToDayIndex(todayDateKey) - parseDateKeyToDayIndex(dateKey);
    if (diff === 0) return RELATIVE_DAY_LABELS[normalizedLang].today;
    if (diff === 1) return RELATIVE_DAY_LABELS[normalizedLang].yesterday;
  }

  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const monthLabel = MONTH_LABELS[normalizedLang][monthIdx] || match[2];
  if (normalizedLang === 'en') {
    return `${monthLabel} ${day}`;
  }
  return `${day} ${monthLabel}`;
}

function pickUnusedTimeSlot(usedTimes: Set<string>, preferred?: string | null): string {
  if (preferred) {
    const normalized = normalizeTimeMsk(preferred, '');
    if (normalized && !usedTimes.has(normalized)) {
      usedTimes.add(normalized);
      return normalized;
    }
  }
  for (const slot of DEFAULT_TIME_SLOTS) {
    if (!usedTimes.has(slot)) {
      usedTimes.add(slot);
      return slot;
    }
  }
  // Fallback unique slot if all default slots are taken
  const fallbackSlots = ['11:00', '15:00', '20:00'];
  for (const slot of fallbackSlots) {
    if (!usedTimes.has(slot)) {
      usedTimes.add(slot);
      return slot;
    }
  }
  return '12:00';
}

const DEFAULT_RAW_CATEGORY: Record<NeboFeedLanguage, string> = {
  ru: 'Небо',
  en: 'Sky',
  es: 'Cielo',
};

const DEFAULT_SHORT_CATEGORY: Record<NeboFeedLanguage, string> = {
  ru: 'Настроение',
  en: 'Astro News',
  es: 'Astronoticias',
};

function toNeboFeedPostFromRaw(
  raw: RawFeedPost,
  dateKey: string,
  timeMsk: string,
  isExactDateMatch: boolean,
  lang: NeboFeedLanguage,
): NeboFeedPost {
  const category = (raw.category || DEFAULT_RAW_CATEGORY[lang]).trim();
  const imageUrl = resolveImageUrl(raw.image);
  const emoji = imageUrl ? null : getCategoryEmoji(category);
  const kind: 'event' | 'editorial' = raw.kind === 'editorial' ? 'editorial' : 'event';
  const ctaScreen = CATEGORY_CTA_MAP[category];

  return {
    id: isExactDateMatch ? raw.id : `${raw.id}:${dateKey}`,
    publishedAt: buildPublishedAt(dateKey, timeMsk),
    dateKey,
    timeMsk,
    category,
    title: raw.title,
    body: raw.body,
    imageUrl,
    emoji,
    kind,
    ...(ctaScreen ? { ctaScreen } : {}),
    ...(raw.pushHighlight ? { pushHighlight: true } : {}),
    ...(raw.pushTitle ? { pushTitle: raw.pushTitle } : {}),
    ...(raw.pushBody ? { pushBody: raw.pushBody } : {}),
  };
}

function toNeboFeedPostFromShort(
  short: RawFeedShort,
  dateKey: string,
  timeMsk: string,
  lang: NeboFeedLanguage,
): NeboFeedPost {
  const category = (short.category || DEFAULT_SHORT_CATEGORY[lang]).trim();
  const imageUrl = resolveImageUrl(short.image);
  const emoji = imageUrl ? null : ((short.emoji || '').trim() || getCategoryEmoji(category));
  const ctaScreen = (typeof short.ctaScreen === 'string' && short.ctaScreen.trim())
    ? short.ctaScreen.trim()
    : CATEGORY_CTA_MAP[category];

  return {
    id: `${short.id}:${dateKey}`,
    publishedAt: buildPublishedAt(dateKey, timeMsk),
    dateKey,
    timeMsk,
    category,
    title: short.title,
    body: short.body,
    imageUrl,
    emoji,
    kind: 'short',
    ...(ctaScreen ? { ctaScreen } : {}),
    ...(short.pushHighlight ? { pushHighlight: true } : {}),
    ...(short.pushTitle ? { pushTitle: short.pushTitle } : {}),
    ...(short.pushBody ? { pushBody: short.pushBody } : {}),
  };
}

const NON_FALLBACK_CATEGORIES = new Set([
  // RU
  'Праздник дня',
  'Памятная дата',
  'Сезон',
  'Астрологический календарь',
  // EN
  'Holiday',
  'Memorial Day',
  'Season',
  'Astro Calendar',
  // ES
  'Celebración',
  'Fecha memorable',
  'Temporada',
  'Calendario astro',
]);

const DATED_OR_HOLIDAY_FALLBACK_RE = /(?:^|[^\p{L}])(?:завтра|вчера|сегодня\s+(?:новолун|полнолун|затмен|солнцестоян|равноденств|праздник)\p{L}*|в\s+20\d\d\s+год\p{L}*|8\s+март\p{L}*|23\s+февр\p{L}*|1\s+ма[яй]\p{L}*|9\s+ма[яй]\p{L}*|пасх\p{L}*|рождеств\p{L}*|маслениц\p{L}*|новогодн\p{L}*|с\s+нов\p{L}*\s+год\p{L}*|дн[еёяю]м?\s+(?:кошек|влюблённ\p{L}*|побед\p{L}*|космонавтик\p{L}*|матер\p{L}*|учител\p{L}*|знани\p{L}*|защитник\p{L}*)|tomorrow|yesterday|in\s+20\d\d|christmas|easter|new\s+year|halloween|valentine|mañana|ayer|en\s+20\d\d|navidad|pascua|año\s+nuevo)(?![\p{L}])/iu;

const MONTH_NAME_RES: Record<number, RegExp> = {
  1: /(?:^|[^\p{L}])(?:январ\p{L}*|january|enero)(?![\p{L}])/iu,
  2: /(?:^|[^\p{L}])(?:феврал\p{L}*|february|febrero)(?![\p{L}])/iu,
  3: /(?:^|[^\p{L}])(?:март(?:а|у|е|ом|овск\p{L}*)?|march|marzo)(?![\p{L}])/iu,
  4: /(?:^|[^\p{L}])(?:апрел\p{L}*|april|abril)(?![\p{L}])/iu,
  5: /(?:^|[^\p{L}])(?:ма(?:й|я|ю|е|ем|йск\p{L}*)|mayo)(?![\p{L}])/iu,
  6: /(?:^|[^\p{L}])(?:июн\p{L}*|june|junio)(?![\p{L}])/iu,
  7: /(?:^|[^\p{L}])(?:июл\p{L}*|july|julio)(?![\p{L}])/iu,
  8: /(?:^|[^\p{L}])(?:август\p{L}*|august|agosto)(?![\p{L}])/iu,
  9: /(?:^|[^\p{L}])(?:сентябр\p{L}*|september|septiembre)(?![\p{L}])/iu,
  10: /(?:^|[^\p{L}])(?:октябр\p{L}*|october|octubre)(?![\p{L}])/iu,
  11: /(?:^|[^\p{L}])(?:ноябр\p{L}*|november|noviembre)(?![\p{L}])/iu,
  12: /(?:^|[^\p{L}])(?:декабр\p{L}*|december|diciembre)(?![\p{L}])/iu,
};

const SEASONAL_CUE_RE = /(?:^|[^\p{L}])(?:снег\p{L}*|снеж\p{L}*|ине(?:й|я|ю|ем|е)|мороз\p{L}*|зим(?:а|ы|е|у|ой|н\p{L}*)|мандарин\p{L}*|имбирн\p{L}*\s+пряник\p{L}*|весн(?:а|ы|е|у|ой)|весенн\p{L}*|подснеж\p{L}*|лет(?:о|а|у|ом)|летн\p{L}*|бел\p{L}*\s+ноч\p{L}*|осен(?:ь|и|ью|н\p{L}*)|листопад\p{L}*|snow\p{L}*|frost\p{L}*|winter\p{L}*|tangerine\p{L}*|gingerbread|springtime|snowdrop\p{L}*|summer\p{L}*|white\s+nights|autumn\p{L}*|nieve|nevad\p{L}*|escarcha|invierno|mandarina\p{L}*|primavera\p{L}*|verano|noches\s+blancas|otoño\p{L}*)(?![\p{L}])/iu;

function parseMonthFromDateKey(dateKey: string | null | undefined): number | null {
  if (typeof dateKey !== 'string') return null;
  const match = /^\d{4}-(\d{2})-\d{2}$/.exec(dateKey.trim());
  if (!match) return null;
  const month = Number(match[1]);
  return month >= 1 && month <= 12 ? month : null;
}

function seasonOfMonth(month: number): 'winter' | 'spring' | 'summer' | 'autumn' {
  if (month === 12 || month <= 2) return 'winter';
  if (month <= 5) return 'spring';
  if (month <= 8) return 'summer';
  return 'autumn';
}

function isEligibleFallbackPost(post: RawFeedPost): boolean {
  // Date-bound events and holidays must only appear on their exact date, never as fallback fill.
  if (post.event_date) return false;
  if (post.kind !== 'editorial') return false;
  const category = (post.category || '').trim();
  if (category && NON_FALLBACK_CATEGORIES.has(category)) return false;
  const text = `${post.title}\n${post.body}`;
  if (DATED_OR_HOLIDAY_FALLBACK_RE.test(text)) return false;
  return true;
}

function isSeasonCompatibleFallback(post: RawFeedPost, targetDateKey: string): boolean {
  const targetMonth = parseMonthFromDateKey(targetDateKey);
  if (!targetMonth) return true;
  const text = `${post.title}\n${post.body}`;
  const pubMonth = parseMonthFromDateKey(post.publish_date);

  // Posts naming their own month (e.g. December wishes, July heat, August sunsets) stay in that month.
  if (pubMonth && MONTH_NAME_RES[pubMonth]?.test(text)) {
    return targetMonth === pubMonth;
  }

  // Posts with seasonal cues (snow, frost, spring blossoms, summer heat, autumn leaves) stay in their season.
  const hasMonthName = Object.values(MONTH_NAME_RES).some((re) => re.test(text));
  if (hasMonthName || SEASONAL_CUE_RE.test(text)) {
    if (!pubMonth) return false;
    return seasonOfMonth(targetMonth) === seasonOfMonth(pubMonth);
  }

  return true;
}

// Precompute deterministic fallback pools (evergreen/seasonal editorial posts only, never dated events)
function buildFallbackPools(lang: NeboFeedLanguage): {
  imagePosts: RawFeedPost[];
  allPosts: RawFeedPost[];
  evergreenShorts: RawFeedShort[];
} {
  const eligiblePosts = getRawPosts(lang).filter(isEligibleFallbackPost);
  const imagePosts: RawFeedPost[] = [];
  for (const post of eligiblePosts) {
    if (resolveImageUrl(post.image) !== null) {
      imagePosts.push(post);
    }
  }

  // Deterministic stride permutation so consecutive fallback days feel varied across categories
  const permute = <T,>(items: T[], step: number): T[] => {
    const n = items.length;
    if (n <= 1) return items.slice();
    // Pick a step coprime with n
    let s = step % n;
    if (s <= 0) s = 1;
    const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
    while (gcd(s, n) !== 1) {
      s = (s + 1) % n || 1;
    }
    const out: T[] = [];
    for (let i = 0; i < n; i++) {
      out.push(items[(i * s) % n]);
    }
    return out;
  };

  const evergreenShorts = permute(
    getAllShorts(lang).filter((item) => !item.date),
    11,
  );

  return {
    imagePosts: permute(imagePosts, 37),
    allPosts: permute(eligiblePosts, 53),
    evergreenShorts,
  };
}

let cachedPoolsByLang: Partial<Record<NeboFeedLanguage, ReturnType<typeof buildFallbackPools>>> = {};

function getPools(lang: NeboFeedLanguage) {
  let pools = cachedPoolsByLang[lang];
  if (!pools) {
    pools = buildFallbackPools(lang);
    cachedPoolsByLang[lang] = pools;
  }
  return pools;
}

export function resetNeboFeedCache(): void {
  cachedAvailableImages = null;
  cachedAllShortsByLang = {};
  cachedPoolsByLang = {};
}

function isNearbyDate(rawDate: string | null | undefined, targetDayIndex: number, windowDays = 14): boolean {
  if (!rawDate) return false;
  const rawDayIndex = parseDateKeyToDayIndex(rawDate);
  if (!rawDayIndex) return false;
  return Math.abs(rawDayIndex - targetDayIndex) <= windowDays;
}

/**
 * Deterministically builds 1 to 3 NEBO News Feed posts for a given Moscow date (`YYYY-MM-DD`).
 * If `nowMskMinutes` is provided (minutes since 00:00 MSK), only posts whose `timeMsk`
 * has already passed are returned.
 */
export function getAutoFeedForDate(
  dateKey: string,
  nowMskMinutes?: number,
  lang: NeboFeedLanguage = 'ru',
  avoidImageUrls?: ReadonlySet<string>,
): NeboFeedPost[] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || dateKey < NEBO_FEED_START_DATE) {
    return [];
  }

  const normalizedLang = normalizeNeboFeedLanguage(lang);
  const rawPosts = getRawPosts(normalizedLang);
  const allShorts = getAllShorts(normalizedLang);
  const dayIndex = parseDateKeyToDayIndex(dateKey);
  const mmdd = dateKey.slice(5, 10);
  const { imagePosts, allPosts, evergreenShorts } = getPools(normalizedLang);

  const selected: NeboFeedPost[] = [];
  const usedRawPostIds = new Set<string>();
  const usedShortIds = new Set<string>();
  const usedTimes = new Set<string>();
  const usedImageUrls = new Set<string>(avoidImageUrls ? Array.from(avoidImageUrls) : []);

  // 1. Exact date matches from language-specific base posts
  const exactPosts = rawPosts.filter(
    (p) => p.event_date === dateKey || p.publish_date === dateKey,
  );
  // Prefer exact matches that have verified images first if there are more than MAX_POSTS_PER_DAY
  exactPosts.sort((a, b) => {
    const aHasImg = resolveImageUrl(a.image) ? 1 : 0;
    const bHasImg = resolveImageUrl(b.image) ? 1 : 0;
    if (aHasImg !== bHasImg) return bHasImg - aHasImg;
    return (a.publish_time_msk || '').localeCompare(b.publish_time_msk || '');
  });

  // 2. Exact YYYY-MM-DD or MM-DD matches from language-specific shorts / viral feeds
  const exactShorts = allShorts
    .filter((s) => s.date === dateKey || s.date === mmdd)
    .sort((a, b) => (b.date === dateKey ? 1 : 0) - (a.date === dateKey ? 1 : 0));

  // Add exact posts (leave room for 1 exact holiday/news short if present)
  const maxExactPosts = exactShorts.length > 0 ? MAX_POSTS_PER_DAY - 1 : MAX_POSTS_PER_DAY;
  for (const raw of exactPosts) {
    if (selected.length >= maxExactPosts) break;
    if (usedRawPostIds.has(raw.id)) continue;
    const timeMsk = pickUnusedTimeSlot(usedTimes, raw.publish_time_msk);
    const post = toNeboFeedPostFromRaw(raw, dateKey, timeMsk, true, normalizedLang);
    selected.push(post);
    usedRawPostIds.add(raw.id);
    if (post.imageUrl) usedImageUrls.add(post.imageUrl);
  }

  for (const short of exactShorts) {
    if (selected.length >= MAX_POSTS_PER_DAY) break;
    if (usedShortIds.has(short.id)) continue;
    const timeMsk = pickUnusedTimeSlot(usedTimes, short.timeMsk || '13:00');
    const post = toNeboFeedPostFromShort(short, dateKey, timeMsk, normalizedLang);
    selected.push(post);
    usedShortIds.add(short.id);
    if (post.imageUrl) usedImageUrls.add(post.imageUrl);
  }

  // 3. Deterministic fallback fill when fewer than 2 posts matched the exact date,
  //    plus mixing in 1 evergreen short when available so the feed feels lively and varied.
  const targetCount = positiveMod(dayIndex, 2) === 0 ? 3 : 2;
  const fallbackPool = imagePosts.length > 0 ? imagePosts : allPosts;

  const pickFallbackPost = (slotOffset: number): RawFeedPost | null => {
    if (fallbackPool.length === 0) return null;
    const baseIdx = positiveMod(dayIndex * 2 + slotOffset, fallbackPool.length);
    for (let probe = 0; probe < fallbackPool.length; probe++) {
      const candidate = fallbackPool[(baseIdx + probe) % fallbackPool.length];
      if (usedRawPostIds.has(candidate.id)) continue;
      if (!isSeasonCompatibleFallback(candidate, dateKey)) continue;
      const candidateImg = resolveImageUrl(candidate.image);
      if (candidateImg && usedImageUrls.has(candidateImg)) continue;
      // Avoid picking a post that will appear as an exact date match within +-14 days
      if (
        isNearbyDate(candidate.publish_date, dayIndex, 14)
        || isNearbyDate(candidate.event_date, dayIndex, 14)
      ) {
        continue;
      }
      return candidate;
    }
    // Relax nearby-date constraint if pool is very small, but never allow wrong-season posts or duplicate images
    for (let probe = 0; probe < fallbackPool.length; probe++) {
      const candidate = fallbackPool[(baseIdx + probe) % fallbackPool.length];
      const candidateImg = resolveImageUrl(candidate.image);
      if (candidateImg && usedImageUrls.has(candidateImg)) continue;
      if (!usedRawPostIds.has(candidate.id) && isSeasonCompatibleFallback(candidate, dateKey)) {
        return candidate;
      }
    }
    return null;
  };

  const hasShort = () => selected.some((p) => p.kind === 'short');

  if (selected.length < 2) {
    // Ensure at least one editorial/event post (preferring verified image)
    if (selected.filter((p) => p.kind !== 'short').length === 0) {
      const candidate = pickFallbackPost(0);
      if (candidate) {
        const timeMsk = pickUnusedTimeSlot(usedTimes, '09:00');
        const post = toNeboFeedPostFromRaw(candidate, dateKey, timeMsk, false, normalizedLang);
        selected.push(post);
        usedRawPostIds.add(candidate.id);
        if (post.imageUrl) usedImageUrls.add(post.imageUrl);
      }
    }

    // Mix in 1 evergreen short emoji post if we don't have a short yet
    if (!hasShort() && selected.length < targetCount && evergreenShorts.length > 0) {
      const shortIdx = positiveMod(dayIndex, evergreenShorts.length);
      const short = evergreenShorts[shortIdx];
      if (short && !usedShortIds.has(short.id)) {
        const timeMsk = pickUnusedTimeSlot(usedTimes, '13:00');
        const post = toNeboFeedPostFromShort(short, dateKey, timeMsk, normalizedLang);
        selected.push(post);
        usedShortIds.add(short.id);
        if (post.imageUrl) usedImageUrls.add(post.imageUrl);
      }
    }

    // Fill remaining slot(s) up to targetCount (2 or 3 max)
    let slotOffset = 1;
    while (selected.length < targetCount && selected.length < MAX_POSTS_PER_DAY) {
      const candidate = pickFallbackPost(slotOffset);
      slotOffset += 1;
      if (!candidate) break;
      const timeMsk = pickUnusedTimeSlot(usedTimes, '18:00');
      const post = toNeboFeedPostFromRaw(candidate, dateKey, timeMsk, false, normalizedLang);
      selected.push(post);
      usedRawPostIds.add(candidate.id);
      if (post.imageUrl) usedImageUrls.add(post.imageUrl);
    }
  } else if (selected.length < MAX_POSTS_PER_DAY && !hasShort() && targetCount === 3 && evergreenShorts.length > 0) {
    // When 2 exact posts exist on even days, add 1 lively short emoji post (total 3 max)
    const shortIdx = positiveMod(dayIndex, evergreenShorts.length);
    const short = evergreenShorts[shortIdx];
    if (short && !usedShortIds.has(short.id)) {
      const timeMsk = pickUnusedTimeSlot(usedTimes, '13:00');
      const post = toNeboFeedPostFromShort(short, dateKey, timeMsk, normalizedLang);
      selected.push(post);
      usedShortIds.add(short.id);
      if (post.imageUrl) usedImageUrls.add(post.imageUrl);
    }
  }

  // Filter by Moscow time for today when nowMskMinutes is provided
  const filtered = typeof nowMskMinutes === 'number' && Number.isFinite(nowMskMinutes)
    ? selected.filter((post) => parseTimeToMinutes(post.timeMsk) <= nowMskMinutes)
    : selected;

  // Sort newest first within the day
  return filtered
    .slice(0, MAX_POSTS_PER_DAY)
    .sort((a, b) => parseTimeToMinutes(b.timeMsk) - parseTimeToMinutes(a.timeMsk));
}

/**
 * Returns the recent automatic NEBO News Feed for the last `days` Moscow calendar days (default 14),
 * ordered newest first. Today only includes posts whose `timeMsk` has already passed.
 */
export function getRecentAutoFeed(
  days = DEFAULT_RECENT_DAYS,
  now: Date = new Date(),
  lang: NeboFeedLanguage = 'ru',
): NeboFeedPost[] {
  const normalizedLang = normalizeNeboFeedLanguage(lang);
  const safeDays = Math.max(1, Math.min(60, Math.floor(days) || DEFAULT_RECENT_DAYS));
  const mskNow = new Date(now.getTime() + MSK_OFFSET_MS);
  const todayDateKey = mskNow.toISOString().slice(0, 10);
  const todayDayIndex = parseDateKeyToDayIndex(todayDateKey);
  const nowMskMinutes = mskNow.getUTCHours() * 60 + mskNow.getUTCMinutes();

  const feed: NeboFeedPost[] = [];
  const seenBaseIds = new Set<string>();
  const seenImageUrls = new Set<string>();

  for (let offset = 0; offset < safeDays; offset += 1) {
    const dateKey = formatDayIndexToDateKey(todayDayIndex - offset);
    if (dateKey < NEBO_FEED_START_DATE) {
      break;
    }
    const dayPosts = offset === 0
      ? getAutoFeedForDate(dateKey, nowMskMinutes, normalizedLang, seenImageUrls)
      : getAutoFeedForDate(dateKey, undefined, normalizedLang, seenImageUrls);

    for (const post of dayPosts) {
      const baseId = post.id.split(':')[0];
      if (seenBaseIds.has(baseId)) continue;
      seenBaseIds.add(baseId);
      if (post.imageUrl) seenImageUrls.add(post.imageUrl);
      feed.push(post);
    }
  }

  return feed;
}

/**
 * Language-aware entry point for loading the NEBO feed (`ru` | `en` | `es`).
 */
export function getNeboFeed(options: GetNeboFeedOptions = {}): NeboFeedPost[] {
  const lang = normalizeNeboFeedLanguage(options.lang);
  if (typeof options.dateKey === 'string' && options.dateKey.trim()) {
    return getAutoFeedForDate(options.dateKey.trim(), options.nowMskMinutes, lang);
  }
  return getRecentAutoFeed(options.days ?? DEFAULT_RECENT_DAYS, options.now ?? new Date(), lang);
}
