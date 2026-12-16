import fs from 'fs';
import path from 'path';
import rawPostsData from '../data/neboFeedPosts.json';
import rawShortsData from '../data/neboFeedShorts.json';

export type NeboFeedCtaScreen = 'today' | 'moon' | 'pair' | 'mine';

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

const CATEGORY_EMOJI_MAP: Record<string, string> = {
  'Сезон': '🍂',
  'Луна и небо': '🌙',
  'Небо': '🌙',
  'Любопытное': '💡',
  'Традиции': '🏮',
  'Астрологический календарь': '✨',
  'Астрофакт': '✨',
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
};

const CATEGORY_CTA_MAP: Record<string, NeboFeedCtaScreen> = {
  'Луна и небо': 'moon',
  'Небо': 'moon',
  'Космос': 'moon',
  'Отношения': 'pair',
  'Астрологический календарь': 'today',
  'Астрофакт': 'today',
};

const RAW_POSTS: RawFeedPost[] = Array.isArray(rawPostsData)
  ? (rawPostsData as RawFeedPost[])
  : [];

const BASE_SHORTS: RawFeedShort[] = Array.isArray(rawShortsData)
  ? (rawShortsData as RawFeedShort[])
  : [];

let cachedAllShorts: RawFeedShort[] | null = null;

function loadOptionalViralShorts(): RawFeedShort[] {
  const viralPath = path.join(process.cwd(), 'data', 'neboFeedViral130.json');
  try {
    if (!fs.existsSync(viralPath)) return [];
    const parsed = JSON.parse(fs.readFileSync(viralPath, 'utf8'));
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

function getAllShorts(): RawFeedShort[] {
  if (cachedAllShorts) {
    return cachedAllShorts;
  }
  const merged: RawFeedShort[] = [];
  const seenIds = new Set<string>();
  for (const item of [...BASE_SHORTS, ...loadOptionalViralShorts()]) {
    if (!item.id || seenIds.has(item.id)) continue;
    seenIds.add(item.id);
    merged.push(item);
  }
  cachedAllShorts = merged;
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

function toNeboFeedPostFromRaw(
  raw: RawFeedPost,
  dateKey: string,
  timeMsk: string,
  isExactDateMatch: boolean,
): NeboFeedPost {
  const category = (raw.category || 'Небо').trim();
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
): NeboFeedPost {
  const category = (short.category || 'Настроение').trim();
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

// Precompute deterministic fallback pools (preferring posts with verified local images)
function buildFallbackPools(): {
  imagePosts: RawFeedPost[];
  allPosts: RawFeedPost[];
  evergreenShorts: RawFeedShort[];
} {
  const imagePosts: RawFeedPost[] = [];
  for (const post of RAW_POSTS) {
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
    getAllShorts().filter((item) => !item.date),
    11,
  );

  return {
    imagePosts: permute(imagePosts, 37),
    allPosts: permute(RAW_POSTS, 53),
    evergreenShorts,
  };
}

let cachedPools: ReturnType<typeof buildFallbackPools> | null = null;

function getPools() {
  if (!cachedPools) {
    cachedPools = buildFallbackPools();
  }
  return cachedPools;
}

export function resetNeboFeedCache(): void {
  cachedAvailableImages = null;
  cachedAllShorts = null;
  cachedPools = null;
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
export function getAutoFeedForDate(dateKey: string, nowMskMinutes?: number): NeboFeedPost[] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || dateKey < NEBO_FEED_START_DATE) {
    return [];
  }

  const dayIndex = parseDateKeyToDayIndex(dateKey);
  const mmdd = dateKey.slice(5, 10);
  const { imagePosts, allPosts, evergreenShorts } = getPools();

  const selected: NeboFeedPost[] = [];
  const usedRawPostIds = new Set<string>();
  const usedShortIds = new Set<string>();
  const usedTimes = new Set<string>();

  // 1. Exact date matches from neboFeedPosts.json
  const exactPosts = RAW_POSTS.filter(
    (p) => p.event_date === dateKey || p.publish_date === dateKey,
  );
  // Prefer exact matches that have verified images first if there are more than MAX_POSTS_PER_DAY
  exactPosts.sort((a, b) => {
    const aHasImg = resolveImageUrl(a.image) ? 1 : 0;
    const bHasImg = resolveImageUrl(b.image) ? 1 : 0;
    if (aHasImg !== bHasImg) return bHasImg - aHasImg;
    return (a.publish_time_msk || '').localeCompare(b.publish_time_msk || '');
  });

  // 2. Exact MM-DD holiday matches from neboFeedShorts.json (+ optional neboFeedViral130.json)
  const exactShorts = getAllShorts().filter((s) => s.date === mmdd);

  // Add exact posts (leave room for 1 exact holiday short if present)
  const maxExactPosts = exactShorts.length > 0 ? MAX_POSTS_PER_DAY - 1 : MAX_POSTS_PER_DAY;
  for (const raw of exactPosts) {
    if (selected.length >= maxExactPosts) break;
    if (usedRawPostIds.has(raw.id)) continue;
    const timeMsk = pickUnusedTimeSlot(usedTimes, raw.publish_time_msk);
    selected.push(toNeboFeedPostFromRaw(raw, dateKey, timeMsk, true));
    usedRawPostIds.add(raw.id);
  }

  for (const short of exactShorts) {
    if (selected.length >= MAX_POSTS_PER_DAY) break;
    if (usedShortIds.has(short.id)) continue;
    const timeMsk = pickUnusedTimeSlot(usedTimes, '13:00');
    selected.push(toNeboFeedPostFromShort(short, dateKey, timeMsk));
    usedShortIds.add(short.id);
  }

  // 3. Deterministic fallback fill when fewer than 2 posts matched the exact date,
  //    plus mixing in 1 evergreen short so the feed feels lively and varied.
  const targetCount = positiveMod(dayIndex, 2) === 0 ? 3 : 2;
  const fallbackPool = imagePosts.length > 0 ? imagePosts : allPosts;

  const pickFallbackPost = (slotOffset: number): RawFeedPost | null => {
    if (fallbackPool.length === 0) return null;
    const baseIdx = positiveMod(dayIndex * 2 + slotOffset, fallbackPool.length);
    for (let probe = 0; probe < fallbackPool.length; probe++) {
      const candidate = fallbackPool[(baseIdx + probe) % fallbackPool.length];
      if (usedRawPostIds.has(candidate.id)) continue;
      // Avoid picking a post that will appear as an exact date match within +-14 days
      if (
        isNearbyDate(candidate.publish_date, dayIndex, 14)
        || isNearbyDate(candidate.event_date, dayIndex, 14)
      ) {
        continue;
      }
      return candidate;
    }
    // Relax nearby-date constraint if pool is very small
    for (let probe = 0; probe < fallbackPool.length; probe++) {
      const candidate = fallbackPool[(baseIdx + probe) % fallbackPool.length];
      if (!usedRawPostIds.has(candidate.id)) return candidate;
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
        selected.push(toNeboFeedPostFromRaw(candidate, dateKey, timeMsk, false));
        usedRawPostIds.add(candidate.id);
      }
    }

    // Mix in 1 evergreen short emoji post if we don't have a short yet
    if (!hasShort() && selected.length < targetCount && evergreenShorts.length > 0) {
      const shortIdx = positiveMod(dayIndex, evergreenShorts.length);
      const short = evergreenShorts[shortIdx];
      if (short && !usedShortIds.has(short.id)) {
        const timeMsk = pickUnusedTimeSlot(usedTimes, '13:00');
        selected.push(toNeboFeedPostFromShort(short, dateKey, timeMsk));
        usedShortIds.add(short.id);
      }
    }

    // Fill remaining slot(s) up to targetCount (2 or 3 max)
    let slotOffset = 1;
    while (selected.length < targetCount && selected.length < MAX_POSTS_PER_DAY) {
      const candidate = pickFallbackPost(slotOffset);
      slotOffset += 1;
      if (!candidate) break;
      const timeMsk = pickUnusedTimeSlot(usedTimes, '18:00');
      selected.push(toNeboFeedPostFromRaw(candidate, dateKey, timeMsk, false));
      usedRawPostIds.add(candidate.id);
    }
  } else if (selected.length < MAX_POSTS_PER_DAY && !hasShort() && targetCount === 3 && evergreenShorts.length > 0) {
    // When 2 exact posts exist on even days, add 1 lively short emoji post (total 3 max)
    const shortIdx = positiveMod(dayIndex, evergreenShorts.length);
    const short = evergreenShorts[shortIdx];
    if (short && !usedShortIds.has(short.id)) {
      const timeMsk = pickUnusedTimeSlot(usedTimes, '13:00');
      selected.push(toNeboFeedPostFromShort(short, dateKey, timeMsk));
      usedShortIds.add(short.id);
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
export function getRecentAutoFeed(days = DEFAULT_RECENT_DAYS, now: Date = new Date()): NeboFeedPost[] {
  const safeDays = Math.max(1, Math.min(60, Math.floor(days) || DEFAULT_RECENT_DAYS));
  const mskNow = new Date(now.getTime() + MSK_OFFSET_MS);
  const todayDateKey = mskNow.toISOString().slice(0, 10);
  const todayDayIndex = parseDateKeyToDayIndex(todayDateKey);
  const nowMskMinutes = mskNow.getUTCHours() * 60 + mskNow.getUTCMinutes();

  const feed: NeboFeedPost[] = [];
  const seenBaseIds = new Set<string>();

  for (let offset = 0; offset < safeDays; offset += 1) {
    const dateKey = formatDayIndexToDateKey(todayDayIndex - offset);
    if (dateKey < NEBO_FEED_START_DATE) {
      break;
    }
    const dayPosts = offset === 0
      ? getAutoFeedForDate(dateKey, nowMskMinutes)
      : getAutoFeedForDate(dateKey);

    for (const post of dayPosts) {
      const baseId = post.id.split(':')[0];
      if (seenBaseIds.has(baseId)) continue;
      seenBaseIds.add(baseId);
      feed.push(post);
    }
  }

  return feed;
}
