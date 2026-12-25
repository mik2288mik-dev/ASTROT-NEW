import type { NextApiRequest, NextApiResponse } from 'next';
import { requireAppUser } from '../../../../lib/auth/appAuth';
import {
  GooglePlayBillingError,
  verifyGooglePlaySubscription,
} from '../../../../lib/googlePlayBilling';

const TERMINAL_STATUSES = new Map<string, number>([
  ['GOOGLE_PLAY_ACCOUNT_ID_REQUIRED', 422],
  ['GOOGLE_PLAY_PURCHASE_TOKEN_REQUIRED', 422],
  ['GOOGLE_PLAY_PRODUCT_NOT_ALLOWED', 422],
  ['GOOGLE_PLAY_PURCHASE_PRODUCT_MISMATCH', 422],
  ['GOOGLE_PLAY_PURCHASE_ACCOUNT_REQUIRED', 409],
  ['GOOGLE_PLAY_PURCHASE_USER_MISMATCH', 409],
  ['GOOGLE_PLAY_PURCHASE_OWNED_BY_ANOTHER_USER', 409],
  ['GOOGLE_PLAY_PURCHASE_NOT_FOUND', 404],
  ['GOOGLE_PLAY_CONFIGURATION_REQUIRED', 503],
]);

export function googlePlayValidationErrorStatus(error: unknown): number {
  if (error instanceof GooglePlayBillingError) {
    return TERMINAL_STATUSES.get(error.code) || 503;
  }
  const status = Number((error as { status?: unknown } | null)?.status);
  return Number.isInteger(status) && status >= 400 && status <= 599 ? status : 500;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  try {
    const auth = await requireAppUser(req);
    const result = await verifyGooglePlaySubscription({
      userId: String(auth.userId),
      purchaseToken: typeof req.body?.purchaseToken === 'string' ? req.body.purchaseToken : '',
      productId: typeof req.body?.productId === 'string' ? req.body.productId : undefined,
    });
    return res.status(200).json({
      entitlement: result.entitlement,
      status: result.status,
      purchaseActive: result.purchaseActive,
      productId: result.productId,
      orderId: result.orderId,
    });
  } catch (error: any) {
    const known = error instanceof GooglePlayBillingError;
    return res.status(googlePlayValidationErrorStatus(error)).json({
      error: known ? error.code : 'GOOGLE_PLAY_VALIDATION_FAILED',
      message: known ? error.message : 'Google Play subscription validation failed',
    });
  }
}
