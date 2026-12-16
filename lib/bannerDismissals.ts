import type { HomeCard, PublishedHomeCard } from './homeCards';

const STORAGE_KEY = 'nebo_home_banner_dismiss_v1';
const DAY_MS = 86_400_000;
const MOSCOW_OFFSET_MS = 3 * 3_600_000;
const MUTE_DURATION_MS = 30 * DAY_MS;

export type BannerDismissEntry = {
  count: number;
  hiddenDay: string;
  mutedUntil: number;
};

type DismissStore = Record<string, BannerDismissEntry>;

export function moscowDayKey(now = Date.now()): string {
  return new Date(now + MOSCOW_OFFSET_MS).toISOString().slice(0, 10);
}

export function bannerDismissKey(card: HomeCard | PublishedHomeCard): string {
  if (card.action.kind === 'internal') return `target:${card.action.target}`;
  const id = 'id' in card ? card.id : 0;
  return `ext:${id}:${card.title.slice(0, 24)}`;
}

let memoryStore: DismissStore = {};

function readStore(): DismissStore {
  if (typeof window === 'undefined' || !window.localStorage) return { ...memoryStore };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function writeStore(store: DismissStore): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    memoryStore = { ...store };
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors.
  }
}

export function isBannerMutedForMonth(card: HomeCard | PublishedHomeCard, now = Date.now()): boolean {
  const entry = readStore()[bannerDismissKey(card)];
  return Boolean(entry && entry.mutedUntil > now);
}

export function isBannerHiddenToday(card: HomeCard | PublishedHomeCard, now = Date.now()): boolean {
  const entry = readStore()[bannerDismissKey(card)];
  if (!entry) return false;
  if (entry.mutedUntil > now) return true;
  return entry.hiddenDay === moscowDayKey(now);
}

/**
 * Records a user click on the banner close "x" button:
 * - 1st close: hides this banner for the rest of today.
 * - 2nd close on the same banner: mutes this banner for 30 days.
 */
export function recordBannerDismiss(card: HomeCard | PublishedHomeCard, now = Date.now()): { mutedForMonth: boolean; count: number } {
  const key = bannerDismissKey(card);
  const store = readStore();
  const prev = store[key];
  const prevCount = prev && prev.mutedUntil <= now ? Number(prev.count || 0) : 0;
  const nextCount = prevCount + 1;
  const mutedForMonth = nextCount >= 2;
  store[key] = {
    count: mutedForMonth ? 0 : nextCount,
    hiddenDay: moscowDayKey(now),
    mutedUntil: mutedForMonth ? now + MUTE_DURATION_MS : 0,
  };
  writeStore(store);
  return { mutedForMonth, count: nextCount };
}
