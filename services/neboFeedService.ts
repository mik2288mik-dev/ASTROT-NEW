import type { NeboFeedPost, NeboFeedCtaScreen } from '../lib/neboFeed';
import { apiFetch, apiUrl } from './apiClient';
import { getTelegramInitDataHeaders } from './sessionService';

export type { NeboFeedPost, NeboFeedCtaScreen };

const LAST_SEEN_STORAGE_KEY = 'nebo:feed:last-seen-id:v1';

function getStorage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function getLastSeenFeedId(): string | null {
  try {
    const raw = getStorage()?.getItem(LAST_SEEN_STORAGE_KEY);
    return raw && raw.trim() ? raw.trim() : null;
  } catch {
    return null;
  }
}

export function markFeedSeen(latestId: string | null | undefined): void {
  if (!latestId || typeof latestId !== 'string' || !latestId.trim()) return;
  try {
    getStorage()?.setItem(LAST_SEEN_STORAGE_KEY, latestId.trim());
  } catch {
    // localStorage can be unavailable in restricted WebViews; fail silently.
  }
}

export function getUnreadFeedCount(posts: readonly NeboFeedPost[]): number {
  if (!Array.isArray(posts) || posts.length === 0) return 0;
  const lastSeenId = getLastSeenFeedId();
  if (!lastSeenId) return posts.length;

  const seenIndex = posts.findIndex((post) => post.id === lastSeenId);
  if (seenIndex === -1) return posts.length;
  return seenIndex;
}

function isValidFeedPost(value: unknown): value is NeboFeedPost {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === 'string'
    && typeof record.publishedAt === 'string'
    && typeof record.dateKey === 'string'
    && typeof record.timeMsk === 'string'
    && typeof record.category === 'string'
    && typeof record.title === 'string'
    && typeof record.body === 'string'
    && (record.imageUrl === null || typeof record.imageUrl === 'string')
    && (record.emoji === null || typeof record.emoji === 'string')
    && (record.kind === 'event' || record.kind === 'editorial' || record.kind === 'short')
  );
}

const NEBO_FEED_ASSET_PREFIX = '/assets/nebo-feed/';

export function resolveFeedImageUrl(imageUrl: string | null): string | null {
  if (!imageUrl || !imageUrl.startsWith(NEBO_FEED_ASSET_PREFIX)) return imageUrl;
  return apiUrl(imageUrl);
}

export async function loadNeboFeed(days = 14): Promise<NeboFeedPost[]> {
  try {
    const safeDays = Math.min(30, Math.max(1, Math.floor(days) || 14));
    const url = safeDays === 14 ? '/api/app/feed' : `/api/app/feed?days=${safeDays}`;
    const response = await apiFetch(url, {
      method: 'GET',
      headers: getTelegramInitDataHeaders(),
      cache: 'no-store',
    });
    if (!response.ok) return [];
    const payload = (await response.json().catch(() => null)) as {
      posts?: unknown;
    } | null;
    if (!payload || !Array.isArray(payload.posts)) return [];
    return payload.posts.filter(isValidFeedPost).map((post) => ({
      ...post,
      imageUrl: resolveFeedImageUrl(post.imageUrl),
    }));
  } catch {
    return [];
  }
}
