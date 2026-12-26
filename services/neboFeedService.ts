import type { NeboFeedPost, NeboFeedCtaScreen } from '../lib/neboFeed';
import { apiFetch, apiUrl } from './apiClient';
import { getTelegramInitDataHeaders } from './sessionService';

export type { NeboFeedPost, NeboFeedCtaScreen };

export type FeedComment = { id: string; name: string; text: string; createdAt: string };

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

let cachedFeed: { days: number; posts: NeboFeedPost[]; expiresAt: number } | null = null;
let inFlightFeed: { days: number; promise: Promise<NeboFeedPost[]> } | null = null;

export async function loadNeboFeed(days = 14): Promise<NeboFeedPost[]> {
  const safeDays = Math.min(30, Math.max(1, Math.floor(days) || 14));
  const now = Date.now();
  if (cachedFeed && cachedFeed.days === safeDays && cachedFeed.expiresAt > now) {
    return cachedFeed.posts;
  }
  if (inFlightFeed && inFlightFeed.days === safeDays) {
    return inFlightFeed.promise;
  }
  let promise: Promise<NeboFeedPost[]> | null = null;
  promise = (async (): Promise<NeboFeedPost[]> => {
    try {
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
      const posts = payload.posts.filter(isValidFeedPost).map((post) => ({
        ...post,
        imageUrl: resolveFeedImageUrl(post.imageUrl),
      }));
      if (posts.length > 0) {
        cachedFeed = { days: safeDays, posts, expiresAt: Date.now() + 15_000 };
      }
      return posts;
    } catch {
      return [];
    } finally {
      if (promise && inFlightFeed?.promise === promise) inFlightFeed = null;
    }
  })();
  inFlightFeed = { days: safeDays, promise };
  return promise;
}
