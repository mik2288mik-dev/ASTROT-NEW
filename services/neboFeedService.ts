import type { NeboFeedPost, NeboFeedCtaScreen } from '../lib/neboFeed';
import { buildClientLocalizedNeboFeed } from '../lib/neboFeedClientFallback';
import { getUiLanguage, type UiLanguage } from '../lib/i18n';
import { apiFetch, apiUrl } from './apiClient';
import { getTelegramInitDataHeaders } from './sessionService';

export type { NeboFeedPost, NeboFeedCtaScreen };

export type FeedComment = { id: string; name: string; text: string; createdAt: string };
export type FeedReactionState = { reactionCounts: Record<string, number>; myReaction: string | null };

export async function saveFeedReaction(postId: string, emoji: string | null): Promise<FeedReactionState> {
  const response = await apiFetch('/api/app/feed-reactions', {
    method: 'POST',
    headers: { ...getTelegramInitDataHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ postId, emoji }),
  }, 8000);
  if (!response.ok) throw new Error('FEED_REACTION_' + response.status);
  const data = await response.json();
  if (!data || typeof data.reactionCounts !== 'object') throw new Error('FEED_REACTION_UNAVAILABLE');
  cachedFeed = null;
  return {
    reactionCounts: data.reactionCounts as Record<string, number>,
    myReaction: typeof data.myReaction === 'string' && data.myReaction ? data.myReaction : null,
  };
}

export async function loadFeedComments(postId: string): Promise<{ comments: FeedComment[]; total?: number }> {
  const response = await apiFetch('/api/app/feed-comments?postId=' + encodeURIComponent(postId), {
    headers: getTelegramInitDataHeaders(),
    cache: 'no-store',
  }, 8000);
  if (!response.ok) throw new Error('FEED_COMMENTS_UNAVAILABLE');
  const data = await response.json();
  if (!Array.isArray(data.comments)) throw new Error('FEED_COMMENTS_UNAVAILABLE');
  return data;
}

export async function publishFeedComment(postId: string, text: string): Promise<FeedComment> {
  const response = await apiFetch('/api/app/feed-comments', {
    method: 'POST',
    headers: { ...getTelegramInitDataHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ postId, text }),
  }, 8000);
  if (!response.ok) throw new Error('FEED_COMMENT_' + response.status);
  const data = await response.json();
  if (!data.comment?.id) throw new Error('FEED_COMMENT_UNAVAILABLE');
  cachedFeed = null;
  return data.comment;
}

export async function recordFeedView(postId: string): Promise<boolean> {
  const response = await apiFetch('/api/app/feed-view', {
    method: 'POST',
    headers: { ...getTelegramInitDataHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ postId }),
  }, 8000);
  return response.status === 204;
}

export const feedCommunity = {
  loadComments: loadFeedComments,
  publishComment: publishFeedComment,
  saveReaction: saveFeedReaction,
  recordView: recordFeedView,
};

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

const CYRILLIC_RE = /[А-Яа-яЁё]/;

function hasMostlyCyrillicPosts(posts: readonly NeboFeedPost[]): boolean {
  if (posts.length === 0) return true;
  let cyr = 0;
  const sample = posts.slice(0, 6);
  for (const post of sample) {
    if (CYRILLIC_RE.test(post.title) || CYRILLIC_RE.test(post.body)) cyr += 1;
  }
  return cyr > 0;
}

let cachedFeed: { key: string; posts: NeboFeedPost[]; expiresAt: number } | null = null;
let inFlightFeed: { key: string; promise: Promise<NeboFeedPost[]> } | null = null;

export async function loadNeboFeed(days = 14, langOverride?: UiLanguage): Promise<NeboFeedPost[]> {
  const safeDays = Math.min(30, Math.max(1, Math.floor(days) || 14));
  const lang: UiLanguage = langOverride ?? getUiLanguage();
  const cacheKey = `${safeDays}:${lang}`;
  const now = Date.now();
  if (cachedFeed && cachedFeed.key === cacheKey && cachedFeed.expiresAt > now) {
    return cachedFeed.posts;
  }
  if (inFlightFeed && inFlightFeed.key === cacheKey) {
    return inFlightFeed.promise;
  }
  const buildLocalFallback = async (): Promise<NeboFeedPost[]> => {
    if (lang === 'ru') return [];
    try {
      const localPosts = await buildClientLocalizedNeboFeed(lang, safeDays);
      return localPosts.map((post) => ({
        ...post,
        imageUrl: resolveFeedImageUrl(post.imageUrl),
      }));
    } catch {
      return [];
    }
  };
  let promise: Promise<NeboFeedPost[]> | null = null;
  promise = (async (): Promise<NeboFeedPost[]> => {
    try {
      const query = new URLSearchParams();
      if (safeDays !== 14) query.set('days', String(safeDays));
      if (lang !== 'ru') query.set('lang', lang);
      const qs = query.toString();
      const url = qs ? `/api/app/feed?${qs}` : '/api/app/feed';
      const response = await apiFetch(url, {
        method: 'GET',
        headers: getTelegramInitDataHeaders(),
        cache: 'no-store',
      });
      if (!response.ok) return await buildLocalFallback();
      const payload = (await response.json().catch(() => null)) as {
        posts?: unknown;
      } | null;
      if (!payload || !Array.isArray(payload.posts)) return await buildLocalFallback();
      let posts = payload.posts.filter(isValidFeedPost).map((post) => ({
        ...post,
        imageUrl: resolveFeedImageUrl(post.imageUrl),
      }));
      if (lang !== 'ru' && hasMostlyCyrillicPosts(posts)) {
        const fallback = await buildLocalFallback();
        if (fallback.length > 0) posts = fallback;
      }
      if (posts.length > 0) {
        cachedFeed = { key: cacheKey, posts, expiresAt: Date.now() + 15_000 };
      }
      return posts;
    } catch {
      return await buildLocalFallback();
    } finally {
      if (promise && inFlightFeed?.promise === promise) inFlightFeed = null;
    }
  })();
  inFlightFeed = { key: cacheKey, promise };
  return promise;
}
