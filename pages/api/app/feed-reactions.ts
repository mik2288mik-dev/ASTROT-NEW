import type { NextApiRequest, NextApiResponse } from 'next';
import { requireAppUser } from '../../../lib/auth/appAuth';
import { consumeAuthRateLimit } from '../../../lib/auth/authRateLimit';
import {
  assertPublishedFeedPost,
  feedCommunityError,
  parseFeedPostId,
  parseFeedReactionEmoji,
  requireFeedJson,
  setFeedReaction,
} from '../../../lib/neboFeedCommunity';

export const config = { api: { bodyParser: { sizeLimit: '4kb' } } };

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  }
  try {
    requireFeedJson(req);
    const auth = await requireAppUser(req, { allowGuest: true });
    await consumeAuthRateLimit({
      scope: 'nebo-feed-reaction',
      key: auth.userId,
      maxAttempts: 60,
      windowMs: 10 * 60 * 1000,
    });
    const postId = parseFeedPostId(req.body?.postId);
    await assertPublishedFeedPost(postId);
    const emoji = parseFeedReactionEmoji(req.body?.emoji);
    const result = await setFeedReaction(postId, auth.userId, emoji);
    return res.status(200).json({ postId, ...result });
  } catch (error) {
    return feedCommunityError(res, error);
  }
}
