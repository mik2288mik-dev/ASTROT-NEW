import type { NextApiRequest, NextApiResponse } from 'next';
import {
  GooglePlayBillingError,
  processGooglePlayRtdn,
} from '../../../../lib/googlePlayBilling';

export const config = { api: { bodyParser: { sizeLimit: '64kb' } } };

function firstHeader(value: string | string[] | undefined): string | null {
  if (Array.isArray(value)) return value[0] || null;
  return typeof value === 'string' ? value : null;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  try {
    const queryToken = Array.isArray(req.query.token)
      ? req.query.token[0]
      : (typeof req.query.token === 'string' ? req.query.token : null);
    const result = await processGooglePlayRtdn(req.body || {}, {
      authorizationHeader: firstHeader(req.headers.authorization),
      queryToken,
    });
    return res.status(200).json({ ok: true, ...result });
  } catch (error: any) {
    if (error instanceof GooglePlayBillingError) {
      if (error.code === 'GOOGLE_PLAY_RTDN_UNAUTHORIZED') {
        return res.status(401).json({ error: error.code });
      }
      if (
        error.code === 'GOOGLE_PLAY_RTDN_INVALID'
        || error.code === 'GOOGLE_PLAY_RTDN_PACKAGE_MISMATCH'
        || error.code === 'GOOGLE_PLAY_PRODUCT_NOT_ALLOWED'
      ) {
        return res.status(400).json({ error: error.code });
      }
      return res.status(503).json({ error: error.code });
    }
    return res.status(503).json({ error: 'GOOGLE_PLAY_RTDN_FAILED' });
  }
}
