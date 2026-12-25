import crypto from 'crypto';
import type { Pool, PoolClient } from 'pg';
import type { PremiumEntitlementState } from '../types';
import { getPool } from './db';
import {
  getGooglePlayOneTimeBySku,
  getGooglePlaySubscriptionBySku,
} from './googlePlayCatalog';
import {
  applyVerifiedOneTimePurchase,
  OneTimePurchaseError,
} from './oneTimePurchases';
import { enqueueNeboOpsEvent, wakeNeboOpsDelivery } from './neboOps';
import {
  getPremiumEntitlementState,
  publicPremiumEntitlementSnapshot,
} from './contentArchitecture';
import { queuePersonalForecastPrewarmForUser } from './personalForecastPrewarm';

const GOOGLE_OAUTH_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GOOGLE_PUBLISHER_API_ORIGIN = 'https://androidpublisher.googleapis.com/androidpublisher/v3';
const GOOGLE_PUBLISHER_SCOPE = 'https://www.googleapis.com/auth/androidpublisher';
const DEFAULT_PACKAGE_NAME = 'ru.tvoygoroskop.app';
const REQUEST_TIMEOUT_MS = 10_000;

export class GooglePlayBillingError extends Error {
  constructor(readonly code: string, message = code) {
    super(message);
    this.name = 'GooglePlayBillingError';
  }
}

export type GooglePlaySubscriptionSnapshot = {
  state: Exclude<PremiumEntitlementState, 'free' | 'gift'>;
  isPremium: boolean;
  expiresAt: string | null;
  autoRenewing: boolean | null;
  productId: string | null;
  orderId: string | null;
  subscriptionState: string;
};

type ServiceAccountCredentials = {
  clientEmail: string;
  privateKey: string;
};

type CachedGoogleToken = {
  identity: string;
  accessToken: string;
  refreshAt: number;
};

let cachedGoogleToken: CachedGoogleToken | null = null;
let googleTokenRequest: Promise<string> | null = null;
let billingSchemaReady: Promise<void> | null = null;

export function clearGooglePlayTokenCache(): void {
  cachedGoogleToken = null;
  googleTokenRequest = null;
}

export function getGooglePlayPackageName(): string {
  const configured = String(process.env.GOOGLE_PLAY_PACKAGE_NAME || '').trim();
  if (configured && !configured.includes('_REQUIRED')) return configured;
  return DEFAULT_PACKAGE_NAME;
}

function parseServiceAccountCredentials(): ServiceAccountCredentials | null {
  const rawJson = String(process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON || '').trim();
  if (rawJson && !rawJson.includes('_REQUIRED')) {
    try {
      const jsonText = rawJson.startsWith('{')
        ? rawJson
        : Buffer.from(rawJson, 'base64').toString('utf8');
      const parsed = JSON.parse(jsonText) as Record<string, unknown>;
      const clientEmail = String(parsed.client_email || '').trim();
      const privateKey = String(parsed.private_key || '').replace(/\\n/g, '\n').trim();
      if (clientEmail && privateKey) {
        return { clientEmail, privateKey };
      }
    } catch {
      throw new GooglePlayBillingError('GOOGLE_PLAY_SERVICE_ACCOUNT_INVALID');
    }
  }

  const email = String(process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_EMAIL || '').trim();
  const privateKey = String(process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_PRIVATE_KEY || '')
    .replace(/\\n/g, '\n')
    .trim();
  if (email && privateKey && !email.includes('_REQUIRED') && !privateKey.includes('_REQUIRED')) {
    return { clientEmail: email, privateKey };
  }
  return null;
}

export function isGooglePlayBillingConfigured(): boolean {
  try {
    return parseServiceAccountCredentials() !== null;
  } catch {
    return false;
  }
}

function requireServiceAccountCredentials(): ServiceAccountCredentials {
  const creds = parseServiceAccountCredentials();
  if (!creds) {
    throw new GooglePlayBillingError('GOOGLE_PLAY_CONFIGURATION_REQUIRED');
  }
  return creds;
}

function base64UrlEncode(input: Buffer | string): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : input;
  return buf
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

export function createGoogleServiceAccountJwt(
  credentials: ServiceAccountCredentials,
  nowSeconds = Math.floor(Date.now() / 1_000),
): string {
  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = base64UrlEncode(JSON.stringify({
    iss: credentials.clientEmail,
    scope: GOOGLE_PUBLISHER_SCOPE,
    aud: GOOGLE_OAUTH_TOKEN_URL,
    iat: nowSeconds,
    exp: nowSeconds + 3_600,
  }));
  const signingInput = `${header}.${payload}`;
  try {
    const signer = crypto.createSign('RSA-SHA256');
    signer.update(signingInput);
    signer.end();
    const signature = signer.sign(credentials.privateKey);
    return `${signingInput}.${base64UrlEncode(signature)}`;
  } catch {
    throw new GooglePlayBillingError('GOOGLE_PLAY_PRIVATE_KEY_INVALID');
  }
}

export async function requestGooglePlayAccessToken(): Promise<string> {
  const credentials = requireServiceAccountCredentials();
  const identity = crypto
    .createHash('sha256')
    .update(`${credentials.clientEmail}:${credentials.privateKey}`)
    .digest('hex');

  if (cachedGoogleToken?.identity === identity && cachedGoogleToken.refreshAt > Date.now()) {
    return cachedGoogleToken.accessToken;
  }
  if (googleTokenRequest) return googleTokenRequest;

  googleTokenRequest = (async () => {
    const assertion = createGoogleServiceAccountJwt(credentials);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const body = new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion,
      });
      const response = await fetch(GOOGLE_OAUTH_TOKEN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
        signal: controller.signal,
      });
      const payload = await response.json().catch(() => ({})) as Record<string, unknown>;
      const accessToken = String(payload.access_token || '').trim();
      const expiresIn = Number(payload.expires_in);
      if (!response.ok || !accessToken || !Number.isFinite(expiresIn) || expiresIn <= 0) {
        throw new GooglePlayBillingError(
          'GOOGLE_PLAY_OAUTH_FAILED',
          String(payload.error_description || payload.error || `HTTP_${response.status}`),
        );
      }
      cachedGoogleToken = {
        identity,
        accessToken,
        refreshAt: Date.now() + Math.max(1, expiresIn - 60) * 1_000,
      };
      return accessToken;
    } finally {
      clearTimeout(timer);
    }
  })().finally(() => {
    googleTokenRequest = null;
  });

  return googleTokenRequest;
}

async function googlePublisherGet(path: string): Promise<any> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const accessToken = await requestGooglePlayAccessToken();
      const response = await fetch(`${GOOGLE_PUBLISHER_API_ORIGIN}${path}`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: controller.signal,
      });
      if (attempt === 0 && (response.status === 401 || response.status === 403)) {
        cachedGoogleToken = null;
        continue;
      }
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        const message = String(payload?.error?.message || `HTTP_${response.status}`);
        if (response.status === 404 || response.status === 410) {
          throw new GooglePlayBillingError('GOOGLE_PLAY_PURCHASE_NOT_FOUND', message);
        }
        throw new GooglePlayBillingError('GOOGLE_PLAY_API_VALIDATION_FAILED', message);
      }
      return payload;
    }
    throw new GooglePlayBillingError('GOOGLE_PLAY_OAUTH_FAILED');
  } finally {
    clearTimeout(timer);
  }
}

export function hashGooglePlayPurchaseToken(purchaseToken: string): string {
  return crypto.createHash('sha256').update(purchaseToken).digest('hex');
}

export function ensureGooglePlayBillingSchema(pool: Pool = getPool()): Promise<void> {
  if (!billingSchemaReady) {
    billingSchemaReady = pool.query(`
      DO $$
      BEGIN
        IF to_regclass('public.store_purchases') IS NOT NULL THEN
          ALTER TABLE store_purchases DROP CONSTRAINT IF EXISTS store_purchases_provider;
          ALTER TABLE store_purchases ADD CONSTRAINT store_purchases_provider
            CHECK (provider IN ('rustore', 'google_play', 'yookassa'));
        END IF;
        IF to_regclass('public.payment_provider_events') IS NOT NULL THEN
          ALTER TABLE payment_provider_events DROP CONSTRAINT IF EXISTS payment_provider_events_provider;
          ALTER TABLE payment_provider_events ADD CONSTRAINT payment_provider_events_provider
            CHECK (provider IN ('rustore', 'google_play', 'yookassa'));
        END IF;
      END $$;
    `).then(() => undefined);
    billingSchemaReady.catch(() => { billingSchemaReady = null; });
  }
  return billingSchemaReady;
}

export function resetGooglePlaySchemaCache(): void {
  billingSchemaReady = null;
}

function asIsoDate(value: unknown): Date | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function extractGooglePlayObfuscatedAccountId(body: any): string {
  const fromSubV2 = body?.externalAccountIdentifiers?.obfuscatedExternalAccountId;
  const fromProduct = body?.obfuscatedExternalAccountId;
  return String(fromSubV2 ?? fromProduct ?? '').trim();
}

export function assertGooglePlayPurchaseOwner(body: any, expectedUserId: string): string {
  const accountId = extractGooglePlayObfuscatedAccountId(body);
  if (!accountId) {
    throw new GooglePlayBillingError('GOOGLE_PLAY_PURCHASE_ACCOUNT_REQUIRED');
  }
  if (accountId !== expectedUserId) {
    throw new GooglePlayBillingError('GOOGLE_PLAY_PURCHASE_USER_MISMATCH');
  }
  return accountId;
}

export function deriveGooglePlaySubscriptionSnapshot(
  body: any,
  now = new Date(),
): GooglePlaySubscriptionSnapshot {
  const subscriptionState = String(body?.subscriptionState || '').trim().toUpperCase();
  const lineItems = Array.isArray(body?.lineItems) ? body.lineItems : [];
  const lineItem = lineItems[0] || null;
  const productId = lineItem?.productId ? String(lineItem.productId).trim() : null;
  const expiresAtDate = asIsoDate(lineItem?.expiryTime);
  const autoRenewing = typeof lineItem?.autoRenewingPlan?.autoRenewEnabled === 'boolean'
    ? lineItem.autoRenewingPlan.autoRenewEnabled
    : null;
  const orderId = body?.latestOrderId ? String(body.latestOrderId).trim() : null;
  const isUnexpired = Boolean(expiresAtDate && expiresAtDate.getTime() > now.getTime());

  if (!isUnexpired) {
    return {
      state: 'expired',
      isPremium: false,
      expiresAt: expiresAtDate ? expiresAtDate.toISOString() : null,
      autoRenewing,
      productId,
      orderId,
      subscriptionState,
    };
  }

  const expiresAtIso = expiresAtDate!.toISOString();

  if (subscriptionState === 'SUBSCRIPTION_STATE_IN_GRACE_PERIOD') {
    return {
      state: 'grace',
      isPremium: true,
      expiresAt: expiresAtIso,
      autoRenewing,
      productId,
      orderId,
      subscriptionState,
    };
  }

  if (subscriptionState === 'SUBSCRIPTION_STATE_CANCELED') {
    return {
      state: 'cancelled_active',
      isPremium: true,
      expiresAt: expiresAtIso,
      autoRenewing: autoRenewing ?? false,
      productId,
      orderId,
      subscriptionState,
    };
  }

  if (subscriptionState === 'SUBSCRIPTION_STATE_ACTIVE') {
    if (autoRenewing === false) {
      return {
        state: 'cancelled_active',
        isPremium: true,
        expiresAt: expiresAtIso,
        autoRenewing: false,
        productId,
        orderId,
        subscriptionState,
      };
    }
    const offerId = String(lineItem?.offerDetails?.offerId || '').toLowerCase();
    const isTrial = offerId.includes('trial');
    return {
      state: isTrial ? 'store_trial' : 'paid',
      isPremium: true,
      expiresAt: expiresAtIso,
      autoRenewing,
      productId,
      orderId,
      subscriptionState,
    };
  }

  // ON_HOLD, PAUSED, PENDING, EXPIRED, UNSPECIFIED -> not active Premium
  return {
    state: 'expired',
    isPremium: false,
    expiresAt: expiresAtIso,
    autoRenewing,
    productId,
    orderId,
    subscriptionState,
  };
}

export async function fetchGooglePlaySubscriptionV2(purchaseToken: string): Promise<any> {
  const token = String(purchaseToken || '').trim();
  if (!token) throw new GooglePlayBillingError('GOOGLE_PLAY_PURCHASE_TOKEN_REQUIRED');
  const packageName = getGooglePlayPackageName();
  return googlePublisherGet(
    `/applications/${encodeURIComponent(packageName)}/purchases/subscriptionsv2/tokens/${encodeURIComponent(token)}`,
  );
}

export async function fetchGooglePlayOneTimeProduct(
  sku: string,
  purchaseToken: string,
): Promise<any> {
  const normalizedSku = String(sku || '').trim();
  const token = String(purchaseToken || '').trim();
  if (!normalizedSku) throw new GooglePlayBillingError('GOOGLE_PLAY_PRODUCT_NOT_ALLOWED');
  if (!token) throw new GooglePlayBillingError('GOOGLE_PLAY_PURCHASE_TOKEN_REQUIRED');
  const packageName = getGooglePlayPackageName();
  return googlePublisherGet(
    `/applications/${encodeURIComponent(packageName)}/purchases/products/${encodeURIComponent(normalizedSku)}/tokens/${encodeURIComponent(token)}`,
  );
}

async function persistGooglePlaySubscription(
  input: {
    userId: string;
    purchaseToken: string;
    productId: string;
    snapshot: GooglePlaySubscriptionSnapshot;
    observedAt: Date;
    sandbox?: boolean;
  },
  pool: Pool,
): Promise<void> {
  const tokenHash = hashGooglePlayPurchaseToken(input.purchaseToken);
  const observedIso = input.observedAt.toISOString();
  let queuedNotification = false;

  await ensureGooglePlayBillingSchema(pool);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(
      'SELECT pg_advisory_xact_lock(hashtextextended($1, 0))',
      [`google_play:${tokenHash}`],
    );

    const insertedRes = await client.query(
      `INSERT INTO store_purchases (
         provider, user_id, external_purchase_id, external_invoice_id, external_product_id,
         status, entitlement_state, auto_renewing, purchased_at, expires_at,
         last_validated_at, updated_at
       ) VALUES (
         'google_play', $1, $2, $3, $4, $5, $5, $6, CURRENT_TIMESTAMP, $7,
         $8::timestamptz, CURRENT_TIMESTAMP
       )
       ON CONFLICT (provider, external_purchase_id) WHERE external_purchase_id IS NOT NULL
       DO NOTHING`,
      [
        input.userId,
        tokenHash,
        input.snapshot.orderId,
        input.productId,
        input.snapshot.state,
        input.snapshot.autoRenewing,
        input.snapshot.expiresAt,
        observedIso,
      ],
    );
    const inserted = insertedRes.rowCount === 1;

    const existing = await client.query(
      `SELECT user_id, status, entitlement_state, auto_renewing, expires_at
       FROM store_purchases
       WHERE provider = 'google_play' AND external_purchase_id = $1 FOR UPDATE`,
      [tokenHash],
    );
    if (!existing.rows[0]) {
      throw new GooglePlayBillingError('GOOGLE_PLAY_PURCHASE_LEDGER_WRITE_FAILED');
    }
    if (String(existing.rows[0].user_id) !== input.userId) {
      throw new GooglePlayBillingError('GOOGLE_PLAY_PURCHASE_OWNED_BY_ANOTHER_USER');
    }

    const previousState = String(existing.rows[0].entitlement_state || existing.rows[0].status || 'expired');
    const previousExpiresAt = existing.rows[0].expires_at
      ? new Date(existing.rows[0].expires_at).getTime()
      : 0;

    await client.query(
      `UPDATE store_purchases
       SET external_product_id = $2,
           external_invoice_id = COALESCE($3, external_invoice_id),
           status = $4,
           entitlement_state = $4,
           auto_renewing = $5,
           expires_at = $6,
           last_validated_at = GREATEST(last_validated_at, $7::timestamptz),
           updated_at = CURRENT_TIMESTAMP
       WHERE provider = 'google_play'
         AND external_purchase_id = $1
         AND user_id = $8`,
      [
        tokenHash,
        input.productId,
        input.snapshot.orderId,
        input.snapshot.state,
        input.snapshot.autoRenewing,
        input.snapshot.expiresAt,
        observedIso,
        input.userId,
      ],
    );

    const expiresAtDate = input.snapshot.expiresAt ? new Date(input.snapshot.expiresAt) : null;
    if (input.snapshot.isPremium && expiresAtDate) {
      await client.query(
        `UPDATE users
         SET premium_until = GREATEST(COALESCE(premium_until, to_timestamp(0)), $2::timestamptz),
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [input.userId, expiresAtDate.toISOString()],
      );
      await client.query(
        `UPDATE premium_entitlements
         SET status = 'expired', entitlement_state = 'expired', updated_at = CURRENT_TIMESTAMP
         WHERE user_id = $1
           AND source = 'google_play'
           AND metadata->>'purchaseTokenHash' = $2
           AND ends_at <> $3`,
        [input.userId, tokenHash, expiresAtDate.toISOString()],
      );
      await client.query(
        `INSERT INTO premium_entitlements (
           user_id, tier_name, status, entitlement_state, source, starts_at, ends_at, metadata
         )
         VALUES ($1, 'premium', 'active', $2, 'google_play', CURRENT_TIMESTAMP, $3, $4::jsonb)
         ON CONFLICT (user_id, tier_name, ends_at, source) DO UPDATE
           SET status = 'active', entitlement_state = EXCLUDED.entitlement_state,
               metadata = EXCLUDED.metadata, updated_at = CURRENT_TIMESTAMP`,
        [
          input.userId,
          input.snapshot.state,
          expiresAtDate.toISOString(),
          JSON.stringify({
            provider: 'google_play',
            purchaseTokenHash: tokenHash,
            orderId: input.snapshot.orderId,
            productId: input.productId,
            autoRenewing: input.snapshot.autoRenewing,
            subscriptionState: input.snapshot.subscriptionState,
          }),
        ],
      );
    } else {
      await client.query(
        `UPDATE premium_entitlements
         SET status = 'expired', entitlement_state = 'expired', updated_at = CURRENT_TIMESTAMP
         WHERE user_id = $1
           AND source = 'google_play'
           AND metadata->>'purchaseTokenHash' = $2`,
        [input.userId, tokenHash],
      );
    }

    const newPaidPeriod = (input.snapshot.state === 'paid' || input.snapshot.state === 'cancelled_active')
      && (inserted || previousState === 'store_trial'
        || (Boolean(expiresAtDate) && expiresAtDate!.getTime() > previousExpiresAt));
    const stateChanged = inserted || previousState !== input.snapshot.state;
    const eventTypes: string[] = [];
    if (newPaidPeriod) eventTypes.push('payment_confirmed');
    if (input.snapshot.state === 'store_trial' && stateChanged) eventTypes.push('trial_started');
    if (input.snapshot.state === 'grace' && stateChanged) eventTypes.push('subscription_grace');
    if (input.snapshot.state === 'cancelled_active' && stateChanged) eventTypes.push('subscription_cancelled');
    if (input.snapshot.state === 'expired' && stateChanged) eventTypes.push('subscription_expired');
    if (input.snapshot.state === 'paid' && !newPaidPeriod && stateChanged) eventTypes.push('subscription_resumed');

    for (const eventType of eventTypes) {
      const transitionIdentity = eventType === 'payment_confirmed'
        ? input.snapshot.expiresAt || 'unknown'
        : `${input.snapshot.expiresAt || 'unknown'}:${input.snapshot.subscriptionState}:${observedIso}`;
      const transitionHash = crypto.createHash('sha256').update(transitionIdentity).digest('hex');
      await enqueueNeboOpsEvent(client, {
        eventKey: `google_play:${tokenHash}:${eventType}:${transitionHash}`,
        eventType,
        userId: input.userId,
        occurredAt: input.observedAt,
        payload: {
          provider: 'google_play',
          productId: input.productId,
          orderId: input.snapshot.orderId,
          state: input.snapshot.state,
          expiresAt: input.snapshot.expiresAt,
          autoRenewing: input.snapshot.autoRenewing,
          sandbox: input.sandbox === true,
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
}

export async function verifyGooglePlaySubscription(
  input: {
    userId: string;
    purchaseToken: string;
    productId?: string;
  },
  pool: Pool = getPool(),
) {
  const userId = String(input.userId || '').trim();
  const purchaseToken = String(input.purchaseToken || '').trim();
  if (!userId) throw new GooglePlayBillingError('GOOGLE_PLAY_ACCOUNT_ID_REQUIRED');
  if (!purchaseToken) throw new GooglePlayBillingError('GOOGLE_PLAY_PURCHASE_TOKEN_REQUIRED');

  const body = await fetchGooglePlaySubscriptionV2(purchaseToken);
  assertGooglePlayPurchaseOwner(body, userId);

  const snapshot = deriveGooglePlaySubscriptionSnapshot(body, new Date());
  const resolvedSku = snapshot.productId || String(input.productId || '').trim();
  const catalogEntry = getGooglePlaySubscriptionBySku(resolvedSku);
  if (!catalogEntry) {
    throw new GooglePlayBillingError('GOOGLE_PLAY_PRODUCT_NOT_ALLOWED');
  }
  if (input.productId && input.productId.trim()) {
    const requestedEntry = getGooglePlaySubscriptionBySku(input.productId.trim());
    if (!requestedEntry || requestedEntry.planId !== catalogEntry.planId) {
      throw new GooglePlayBillingError('GOOGLE_PLAY_PURCHASE_PRODUCT_MISMATCH');
    }
  }

  await persistGooglePlaySubscription(
    {
      userId,
      purchaseToken,
      productId: catalogEntry.planId,
      snapshot,
      observedAt: new Date(),
      sandbox: Boolean(body?.testPurchase),
    },
    pool,
  );

  const entitlement = publicPremiumEntitlementSnapshot(
    await getPremiumEntitlementState(userId),
  );
  if (entitlement.isPremium) {
    queuePersonalForecastPrewarmForUser({
      userId,
      accessTier: 'premium',
      reason: 'premium_activated',
    });
  }

  return {
    status: snapshot.state,
    expiresAt: snapshot.expiresAt,
    snapshot,
    purchaseActive: snapshot.isPremium,
    entitlement,
    productId: catalogEntry.planId,
    orderId: snapshot.orderId,
  };
}

export async function verifyGooglePlayOneTimePurchase(
  input: {
    userId: string;
    productId: string;
    purchaseToken: string;
  },
  pool: Pool = getPool(),
) {
  const userId = String(input.userId || '').trim();
  const purchaseToken = String(input.purchaseToken || '').trim();
  if (!userId) throw new GooglePlayBillingError('GOOGLE_PLAY_ACCOUNT_ID_REQUIRED');
  if (!purchaseToken) throw new GooglePlayBillingError('GOOGLE_PLAY_PURCHASE_TOKEN_REQUIRED');

  const catalogEntry = getGooglePlayOneTimeBySku(input.productId);
  if (!catalogEntry) {
    throw new GooglePlayBillingError('GOOGLE_PLAY_PRODUCT_NOT_ALLOWED');
  }

  const body = await fetchGooglePlayOneTimeProduct(catalogEntry.sku, purchaseToken);
  const purchaseState = Number(body?.purchaseState);
  if (purchaseState === 1) {
    throw new GooglePlayBillingError('GOOGLE_PLAY_PURCHASE_CANCELED');
  }
  if (purchaseState === 2) {
    throw new GooglePlayBillingError('GOOGLE_PLAY_PURCHASE_PENDING');
  }
  if (purchaseState !== 0) {
    throw new GooglePlayBillingError('GOOGLE_PLAY_PURCHASE_NOT_PAID');
  }

  assertGooglePlayPurchaseOwner(body, userId);

  const tokenHash = hashGooglePlayPurchaseToken(purchaseToken);
  const invoiceId = `gp:${tokenHash}`;
  const orderId = body?.orderId ? String(body.orderId).trim() : null;
  const sandbox = Number(body?.purchaseType) === 0;

  let result;
  try {
    result = await applyVerifiedOneTimePurchase(
      {
        provider: 'google_play',
        userId,
        productId: catalogEntry.productId,
        invoiceId,
        purchaseId: orderId,
        amountKopecks: null,
        sandbox,
      },
      pool,
    );
  } catch (error) {
    if (error instanceof OneTimePurchaseError && error.code === 'PURCHASE_OWNED_BY_ANOTHER_USER') {
      throw new GooglePlayBillingError('GOOGLE_PLAY_PURCHASE_OWNED_BY_ANOTHER_USER');
    }
    throw error;
  }

  if (!result.alreadyApplied) {
    await enqueueNeboOpsEvent(pool, {
      eventKey: `google_play:inapp:${tokenHash}:payment_confirmed`,
      eventType: 'payment_confirmed',
      userId,
      occurredAt: new Date(),
      payload: {
        provider: 'google_play',
        productId: catalogEntry.productId,
        orderId,
        sandbox,
      },
    });
    wakeNeboOpsDelivery();
  }

  return {
    ...result,
    consumable: catalogEntry.consumable,
    orderId,
  };
}

export type GooglePlayPubSubEnvelope = {
  message?: {
    data?: string;
    messageId?: string;
    publishTime?: string;
  };
  subscription?: string;
};

export function verifyGooglePlayRtdnToken(options: {
  authorizationHeader?: string | null;
  queryToken?: string | null;
}): void {
  const expected = String(process.env.GOOGLE_PLAY_RTDN_TOKEN || '').trim();
  if (!expected) return;

  const authHeader = String(options.authorizationHeader || '').trim();
  const bearer = authHeader.toLowerCase().startsWith('bearer ')
    ? authHeader.slice(7).trim()
    : '';
  const candidate = bearer || String(options.queryToken || '').trim();
  if (!candidate) {
    throw new GooglePlayBillingError('GOOGLE_PLAY_RTDN_UNAUTHORIZED');
  }
  const expectedBuf = Buffer.from(expected, 'utf8');
  const candidateBuf = Buffer.from(candidate, 'utf8');
  if (
    expectedBuf.length !== candidateBuf.length
    || !crypto.timingSafeEqual(expectedBuf, candidateBuf)
  ) {
    throw new GooglePlayBillingError('GOOGLE_PLAY_RTDN_UNAUTHORIZED');
  }
}

async function resolveUserIdForTokenHash(
  tokenHash: string,
  pool: Pool,
): Promise<string | null> {
  const existing = await pool.query(
    `SELECT user_id FROM store_purchases WHERE provider = 'google_play' AND external_purchase_id = $1 LIMIT 1`,
    [tokenHash],
  );
  if (existing.rows[0]?.user_id != null) {
    return String(existing.rows[0].user_id);
  }
  const oneTime = await pool.query(
    `SELECT user_id FROM one_time_purchases WHERE provider = 'google_play' AND invoice_id = $1 LIMIT 1`,
    [`gp:${tokenHash}`],
  );
  return oneTime.rows[0]?.user_id != null ? String(oneTime.rows[0].user_id) : null;
}

async function recordRtdnEvent(
  pool: Pool,
  messageId: string,
  eventType: string,
  tokenHash: string | null,
  status: string,
): Promise<boolean> {
  await ensureGooglePlayBillingSchema(pool);
  const res = await pool.query(
    `INSERT INTO payment_provider_events (provider, external_event_id, event_type, external_purchase_id, status, processed_at)
     VALUES ('google_play', $1, $2, $3, $4, CURRENT_TIMESTAMP)
     ON CONFLICT (provider, external_event_id) DO NOTHING
     RETURNING id`,
    [messageId, eventType, tokenHash, status],
  );
  return Boolean(res.rows[0]);
}

async function revokeVoidedGooglePlayPurchase(
  input: {
    purchaseToken: string;
    orderId: string | null;
    productType: number | null;
    refundType: number | null;
  },
  pool: Pool,
): Promise<{ userId: string | null; revoked: boolean }> {
  const tokenHash = hashGooglePlayPurchaseToken(input.purchaseToken);
  await ensureGooglePlayBillingSchema(pool);
  const client: PoolClient = await pool.connect();
  let userId: string | null = null;
  let revoked = false;
  try {
    await client.query('BEGIN');
    const sub = await client.query(
      `SELECT user_id, external_product_id FROM store_purchases
       WHERE provider = 'google_play' AND external_purchase_id = $1 FOR UPDATE`,
      [tokenHash],
    );
    if (sub.rows[0]) {
      userId = String(sub.rows[0].user_id);
      await client.query(
        `UPDATE store_purchases
         SET status = 'expired', entitlement_state = 'expired', auto_renewing = FALSE, updated_at = CURRENT_TIMESTAMP
         WHERE provider = 'google_play' AND external_purchase_id = $1`,
        [tokenHash],
      );
      await client.query(
        `UPDATE premium_entitlements
         SET status = 'expired', entitlement_state = 'expired', updated_at = CURRENT_TIMESTAMP
         WHERE user_id = $1 AND source = 'google_play' AND metadata->>'purchaseTokenHash' = $2`,
        [userId, tokenHash],
      );
      revoked = true;
    } else {
      const oneTime = await client.query(
        `SELECT user_id FROM one_time_purchases WHERE provider = 'google_play' AND invoice_id = $1 LIMIT 1`,
        [`gp:${tokenHash}`],
      );
      if (oneTime.rows[0]) {
        userId = String(oneTime.rows[0].user_id);
        revoked = true;
      }
    }

    await enqueueNeboOpsEvent(client, {
      eventKey: `google_play:voided:${tokenHash}:${input.orderId || 'unknown'}`,
      eventType: 'payment_refunded',
      userId,
      occurredAt: new Date(),
      payload: {
        provider: 'google_play',
        orderId: input.orderId,
        productType: input.productType,
        refundType: input.refundType,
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
  return { userId, revoked };
}

export async function processGooglePlayRtdn(
  envelope: GooglePlayPubSubEnvelope,
  options: { authorizationHeader?: string | null; queryToken?: string | null } = {},
  pool: Pool = getPool(),
) {
  verifyGooglePlayRtdnToken(options);

  const rawData = String(envelope?.message?.data || '').trim();
  if (!rawData) {
    throw new GooglePlayBillingError('GOOGLE_PLAY_RTDN_INVALID');
  }

  let notification: any;
  try {
    notification = JSON.parse(Buffer.from(rawData, 'base64').toString('utf8'));
  } catch {
    throw new GooglePlayBillingError('GOOGLE_PLAY_RTDN_INVALID');
  }

  const expectedPackage = getGooglePlayPackageName();
  const packageName = String(notification?.packageName || '').trim();
  if (!packageName || packageName !== expectedPackage) {
    throw new GooglePlayBillingError('GOOGLE_PLAY_RTDN_PACKAGE_MISMATCH');
  }

  const messageId = String(envelope?.message?.messageId || '').trim()
    || `rtdn:${crypto.createHash('sha256').update(rawData).digest('hex')}`;

  if (notification.testNotification) {
    return { kind: 'test', messageId, processed: true };
  }

  if (notification.subscriptionNotification) {
    const sub = notification.subscriptionNotification;
    const purchaseToken = String(sub.purchaseToken || '').trim();
    if (!purchaseToken) throw new GooglePlayBillingError('GOOGLE_PLAY_PURCHASE_TOKEN_REQUIRED');
    const tokenHash = hashGooglePlayPurchaseToken(purchaseToken);
    const body = await fetchGooglePlaySubscriptionV2(purchaseToken);
    const userId = extractGooglePlayObfuscatedAccountId(body)
      || await resolveUserIdForTokenHash(tokenHash, pool);
    if (!userId) {
      throw new GooglePlayBillingError('GOOGLE_PLAY_PURCHASE_ACCOUNT_REQUIRED');
    }
    const snapshot = deriveGooglePlaySubscriptionSnapshot(body, new Date());
    const resolvedSku = snapshot.productId || String(sub.subscriptionId || '').trim();
    const catalogEntry = getGooglePlaySubscriptionBySku(resolvedSku);
    if (!catalogEntry) {
      throw new GooglePlayBillingError('GOOGLE_PLAY_PRODUCT_NOT_ALLOWED');
    }

    await persistGooglePlaySubscription(
      {
        userId,
        purchaseToken,
        productId: catalogEntry.planId,
        snapshot,
        observedAt: new Date(),
        sandbox: Boolean(body?.testPurchase),
      },
      pool,
    );
    await recordRtdnEvent(
      pool,
      messageId,
      `subscription_${sub.notificationType ?? 'unknown'}`,
      tokenHash,
      snapshot.state,
    );
    return {
      kind: 'subscription',
      messageId,
      notificationType: Number(sub.notificationType || 0),
      userId,
      productId: catalogEntry.planId,
      state: snapshot.state,
      purchaseActive: snapshot.isPremium,
    };
  }

  if (notification.oneTimeProductNotification) {
    const otp = notification.oneTimeProductNotification;
    const purchaseToken = String(otp.purchaseToken || '').trim();
    const sku = String(otp.sku || '').trim();
    const notificationType = Number(otp.notificationType || 0);
    if (!purchaseToken || !sku) throw new GooglePlayBillingError('GOOGLE_PLAY_RTDN_INVALID');
    const tokenHash = hashGooglePlayPurchaseToken(purchaseToken);

    if (notificationType === 1) {
      const catalogEntry = getGooglePlayOneTimeBySku(sku);
      if (!catalogEntry) throw new GooglePlayBillingError('GOOGLE_PLAY_PRODUCT_NOT_ALLOWED');
      const body = await fetchGooglePlayOneTimeProduct(catalogEntry.sku, purchaseToken);
      const userId = extractGooglePlayObfuscatedAccountId(body)
        || await resolveUserIdForTokenHash(tokenHash, pool);
      if (!userId) throw new GooglePlayBillingError('GOOGLE_PLAY_PURCHASE_ACCOUNT_REQUIRED');
      const purchaseState = Number(body?.purchaseState);
      if (purchaseState !== 0) {
        await recordRtdnEvent(pool, messageId, 'one_time_not_purchased', tokenHash, String(purchaseState));
        return { kind: 'one_time', messageId, notificationType, userId, granted: false };
      }
      const applied = await applyVerifiedOneTimePurchase(
        {
          provider: 'google_play',
          userId,
          productId: catalogEntry.productId,
          invoiceId: `gp:${tokenHash}`,
          purchaseId: body?.orderId ? String(body.orderId).trim() : null,
          amountKopecks: null,
          sandbox: Number(body?.purchaseType) === 0,
        },
        pool,
      );
      await recordRtdnEvent(pool, messageId, 'one_time_purchased', tokenHash, 'granted');
      return {
        kind: 'one_time',
        messageId,
        notificationType,
        userId,
        productId: catalogEntry.productId,
        granted: true,
        alreadyApplied: applied.alreadyApplied,
      };
    }

    await recordRtdnEvent(pool, messageId, `one_time_${notificationType}`, tokenHash, 'recorded');
    return { kind: 'one_time', messageId, notificationType, granted: false };
  }

  if (notification.voidedPurchaseNotification) {
    const voided = notification.voidedPurchaseNotification;
    const purchaseToken = String(voided.purchaseToken || '').trim();
    if (!purchaseToken) throw new GooglePlayBillingError('GOOGLE_PLAY_PURCHASE_TOKEN_REQUIRED');
    const tokenHash = hashGooglePlayPurchaseToken(purchaseToken);
    const result = await revokeVoidedGooglePlayPurchase(
      {
        purchaseToken,
        orderId: voided.orderId ? String(voided.orderId).trim() : null,
        productType: Number.isFinite(Number(voided.productType)) ? Number(voided.productType) : null,
        refundType: Number.isFinite(Number(voided.refundType)) ? Number(voided.refundType) : null,
      },
      pool,
    );
    await recordRtdnEvent(pool, messageId, 'voided_purchase', tokenHash, result.revoked ? 'revoked' : 'ignored');
    return {
      kind: 'voided',
      messageId,
      userId: result.userId,
      revoked: result.revoked,
    };
  }

  return { kind: 'unknown', messageId, processed: false };
}
