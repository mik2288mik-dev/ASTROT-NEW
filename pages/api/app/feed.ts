import type { NextApiRequest, NextApiResponse } from 'next';
import { requireAppUser } from '../../../lib/auth/appAuth';
import { getRecentAutoFeed, type NeboFeedPost } from '../../../lib/neboFeed';

import { getRecentNeboEditorPosts } from '../../../lib/neboFeedEditor';
import { applyAdminFeedOverrides } from '../../../lib/neboFeedAdmin';

export interface NeboFeedApiResponse {
  posts: NeboFeedPost[];
  generatedAt: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<NeboFeedApiResponse | { error: string }>,
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  }

  // Allow guest & authenticated users; fall back gracefully if session is not yet initialized.
  await requireAppUser(req, { allowGuest: true }).catch(() => null);

  const rawDays = Array.isArray(req.query?.days) ? req.query.days[0] : req.query?.days;
  const parsedDays = rawDays ? Number(rawDays) : 14;
  const days = Number.isFinite(parsedDays) && parsedDays > 0
    ? Math.min(30, Math.max(1, Math.floor(parsedDays)))
    : 14;

  const now = new Date();
  const [editorial, autoMerged] = await Promise.all([
    getRecentNeboEditorPosts(days, now).catch(() => []),
    applyAdminFeedOverrides(getRecentAutoFeed(days, now), days, now).catch(() => getRecentAutoFeed(days, now)),
  ]);
  const posts = [...autoMerged, ...editorial]
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  res.setHeader('Cache-Control', 'private, max-age=60');
  return res.status(200).json({
    posts,
    generatedAt: new Date().toISOString(),
  });
}
