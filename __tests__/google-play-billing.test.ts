import crypto from 'crypto';
import fs from 'node:fs';
import path from 'node:path';

jest.mock('../lib/db', () => ({ getPool: jest.fn() }));
jest.mock('../lib/neboOps', () => ({
  enqueueNeboOpsEvent: jest.fn(async () => undefined),
  wakeNeboOpsDelivery: jest.fn(),
}));
jest.mock('../lib/personalForecastPrewarm', () => ({
  queuePersonalForecastPrewarmForUser: jest.fn(),
}));
jest.mock('../lib/contentArchitecture', () => ({
  getPremiumEntitlementState: jest.fn(),
  publicPremiumEntitlementSnapshot: jest.fn((value: any) => value),
}));

import {
  GOOGLE_PLAY_ONE_TIME_PRODUCTS,
  GOOGLE_PLAY_SUBSCRIPTION_PLANS,
  formatGooglePlayFallbackPrice,
  getAllGooglePlayOneTimeSkus,
  getAllGooglePlaySubscriptionSkus,
} from '../lib/googlePlayCatalog';
import { ONE_TIME_PRODUCTS } from '../lib/oneTimeProducts';
import {
  clearGooglePlayTokenCache,
  createGoogleServiceAccountJwt,
  deriveGooglePlaySubscriptionSnapshot,
  processGooglePlayRtdn,
  resetGooglePlaySchemaCache,
  verifyGooglePlayOneTimePurchase,
  verifyGooglePlaySubscription,
} from '../lib/googlePlayBilling';
import { enqueueNeboOpsEvent } from '../lib/neboOps';
import { getPremiumEntitlementState } from '../lib/contentArchitecture';

const { privateKey: TEST_PRIVATE_KEY, publicKey: TEST_PUBLIC_KEY } = crypto.generateKeyPairSync('rsa', {
  modulusLength: 2048,
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  publicKeyEncoding: { type: 'spki', format: 'pem' },
});

function createFakeBillingPool() {
  const storePurchases = new Map<string, {
    userId: string;
    productId: string;
    status: string;
    entitlementState: string;
    autoRenewing: boolean | null;
    expiresAt: string | null;
  }>();
  const entitlements = new Map<string, { status: string; state: string; endsAt: string }>();
  const users = new Map<string, { premiumUntil: string | null }>([
    ['42', { premiumUntil: null }],
    ['77', { premiumUntil: null }],
  ]);
  const oneTimePurchases = new Map<string, string>();
  const productState = new Map<string, { eso: number | null; spreads: number; questions: number }>();
  const giftCodes = new Map<string, { invoice: string; buyer: string; days: number; months: number; redeemedBy: string | null }>();
  const providerEvents = new Set<string>();

  const query = jest.fn(async (sql: string, params: any[] = []) => {
    const text = sql.replace(/\s+/g, ' ').trim();
    if (
      text.startsWith('DO $$')
      || text.startsWith('CREATE TABLE')
      || text === 'BEGIN'
      || text === 'COMMIT'
      || text === 'ROLLBACK'
      || text.startsWith('SELECT pg_advisory_xact_lock')
    ) {
      return { rows: [], rowCount: 0 };
    }
    if (text.startsWith('INSERT INTO store_purchases')) {
      const key = `google_play:${params[1]}`;
      if (storePurchases.has(key)) return { rows: [], rowCount: 0 };
      storePurchases.set(key, {
        userId: String(params[0]),
        productId: String(params[3]),
        status: String(params[4]),
        entitlementState: String(params[4]),
        autoRenewing: params[5] ?? null,
        expiresAt: params[6] ?? null,
      });
      return { rows: [], rowCount: 1 };
    }
    if (text.startsWith('SELECT user_id, status, entitlement_state') && text.includes('FROM store_purchases')) {
      const row = storePurchases.get(`google_play:${params[0]}`);
      return {
        rows: row ? [{
          user_id: row.userId,
          status: row.status,
          entitlement_state: row.entitlementState,
          auto_renewing: row.autoRenewing,
          expires_at: row.expiresAt,
        }] : [],
      };
    }
    if (text.startsWith('SELECT user_id, external_product_id FROM store_purchases')) {
      const row = storePurchases.get(`google_play:${params[0]}`);
      return { rows: row ? [{ user_id: row.userId, external_product_id: row.productId }] : [] };
    }
    if (text.startsWith('SELECT user_id FROM store_purchases')) {
      const row = storePurchases.get(`google_play:${params[0]}`);
      return { rows: row ? [{ user_id: row.userId }] : [] };
    }
    if (text.startsWith('UPDATE store_purchases SET external_product_id')) {
      const key = `google_play:${params[0]}`;
      const existing = storePurchases.get(key);
      if (existing) {
        existing.productId = String(params[1]);
        existing.status = String(params[3]);
        existing.entitlementState = String(params[3]);
        existing.autoRenewing = params[4] ?? null;
        existing.expiresAt = params[5] ?? null;
      }
      return { rows: [], rowCount: existing ? 1 : 0 };
    }
    if (text.startsWith("UPDATE store_purchases SET status = 'expired'")) {
      const existing = storePurchases.get(`google_play:${params[0]}`);
      if (existing) {
        existing.status = 'expired';
        existing.entitlementState = 'expired';
        existing.autoRenewing = false;
      }
      return { rows: [], rowCount: existing ? 1 : 0 };
    }
    if (text.startsWith('UPDATE users SET premium_until')) {
      const current = users.get(String(params[0])) || { premiumUntil: null };
      const currentMs = current.premiumUntil ? Date.parse(current.premiumUntil) : 0;
      const incomingMs = Date.parse(String(params[1]));
      users.set(String(params[0]), {
        premiumUntil: incomingMs > currentMs ? String(params[1]) : current.premiumUntil,
      });
      return { rows: [], rowCount: 1 };
    }
    if (text.startsWith('UPDATE premium_entitlements')) {
      const key = `${params[0]}:${params[1]}`;
      const existing = entitlements.get(key);
      if (existing) {
        existing.status = 'expired';
        existing.state = 'expired';
      }
      return { rows: [], rowCount: 1 };
    }
    if (text.startsWith('INSERT INTO premium_entitlements')) {
      const meta = JSON.parse(String(params[3]));
      entitlements.set(`${params[0]}:${meta.purchaseTokenHash}`, {
        status: 'active',
        state: String(params[1]),
        endsAt: String(params[2]),
      });
      return { rows: [], rowCount: 1 };
    }
    if (text.startsWith('INSERT INTO one_time_purchases')) {
      const key = `${params[6]}:${params[2]}`;
      if (oneTimePurchases.has(key)) return { rows: [] };
      oneTimePurchases.set(key, String(params[0]));
      return { rows: [{ id: 1 }] };
    }
    if (text.startsWith('SELECT user_id FROM one_time_purchases')) {
      const key = params.length === 2 ? `${params[0]}:${params[1]}` : `google_play:${params[0]}`;
      const owner = oneTimePurchases.get(key);
      return { rows: owner ? [{ user_id: owner }] : [] };
    }
    if (text.startsWith('INSERT INTO user_product_state (user_id, spread_credits)')) {
      const cur = productState.get(String(params[0])) || { eso: null, spreads: 0, questions: 0 };
      productState.set(String(params[0]), { ...cur, spreads: cur.spreads + Number(params[1]) });
      return { rows: [] };
    }
    if (text.startsWith('INSERT INTO user_product_state (user_id, natal_full_at)')) {
      const cur = productState.get(String(params[0])) || { eso: null, spreads: 0, questions: 0 };
      productState.set(String(params[0]), cur);
      return { rows: [] };
    }
    if (text.startsWith('UPDATE user_product_state SET question_credits')) {
      const cur = productState.get(String(params[0])) || { eso: null, spreads: 0, questions: 0 };
      productState.set(String(params[0]), { ...cur, questions: cur.questions + 3 });
      return { rows: [] };
    }
    if (text.startsWith('INSERT INTO plus_gift_codes')) {
      if (giftCodes.has(String(params[0]))) return { rows: [] };
      giftCodes.set(String(params[0]), {
        days: Number(params[1]),
        months: Number(params[2]),
        buyer: String(params[3]),
        invoice: String(params[4]),
        redeemedBy: null,
      });
      return { rows: [{ code: params[0] }] };
    }
    if (text.startsWith('SELECT code FROM plus_gift_codes WHERE invoice_id')) {
      const found = [...giftCodes.entries()].find(([, g]) => g.invoice === params[0]);
      return { rows: found ? [{ code: found[0] }] : [] };
    }
    if (text.startsWith('SELECT eso_until, season_ahead_until, astro_until, spread_credits')) {
      const cur = productState.get(String(params[0]));
      return {
        rows: cur ? [{
          eso_until: null,
          season_ahead_until: null,
          astro_until: null,
          spread_credits: cur.spreads,
          natal_full_at: null,
          year_ahead_at: null,
          question_credits: cur.questions,
          person_credits: 0,
          poster_credits: 0,
        }] : [],
      };
    }
    if (text.startsWith('SELECT code, months, redeemed_at, created_at FROM plus_gift_codes')) {
      return {
        rows: [...giftCodes.entries()]
          .filter(([, g]) => g.buyer === String(params[0]))
          .map(([code, g]) => ({ code, months: g.months, redeemed_at: null, created_at: new Date() })),
      };
    }
    if (text.startsWith('INSERT INTO payment_provider_events')) {
      const key = `google_play:${params[0]}`;
      if (providerEvents.has(key)) return { rows: [] };
      providerEvents.add(key);
      return { rows: [{ id: 1 }] };
    }
    throw new Error(`Unexpected SQL in test pool: ${text}`);
  });

  const client = { query, release: jest.fn() };
  return {
    pool: { query, connect: jest.fn(async () => client) } as any,
    storePurchases,
    entitlements,
    users,
    productState,
    giftCodes,
    providerEvents,
  };
}

function mockFetchJson(payload: unknown, ok = true, status = ok ? 200 : 400) {
  return {
    ok,
    status,
    json: jest.fn().mockResolvedValue(payload),
  };
}

describe('Google Play Billing catalog & server verification', () => {
  const originalEnv = process.env;
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    clearGooglePlayTokenCache();
    resetGooglePlaySchemaCache();
    process.env = {
      ...originalEnv,
      GOOGLE_PLAY_SERVICE_ACCOUNT_EMAIL: 'billing-bot@nebo-test.iam.gserviceaccount.com',
      GOOGLE_PLAY_SERVICE_ACCOUNT_PRIVATE_KEY: TEST_PRIVATE_KEY,
      GOOGLE_PLAY_PACKAGE_NAME: 'ru.tvoygoroskop.app',
    };
    (getPremiumEntitlementState as jest.Mock).mockResolvedValue({
      state: 'paid',
      isPremium: true,
      source: 'google_play',
      startsAt: '2026-09-01T00:00:00.000Z',
      endsAt: '2026-10-01T00:00:00.000Z',
      autoRenew: true,
      productId: 'premium_month',
      period: 'P1M',
    });
  });

  afterAll(() => {
    process.env = originalEnv;
    global.fetch = originalFetch;
  });

  it('maps all 3 subscriptions and all 20 one-time products accurately', () => {
    expect(Object.keys(GOOGLE_PLAY_SUBSCRIPTION_PLANS).sort()).toEqual([
      'premium_month',
      'premium_quarter',
      'premium_year',
    ]);
    expect(GOOGLE_PLAY_SUBSCRIPTION_PLANS.premium_month.supportsIntroOffer).toBe(true);
    expect(GOOGLE_PLAY_SUBSCRIPTION_PLANS.premium_month.productType).toBe('subs');
    expect(getAllGooglePlaySubscriptionSkus()).toHaveLength(3);

    const oneTimeIds = Object.keys(ONE_TIME_PRODUCTS).sort();
    expect(Object.keys(GOOGLE_PLAY_ONE_TIME_PRODUCTS).sort()).toEqual(oneTimeIds);
    expect(getAllGooglePlayOneTimeSkus()).toHaveLength(20);
    for (const id of oneTimeIds as Array<keyof typeof ONE_TIME_PRODUCTS>) {
      expect(GOOGLE_PLAY_ONE_TIME_PRODUCTS[id].consumable).toBe(ONE_TIME_PRODUCTS[id].consumable);
      expect(GOOGLE_PLAY_ONE_TIME_PRODUCTS[id].productType).toBe('inapp');
      expect(GOOGLE_PLAY_ONE_TIME_PRODUCTS[id].fallbackPriceUsd).toBeGreaterThan(0);
      expect(GOOGLE_PLAY_ONE_TIME_PRODUCTS[id].fallbackPriceEur).toBeGreaterThan(0);
    }
    expect(formatGooglePlayFallbackPrice(GOOGLE_PLAY_SUBSCRIPTION_PLANS.premium_month, 'USD')).toBe('$3.99');
    expect(formatGooglePlayFallbackPrice(GOOGLE_PLAY_SUBSCRIPTION_PLANS.premium_month, 'EUR')).toBe('3.99 EUR');
  });

  it('signs a valid RS256 service account JWT for Android Publisher OAuth2', () => {
    const jwt = createGoogleServiceAccountJwt(
      { clientEmail: 'billing-bot@nebo-test.iam.gserviceaccount.com', privateKey: TEST_PRIVATE_KEY },
      1_700_000_000,
    );
    const [headerB64, payloadB64, sigB64] = jwt.split('.');
    expect(JSON.parse(Buffer.from(headerB64, 'base64url').toString('utf8'))).toEqual({
      alg: 'RS256',
      typ: 'JWT',
    });
    expect(JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'))).toEqual({
      iss: 'billing-bot@nebo-test.iam.gserviceaccount.com',
      scope: 'https://www.googleapis.com/auth/androidpublisher',
      aud: 'https://oauth2.googleapis.com/token',
      iat: 1_700_000_000,
      exp: 1_700_003_600,
    });
    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${headerB64}.${payloadB64}`);
    verifier.end();
    expect(verifier.verify(TEST_PUBLIC_KEY, Buffer.from(sigB64, 'base64url'))).toBe(true);
  });

  it('derives subscription states correctly for active, grace, canceled, and expired', () => {
    const now = new Date('2026-09-10T00:00:00.000Z');
    const future = '2026-10-10T00:00:00.000Z';
    const past = '2026-09-01T00:00:00.000Z';

    expect(deriveGooglePlaySubscriptionSnapshot({
      subscriptionState: 'SUBSCRIPTION_STATE_ACTIVE',
      lineItems: [{ productId: 'premium_month', expiryTime: future, autoRenewingPlan: { autoRenewEnabled: true } }],
    }, now)).toMatchObject({ state: 'paid', isPremium: true, autoRenewing: true });

    expect(deriveGooglePlaySubscriptionSnapshot({
      subscriptionState: 'SUBSCRIPTION_STATE_IN_GRACE_PERIOD',
      lineItems: [{ productId: 'premium_month', expiryTime: future, autoRenewingPlan: { autoRenewEnabled: true } }],
    }, now)).toMatchObject({ state: 'grace', isPremium: true });

    expect(deriveGooglePlaySubscriptionSnapshot({
      subscriptionState: 'SUBSCRIPTION_STATE_CANCELED',
      lineItems: [{ productId: 'premium_month', expiryTime: future, autoRenewingPlan: { autoRenewEnabled: false } }],
    }, now)).toMatchObject({ state: 'cancelled_active', isPremium: true, autoRenewing: false });

    expect(deriveGooglePlaySubscriptionSnapshot({
      subscriptionState: 'SUBSCRIPTION_STATE_ON_HOLD',
      lineItems: [{ productId: 'premium_month', expiryTime: future }],
    }, now)).toMatchObject({ state: 'expired', isPremium: false });

    expect(deriveGooglePlaySubscriptionSnapshot({
      subscriptionState: 'SUBSCRIPTION_STATE_ACTIVE',
      lineItems: [{ productId: 'premium_month', expiryTime: past }],
    }, now)).toMatchObject({ state: 'expired', isPremium: false });
  });

  it('verifies an active subscription, grants Premium on users + entitlements, and queues ops event', async () => {
    const { pool, users, storePurchases, entitlements } = createFakeBillingPool();
    const expiry = new Date(Date.now() + 30 * 86_400_000).toISOString();
    global.fetch = jest.fn()
      .mockResolvedValueOnce(mockFetchJson({ access_token: 'gp-access-1', expires_in: 3600 }))
      .mockResolvedValueOnce(mockFetchJson({
        subscriptionState: 'SUBSCRIPTION_STATE_ACTIVE',
        latestOrderId: 'GPA.1234-5678-9012',
        externalAccountIdentifiers: { obfuscatedExternalAccountId: '42' },
        lineItems: [{
          productId: 'premium_month',
          expiryTime: expiry,
          autoRenewingPlan: { autoRenewEnabled: true },
        }],
      })) as any;

    const result = await verifyGooglePlaySubscription(
      { userId: '42', productId: 'premium_month', purchaseToken: 'tok-sub-active-1' },
      pool,
    );

    expect(result.purchaseActive).toBe(true);
    expect(result.status).toBe('paid');
    expect(result.orderId).toBe('GPA.1234-5678-9012');
    expect(users.get('42')?.premiumUntil).toBe(expiry);
    expect(storePurchases.size).toBe(1);
    expect(entitlements.size).toBe(1);
    expect(enqueueNeboOpsEvent).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        eventType: 'payment_confirmed',
        userId: '42',
        payload: expect.objectContaining({ provider: 'google_play', productId: 'premium_month' }),
      }),
    );
  });

  it('rejects subscription receipt hijacking when obfuscatedExternalAccountId mismatches or is missing', async () => {
    const { pool, storePurchases } = createFakeBillingPool();
    const expiry = new Date(Date.now() + 30 * 86_400_000).toISOString();
    global.fetch = jest.fn()
      .mockResolvedValueOnce(mockFetchJson({ access_token: 'gp-access-2', expires_in: 3600 }))
      .mockResolvedValueOnce(mockFetchJson({
        subscriptionState: 'SUBSCRIPTION_STATE_ACTIVE',
        externalAccountIdentifiers: { obfuscatedExternalAccountId: '999' },
        lineItems: [{ productId: 'premium_month', expiryTime: expiry }],
      }))
      .mockResolvedValueOnce(mockFetchJson({
        subscriptionState: 'SUBSCRIPTION_STATE_ACTIVE',
        lineItems: [{ productId: 'premium_month', expiryTime: expiry }],
      })) as any;

    await expect(
      verifyGooglePlaySubscription({ userId: '42', purchaseToken: 'tok-hijack' }, pool),
    ).rejects.toThrow('GOOGLE_PLAY_PURCHASE_USER_MISMATCH');

    await expect(
      verifyGooglePlaySubscription({ userId: '42', purchaseToken: 'tok-no-account' }, pool),
    ).rejects.toThrow('GOOGLE_PLAY_PURCHASE_ACCOUNT_REQUIRED');

    expect(storePurchases.size).toBe(0);
  });

  it('grants one-time products idempotently and generates gift codes once', async () => {
    const { pool } = createFakeBillingPool();
    global.fetch = jest.fn()
      .mockResolvedValueOnce(mockFetchJson({ access_token: 'gp-access-3', expires_in: 3600 }))
      .mockResolvedValueOnce(mockFetchJson({
        purchaseState: 0,
        orderId: 'GPA.ONE-1',
        obfuscatedExternalAccountId: '42',
      }))
      .mockResolvedValueOnce(mockFetchJson({
        purchaseState: 0,
        orderId: 'GPA.ONE-1',
        obfuscatedExternalAccountId: '42',
      }))
      .mockResolvedValueOnce(mockFetchJson({
        purchaseState: 0,
        orderId: 'GPA.GIFT-1',
        obfuscatedExternalAccountId: '42',
      }))
      .mockResolvedValueOnce(mockFetchJson({
        purchaseState: 0,
        orderId: 'GPA.GIFT-1',
        obfuscatedExternalAccountId: '42',
      })) as any;

    const first = await verifyGooglePlayOneTimePurchase(
      { userId: '42', productId: 'spread_one', purchaseToken: 'tok-spread-1' },
      pool,
    );
    const second = await verifyGooglePlayOneTimePurchase(
      { userId: '42', productId: 'spread_one', purchaseToken: 'tok-spread-1' },
      pool,
    );
    expect(first.alreadyApplied).toBe(false);
    expect(first.consumable).toBe(true);
    expect(first.snapshot.spreadCredits).toBe(1);
    expect(second.alreadyApplied).toBe(true);
    expect(second.snapshot.spreadCredits).toBe(1);

    const giftFirst = await verifyGooglePlayOneTimePurchase(
      { userId: '42', productId: 'gift_plus_3m', purchaseToken: 'tok-gift-1' },
      pool,
    );
    const giftRetry = await verifyGooglePlayOneTimePurchase(
      { userId: '42', productId: 'gift_plus_3m', purchaseToken: 'tok-gift-1' },
      pool,
    );
    expect(giftFirst.giftCode).toMatch(/^NEBO-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    expect(giftRetry.alreadyApplied).toBe(true);
    expect(giftRetry.giftCode).toBe(giftFirst.giftCode);
  });

  it('processes RTDN Pub/Sub notifications for subscription, one-time, and voided purchases with token auth', async () => {
    process.env.GOOGLE_PLAY_RTDN_TOKEN = 'super-secret-rtdn-token';
    const { pool, entitlements } = createFakeBillingPool();
    const expiry = new Date(Date.now() + 30 * 86_400_000).toISOString();

    const encode = (obj: unknown) => ({
      message: {
        messageId: `msg-${Math.random()}`,
        data: Buffer.from(JSON.stringify(obj), 'utf8').toString('base64'),
      },
    });

    // Wrong token rejected
    await expect(
      processGooglePlayRtdn(
        encode({ packageName: 'ru.tvoygoroskop.app', testNotification: { version: '1.0' } }),
        { authorizationHeader: 'Bearer wrong-token' },
        pool,
      ),
    ).rejects.toThrow('GOOGLE_PLAY_RTDN_UNAUTHORIZED');

    // Valid token + subscriptionNotification
    global.fetch = jest.fn()
      .mockResolvedValueOnce(mockFetchJson({ access_token: 'gp-access-4', expires_in: 3600 }))
      .mockResolvedValueOnce(mockFetchJson({
        subscriptionState: 'SUBSCRIPTION_STATE_ACTIVE',
        latestOrderId: 'GPA.RTDN-1',
        externalAccountIdentifiers: { obfuscatedExternalAccountId: '42' },
        lineItems: [{ productId: 'premium_month', expiryTime: expiry, autoRenewingPlan: { autoRenewEnabled: true } }],
      }))
      .mockResolvedValueOnce(mockFetchJson({
        purchaseState: 0,
        orderId: 'GPA.RTDN-OTP-1',
        obfuscatedExternalAccountId: '42',
      })) as any;

    const subRes = await processGooglePlayRtdn(
      encode({
        packageName: 'ru.tvoygoroskop.app',
        subscriptionNotification: {
          notificationType: 2,
          purchaseToken: 'tok-rtdn-sub',
          subscriptionId: 'premium_month',
        },
      }),
      { authorizationHeader: 'Bearer super-secret-rtdn-token' },
      pool,
    );
    expect(subRes).toMatchObject({ kind: 'subscription', userId: '42', state: 'paid', purchaseActive: true });

    // oneTimeProductNotification
    const otpRes = await processGooglePlayRtdn(
      encode({
        packageName: 'ru.tvoygoroskop.app',
        oneTimeProductNotification: {
          notificationType: 1,
          purchaseToken: 'tok-rtdn-otp',
          sku: 'spread_one',
        },
      }),
      { queryToken: 'super-secret-rtdn-token' },
      pool,
    );
    expect(otpRes).toMatchObject({ kind: 'one_time', userId: '42', productId: 'spread_one', granted: true });

    // voidedPurchaseNotification revokes active subscription
    const voidRes = await processGooglePlayRtdn(
      encode({
        packageName: 'ru.tvoygoroskop.app',
        voidedPurchaseNotification: {
          purchaseToken: 'tok-rtdn-sub',
          orderId: 'GPA.RTDN-1',
          productType: 1,
          refundType: 1,
        },
      }),
      { authorizationHeader: 'Bearer super-secret-rtdn-token' },
      pool,
    );
    expect(voidRes).toMatchObject({ kind: 'voided', userId: '42', revoked: true });
    expect([...entitlements.values()][0]?.status).toBe('expired');
    expect(enqueueNeboOpsEvent).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ eventType: 'payment_refunded', userId: '42' }),
    );
  });

  it('ships a Google Play Billing 9.2.1 Capacitor Java plugin with all required methods', () => {
    const pluginPath = path.join(
      process.cwd(),
      'android/app/src/googlePlay/java/ru/tvoygoroskop/app/googleplay/GooglePlayBillingPlugin.java',
    );
    const source = fs.readFileSync(pluginPath, 'utf8');
    expect(source).toContain('@CapacitorPlugin(name = "GooglePlayBilling")');
    expect(source).toContain('PendingPurchasesParams');
    expect(source).toContain('QueryProductDetailsResult');
    expect(source).toContain('setObfuscatedAccountId');
    expect(source).toContain('public void isAvailable(');
    expect(source).toContain('public void getProducts(');
    expect(source).toContain('public void purchaseSubscription(');
    expect(source).toContain('public void purchaseProduct(');
    expect(source).toContain('public void acknowledgePurchase(');
    expect(source).toContain('public void consumePurchase(');
    expect(source).toContain('public void queryPurchases(');
  });
});

describe('Google Play Billing client service', () => {
  function loadClient(nativeBridge: Record<string, jest.Mock>) {
    jest.resetModules();
    const apiFetch = jest.fn();
    jest.doMock('@capacitor/core', () => ({
      Capacitor: { getPlatform: () => 'android' },
      registerPlugin: () => nativeBridge,
    }));
    jest.doMock('../lib/distributionChannel', () => ({
      canUseGooglePlayBilling: () => true,
      resolveDistributionChannel: () => 'google_play',
    }));
    jest.doMock('../services/apiClient', () => ({ apiFetch }));
    return {
      apiFetch,
      service: require('../services/googlePlayBillingService') as typeof import('../services/googlePlayBillingService'),
    };
  }

  it('selects intro offer token, validates on backend, and acknowledges subscription', async () => {
    const nativeBridge = {
      isAvailable: jest.fn().mockResolvedValue({ available: true, subscriptionsSupported: true }),
      getProducts: jest.fn().mockResolvedValue({
        products: [{
          productId: 'premium_month',
          productType: 'subs',
          formattedPrice: '$4.99',
          offers: [
            { offerToken: 'base-tok', basePlanId: 'monthly-base', offerId: null, pricingPhases: [] },
            { offerToken: 'intro-tok', basePlanId: 'monthly-base', offerId: 'monthly-intro', pricingPhases: [] },
          ],
        }],
      }),
      purchaseSubscription: jest.fn().mockResolvedValue({
        status: 'PURCHASED',
        productId: 'premium_month',
        purchaseToken: 'gp-token-1',
        isAcknowledged: false,
      }),
      acknowledgePurchase: jest.fn().mockResolvedValue({ acknowledged: true }),
    };
    const { apiFetch, service } = loadClient(nativeBridge);
    const entitlement = {
      state: 'paid',
      isPremium: true,
      source: 'google_play',
      startsAt: '2026-09-01T00:00:00.000Z',
      endsAt: '2026-10-01T00:00:00.000Z',
      autoRenew: true,
      productId: 'premium_month',
      period: 'P1M',
    };
    apiFetch.mockResolvedValueOnce(mockFetchJson({ purchaseActive: true, entitlement }));

    const result = await service.requestGooglePlayPayment({ id: '42' } as any, 'premium_month');
    expect(result).toEqual({ status: 'completed', entitlement });
    expect(nativeBridge.purchaseSubscription).toHaveBeenCalledWith({
      productId: 'premium_month',
      offerToken: 'intro-tok',
      obfuscatedAccountId: '42',
    });
    expect(nativeBridge.acknowledgePurchase).toHaveBeenCalledWith({ purchaseToken: 'gp-token-1' });
  });

  it('rechecks only the original Google Play token and SKU, and needs a confirmed grant before consumption', async () => {
    const purchase = { productId: 'spread_one', purchaseToken: 'current', status: 'PURCHASED' };
    const native = {
      isAvailable: jest.fn().mockResolvedValue({ available: true }),
      purchaseProduct: jest.fn().mockResolvedValue({ ...purchase, status: 'PENDING' }),
      queryPurchases: jest.fn(),
      consumePurchase: jest.fn().mockResolvedValue({ consumed: true }),
    };
    const { apiFetch, service } = loadClient(native);
    const result = await service.buyGooglePlayOneTimeProduct('42', 'spread_one');
    if (result.status !== 'pending' || !result.recheck) throw new Error('Expected a pending order');
    native.queryPurchases.mockResolvedValueOnce({ purchases: [] }).mockResolvedValueOnce({ purchases: [
      { ...purchase, purchaseToken: 'older' }, { ...purchase, productId: 'spread_3' }, { ...purchase, status: 'PENDING' },
    ] }).mockResolvedValue({ purchases: [purchase] });
    await expect(result.recheck()).resolves.toMatchObject({ status: 'pending' });
    await expect(result.recheck()).resolves.toMatchObject({ status: 'pending' });
    expect(apiFetch).not.toHaveBeenCalled();
    apiFetch.mockResolvedValueOnce(mockFetchJson({})).mockResolvedValueOnce(mockFetchJson({ snapshot: { spreadCredits: 1 } }));
    await expect(result.recheck()).resolves.toMatchObject({ status: 'pending' });
    expect(native.consumePurchase).not.toHaveBeenCalled();
    await expect(result.recheck()).resolves.toMatchObject({ status: 'completed', snapshot: { spreadCredits: 1 } });
    expect(native.consumePurchase).toHaveBeenCalledTimes(1);
    expect(native.consumePurchase).toHaveBeenCalledWith({ purchaseToken: 'current' });
    expect(native.purchaseProduct).toHaveBeenCalledTimes(1);
  });

  it('consumes consumable one-time purchases and acknowledges non-consumable ones after backend confirmation', async () => {
    const nativeBridge = {
      isAvailable: jest.fn().mockResolvedValue({ available: true }),
      purchaseProduct: jest.fn()
        .mockResolvedValueOnce({ status: 'PURCHASED', productId: 'spread_one', purchaseToken: 'tok-c', isAcknowledged: false })
        .mockResolvedValueOnce({ status: 'PURCHASED', productId: 'natal_full', purchaseToken: 'tok-nc', isAcknowledged: false }),
      consumePurchase: jest.fn().mockResolvedValue({ consumed: true }),
      acknowledgePurchase: jest.fn().mockResolvedValue({ acknowledged: true }),
    };
    const { apiFetch, service } = loadClient(nativeBridge);
    apiFetch
      .mockResolvedValueOnce(mockFetchJson({ snapshot: { esoUntil: null, spreadCredits: 1, giftCodes: [] }, giftCode: null, consumable: true }))
      .mockResolvedValueOnce(mockFetchJson({ snapshot: { esoUntil: null, spreadCredits: 1, natalFull: true, giftCodes: [] }, giftCode: null, consumable: false }));

    const consumableRes = await service.buyGooglePlayOneTimeProduct('42', 'spread_one');
    expect(consumableRes.status).toBe('completed');
    expect(nativeBridge.consumePurchase).toHaveBeenCalledWith({ purchaseToken: 'tok-c' });

    const nonConsumableRes = await service.buyGooglePlayOneTimeProduct('42', 'natal_full');
    expect(nonConsumableRes.status).toBe('completed');
    expect(nativeBridge.acknowledgePurchase).toHaveBeenCalledWith({ purchaseToken: 'tok-nc' });
  });
});
