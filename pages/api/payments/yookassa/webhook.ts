import type { NextApiRequest, NextApiResponse } from 'next';
import {
  isYooKassaConfigured,
  reconcileYooKassaPayment,
  YooKassaPaymentError,
} from '../../../../lib/yookassaPayments';

export const config = { api: { bodyParser: { sizeLimit: '64kb' } } };

function extractWebhookPaymentId(body: any): string {
  const event = String(body?.event || '').trim().toLowerCase();
  if (event === 'refund.succeeded' && body?.object?.payment_id) {
    return String(body.object.payment_id).trim();
  }
  if (body?.object?.id) {
    return String(body.object.id).trim();
  }
  return '';
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  if (!isYooKassaConfigured()) {
    return res.status(503).json({ error: 'YOOKASSA_NOT_CONFIGURED' });
  }
  const paymentId = extractWebhookPaymentId(req.body);
  if (!paymentId) {
    return res.status(400).json({ error: 'YOOKASSA_PAYMENT_ID_REQUIRED' });
  }
  try {
    // Always re-verify the payment directly via YooKassa GET /v3/payments/{id}.
    const result = await reconcileYooKassaPayment(paymentId);
    return res.status(200).json({ ok: true, ...result });
  } catch (error: any) {
    if (error instanceof YooKassaPaymentError) {
      const status = error.httpStatus === 422 || error.httpStatus === 404 ? 400 : 503;
      return res.status(status).json({ error: error.code });
    }
    return res.status(503).json({ error: 'YOOKASSA_WEBHOOK_FAILED' });
  }
}
