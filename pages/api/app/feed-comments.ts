import type { NextApiRequest, NextApiResponse } from 'next';
import { AdminAuthError } from '../../../lib/adminAuth';
import { requireAppUser } from '../../../lib/auth/appAuth';
import { consumeAuthRateLimit } from '../../../lib/auth/authRateLimit';
import {
  assertPublishedFeedPost, createFeedComment, feedCommunityError,
  listFeedComments, normalizeFeedComment, parseFeedPostId, requireFeedJson,
} from '../../../lib/neboFeedCommunity';

export const config = { api: { bodyParser: { sizeLimit: '8kb' } } };

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  }
  try {
    if (req.method === 'GET') {
      const postId = parseFeedPostId(req.query.postId);
      await assertPublishedFeedPost(postId);
      return res.status(200).json(await listFeedComments(postId));
    }
    requireFeedJson(req);
    const auth = await requireAppUser(req, { allowGuest: true });
    if (auth.isGuest) throw new AdminAuthError(403, 'SIGN_IN_REQUIRED', 'A signed account is required');
    await consumeAuthRateLimit({
      scope: 'nebo-feed-comment', key: auth.userId, maxAttempts: 6, windowMs: 10 * 60 * 1000,
    });
    const postId = parseFeedPostId(req.body?.postId);
    await assertPublishedFeedPost(postId);
    const body = normalizeFeedComment(req.body?.text);
    const comment = await createFeedComment(postId, auth.userId, body);
    return res.status(201).json({ comment });
  } catch (error) {
    return feedCommunityError(res, error);
  }
}
