import type { NextApiRequest, NextApiResponse } from 'next';
import { getSpaceWeather } from '../../../lib/spaceWeather';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const data = await getSpaceWeather(req.query.refresh === '1');
    res.setHeader('Cache-Control', 'public, max-age=1800, stale-while-revalidate=3600');
    return res.status(200).json(data);
  } catch {
    return res.status(500).json({ error: 'Failed to load space weather' });
  }
}
