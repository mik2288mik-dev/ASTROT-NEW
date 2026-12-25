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
  createYooKassaPayment,
  isYooKassaConfigured,
  reconcileYooKassaPayment,
  resetYooKassaSchemaCache,
} from '../lib/yookassaPayments';
import { enqueueNeboOpsEvent } from '../lib/neboOps';
import { getPremiumEntitlementState } from '../lib/contentArchitecture';
import capabilitiesHandler from '../pages/api/payments/capabilities';
import createRouteHandler from '../pages/api/payments/yookassa/create';
import webhookRouteHandler from '../pages/api/payments/yookassa/webhook';

function createFakeYooKassaPool() {
  const ykPayments = new Map<string, {
    userId: string;
    kind: string;
    productId: string;
    status: string;
    grantedAt: Date | null;
  }>();
  const users = new Map<string, { premiumUntil: string | null }>([
    ['42', { premiumUntil: null }],
    ['77', { premiumUntil: null }],
  ]);
  const entitlements = new Map<string, { status: string; endsAt: string }>();
  const oneTimePurchases = new Map<string, string>();
  const productState = new Map<string, { questions: number; spreads: number }>();
  const giftCodes = new Map<string, { invoice: string; buyer: string; days: number; months: number }>();

  const query = jest.fn(async (sql: string, params: any[] = []) => {
    const text = sql.replace(/\s+/g, ' ').trim();
    if (
      text.startsWith('CREATE TABLE')
      || text === 'BEGIN'
      || text === 'COMMIT'
      || text === 'ROLLBACK'
      || text.startsWith('SELECT pg_advisory_xact_lock')
    ) {
      return { rows: [], rowCount: 0 };
    }
    if (text.startsWith('INSERT INTO yookassa_payments')) {
      const id = String(params[0]);
      const prev = ykPayments.get(id);
      ykPayments.set(id, {
        userId: String(params[2]),
        kind: text.includes("'subscription'") ? 'subscription' : text.includes("'one_time'") ? 'one_time' : String(params[3]),
        productId: text.includes("'subscription'") || text.includes("'one_time'") ? String(params[3]) : String(params[4]),
        status: text.includes("'succeeded'") ? 'succeeded' : String(params[6] || 'pending'),
        grantedAt: text.includes('NOW(),') ? (prev?.grantedAt || new Date()) : (prev?.grantedAt || null),
      });
      return { rows: [], rowCount: 1 };
    }
    if (text.startsWith('SELECT user_id, granted_at FROM yookassa_payments')) {
      const row = ykPayments.get(String(params[0]));
      return { rows: row ? [{ user_id: row.userId, granted_at: row.grantedAt }] : [] };
    }
    if (text.startsWith("UPDATE yookassa_payments SET status = 'succeeded', granted_at = NOW()")) {
      const row = ykPayments.get(String(params[0]));
      if (row) {
        row.status = 'succeeded';
        row.grantedAt = new Date();
      }
      return { rows: [], rowCount: 1 };
    }
    if (text.startsWith("UPDATE yookassa_payments SET status = 'refunded'")) {
      const row = ykPayments.get(String(params[0]));
      if (row) row.status = 'refunded';
      return { rows: [], rowCount: 1 };
    }
    if (text.startsWith('UPDATE yookassa_payments SET status = $2')) {
      const row = ykPayments.get(String(params[0]));
      if (row) row.status = String(params[1]);
      return { rows: [], rowCount: 1 };
    }
    if (text.startsWith('SELECT premium_until FROM users')) {
      const user = users.get(String(params[0]));
      return { rows: user ? [{ premium_until: user.premiumUntil }] : [] };
    }
    if (text.startsWith('UPDATE users SET premium_until')) {
      users.set(String(params[0]), { premiumUntil: String(params[1]) });
      return { rows: [], rowCount: 1 };
    }
    if (text.startsWith('INSERT INTO premium_entitlements')) {
      const meta = JSON.parse(String(params[2]));
      entitlements.set(`${params[0]}:${meta.paymentId}`, { status: 'active', endsAt: String(params[1]) });
      return { rows: [], rowCount: 1 };
    }
    if (text.startsWith('UPDATE premium_entitlements')) {
      const ent = entitlements.get(`${params[0]}:${params[1]}`);
      if (ent) ent.status = 'expired';
      return { rows: [], rowCount: 1 };
    }
    if (text.startsWith('INSERT INTO one_time_purchases')) {
      const key = `${params[6]}:${params[2]}`;
      if (oneTimePurchases.has(key)) return { rows: [] };
      oneTimePurchases.set(key, String(params[0]));
      return { rows: [{ id: 1 }] };
    }
    if (text.startsWith('SELECT user_id FROM one_time_purchases')) {
      const owner = oneTimePurchases.get(`${params[0]}:${params[1]}`);
      return { rows: owner ? [{ user_id: owner }] : [] };
    }
    if (text.startsWith('INSERT INTO user_product_state (user_id, question_credits)')) {
      const cur = productState.get(String(params[0])) || { questions: 0, spreads: 0 };
      productState.set(String(params[0]), { ...cur, questions: cur.questions + Number(params[1]) });
      return { rows: [] };
    }
    if (text.startsWith('INSERT INTO plus_gift_codes')) {
      if (giftCodes.has(String(params[0]))) return { rows: [] };
      giftCodes.set(String(params[0]), {
        days: Number(params[1]),
        months: Number(params[2]),
        buyer: String(params[3]),
        invoice: String(params[4]),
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
    throw new Error(`Unexpected SQL in YooKassa test pool: ${text}`);
  });

  const client = { query, release: jest.fn() };
  return {
    pool: { query, connect: jest.fn(async () => client) } as any,
    ykPayments,
    users,
    entitlements,
    productState,
    giftCodes,
  };
}

function mockFetchJson(payload: unknown, ok = true, status = ok ? 200 : 400) {
  return {
    ok,
    status,
    json: jest.fn().mockResolvedValue(payload),
  };
}

function mockRes() {
  const res: any = {
    statusCode: 200,
    headers: {} as Record<string, string>,
    body: undefined as any,
    setHeader(key: string, value: string) { this.headers[key] = value; },
    status(code: number) { this.statusCode = code; return this; },
    json(payload: any) { this.body = payload; return this; },
  };
  return res;
}

describe('YooKassa server payments', () => {
  const originalEnv = process.env;
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    resetYooKassaSchemaCache();
    process.env = {
      ...originalEnv,
      GOOGLE_PLAY_RU_YOOKASSA_ENABLED: '1',
      YOOKASSA_SHOP_ID: '123456',
      YOOKASSA_SECRET_KEY: 'test_secret_key_value',
      YOOKASSA_RETURN_URL: 'https://www.tvoi-goroskop.ru/payment-return',
    };
    (getPremiumEntitlementState as jest.Mock).mockResolvedValue({
      state: 'paid',
      isPremium: true,
      source: 'yookassa',
      startsAt: '2026-09-01T00:00:00.000Z',
      endsAt: '2026-10-01T00:00:00.000Z',
      autoRenew: false,
      productId: 'premium_month',
      period: null,
    });
  });

  afterAll(() => {
    process.env = originalEnv;
    global.fetch = originalFetch;
  });

  it('fails closed with 503 YOOKASSA_NOT_CONFIGURED when feature flag or credentials are absent', async () => {
    process.env.GOOGLE_PLAY_RU_YOOKASSA_ENABLED = '0';
    expect(isYooKassaConfigured()).toBe(false);

    const res = mockRes();
    await createRouteHandler({ method: 'POST', body: { kind: 'subscription', productId: 'premium_month' } } as any, res);
    expect(res.statusCode).toBe(503);
    expect(res.body).toEqual({ error: 'YOOKASSA_NOT_CONFIGURED' });

    process.env.GOOGLE_PLAY_RU_YOOKASSA_ENABLED = '1';
    delete process.env.YOOKASSA_SECRET_KEY;
    expect(isYooKassaConfigured()).toBe(false);
    await expect(
      createYooKassaPayment({ userId: '42', kind: 'subscription', productId: 'premium_month' }, createFakeYooKassaPool().pool),
    ).rejects.toMatchObject({ code: 'YOOKASSA_NOT_CONFIGURED', httpStatus: 503 });
  });

  it('reports payment capabilities accurately from GET /api/payments/capabilities', () => {
    process.env.NEXT_PUBLIC_RUSTORE_PAYMENTS_ENABLED = '1';
    delete process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON;
    delete process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_EMAIL;
    delete process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_PRIVATE_KEY;

    const res = mockRes();
    capabilitiesHandler({ method: 'GET' } as any, res);
    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({
      googlePlayBilling: false,
      yookassa: true,
      rustore: true,
    });
  });

  it('creates a YooKassa payment with Basic Auth, Idempotence-Key, metadata, and 54-FZ receipt', async () => {
    const { pool, ykPayments } = createFakeYooKassaPool();
    global.fetch = jest.fn().mockResolvedValueOnce(mockFetchJson({
      id: 'yk-pay-100',
      status: 'pending',
      confirmation: { confirmation_url: 'https://yoomoney.ru/checkout/payments/v2/contract?orderId=yk-pay-100' },
    })) as any;

    const created = await createYooKassaPayment(
      {
        userId: '42',
        kind: 'subscription',
        productId: 'premium_month',
        idempotenceKey: 'idem-100',
        customerEmail: 'user@example.com',
      },
      pool,
    );

    expect(created).toMatchObject({
      paymentId: 'yk-pay-100',
      status: 'pending',
      amountRub: 249,
      currency: 'RUB',
      kind: 'subscription',
      productId: 'premium_month',
    });
    expect(ykPayments.has('yk-pay-100')).toBe(true);

    const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toBe('https://api.yookassa.ru/v3/payments');
    expect(init.headers['Idempotence-Key']).toBe('idem-100');
    expect(init.headers.Authorization).toBe(`Basic ${Buffer.from('123456:test_secret_key_value').toString('base64')}`);
    const sent = JSON.parse(init.body);
    expect(sent.metadata).toEqual({ userId: '42', kind: 'subscription', productId: 'premium_month' });
    expect(sent.confirmation.return_url).toBe('https://www.tvoi-goroskop.ru/payment-return');
    expect(sent.receipt.customer).toEqual({ email: 'user@example.com' });
    expect(sent.receipt.items[0].amount).toEqual({ value: '249.00', currency: 'RUB' });
  });

  it('re-verifies directly with YooKassa API before granting subscriptions and stays idempotent on retry', async () => {
    const { pool, users, entitlements } = createFakeYooKassaPool();
    const apiPayment = {
      id: 'yk-pay-sub-1',
      status: 'succeeded',
      paid: true,
      amount: { value: '599.00', currency: 'RUB' },
      metadata: { userId: '42', kind: 'subscription', productId: 'premium_quarter' },
    };
    global.fetch = jest.fn()
      .mockResolvedValueOnce(mockFetchJson(apiPayment))
      .mockResolvedValueOnce(mockFetchJson(apiPayment)) as any;

    const first = await reconcileYooKassaPayment('yk-pay-sub-1', { expectedUserId: '42' }, pool);
    const firstPremiumUntil = users.get('42')?.premiumUntil;
    const second = await reconcileYooKassaPayment('yk-pay-sub-1', { expectedUserId: '42' }, pool);

    expect(first.granted).toBe(true);
    expect(first.alreadyApplied).toBe(false);
    expect(Date.parse(firstPremiumUntil!)).toBeGreaterThan(Date.now() + 89 * 86_400_000);
    expect(entitlements.get('42:yk-pay-sub-1')?.status).toBe('active');

    expect(second.granted).toBe(true);
    expect(second.alreadyApplied).toBe(true);
    expect(users.get('42')?.premiumUntil).toBe(firstPremiumUntil);
    expect(enqueueNeboOpsEvent).toHaveBeenCalledTimes(1);
  });

  it('never trusts forged webhook body status and grants nothing when YooKassa API says pending', async () => {
    const { pool, users } = createFakeYooKassaPool();
    global.fetch = jest.fn().mockResolvedValueOnce(mockFetchJson({
      id: 'yk-pay-forged',
      status: 'pending',
      paid: false,
      amount: { value: '249.00', currency: 'RUB' },
      metadata: { userId: '42', kind: 'subscription', productId: 'premium_month' },
    })) as any;

    const result = await reconcileYooKassaPayment('yk-pay-forged', {}, pool);
    expect(result.granted).toBe(false);
    expect(result.status).toBe('pending');
    expect(users.get('42')?.premiumUntil).toBeNull();
  });

  it('rejects cross-user access and underpaid amounts', async () => {
    const { pool } = createFakeYooKassaPool();
    global.fetch = jest.fn()
      .mockResolvedValueOnce(mockFetchJson({
        id: 'yk-pay-other',
        status: 'succeeded',
        paid: true,
        amount: { value: '249.00', currency: 'RUB' },
        metadata: { userId: '77', kind: 'subscription', productId: 'premium_month' },
      }))
      .mockResolvedValueOnce(mockFetchJson({
        id: 'yk-pay-cheap',
        status: 'succeeded',
        paid: true,
        amount: { value: '1.00', currency: 'RUB' },
        metadata: { userId: '42', kind: 'subscription', productId: 'premium_month' },
      })) as any;

    await expect(
      reconcileYooKassaPayment('yk-pay-other', { expectedUserId: '42' }, pool),
    ).rejects.toMatchObject({ code: 'YOOKASSA_PAYMENT_USER_MISMATCH', httpStatus: 403 });

    await expect(
      reconcileYooKassaPayment('yk-pay-cheap', { expectedUserId: '42' }, pool),
    ).rejects.toMatchObject({ code: 'YOOKASSA_AMOUNT_MISMATCH', httpStatus: 422 });
  });

  it('grants one-time products and gift codes idempotently and handles refunds', async () => {
    const { pool, entitlements } = createFakeYooKassaPool();
    global.fetch = jest.fn()
      .mockResolvedValueOnce(mockFetchJson({
        id: 'yk-otp-1',
        status: 'succeeded',
        paid: true,
        amount: { value: '149.00', currency: 'RUB' },
        metadata: { userId: '42', kind: 'one_time', productId: 'questions_10' },
      }))
      .mockResolvedValueOnce(mockFetchJson({
        id: 'yk-otp-1',
        status: 'succeeded',
        paid: true,
        amount: { value: '149.00', currency: 'RUB' },
        metadata: { userId: '42', kind: 'one_time', productId: 'questions_10' },
      }))
      .mockResolvedValueOnce(mockFetchJson({
        id: 'yk-gift-1',
        status: 'succeeded',
        paid: true,
        amount: { value: '249.00', currency: 'RUB' },
        metadata: { userId: '42', kind: 'one_time', productId: 'gift_plus_1m' },
      }))
      .mockResolvedValueOnce(mockFetchJson({
        id: 'yk-sub-refund',
        status: 'succeeded',
        paid: true,
        amount: { value: '249.00', currency: 'RUB' },
        refunded_amount: { value: '249.00', currency: 'RUB' },
        metadata: { userId: '42', kind: 'subscription', productId: 'premium_month' },
      })) as any;

    const q1 = await reconcileYooKassaPayment('yk-otp-1', {}, pool);
    const q2 = await reconcileYooKassaPayment('yk-otp-1', {}, pool);
    expect(q1.snapshot?.questionCredits).toBe(10);
    expect(q2.alreadyApplied).toBe(true);
    expect(q2.snapshot?.questionCredits).toBe(10);

    const gift = await reconcileYooKassaPayment('yk-gift-1', {}, pool);
    expect(gift.giftCode).toMatch(/^NEBO-[A-Z2-9]{4}-[A-Z2-9]{4}$/);

    entitlements.set('42:yk-sub-refund', { status: 'active', endsAt: '2026-10-01T00:00:00.000Z' });
    const refund = await reconcileYooKassaPayment('yk-sub-refund', {}, pool);
    expect(refund.refunded).toBe(true);
    expect(entitlements.get('42:yk-sub-refund')?.status).toBe('expired');
    expect(enqueueNeboOpsEvent).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ eventType: 'payment_refunded', userId: '42' }),
    );
  });

  it('rejects malformed webhook payloads cleanly', async () => {
    const res = mockRes();
    await webhookRouteHandler({ method: 'POST', body: { event: 'payment.succeeded', object: {} } } as any, res);
    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({ error: 'YOOKASSA_PAYMENT_ID_REQUIRED' });
  });
});

describe('YooKassa client service', () => {
  function loadClient() {
    jest.resetModules();
    const apiFetch = jest.fn();
    jest.doMock('../services/apiClient', () => ({ apiFetch }));
    return {
      apiFetch,
      service: require('../services/yookassaPaymentService') as typeof import('../services/yookassaPaymentService'),
    };
  }

  it('checks capabilities, creates checkout, and polls until completed', async () => {
    const { apiFetch, service } = loadClient();
    apiFetch
      .mockResolvedValueOnce(mockFetchJson({ yookassa: true }))
      .mockResolvedValueOnce(mockFetchJson({
        paymentId: 'yk-client-1',
        status: 'pending',
        confirmationUrl: 'https://yoomoney.ru/pay/1',
        amountRub: 249,
        currency: 'RUB',
      }))
      .mockResolvedValueOnce(mockFetchJson({ status: 'pending', granted: false }))
      .mockResolvedValueOnce(mockFetchJson({
        status: 'succeeded',
        granted: true,
        kind: 'subscription',
        productId: 'premium_month',
      }));

    await expect(service.canUseYooKassaPayment()).resolves.toBe(true);
    // Cached second call does not hit network
    await expect(service.canUseYooKassaPayment()).resolves.toBe(true);
    expect(apiFetch).toHaveBeenCalledTimes(1);

    const checkout = await service.createYooKassaCheckout({
      kind: 'subscription',
      productId: 'premium_month',
    });
    expect(checkout).toMatchObject({
      ok: true,
      paymentId: 'yk-client-1',
      confirmationUrl: 'https://yoomoney.ru/pay/1',
    });

    const polled = await service.pollYooKassaPaymentStatus('yk-client-1', {
      intervalMs: 200,
      timeoutMs: 2_000,
    });
    expect(polled).toMatchObject({
      status: 'completed',
      paymentId: 'yk-client-1',
      kind: 'subscription',
      productId: 'premium_month',
    });
  });
});
