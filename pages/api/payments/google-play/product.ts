import type { NextApiRequest, NextApiResponse } from 'next';
import { requireAppUser } from '../../../../lib/auth/appAuth';
import {
  GooglePlayBillingError,
  verifyGooglePlayOneTimePurchase,
} from '../../../../lib/googlePlayBilling';

const TERMINAL_STATUSES = new Map<string, number>([
  ['GOOGLE_PLAY_ACCOUNT_ID_REQUIRED', 422],
  ['GOOGLE_PLAY_PURCHASE_TOKEN_REQUIRED', 422],
  ['GOOGLE_PLAY_PRODUCT_NOT_ALLOWED', 422],
  ['GOOGLE_PLAY_PURCHASE_CANCELED', 409],
  ['GOOGLE_PLAY_PURCHASE_PENDING', 409],
  ['GOOGLE_PLAY_PURCHASE_NOT_PAID', 409],
  ['GOOGLE_PLAY_PURCHASE_ACCOUNT_REQUIRED', 409],
  ['GOOGLE_PLAY_PURCHASE_USER_MISMATCH', 409],
  ['GOOGLE_PLAY_PURCHASE_OWNED_BY_ANOTHER_USER', 409],
  ['GOOGLE_PLAY_PURCHASE_NOT_FOUND', 404],
  ['GOOGLE_PLAY_CONFIGURATION_REQUIRED', 503],
]);

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  try {
    const auth = await requireAppUser(req);
    const result = await verifyGooglePlayOneTimePurchase({
      userId: String(auth.userId),
      productId: typeof req.body?.productId === 'string' ? req.body.productId : '',
      purchaseToken: typeof req.body?.purchaseToken === 'string' ? req.body.purchaseToken : '',
    });
    return res.status(200).json(result);
  } catch (error: any) {
    if (error instanceof GooglePlayBillingError) {
      return res.status(TERMINAL_STATUSES.get(error.code) || 503).json({
        error: error.code,
        message: error.message,
      });
    }
    const status = typeof error?.status === 'number' ? error.status : 500;
    return res.status(status).json({
      error: error?.code || 'GOOGLE_PLAY_PRODUCT_VALIDATION_FAILED',
    });
  }
}
