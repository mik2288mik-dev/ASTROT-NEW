import { generateKeyPairSync } from 'node:crypto';

const mockGetPool = jest.fn();
const mockGetPremiumEntitlementState = jest.fn();
const mockQueuePersonalForecastPrewarm = jest.fn();
const mockEnqueueNeboOpsEvent = jest.fn(async (..._args: unknown[]) => undefined);
const mockWakeNeboOpsDelivery = jest.fn();
const mockAuth = jest.fn();
const mockRecovery = jest.fn();
jest.mock('../lib/auth/appAuth', () => ({ requireAppUser: (...args: unknown[]) => mockAuth(...args) }));
jest.mock('../lib/auth/accountIdentity', () => ({ userHasRecoveryIdentity: (...args: unknown[]) => mockRecovery(...args) }));

jest.mock('../lib/db', () => ({
  getPool: (...args: unknown[]) => mockGetPool(...args),
}));
jest.mock('../lib/contentArchitecture', () => ({
  getPremiumEntitlementState: (...args: unknown[]) => mockGetPremiumEntitlementState(...args),
  publicPremiumEntitlementSnapshot: (value: unknown) => value,
}));
jest.mock('../lib/personalForecastPrewarm', () => ({
  queuePersonalForecastPrewarmForUser: (...args: unknown[]) => mockQueuePersonalForecastPrewarm(...args),
}));
jest.mock('../lib/neboOps', () => ({
  enqueueNeboOpsEvent: (...args: unknown[]) => mockEnqueueNeboOpsEvent(...args),
  wakeNeboOpsDelivery: (...args: unknown[]) => mockWakeNeboOpsDelivery(...args),
}));

import {
  RuStorePaymentError,
  fetchRuStoreInvoice,
  validateRuStorePurchase,
} from '../lib/rustorePayments';
import validateHandler from '../pages/api/payments/rustore/validate';

async function postValidation(body: unknown) {
  let status = 0;
  let result: any;
  const res = {
    setHeader: jest.fn(),
    status(code: number) { status = code; return this; },
    json(value: unknown) { result = value; },
  };
  await validateHandler({ method: 'POST', body } as never, res as never);
  return { status, body: result };
}

describe('RuStore purchase ownership', () => {
  const originalFetch = global.fetch;
  const originalEnv = process.env;
  const privateKey = generateKeyPairSync('rsa', { modulusLength: 2048 })
    .privateKey.export({ format: 'der', type: 'pkcs8' })
    .toString('base64');

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...originalEnv, RUSTORE_PAY_MODE: 'production' };
    process.env.RUSTORE_PACKAGE_NAME = 'ru.example.app';
    process.env.RUSTORE_ALLOWED_PRODUCT_IDS = 'premium_month';
    process.env.RUSTORE_KEY_ID = 'test-key';
    process.env.RUSTORE_PRIVATE_KEY_BASE64 = privateKey;
    mockGetPremiumEntitlementState.mockResolvedValue({ state: 'paid', isPremium: true });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    process.env = originalEnv;
  });

  it('rejects a provider response without externalAccountId before touching the ledger', async () => {
    const queries: string[] = [];
    const client = {
      query: jest.fn(async (sql: string) => {
        queries.push(sql);
        return { rowCount: 1, rows: [] };
      }),
      release: jest.fn(),
    };
    mockGetPool.mockReturnValue({ connect: jest.fn(async () => client) });
    global.fetch = jest.fn(async (input) => new Response(JSON.stringify(
      String(input).includes('/public/auth')
        ? { code: 'OK', body: { jwe: 'public-token', ttl: 900 } }
        : {
            code: 'OK',
            timestamp: new Date().toISOString(),
            body: {
              paymentState: 1,
              autoRenewing: true,
              expiryTimeMillis: Date.now() + 86_400_000,
            },
          },
    ), { status: 200 })) as typeof fetch;

    await expect(validateRuStorePurchase({
      userId: '101',
      productId: 'premium_month',
      purchaseId: 'purchase-without-owner',
    })).rejects.toMatchObject({
      code: 'RUSTORE_PURCHASE_ACCOUNT_REQUIRED',
    });
    expect(queries.some((sql) => sql.includes('INSERT INTO store_purchases'))).toBe(false);
    expect(queries.some((sql) => sql.includes('INSERT INTO premium_entitlements'))).toBe(false);
  });

  it('cannot grant when a concurrent insert established another purchase owner', async () => {
    global.fetch = jest.fn(async (input) => new Response(JSON.stringify(
      String(input).includes('/public/auth')
        ? { code: 'OK', body: { jwe: 'public-token', ttl: 900 } }
        : {
            code: 'OK',
            timestamp: new Date().toISOString(),
            body: {
              paymentState: 1,
              autoRenewing: true,
              externalAccountId: '101',
              expiryTimeMillis: Date.now() + 86_400_000,
            },
          },
    ), { status: 200 })) as typeof fetch;

    let insertAttempted = false;
    const queries: string[] = [];
    const client = {
      query: jest.fn(async (sql: string) => {
        queries.push(sql);
        if (sql.includes('INSERT INTO store_purchases')) {
          insertAttempted = true;
          return { rowCount: 0, rows: [] };
        }
        if (sql.includes('SELECT user_id') && sql.includes('store_purchases')) {
          return insertAttempted
            ? { rowCount: 1, rows: [{ user_id: '202' }] }
            : { rowCount: 0, rows: [] };
        }
        return { rowCount: 1, rows: [] };
      }),
      release: jest.fn(),
    };
    mockGetPool.mockReturnValue({ connect: jest.fn(async () => client) });

    await expect(validateRuStorePurchase({
      userId: '101',
      productId: 'premium_month',
      purchaseId: 'one-purchase-one-owner',
    })).rejects.toMatchObject({
      code: 'RUSTORE_PURCHASE_OWNED_BY_ANOTHER_USER',
    });

    expect(queries.findIndex((sql) => sql.includes('INSERT INTO store_purchases')))
      .toBeLessThan(queries.findIndex((sql) => sql.includes('SELECT user_id')));
    expect(queries.some((sql) => sql.includes('INSERT INTO premium_entitlements'))).toBe(false);
  });

  it('uses the mandatory RuStore response timestamp as the ledger freshness token', async () => {
    const providerTimestamp = '2026-08-13T10:00:00.000654321Z';
    global.fetch = jest.fn(async (input) => new Response(JSON.stringify(
      String(input).includes('/public/auth')
        ? { code: 'OK', body: { jwe: 'public-token', ttl: 900 } }
        : {
            code: 'OK',
            timestamp: providerTimestamp,
            body: {
              paymentState: 1,
              autoRenewing: true,
              externalAccountId: '101',
              expiryTimeMillis: Date.now() + 86_400_000,
            },
          },
    ), { status: 200 })) as typeof fetch;

    const paramsBySql: Array<{ sql: string; params: unknown[] | undefined }> = [];
    const client = {
      query: jest.fn(async (sql: string, params?: unknown[]) => {
        paramsBySql.push({ sql, params });
        if (sql.includes('SELECT user_id') && sql.includes('store_purchases')) {
          return {
            rowCount: 1,
            rows: [{
              user_id: '101',
              status: 'paid',
              entitlement_state: 'paid',
              auto_renewing: true,
              expires_at: new Date(Date.now() + 86_400_000),
              last_validated_at: null,
              provider_event_time: null,
              provider_period: null,
              provider_status: null,
              provider_subscription_event_type: null,
            }],
          };
        }
        return { rowCount: 1, rows: [] };
      }),
      release: jest.fn(),
    };
    mockGetPool.mockReturnValue({ connect: jest.fn(async () => client) });

    await validateRuStorePurchase({
      userId: '101',
      productId: 'premium_month',
      purchaseId: 'provider-timestamp-ordering',
    });

    const ledgerUpdate = paramsBySql.find(({ sql }) => sql.includes('UPDATE store_purchases'));
    expect(ledgerUpdate?.params?.[9]).toBe(providerTimestamp);
  });

  it('lets PostgreSQL compare same-millisecond provider timestamps at full precision', async () => {
    const olderTimestamp = '2026-08-13T10:00:00.000123456Z';
    global.fetch = jest.fn(async (input) => new Response(JSON.stringify(
      String(input).includes('/public/auth')
        ? { code: 'OK', body: { jwe: 'public-token', ttl: 900 } }
        : {
            code: 'OK',
            timestamp: olderTimestamp,
            body: {
              paymentState: 0,
              autoRenewing: false,
              externalAccountId: '101',
              expiryTimeMillis: Date.now() - 1,
            },
          },
    ), { status: 200 })) as typeof fetch;

    const queries: Array<{ sql: string; params?: unknown[] }> = [];
    const client = {
      query: jest.fn(async (sql: string, params?: unknown[]) => {
        queries.push({ sql, params });
        if (sql.includes('INSERT INTO store_purchases')) return { rowCount: 0, rows: [] };
        if (sql.includes('SELECT user_id') && sql.includes('store_purchases')) {
          return {
            rowCount: 1,
            rows: [{
              user_id: '101',
              status: 'paid',
              entitlement_state: 'paid',
              auto_renewing: true,
              expires_at: new Date(Date.now() + 86_400_000),
              last_validated_at: '2026-08-13T10:00:00.000987654Z',
              provider_event_time: null,
              provider_event_time_raw: null,
              provider_period: null,
              provider_status: null,
              provider_subscription_event_type: null,
              stored_validation_is_newer: true,
              validation_timestamp_is_equal: false,
              incoming_provider_event_is_newer: false,
              provider_event_timestamp_is_equal: false,
            }],
          };
        }
        return { rowCount: 1, rows: [] };
      }),
      release: jest.fn(),
    };
    mockGetPool.mockReturnValue({ connect: jest.fn(async () => client) });

    await expect(validateRuStorePurchase({
      userId: '101',
      productId: 'premium_month',
      purchaseId: 'same-ms-ordering',
    })).resolves.toMatchObject({ status: 'paid' });

    const ledgerRead = queries.find(({ sql }) => sql.includes('stored_validation_is_newer'));
    expect(ledgerRead?.params).toEqual(['same-ms-ordering', olderTimestamp, null]);
    expect(queries.some(({ sql }) => sql.includes('UPDATE store_purchases'))).toBe(false);
  });

  it('validates an authorized sandbox subscription for a negative bigint tester ID with purchaseType=0, zero AI prewarm, and zero Telegram ops', async () => {
    const prevMode = process.env.RUSTORE_PAY_MODE;
    const prevIds = process.env.RUSTORE_SANDBOX_TESTER_USER_IDS;
    process.env.RUSTORE_PAY_MODE = 'production';
    process.env.RUSTORE_SANDBOX_TESTER_USER_IDS = '-9001';
    const requestedUrls: string[] = [];
    global.fetch = jest.fn(async (input) => {
      requestedUrls.push(String(input));
      return new Response(JSON.stringify(
        String(input).includes('/public/auth')
          ? { code: 'OK', body: { jwe: 'public-token', ttl: 900 } }
          : {
              code: 'OK',
              timestamp: new Date().toISOString(),
              body: {
                paymentState: 1,
                autoRenewing: true,
                externalAccountId: '-9001',
                purchaseType: 0,
                expiryTimeMillis: Date.now() + 86_400_000,
              },
            },
      ), { status: 200 });
    }) as typeof fetch;

    const queries: Array<{ sql: string; params?: unknown[] }> = [];
    const client = {
      query: jest.fn(async (sql: string, params?: unknown[]) => {
        queries.push({ sql, params });
        if (sql.includes('SELECT user_id') && sql.includes('store_purchases')) {
          return {
            rowCount: 1,
            rows: [{
              user_id: '-9001',
              status: 'paid',
              entitlement_state: 'paid',
              auto_renewing: true,
              is_sandbox: true,
              expires_at: new Date(Date.now() + 86_400_000),
              last_validated_at: null,
              provider_event_time: null,
              provider_period: null,
              provider_status: null,
              provider_subscription_event_type: null,
            }],
          };
        }
        return { rowCount: 1, rows: [] };
      }),
      release: jest.fn(),
    };
    mockGetPool.mockReturnValue({ connect: jest.fn(async () => client) });

    try {
      await expect(validateRuStorePurchase({
        userId: '-9001',
        productId: 'premium_month',
        purchaseId: 'sandbox-sub-1',
        sandbox: true,
      })).resolves.toMatchObject({ status: 'paid', purchaseActive: true });

      expect(requestedUrls.some((url) => url.includes('/public/sandbox/v4/subscription/ru.example.app/premium_month/sandbox-sub-1'))).toBe(true);
      const insertCall = queries.find(({ sql }) => sql.includes('INSERT INTO store_purchases'));
      expect(insertCall?.params?.[7]).toBe(true);
      const entitlementCall = queries.find(({ sql }) => sql.includes('INSERT INTO premium_entitlements'));
      expect(String(entitlementCall?.params?.[3] || '')).toContain('"sandbox":true');
      expect(queries.some(({ sql }) => sql.includes('INSERT INTO user_app_events'))).toBe(false);
      expect(mockQueuePersonalForecastPrewarm).not.toHaveBeenCalled();
      expect(mockEnqueueNeboOpsEvent).not.toHaveBeenCalled();
      expect(mockWakeNeboOpsDelivery).not.toHaveBeenCalled();
    } finally {
      if (prevMode === undefined) delete process.env.RUSTORE_PAY_MODE; else process.env.RUSTORE_PAY_MODE = prevMode;
      if (prevIds === undefined) delete process.env.RUSTORE_SANDBOX_TESTER_USER_IDS; else process.env.RUSTORE_SANDBOX_TESTER_USER_IDS = prevIds;
    }
  });

  it('rejects a sandbox subscription response missing purchaseType=0 before touching the ledger', async () => {
    const prevMode = process.env.RUSTORE_PAY_MODE;
    const prevIds = process.env.RUSTORE_SANDBOX_TESTER_USER_IDS;
    process.env.RUSTORE_PAY_MODE = 'production';
    process.env.RUSTORE_SANDBOX_TESTER_USER_IDS = '-9001';
    global.fetch = jest.fn(async (input) => new Response(JSON.stringify(
      String(input).includes('/public/auth')
        ? { code: 'OK', body: { jwe: 'public-token', ttl: 900 } }
        : {
            code: 'OK',
            timestamp: new Date().toISOString(),
            body: {
              paymentState: 1,
              autoRenewing: true,
              externalAccountId: '-9001',
              expiryTimeMillis: Date.now() + 86_400_000,
            },
          },
    ), { status: 200 })) as typeof fetch;

    const client = { query: jest.fn(), release: jest.fn() };
    mockGetPool.mockReturnValue({ connect: jest.fn(async () => client) });

    try {
      await expect(validateRuStorePurchase({
        userId: '-9001',
        productId: 'premium_month',
        purchaseId: 'sandbox-missing-purchase-type',
        sandbox: true,
      })).rejects.toMatchObject({ code: 'RUSTORE_SANDBOX_NOT_ALLOWED' });
      expect(client.query).not.toHaveBeenCalled();
    } finally {
      if (prevMode === undefined) delete process.env.RUSTORE_PAY_MODE; else process.env.RUSTORE_PAY_MODE = prevMode;
      if (prevIds === undefined) delete process.env.RUSTORE_SANDBOX_TESTER_USER_IDS; else process.env.RUSTORE_SANDBOX_TESTER_USER_IDS = prevIds;
    }
  });

  it('fails closed on sandbox when is_sandbox column is missing, while real production purchases still succeed on legacy schema', async () => {
    const prevMode = process.env.RUSTORE_PAY_MODE;
    const prevIds = process.env.RUSTORE_SANDBOX_TESTER_USER_IDS;
    process.env.RUSTORE_PAY_MODE = 'production';
    process.env.RUSTORE_SANDBOX_TESTER_USER_IDS = '-9001';

    const missingColError = Object.assign(new Error('column "is_sandbox" of relation "store_purchases" does not exist'), { code: '42703' });

    const sandboxQueries: string[] = [];
    const sandboxClient = {
      query: jest.fn(async (sql: string) => {
        sandboxQueries.push(sql);
        if (sql.includes('INSERT INTO store_purchases') && sql.includes('is_sandbox')) {
          throw missingColError;
        }
        return { rowCount: 1, rows: [] };
      }),
      release: jest.fn(),
    };
    mockGetPool.mockReturnValue({ connect: jest.fn(async () => sandboxClient) });
    global.fetch = jest.fn(async (input) => new Response(JSON.stringify(
      String(input).includes('/public/auth')
        ? { code: 'OK', body: { jwe: 'public-token', ttl: 900 } }
        : {
            code: 'OK',
            timestamp: new Date().toISOString(),
            body: {
              paymentState: 1,
              autoRenewing: true,
              externalAccountId: '-9001',
              purchaseType: 0,
              expiryTimeMillis: Date.now() + 86_400_000,
            },
          },
    ), { status: 200 })) as typeof fetch;

    try {
      await expect(validateRuStorePurchase({
        userId: '-9001',
        productId: 'premium_month',
        purchaseId: 'sandbox-pre-migration',
        sandbox: true,
      })).rejects.toMatchObject({ code: 'RUSTORE_SANDBOX_SCHEMA_REQUIRED' });
      expect(sandboxQueries.some((sql) => sql.includes('ROLLBACK'))).toBe(true);
      expect(sandboxQueries.some((sql) => sql.includes('INSERT INTO premium_entitlements'))).toBe(false);
      expect(mockQueuePersonalForecastPrewarm).not.toHaveBeenCalled();
      expect(mockEnqueueNeboOpsEvent).not.toHaveBeenCalled();

      // Now verify a REAL production purchase still succeeds cleanly during rolling deploy before mvp_067 runs.
      const realQueries: string[] = [];
      const realClient = {
        query: jest.fn(async (sql: string) => {
          realQueries.push(sql);
          if (sql.includes('INSERT INTO store_purchases') && sql.includes('is_sandbox')) {
            throw missingColError;
          }
          if (sql.includes('SELECT user_id') && sql.includes('store_purchases')) {
            return {
              rowCount: 1,
              rows: [{
                user_id: '101',
                status: 'paid',
                entitlement_state: 'paid',
                auto_renewing: true,
                expires_at: new Date(Date.now() + 86_400_000),
                last_validated_at: null,
                provider_event_time: null,
                provider_period: null,
                provider_status: null,
                provider_subscription_event_type: null,
              }],
            };
          }
          return { rowCount: 1, rows: [] };
        }),
        release: jest.fn(),
      };
      mockGetPool.mockReturnValue({ connect: jest.fn(async () => realClient) });
      global.fetch = jest.fn(async (input) => new Response(JSON.stringify(
        String(input).includes('/public/auth')
          ? { code: 'OK', body: { jwe: 'public-token', ttl: 900 } }
          : {
              code: 'OK',
              timestamp: new Date().toISOString(),
              body: {
                paymentState: 1,
                autoRenewing: true,
                externalAccountId: '101',
                expiryTimeMillis: Date.now() + 86_400_000,
              },
            },
      ), { status: 200 })) as typeof fetch;

      await expect(validateRuStorePurchase({
        userId: '101',
        productId: 'premium_month',
        purchaseId: 'real-pre-migration',
        sandbox: false,
      })).resolves.toMatchObject({ status: 'paid', purchaseActive: true });
      expect(realQueries.some((sql) => sql.includes('INSERT INTO premium_entitlements'))).toBe(true);
      expect(mockQueuePersonalForecastPrewarm).toHaveBeenCalledTimes(1);
      expect(mockEnqueueNeboOpsEvent).toHaveBeenCalledTimes(1);
      expect(mockWakeNeboOpsDelivery).toHaveBeenCalledTimes(1);
    } finally {
      if (prevMode === undefined) delete process.env.RUSTORE_PAY_MODE; else process.env.RUSTORE_PAY_MODE = prevMode;
      if (prevIds === undefined) delete process.env.RUSTORE_SANDBOX_TESTER_USER_IDS; else process.env.RUSTORE_SANDBOX_TESTER_USER_IDS = prevIds;
    }
  });

  it('rejects a purchaseType=0 sandbox payload when validating on the production path', async () => {
    global.fetch = jest.fn(async (input) => new Response(JSON.stringify(
      String(input).includes('/public/auth')
        ? { code: 'OK', body: { jwe: 'public-token', ttl: 900 } }
        : {
            code: 'OK',
            timestamp: new Date().toISOString(),
            body: {
              paymentState: 1,
              autoRenewing: true,
              externalAccountId: '101',
              purchaseType: 0,
              expiryTimeMillis: Date.now() + 86_400_000,
            },
          },
    ), { status: 200 })) as typeof fetch;

    const client = { query: jest.fn(), release: jest.fn() };
    mockGetPool.mockReturnValue({ connect: jest.fn(async () => client) });

    await expect(validateRuStorePurchase({
      userId: '101',
      productId: 'premium_month',
      purchaseId: 'spoofed-sandbox-on-prod',
      sandbox: false,
    })).rejects.toMatchObject({ code: 'RUSTORE_SANDBOX_NOT_ALLOWED' });
    expect(client.query).not.toHaveBeenCalled();
  });

  it.each([false, true])('1 RUB promo through client, API and restart, sandbox=%s', async (sandbox) => {
    const userId = '-9223372036854775808';
    const productId = 'premium_month';
    const purchaseId = 'promo-purchase';
    process.env.RUSTORE_SANDBOX_TESTER_USER_IDS = userId;
    process.env.NEXT_PUBLIC_RUSTORE_PRODUCT_PREMIUM_MONTH = productId;
    mockAuth.mockResolvedValue({ userId });
    mockRecovery.mockResolvedValue(true);
    const purchase = { productId, purchaseId, productType: 'SUBSCRIPTION', ...(sandbox ? { sandbox: true } : {}) };
    const native = {
      getAvailability: jest.fn().mockResolvedValue({ available: true }),
      getProducts: jest.fn().mockResolvedValue({ products: [{
        productId, type: 'SUBSCRIPTION', amountLabel: '1 ₽', price: 100, currency: 'RUB',
        subscriptionInfo: { periods: [
          { type: 'PromoPeriod', duration: 'P1M', price: 100, currency: 'RUB' },
          { type: 'MainPeriod', duration: 'P1M', price: 24900, currency: 'RUB' },
        ] },
      }] }),
      purchase: jest.fn().mockResolvedValue(purchase),
      getPurchases: jest.fn().mockResolvedValue({ purchases: [{ ...purchase, status: 'ACTIVE' }] }),
    };
    let written = false;
    let premium = false;
    const now = Date.now();
    const expiry = now + 86_400_000;
    const queries = jest.fn(async (sql: string, values: unknown[] = []) => {
      if (sql.includes('INSERT INTO store_purchases')) {
        const first = !written;
        written = true;
        return { rowCount: first ? 1 : 0, rows: [] };
      }
      if (sql.includes('SELECT 1 FROM store_purchases sp')) return { rows: written ? [{}] : [] };
      if (sql.includes('SELECT user_id') && sql.includes('FROM store_purchases')) {
        return { rows: [{ user_id: userId, external_product_id: productId, is_sandbox: sandbox,
          entitlement_state: 'paid', expires_at: new Date(expiry) }] };
      }
      if (sql.includes('INSERT INTO premium_entitlements')) {
        premium = values[0] === userId && values[1] === 'paid' && values[4] === (sandbox ? 'rustore_sandbox' : 'rustore');
      }
      return { rows: [], rowCount: 1 };
    });
    mockGetPool.mockReturnValue({ connect: async () => ({ query: queries, release: jest.fn() }) });
    mockGetPremiumEntitlementState.mockImplementation(async () => ({
      state: premium ? 'paid' : 'free', isPremium: premium, source: 'rustore', startsAt: new Date(now).toISOString(),
      endsAt: new Date(expiry).toISOString(), autoRenew: true, productId, period: null,
    }));
    const providerPaths: string[] = [];
    global.fetch = jest.fn(async (url) => {
      const path = new URL(String(url)).pathname;
      if (path === '/public/auth/') return Response.json({ code: 'OK', body: { jwe: 'local', ttl: 900 } });
      providerPaths.push(path);
      // A real restore may omit the optional external ID after the first verified binding.
      return Response.json({ code: 'OK', timestamp: new Date(now + providerPaths.length).toISOString(), body: {
        paymentState: 1, autoRenewing: true, expiryTimeMillis: String(expiry), priceAmountMicros: '249000000',
        ...(!written || sandbox ? { externalAccountId: userId } : {}), ...(sandbox ? { purchaseType: 0 } : {}),
      } });
    }) as typeof fetch;
    const requests: Record<string, unknown>[] = [];
    const apiFetch = async (path: string, options: { body: string }) => {
      if (path === '/api/auth/identities') return Response.json({ identities: [{ provider: 'vk' }] });
      const body = JSON.parse(options.body);
      requests.push(body);
      const response = await postValidation({ ...body, userId: '12345' });
      return Response.json(response.body, { status: response.status });
    };
    const restart = () => {
      let service!: typeof import('../services/rustorePayService');
      jest.isolateModules(() => {
        jest.doMock('@capacitor/core', () => ({ Capacitor: { getPlatform: () => 'android' }, registerPlugin: () => native }));
        jest.doMock('../lib/distributionChannel', () => ({ canUseRuStorePay: () => true }));
        jest.doMock('../services/apiClient', () => ({ apiFetch }));
        service = require('../services/rustorePayService');
      });
      return service;
    };
    const client = restart();
    const buy = () => client.requestRuStorePayment({ id: userId } as never, 'premium_month');
    const [a, b] = await Promise.all([buy(), buy()]);
    expect(a).toMatchObject({ status: 'completed', entitlement: { isPremium: true } });
    expect(b).toEqual(a);
    const afterRestart = restart();
    const restored = await Promise.all([afterRestart.restoreRuStorePurchases(userId), afterRestart.restoreRuStorePurchases(userId)]);
    expect(restored).toEqual([[a], [a]]);
    expect(native.purchase).toHaveBeenCalledTimes(1);
    expect(native.purchase).toHaveBeenCalledWith(expect.objectContaining({ appUserId: userId }));
    expect(native.getPurchases).toHaveBeenCalledTimes(1);
    expect(requests.map((r) => r.sandbox)).toEqual(sandbox ? [true, true] : [undefined, undefined]);
    expect(providerPaths).toEqual(Array(2).fill('/public/' + (sandbox ? 'sandbox/' : '') + 'v4/subscription/ru.example.app/premium_month/promo-purchase'));
    expect(mockQueuePersonalForecastPrewarm).toHaveBeenCalledTimes(sandbox ? 0 : 1);
    expect(mockEnqueueNeboOpsEvent).toHaveBeenCalledTimes(sandbox ? 0 : 1);
    if (!sandbox) expect(JSON.stringify(mockEnqueueNeboOpsEvent.mock.calls[0][1])).not.toContain('amountMinor');
  });

  it('refuses guest, foreign and unlisted sandbox claims before provider lookup', async () => {
    global.fetch = jest.fn();
    const body = { purchaseId: 'p', productId: 'premium_month', userId: '-9001', sandbox: true };
    process.env.RUSTORE_SANDBOX_TESTER_USER_IDS = '-9001';
    mockAuth.mockRejectedValueOnce(Object.assign(new Error('Unauthorized'), { status: 401 }));
    expect((await postValidation(body)).status).toBe(401);
    mockAuth.mockResolvedValue({ userId: '42' });
    mockRecovery.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    expect((await postValidation(body)).body.error).toBe('RECOVERY_IDENTITY_REQUIRED');
    expect((await postValidation(body)).body.error).toBe('RUSTORE_SANDBOX_NOT_ALLOWED');
    expect(global.fetch).not.toHaveBeenCalled();
    expect(mockGetPool).not.toHaveBeenCalled();
  });

  it('keeps unconfirmed paymentState 0 pending instead of expiring the purchase on restore', async () => {
    global.fetch = jest.fn(async (input) => Response.json(String(input).includes('/public/auth')
      ? { code: 'OK', body: { jwe: 'local', ttl: 900 } }
      : { code: 'OK', timestamp: new Date().toISOString(), body: {
          externalAccountId: '42', paymentState: 0, expiryTimeMillis: Date.now() + 60_000,
        } })) as typeof fetch;
    const query = jest.fn(async (sql: string) => sql.includes('SELECT user_id')
      ? { rows: [{ user_id: '42', is_sandbox: false }], rowCount: 1 } : { rows: [], rowCount: 1 });
    mockGetPool.mockReturnValue({ connect: async () => ({ query, release: jest.fn() }) });
    await expect(validateRuStorePurchase({ userId: '42', productId: 'premium_month', purchaseId: 'p' }))
      .rejects.toMatchObject({ code: 'RUSTORE_PURCHASE_VALIDATION_PENDING' });
    expect(query).toHaveBeenCalledWith('ROLLBACK');
    expect(query.mock.calls.some(([sql]) => sql.includes('premium_entitlements'))).toBe(false);
  });

  it.each([false, true])('uses the dedicated V2 invoice endpoint and preserves the exact invoice number, sandbox=%s', async (sandbox) => {
    process.env.RUSTORE_CONSOLE_APP_ID = '12345';
    const invoice = '9123456789012345678';
    const seen: string[] = [];
    global.fetch = jest.fn(async (input) => {
      if (String(input).includes('/public/auth')) return Response.json({ code: 'OK', body: { jwe: 'local', ttl: 900 } });
      seen.push(String(input));
      return new Response(`{"code":"OK","timestamp":"2026-01-01T10:00:00Z","body":{"invoiceId":${invoice},"appId":12345}}`);
    }) as typeof fetch;
    await expect(fetchRuStoreInvoice(invoice, sandbox)).resolves.toMatchObject({ body: { invoiceId: invoice } });
    expect(seen).toEqual(['https://public-api-m.rustore.ru/public/' + (sandbox ? 'sandbox/' : '') + 'v2/invoices/' + invoice]);
    await expect(fetchRuStoreInvoice('00012', sandbox)).rejects.toMatchObject({ code: 'RUSTORE_INVOICE_ID_REQUIRED' });
  });
});
