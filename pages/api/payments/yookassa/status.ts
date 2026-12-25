import type { NextApiRequest, NextApiResponse } from 'next';
import { requireAppUser } from '../../../../lib/auth/appAuth';
import {
  isYooKassaConfigured,
  reconcileYooKassaPayment,
  YooKassaPaymentError,
} from '../../../../lib/yookassaPayments';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'GET') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  if (!isYooKassaConfigured()) {
    return res.status(503).json({ error: 'YOOKASSA_NOT_CONFIGURED' });
  }
  try {
    const auth = await requireAppUser(req);
    const rawId = Array.isArray(req.query.paymentId) ? req.query.paymentId[0] : req.query.paymentId;
    const paymentId = typeof rawId === 'string' ? rawId.trim() : '';
    if (!paymentId) {
      return res.status(422).json({ error: 'YOOKASSA_PAYMENT_ID_REQUIRED' });
    }
    const result = await reconcileYooKassaPayment(paymentId, {
      expectedUserId: String(auth.userId),
    });
    return res.status(200).json(result);
  } catch (error: any) {
    if (error instanceof YooKassaPaymentError) {
      return res.status(error.httpStatus).json({
        error: error.code,
        message: error.message,
      });
    }
    const status = typeof error?.status === 'number' ? error.status : 500;
    return res.status(status).json({
      error: error?.code || 'YOOKASSA_STATUS_FAILED',
    });
  }
}
