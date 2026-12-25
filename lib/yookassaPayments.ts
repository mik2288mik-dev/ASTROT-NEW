import crypto from 'crypto';
import type { Pool } from 'pg';
import { getPool } from './db';
import {
  ONE_TIME_PRODUCTS,
  isOneTimeProductId,
  type OneTimeProductId,
  type PurchasesSnapshot,
} from './oneTimeProducts';
import {
  applyVerifiedOneTimePurchase,
  OneTimePurchaseError,
} from './oneTimePurchases';
import { PREMIUM_PLANS, type PremiumPlanId } from './premiumPricing';
import { enqueueNeboOpsEvent, wakeNeboOpsDelivery } from './neboOps';
import {
  getPremiumEntitlementState,
  publicPremiumEntitlementSnapshot,
} from './contentArchitecture';
import { queuePersonalForecastPrewarmForUser } from './personalForecastPrewarm';
import type { PremiumEntitlementSnapshot } from '../types';

const YOOKASSA_API_BASE = 'https://api.yookassa.ru/v3';
const DEFAULT_RETURN_URL = 'https://www.tvoi-goroskop.ru/payment-return';
const REQUEST_TIMEOUT_MS = 10_000;
const DAY_MS = 86_400_000;

export type YooKassaPurchaseKind = 'subscription' | 'one_time';
export type YooKassaSubscriptionPlanId = Extract<
  PremiumPlanId,
  'premium_month' | 'premium_quarter' | 'premium_year'
>;

const ALLOWED_SUBSCRIPTION_PLANS = new Set<YooKassaSubscriptionPlanId>([
  'premium_month',
  'premium_quarter',
  'premium_year',
]);

export class YooKassaPaymentError extends Error {
  constructor(
    readonly code: string,
    message = code,
    readonly httpStatus = 500,
  ) {
    super(message);
    this.name = 'YooKassaPaymentError';
  }
}

export const YOOKASSA_SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS yookassa_payments (
    payment_id TEXT PRIMARY KEY,
    idempotence_key TEXT NOT NULL UNIQUE,
    user_id TEXT NOT NULL,
    kind TEXT NOT NULL,
    product_id TEXT NOT NULL,
    amount_rub NUMERIC(10, 2) NOT NULL,
    currency TEXT NOT NULL DEFAULT 'RUB',
    status TEXT NOT NULL,
    confirmation_url TEXT,
    granted_at TIMESTAMPTZ,
    metadata JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
  CREATE INDEX IF NOT EXISTS idx_yookassa_payments_user ON yookassa_payments (user_id, created_at DESC);
`;

let yookassaSchemaReady: Promise<void> | null = null;

export function ensureYooKassaSchema(pool: Pool = getPool()): Promise<void> {
  if (!yookassaSchemaReady) {
    yookassaSchemaReady = pool.query(YOOKASSA_SCHEMA_SQL).then(() => undefined);
    yookassaSchemaReady.catch(() => { yookassaSchemaReady = null; });
  }
  return yookassaSchemaReady;
}

export function resetYooKassaSchemaCache(): void {
  yookassaSchemaReady = null;
}

export function isYooKassaFeatureEnabled(
  value = process.env.GOOGLE_PLAY_RU_YOOKASSA_ENABLED,
): boolean {
  return ['1', 'true', 'yes', 'on'].includes(String(value || '').trim().toLowerCase());
}

function readCredential(name: string): string {
  const value = String(process.env[name] || '').trim();
  if (!value || value.includes('_REQUIRED') || value.includes('[УКАЖИТЕ')) return '';
  return value;
}

export function isYooKassaCredentialsConfigured(): boolean {
  return Boolean(readCredential('YOOKASSA_SHOP_ID') && readCredential('YOOKASSA_SECRET_KEY'));
}

export function isYooKassaConfigured(): boolean {
  return isYooKassaFeatureEnabled() && isYooKassaCredentialsConfigured();
}

export function getYooKassaReturnUrl(): string {
  const configured = String(process.env.YOOKASSA_RETURN_URL || '').trim();
  return configured || DEFAULT_RETURN_URL;
}

function requireYooKassaCredentials(): { shopId: string; secretKey: string } {
  if (!isYooKassaFeatureEnabled()) {
    throw new YooKassaPaymentError('YOOKASSA_NOT_CONFIGURED', 'YooKassa rail is disabled', 503);
  }
  const shopId = readCredential('YOOKASSA_SHOP_ID');
  const secretKey = readCredential('YOOKASSA_SECRET_KEY');
  if (!shopId || !secretKey) {
    throw new YooKassaPaymentError('YOOKASSA_NOT_CONFIGURED', 'YooKassa credentials missing', 503);
  }
  return { shopId, secretKey };
}

function basicAuthHeader(shopId: string, secretKey: string): string {
  return `Basic ${Buffer.from(`${shopId}:${secretKey}`, 'utf8').toString('base64')}`;
}

export type ResolvedYooKassaCatalogItem =
  | {
      kind: 'subscription';
      productId: YooKassaSubscriptionPlanId;
      amountRub: number;
      days: number;
      description: string;
    }
  | {
      kind: 'one_time';
      productId: OneTimeProductId;
      amountRub: number;
      description: string;
    };

export function resolveYooKassaCatalogItem(
  kind: string,
  productId: string,
): ResolvedYooKassaCatalogItem {
  if (kind === 'subscription') {
    if (!ALLOWED_SUBSCRIPTION_PLANS.has(productId as YooKassaSubscriptionPlanId)) {
      throw new YooKassaPaymentError('YOOKASSA_PRODUCT_NOT_ALLOWED', 'Unsupported subscription plan', 422);
    }
    const plan = PREMIUM_PLANS[productId as YooKassaSubscriptionPlanId];
    return {
      kind: 'subscription',
      productId: productId as YooKassaSubscriptionPlanId,
      amountRub: plan.priceRub,
      days: plan.days,
      description: `NEBO ${plan.label}`,
    };
  }
  if (kind === 'one_time') {
    if (!isOneTimeProductId(productId)) {
      throw new YooKassaPaymentError('YOOKASSA_PRODUCT_NOT_ALLOWED', 'Unsupported one-time product', 422);
    }
    const product = ONE_TIME_PRODUCTS[productId];
    return {
      kind: 'one_time',
      productId,
      amountRub: product.priceRub,
      description: `NEBO: ${product.title}`,
    };
  }
  throw new YooKassaPaymentError('YOOKASSA_INVALID_KIND', 'Invalid purchase kind', 422);
}

function build54FzReceipt(
  item: ResolvedYooKassaCatalogItem,
  customer?: { email?: string | null; phone?: string | null },
) {
  const email = String(customer?.email || '').trim();
  const phone = String(customer?.phone || '').replace(/[^\d+]/g, '').trim();
  if (!email && !phone) return undefined;
  const customerObj: Record<string, string> = {};
  if (email) customerObj.email = email;
  if (phone) customerObj.phone = phone;
  return {
    customer: customerObj,
    items: [
      {
        description: item.description.slice(0, 128),
        quantity: '1.00',
        amount: {
          value: item.amountRub.toFixed(2),
          currency: 'RUB',
        },
        vat_code: 1,
        payment_mode: 'full_payment',
        payment_subject: 'service',
      },
    ],
  };
}

export type CreateYooKassaPaymentInput = {
  userId: string;
  kind: YooKassaPurchaseKind;
  productId: string;
  returnUrl?: string;
  idempotenceKey?: string;
  customerEmail?: string | null;
  customerPhone?: string | null;
};

export type CreateYooKassaPaymentResult = {
  paymentId: string;
  status: string;
  confirmationUrl: string;
  amountRub: number;
  currency: 'RUB';
  kind: YooKassaPurchaseKind;
  productId: string;
};

export async function createYooKassaPayment(
  input: CreateYooKassaPaymentInput,
  pool: Pool = getPool(),
): Promise<CreateYooKassaPaymentResult> {
  const { shopId, secretKey } = requireYooKassaCredentials();
  const userId = String(input.userId || '').trim();
  if (!userId) {
    throw new YooKassaPaymentError('YOOKASSA_ACCOUNT_ID_REQUIRED', 'User ID required', 422);
  }
  const item = resolveYooKassaCatalogItem(input.kind, input.productId);
  const idempotenceKey = String(input.idempotenceKey || '').trim() || crypto.randomUUID();
  const returnUrl = String(input.returnUrl || '').trim() || getYooKassaReturnUrl();
  const receipt = build54FzReceipt(item, {
    email: input.customerEmail,
    phone: input.customerPhone,
  });

  const payload = {
    amount: {
      value: item.amountRub.toFixed(2),
      currency: 'RUB',
    },
    capture: true,
    confirmation: {
      type: 'redirect',
      return_url: returnUrl,
    },
    description: item.description.slice(0, 128),
    metadata: {
      userId,
      kind: item.kind,
      productId: item.productId,
    },
    ...(receipt ? { receipt } : {}),
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let apiBody: any;
  try {
    const response = await fetch(`${YOOKASSA_API_BASE}/payments`, {
      method: 'POST',
      headers: {
        Authorization: basicAuthHeader(shopId, secretKey),
        'Idempotence-Key': idempotenceKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    apiBody = await response.json().catch(() => ({}));
    if (!response.ok || !apiBody?.id) {
      throw new YooKassaPaymentError(
        'YOOKASSA_CREATE_FAILED',
        String(apiBody?.description || apiBody?.code || `HTTP_${response.status}`),
        response.status >= 400 && response.status < 500 ? 422 : 502,
      );
    }
  } finally {
    clearTimeout(timer);
  }

  const paymentId = String(apiBody.id).trim();
  const status = String(apiBody.status || 'pending').trim().toLowerCase();
  const confirmationUrl = String(apiBody?.confirmation?.confirmation_url || '').trim();
  if (!confirmationUrl) {
    throw new YooKassaPaymentError('YOOKASSA_CONFIRMATION_URL_MISSING', 'Missing confirmation URL', 502);
  }

  await ensureYooKassaSchema(pool);
  await pool.query(
    `INSERT INTO yookassa_payments (
       payment_id, idempotence_key, user_id, kind, product_id, amount_rub, currency, status, confirmation_url, metadata
     ) VALUES ($1, $2, $3, $4, $5, $6, 'RUB', $7, $8, $9::jsonb)
     ON CONFLICT (payment_id) DO UPDATE
       SET status = EXCLUDED.status,
           confirmation_url = COALESCE(EXCLUDED.confirmation_url, yookassa_payments.confirmation_url),
           updated_at = NOW()`,
    [
      paymentId,
      idempotenceKey,
      userId,
      item.kind,
      item.productId,
      item.amountRub,
      status,
      confirmationUrl,
      JSON.stringify({ userId, kind: item.kind, productId: item.productId }),
    ],
  );

  return {
    paymentId,
    status,
    confirmationUrl,
    amountRub: item.amountRub,
    currency: 'RUB',
    kind: item.kind,
    productId: item.productId,
  };
}

export async function fetchYooKassaPayment(paymentId: string): Promise<any> {
  const { shopId, secretKey } = requireYooKassaCredentials();
  const normalizedId = String(paymentId || '').trim();
  if (!normalizedId || normalizedId.length > 128) {
    throw new YooKassaPaymentError('YOOKASSA_PAYMENT_ID_REQUIRED', 'Payment ID required', 422);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(
      `${YOOKASSA_API_BASE}/payments/${encodeURIComponent(normalizedId)}`,
      {
        method: 'GET',
        headers: {
          Authorization: basicAuthHeader(shopId, secretKey),
        },
        signal: controller.signal,
      },
    );
    const body = await response.json().catch(() => ({}));
    if (!response.ok || !body?.id) {
      throw new YooKassaPaymentError(
        response.status === 404 ? 'YOOKASSA_PAYMENT_NOT_FOUND' : 'YOOKASSA_FETCH_FAILED',
        String(body?.description || `HTTP_${response.status}`),
        response.status === 404 ? 404 : 502,
      );
    }
    return body;
  } finally {
    clearTimeout(timer);
  }
}

export type ReconcileYooKassaResult = {
  paymentId: string;
  status: string;
  paid: boolean;
  refunded: boolean;
  kind: YooKassaPurchaseKind;
  productId: string;
  granted: boolean;
  alreadyApplied: boolean;
  entitlement?: PremiumEntitlementSnapshot;
  snapshot?: PurchasesSnapshot;
  giftCode?: string | null;
};

async function grantYooKassaSubscription(
  input: {
    paymentId: string;
    userId: string;
    planId: YooKassaSubscriptionPlanId;
    days: number;
    amountRub: number;
    sandbox: boolean;
  },
  pool: Pool,
): Promise<{ alreadyApplied: boolean; endsAt: string | null }> {
  await ensureYooKassaSchema(pool);
  const client = await pool.connect();
  let alreadyApplied = false;
  let endsAt: string | null = null;
  let queuedNotification = false;

  try {
    await client.query('BEGIN');
    await client.query(
      'SELECT pg_advisory_xact_lock(hashtextextended($1, 0))',
      [`yookassa:${input.paymentId}`],
    );

    const existing = await client.query(
      `SELECT user_id, granted_at FROM yookassa_payments WHERE payment_id = $1 FOR UPDATE`,
      [input.paymentId],
    );
    if (existing.rows[0]) {
      if (String(existing.rows[0].user_id) !== input.userId) {
        throw new YooKassaPaymentError('YOOKASSA_PAYMENT_USER_MISMATCH', 'Payment belongs to another user', 409);
      }
      if (existing.rows[0].granted_at) {
        alreadyApplied = true;
      }
    } else {
      await client.query(
        `INSERT INTO yookassa_payments (
           payment_id, idempotence_key, user_id, kind, product_id, amount_rub, currency, status, metadata
         ) VALUES ($1, $2, $3, 'subscription', $4, $5, 'RUB', 'succeeded', $6::jsonb)`,
        [
          input.paymentId,
          `webhook:${input.paymentId}`,
          input.userId,
          input.planId,
          input.amountRub,
          JSON.stringify({ userId: input.userId, kind: 'subscription', productId: input.planId }),
        ],
      );
    }

    if (!alreadyApplied) {
      const userRow = await client.query(
        'SELECT premium_until FROM users WHERE id = $1 FOR UPDATE',
        [input.userId],
      );
      if (!userRow.rows[0]) {
        throw new YooKassaPaymentError('USER_NOT_FOUND', 'User not found', 404);
      }
      const existingUntil = userRow.rows[0].premium_until
        ? new Date(userRow.rows[0].premium_until).getTime()
        : 0;
      const base = Math.max(existingUntil, Date.now());
      endsAt = new Date(base + input.days * DAY_MS).toISOString();

      await client.query(
        'UPDATE users SET premium_until = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $1',
        [input.userId, endsAt],
      );
      await client.query(
        `INSERT INTO premium_entitlements (
           user_id, tier_name, status, entitlement_state, source, starts_at, ends_at, metadata
         )
         VALUES ($1, 'premium', 'active', 'paid', 'yookassa', CURRENT_TIMESTAMP, $2, $3::jsonb)
         ON CONFLICT (user_id, tier_name, ends_at, source) DO UPDATE
           SET status = 'active', entitlement_state = 'paid',
               metadata = EXCLUDED.metadata, updated_at = CURRENT_TIMESTAMP`,
        [
          input.userId,
          endsAt,
          JSON.stringify({
            provider: 'yookassa',
            paymentId: input.paymentId,
            productId: input.planId,
            autoRenewing: false,
          }),
        ],
      );
      await client.query(
        `UPDATE yookassa_payments
         SET status = 'succeeded', granted_at = NOW(), updated_at = NOW()
         WHERE payment_id = $1`,
        [input.paymentId],
      );
      await enqueueNeboOpsEvent(client, {
        eventKey: `yookassa:${input.paymentId}:payment_confirmed`,
        eventType: 'payment_confirmed',
        userId: input.userId,
        occurredAt: new Date(),
        payload: {
          provider: 'yookassa',
          paymentId: input.paymentId,
          productId: input.planId,
          amountRub: input.amountRub,
          expiresAt: endsAt,
          sandbox: input.sandbox,
        },
      });
      queuedNotification = true;
    }

    await client.query('COMMIT');
    if (queuedNotification) wakeNeboOpsDelivery();
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }

  return { alreadyApplied, endsAt };
}

async function handleYooKassaRefund(
  paymentId: string,
  userId: string,
  kind: YooKassaPurchaseKind,
  productId: string,
  pool: Pool,
): Promise<void> {
  await ensureYooKassaSchema(pool);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(
      `UPDATE yookassa_payments SET status = 'refunded', updated_at = NOW() WHERE payment_id = $1`,
      [paymentId],
    );
    if (kind === 'subscription') {
      await client.query(
        `UPDATE premium_entitlements
         SET status = 'expired', entitlement_state = 'expired', updated_at = CURRENT_TIMESTAMP
         WHERE user_id = $1 AND source = 'yookassa' AND metadata->>'paymentId' = $2`,
        [userId, paymentId],
      );
    }
    await enqueueNeboOpsEvent(client, {
      eventKey: `yookassa:${paymentId}:payment_refunded`,
      eventType: 'payment_refunded',
      userId,
      occurredAt: new Date(),
      payload: {
        provider: 'yookassa',
        paymentId,
        kind,
        productId,
      },
    });
    await client.query('COMMIT');
    wakeNeboOpsDelivery();
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Always re-verifies payment status directly with the YooKassa API before
 * granting any entitlement. Never trusts unverified webhook payloads.
 */
export async function reconcileYooKassaPayment(
  paymentId: string,
  options: { expectedUserId?: string } = {},
  pool: Pool = getPool(),
): Promise<ReconcileYooKassaResult> {
  const payment = await fetchYooKassaPayment(paymentId);
  const metadata = payment?.metadata && typeof payment.metadata === 'object' ? payment.metadata : {};
  const userId = String(metadata.userId || '').trim();
  const kind = String(metadata.kind || '').trim() as YooKassaPurchaseKind;
  const productId = String(metadata.productId || '').trim();

  if (!userId || !kind || !productId) {
    throw new YooKassaPaymentError('YOOKASSA_PAYMENT_METADATA_MISSING', 'Payment metadata incomplete', 422);
  }
  if (options.expectedUserId && userId !== String(options.expectedUserId).trim()) {
    throw new YooKassaPaymentError('YOOKASSA_PAYMENT_USER_MISMATCH', 'Payment belongs to another user', 403);
  }

  const catalogItem = resolveYooKassaCatalogItem(kind, productId);
  const currency = String(payment?.amount?.currency || '').toUpperCase();
  const paidAmount = Number(payment?.amount?.value);
  if (currency !== 'RUB' || !Number.isFinite(paidAmount) || paidAmount + 0.001 < catalogItem.amountRub) {
    throw new YooKassaPaymentError('YOOKASSA_AMOUNT_MISMATCH', 'Payment amount mismatch', 422);
  }

  const status = String(payment.status || '').trim().toLowerCase();
  const paid = payment.paid === true;
  const refundedValue = Number(payment?.refunded_amount?.value || 0);
  const refunded = Number.isFinite(refundedValue) && refundedValue > 0;

  await ensureYooKassaSchema(pool);

  if (refunded) {
    await handleYooKassaRefund(String(payment.id), userId, catalogItem.kind, catalogItem.productId, pool);
    return {
      paymentId: String(payment.id),
      status: 'refunded',
      paid,
      refunded: true,
      kind: catalogItem.kind,
      productId: catalogItem.productId,
      granted: false,
      alreadyApplied: false,
    };
  }

  if (status !== 'succeeded' || !paid) {
    await pool.query(
      `UPDATE yookassa_payments SET status = $2, updated_at = NOW() WHERE payment_id = $1`,
      [String(payment.id), status || 'pending'],
    );
    return {
      paymentId: String(payment.id),
      status,
      paid,
      refunded: false,
      kind: catalogItem.kind,
      productId: catalogItem.productId,
      granted: false,
      alreadyApplied: false,
    };
  }

  if (catalogItem.kind === 'subscription') {
    const grant = await grantYooKassaSubscription(
      {
        paymentId: String(payment.id),
        userId,
        planId: catalogItem.productId,
        days: catalogItem.days,
        amountRub: catalogItem.amountRub,
        sandbox: Boolean(payment.test),
      },
      pool,
    );
    const entitlement = publicPremiumEntitlementSnapshot(
      await getPremiumEntitlementState(userId),
    );
    if (entitlement.isPremium && !grant.alreadyApplied) {
      queuePersonalForecastPrewarmForUser({
        userId,
        accessTier: 'premium',
        reason: 'premium_activated',
      });
    }
    return {
      paymentId: String(payment.id),
      status: 'succeeded',
      paid: true,
      refunded: false,
      kind: 'subscription',
      productId: catalogItem.productId,
      granted: true,
      alreadyApplied: grant.alreadyApplied,
      entitlement,
    };
  }

  let oneTime;
  try {
    oneTime = await applyVerifiedOneTimePurchase(
      {
        provider: 'yookassa',
        userId,
        productId: catalogItem.productId,
        invoiceId: `yk:${String(payment.id)}`,
        purchaseId: String(payment.id),
        amountKopecks: Math.round(paidAmount * 100),
        sandbox: Boolean(payment.test),
      },
      pool,
    );
  } catch (error) {
    if (error instanceof OneTimePurchaseError && error.code === 'PURCHASE_OWNED_BY_ANOTHER_USER') {
      throw new YooKassaPaymentError('YOOKASSA_PAYMENT_USER_MISMATCH', 'Payment belongs to another user', 409);
    }
    throw error;
  }

  await pool.query(
    `INSERT INTO yookassa_payments (
       payment_id, idempotence_key, user_id, kind, product_id, amount_rub, currency, status, granted_at, metadata
     ) VALUES ($1, $2, $3, 'one_time', $4, $5, 'RUB', 'succeeded', NOW(), $6::jsonb)
     ON CONFLICT (payment_id) DO UPDATE
       SET status = 'succeeded', granted_at = COALESCE(yookassa_payments.granted_at, NOW()), updated_at = NOW()`,
    [
      String(payment.id),
      `reconcile:${String(payment.id)}`,
      userId,
      catalogItem.productId,
      catalogItem.amountRub,
      JSON.stringify({ userId, kind: 'one_time', productId: catalogItem.productId }),
    ],
  );

  if (!oneTime.alreadyApplied) {
    await enqueueNeboOpsEvent(pool, {
      eventKey: `yookassa:${String(payment.id)}:payment_confirmed`,
      eventType: 'payment_confirmed',
      userId,
      occurredAt: new Date(),
      payload: {
        provider: 'yookassa',
        paymentId: String(payment.id),
        productId: catalogItem.productId,
        amountRub: paidAmount,
        sandbox: Boolean(payment.test),
      },
    });
    wakeNeboOpsDelivery();
  }

  return {
    paymentId: String(payment.id),
    status: 'succeeded',
    paid: true,
    refunded: false,
    kind: 'one_time',
    productId: catalogItem.productId,
    granted: true,
    alreadyApplied: oneTime.alreadyApplied,
    snapshot: oneTime.snapshot,
    giftCode: oneTime.giftCode,
  };
}
