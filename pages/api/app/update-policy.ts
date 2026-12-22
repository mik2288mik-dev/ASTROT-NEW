import type { NextApiRequest, NextApiResponse } from 'next';
import { getAndroidUpdatePolicy, resolveAndroidLatestRelease } from '../../../lib/androidUpdatePolicy';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  const base = getAndroidUpdatePolicy();
  const latest = await resolveAndroidLatestRelease();
  return res.status(200).json({ ...base, ...latest });
}
