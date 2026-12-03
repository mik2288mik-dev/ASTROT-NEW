import type { NextApiRequest, NextApiResponse } from 'next';
import { requireAppUser } from '../../../lib/auth/appAuth';
import { assertPublishedFeedPost, feedCommunityError, parseFeedPostId, recordFeedView, requireFeedJson } from '../../../lib/neboFeedCommunity';

export const config = { api: { bodyParser: { sizeLimit: '2kb' } } };

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  }
  try {
    requireFeedJson(req);
    const auth = await requireAppUser(req, { allowGuest: true });
    const postId = parseFeedPostId(req.body?.postId);
    await assertPublishedFeedPost(postId);
    await recordFeedView(postId, auth.userId);
    return res.status(204).end();
  } catch (error) {
    return feedCommunityError(res, error);
  }
}
