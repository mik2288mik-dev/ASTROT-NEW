import type { NextApiRequest, NextApiResponse } from 'next';
import { requireAdminPermission } from '../../../lib/admin/rbac';
import { assertFeedViewsOwner, feedCommunityError, listAdminFeedViews } from '../../../lib/neboFeedCommunity';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  }
  try {
    const admin = await requireAdminPermission(req, 'analytics.view');
    await assertFeedViewsOwner(admin);
    return res.status(200).json({ posts: await listAdminFeedViews() });
  } catch (error) {
    return feedCommunityError(res, error);
  }
}
