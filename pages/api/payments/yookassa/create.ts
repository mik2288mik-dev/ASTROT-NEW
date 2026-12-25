import type { NextApiRequest, NextApiResponse } from 'next';
import { requireAppUser } from '../../../../lib/auth/appAuth';
import {
  createYooKassaPayment,
  isYooKassaConfigured,
  YooKassaPaymentError,
  type YooKassaPurchaseKind,
} from '../../../../lib/yookassaPayments';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  if (!isYooKassaConfigured()) {
    return res.status(503).json({ error: 'YOOKASSA_NOT_CONFIGURED' });
  }
  try {
    const auth = await requireAppUser(req);
    const kind = String(req.body?.kind || '').trim() as YooKassaPurchaseKind;
    const productId = typeof req.body?.productId === 'string' ? req.body.productId.trim() : '';
    const returnUrl = typeof req.body?.returnUrl === 'string' ? req.body.returnUrl.trim() : undefined;
    const idempotenceKey = typeof req.body?.idempotenceKey === 'string' ? req.body.idempotenceKey.trim() : undefined;
    const customerEmail = typeof req.body?.customerEmail === 'string' ? req.body.customerEmail.trim() : null;
    const customerPhone = typeof req.body?.customerPhone === 'string' ? req.body.customerPhone.trim() : null;

    const payment = await createYooKassaPayment({
      userId: String(auth.userId),
      kind,
      productId,
      returnUrl,
      idempotenceKey,
      customerEmail,
      customerPhone,
    });
    return res.status(200).json(payment);
  } catch (error: any) {
    if (error instanceof YooKassaPaymentError) {
      return res.status(error.httpStatus).json({
        error: error.code,
        message: error.message,
      });
    }
    const status = typeof error?.status === 'number' ? error.status : 500;
    return res.status(status).json({
      error: error?.code || 'YOOKASSA_CREATE_FAILED',
    });
  }
}
