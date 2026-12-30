import type { NextApiRequest, NextApiResponse } from 'next';
import { requireAppUser } from '../../../lib/auth/appAuth';
import {
  formatNeboFeedDateLabel,
  getNeboFeed,
  normalizeNeboFeedLanguage,
  type NeboFeedLanguage,
  type NeboFeedPost,
} from '../../../lib/neboFeed';

import { getRecentNeboEditorPosts } from '../../../lib/neboFeedEditor';
import { applyAdminFeedOverrides } from '../../../lib/neboFeedAdmin';
import { loadFeedCommunitySummary } from '../../../lib/neboFeedCommunity';

export interface NeboFeedApiMeta {
  lang: NeboFeedLanguage;
  todayDateKey: string;
  todayLabel: string;
  dateLabels: Record<string, string>;
}

export interface NeboFeedApiResponse {
  posts: NeboFeedPost[];
  generatedAt: string;
  meta: NeboFeedApiMeta;
}

const CYRILLIC_RE = /[\u0400-\u04FF]/;
const MSK_OFFSET_MS = 3 * 60 * 60 * 1000;

function resolveFeedRequestLanguage(req: NextApiRequest): NeboFeedLanguage {
  const queryLang = Array.isArray(req.query?.lang) ? req.query.lang[0] : req.query?.lang;
  if (typeof queryLang === 'string' && queryLang.trim()) {
    return normalizeNeboFeedLanguage(queryLang);
  }
  const headerLang = req.headers?.['x-nebo-lang'];
  const rawHeader = Array.isArray(headerLang) ? headerLang[0] : headerLang;
  if (typeof rawHeader === 'string' && rawHeader.trim()) {
    return normalizeNeboFeedLanguage(rawHeader);
  }
  return 'ru';
}

function isPostAllowedForLanguage(post: NeboFeedPost, lang: NeboFeedLanguage): boolean {
  if (lang === 'ru') return true;
  // Non-RU feeds only accept DB posts explicitly tagged for the requested language and free of Cyrillic.
  if (post.lang !== lang) return false;
  return !CYRILLIC_RE.test(`${post.category}\n${post.title}\n${post.body}`);
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<NeboFeedApiResponse | { error: string }>,
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  }

  // Allow guest & authenticated users; fall back gracefully if session is not yet initialized.
  const auth = await requireAppUser(req, { allowGuest: true }).catch(() => null);

  const rawDays = Array.isArray(req.query?.days) ? req.query.days[0] : req.query?.days;
  const parsedDays = rawDays ? Number(rawDays) : 14;
  const days = Number.isFinite(parsedDays) && parsedDays > 0
    ? Math.min(30, Math.max(1, Math.floor(parsedDays)))
    : 14;

  const lang = resolveFeedRequestLanguage(req);
  const now = new Date();
  const autoFeed = getNeboFeed({ lang, days, now });

  let posts: NeboFeedPost[];
  if (lang === 'ru') {
    const [editorial, autoMerged] = await Promise.all([
      getRecentNeboEditorPosts(days, now).catch(() => []),
      applyAdminFeedOverrides(autoFeed, days, now).catch(() => autoFeed),
    ]);
    posts = [...autoMerged, ...editorial]
      .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  } else {
    // Keep Russian-only DB editor/admin posts from leaking into EN/ES feeds unless explicitly tagged for that language.
    const [editorialRaw, adminMergedRaw] = await Promise.all([
      getRecentNeboEditorPosts(days, now).catch(() => []),
      applyAdminFeedOverrides([], days, now).catch(() => []),
    ]);
    const localizedDbPosts = [...editorialRaw, ...adminMergedRaw]
      .filter((post) => isPostAllowedForLanguage(post, lang));
    posts = [...autoFeed, ...localizedDbPosts]
      .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  }

  const community = await loadFeedCommunitySummary(
    posts.map((post) => post.id),
    auth?.userId ?? null,
  ).catch(() => new Map());

  const enrichedPosts = posts.map((post) => {
    const stats = community.get(post.id);
    if (!stats) return post;
    return {
      ...post,
      reactionCounts: stats.reactionCounts,
      myReaction: stats.myReaction,
      commentCount: stats.commentCount,
    };
  });

  const mskNow = new Date(now.getTime() + MSK_OFFSET_MS);
  const todayDateKey = mskNow.toISOString().slice(0, 10);
  const dateLabels: Record<string, string> = {};
  for (const post of enrichedPosts) {
    if (post.dateKey && !dateLabels[post.dateKey]) {
      dateLabels[post.dateKey] = formatNeboFeedDateLabel(post.dateKey, lang, todayDateKey);
    }
  }

  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Vary', 'X-NEBO-Lang');
  return res.status(200).json({
    posts: enrichedPosts,
    generatedAt: new Date().toISOString(),
    meta: {
      lang,
      todayDateKey,
      todayLabel: formatNeboFeedDateLabel(todayDateKey, lang),
      dateLabels,
    },
  });
}
