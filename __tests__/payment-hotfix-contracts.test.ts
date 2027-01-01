import fs from 'node:fs';
import path from 'node:path';
import { sanitizeTraceEvent } from '../lib/appTelemetry';
import { purchaseReturnState } from '../lib/canvasApp/accessJourney';
import { canvasCheckoutEvent, canvasTraceView } from '../lib/canvasApp/telemetry';
import { enqueueNeboOpsEvent, renderNeboOpsMessage, shouldDeliverNeboOpsEvent } from '../lib/neboOps';
import { collectDailySeriesForPeriod, collectMetrics, planLabel, planPriceRub } from '../lib/productMetrics';
import { assertRuStoreSubscriptionEnvironment, resolveRuStoreRequestSandboxMode, RuStorePaymentError } from '../lib/rustorePayments';
import { rustoreValidationErrorStatus } from '../pages/api/payments/rustore/validate';

const ROOT = path.resolve(__dirname, '..');
const read = (file: string) => fs.readFileSync(path.join(ROOT, file), 'utf8');

function jsonResponse(body: unknown, ok = true, status = ok ? 200 : 500) {
  return {
    ok,
    status,
    json: jest.fn().mockResolvedValue(body),
  };
}

function loadOneTimeService(nativeBridge: Record<string, jest.Mock>) {
  let service!: typeof import('../services/oneTimePurchaseService');
  const apiFetch = jest.fn();
  jest.isolateModules(() => {
    jest.doMock('@capacitor/core', () => ({
      Capacitor: { getPlatform: () => 'android' },
      registerPlugin: () => nativeBridge,
    }));
    jest.doMock('../lib/distributionChannel', () => ({
      canUseRuStorePay: () => true,
      canUseGooglePlayBilling: () => false,
      resolveDistributionChannel: () => 'rustore',
    }));
    jest.doMock('../services/apiClient', () => ({ apiFetch }));
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    service = require('../services/oneTimePurchaseService');
  });
  return { apiFetch, service };
}

describe('payment hotfix regressions and contracts', () => {
  it('blocks RuStore one-time checkout before payment sheet when account has no recovery identity', async () => {
    const nativeBridge = {
      getAvailability: jest.fn(),
      purchaseProduct: jest.fn(),
      acknowledgePurchase: jest.fn(),
      getPurchases: jest.fn(),
    };
    const { apiFetch, service } = loadOneTimeService(nativeBridge);
    apiFetch.mockResolvedValueOnce(jsonResponse({ identities: [] }));

    await expect(service.buyOneTimeProduct('42', 'natal_full')).resolves.toEqual({
      status: 'unavailable',
      reason: 'RECOVERY_IDENTITY_REQUIRED',
    });
    expect(nativeBridge.getAvailability).not.toHaveBeenCalled();
    expect(nativeBridge.purchaseProduct).not.toHaveBeenCalled();
  });

  it('returns failed instead of false payPending when RuStore rejects before payment sheet', async () => {
    const stored = new Map<string, string>();
    Object.defineProperty(global, 'window', {
      configurable: true,
      value: {
        localStorage: {
          getItem: (k: string) => stored.get(k) ?? null,
          setItem: (k: string, v: string) => stored.set(k, v),
          removeItem: (k: string) => stored.delete(k),
        },
      },
    });
    const nativeBridge = {
      getAvailability: jest.fn().mockResolvedValue({ available: true }),
      purchaseProduct: jest.fn().mockRejectedValue(new Error('RUSTORE_PRODUCT_NOT_PUBLISHED')),
      acknowledgePurchase: jest.fn(),
      getPurchases: jest.fn(),
    };
    const { apiFetch, service } = loadOneTimeService(nativeBridge);
    apiFetch.mockResolvedValueOnce(jsonResponse({ identities: [{ provider: 'yandex' }] }));

    try {
      await expect(service.buyOneTimeProduct('42', 'natal_full')).resolves.toEqual({
        status: 'failed',
        reason: 'RUSTORE_PRODUCT_NOT_PUBLISHED',
      });
      expect(nativeBridge.getPurchases).not.toHaveBeenCalled();
      expect(JSON.parse(stored.get('nebo.onetime.pending.v1:42') || '[]')).toEqual([]);
    } finally {
      Reflect.deleteProperty(global, 'window');
    }
  });

  it('returns failed instead of false pending when RUSTORE_PURCHASE_FAILED left no order in RuStore', async () => {
    const stored = new Map<string, string>();
    Object.defineProperty(global, 'window', {
      configurable: true,
      value: {
        localStorage: {
          getItem: (k: string) => stored.get(k) ?? null,
          setItem: (k: string, v: string) => stored.set(k, v),
          removeItem: (k: string) => stored.delete(k),
        },
      },
    });
    const nativeBridge = {
      getAvailability: jest.fn().mockResolvedValue({ available: true }),
      purchaseProduct: jest.fn().mockRejectedValue(new Error('RUSTORE_PURCHASE_FAILED')),
      acknowledgePurchase: jest.fn(),
      getPurchases: jest.fn().mockResolvedValue({ purchases: [] }),
    };
    const { apiFetch, service } = loadOneTimeService(nativeBridge);
    apiFetch.mockResolvedValueOnce(jsonResponse({ identities: [{ provider: 'vk' }] }));

    try {
      await expect(service.buyOneTimeProduct('42', 'tips_199')).resolves.toEqual({
        status: 'failed',
        reason: 'RUSTORE_PURCHASE_FAILED',
      });
      expect(nativeBridge.getPurchases).toHaveBeenCalledTimes(1);
      expect(JSON.parse(stored.get('nebo.onetime.pending.v1:42') || '[]')).toEqual([]);
    } finally {
      Reflect.deleteProperty(global, 'window');
    }
  });

  it.each(['RUSTORE_PURCHASE_USER_MISMATCH', 'RUSTORE_PURCHASE_OWNED_BY_ANOTHER_USER'])(
    'does not block an account with another owner’s unacknowledged invoice (%s)', async (reason) => {
      const stored = new Map<string, string>();
      Object.defineProperty(global, 'window', { configurable: true, value: { localStorage: {
        getItem: (key: string) => stored.get(key) ?? null,
        setItem: (key: string, value: string) => stored.set(key, value),
      } } });
      const native = {
        getPurchases: jest.fn().mockResolvedValue({ purchases: [{
          productType: 'CONSUMABLE_PRODUCT', productId: 'spread_one', invoiceId: '716', purchaseId: 'other',
        }] }),
        acknowledgePurchase: jest.fn(),
      };
      const { apiFetch, service } = loadOneTimeService(native);
      apiFetch.mockResolvedValueOnce(jsonResponse({ error: reason }, false, 409));
      try {
        await expect(service.resumePendingPurchases('42')).resolves.toEqual([{ status: 'failed', reason }]);
        expect(native.acknowledgePurchase).not.toHaveBeenCalled();
        expect(JSON.parse(stored.get('nebo.onetime.pending.v1:42') || '[]')).toEqual([]);
      } finally { Reflect.deleteProperty(global, 'window'); }
    },
  );

  it.each([true, false])('reconciles an unconfirmed invoice on a second tap with storage available=%s', async (available) => {
    const stored = new Map<string, string>();
    Object.defineProperty(global, 'window', { configurable: true, value: { localStorage: {
      getItem: (key: string) => stored.get(key) ?? null,
      setItem: (key: string, value: string) => {
        if (!available) throw new Error('Storage quota exceeded');
        stored.set(key, value);
      },
    } } });
    const native = {
      getAvailability: jest.fn().mockResolvedValue({ available: true }),
      purchaseProduct: jest.fn().mockResolvedValue({ productId: 'spread_one', invoiceId: '715', purchaseId: 'p', sandbox: true }),
      acknowledgePurchase: jest.fn().mockResolvedValue({ state: 'ACKNOWLEDGED' }),
    };
    const { apiFetch, service } = loadOneTimeService(native);
    const auth = jsonResponse({ identities: [{ provider: 'vk' }] });
    apiFetch.mockResolvedValueOnce(auth)
      .mockResolvedValueOnce(jsonResponse({ error: 'RUSTORE_INVOICE_NOT_PAID' }, false, 409))
      .mockResolvedValueOnce(auth)
      .mockResolvedValueOnce(jsonResponse({ snapshot: { spreadCredits: 1 }, alreadyApplied: true }));
    try {
      const buy = () => service.buyOneTimeProduct('-9001', 'spread_one');
      const [a, b] = await Promise.all([buy(), buy()]);
      expect(a).toEqual(b);
      expect(a.status).toBe('pending');
      expect(native.acknowledgePurchase).not.toHaveBeenCalled();
      expect((await buy()).status).toBe('completed');
      expect(native.purchaseProduct).toHaveBeenCalledTimes(1);
      expect(native.acknowledgePurchase).toHaveBeenCalledTimes(1);
      expect(JSON.parse(apiFetch.mock.calls[3][1].body)).toEqual({ productId: 'spread_one', invoiceId: '715', sandbox: true });
    } finally { Reflect.deleteProperty(global, 'window'); }
  });

  it('rechecks only the tapped RuStore order, even when the SDK returns another paid order for that SKU', async () => {
    const native = {
      getAvailability: jest.fn().mockResolvedValue({ available: true }),
      purchaseProduct: jest.fn().mockResolvedValue({ productId: 'spread_one', status: 'PROCESSING' }),
      acknowledgePurchase: jest.fn().mockResolvedValue({}),
      getPurchases: jest.fn(),
    };
    const { apiFetch, service } = loadOneTimeService(native);
    apiFetch.mockResolvedValueOnce(jsonResponse({ identities: [{ provider: 'vk' }] }));
    const result = await service.buyOneTimeProduct('-9001', 'spread_one');
    if (result.status !== 'pending' || !result.recheck) throw new Error('Expected a pending order');
    const { orderId } = native.purchaseProduct.mock.calls[0][0];
    const other = { productId: 'spread_one', orderId: 'other', invoiceId: '215', purchaseId: 'old' };
    native.getPurchases.mockResolvedValueOnce({ purchases: [other, { ...other, orderId, productId: 'natal_full' }] });
    await expect(result.recheck()).resolves.toMatchObject({ status: 'pending' });
    expect(apiFetch).toHaveBeenCalledTimes(1);
    expect(native.acknowledgePurchase).not.toHaveBeenCalled();
    native.getPurchases.mockResolvedValueOnce({ purchases: [other,
      { ...other, orderId, invoiceId: '216', purchaseId: 'correct', sandbox: true }] });
    apiFetch.mockResolvedValueOnce(jsonResponse({ snapshot: { spreadCredits: 1 } }));
    await expect(result.recheck()).resolves.toMatchObject({ status: 'completed', snapshot: { spreadCredits: 1 } });
    expect(JSON.parse(apiFetch.mock.calls[1][1].body)).toEqual({ productId: 'spread_one', invoiceId: '216', sandbox: true });
    expect(native.acknowledgePurchase).toHaveBeenCalledWith({ purchaseId: 'correct' });
    expect(native.purchaseProduct).toHaveBeenCalledTimes(1);
  });

  it('preserves rich bounded checkout telemetry metadata across channels without leaking PII', () => {
    const payload = canvasCheckoutEvent('failed', {
      channel: 'rustore',
      product: 'premium_month',
      kind: 'subscription',
      reason: 'RUSTORE_NOT_AVAILABLE',
    });
    const safe = sanitizeTraceEvent({
      id: 'cb2e24f2-d79e-4d40-a77c-f1b761f0c349',
      sequence: 1,
      at: 1,
      type: 'product_event',
      screen: 'paywall',
      payload: { ...payload, orderId: 'secret-order-id', email: 'user@example.test' },
    }, 1);
    expect(safe?.payload).toEqual({
      event_name: 'purchase_failed',
      outcome: 'error',
      label: 'Приложение получило ошибку оплаты',
      source: 'canvas',
      placement: 'rustore',
      feature_key: 'premium_month',
      section: 'subscription',
      error_kind: 'RUSTORE_NOT_AVAILABLE',
    });
    expect(canvasTraceView({ screen: 'shop', popup: 'poster' })).toEqual({ screen: 'paywall', detail: 'poster' });
    expect(canvasTraceView({ screen: 'shop', popup: 'tips' })).toEqual({ screen: 'paywall', detail: 'tips' });
  });

  it('restores buyOther and buyPerson guest purchase targets after sign-in without starting checkout', () => {
    expect(purchaseReturnState({ screen: 'shop', popup: 'buyOther' })).toEqual({ screen: 'shop', popup: 'buyOther' });
    expect(purchaseReturnState({ screen: 'shop', popup: 'buyPerson' })).toEqual({ screen: 'shop', popup: 'buyPerson' });
  });

  it('resolves one-time product prices and Russian labels in productMetrics', () => {
    expect(planPriceRub('natal_full')).toBe(99);
    expect(planPriceRub('tips_199')).toBe(199);
    expect(planPriceRub('premium_month')).toBe(249);
    expect(planLabel('natal_full')).toBe('Натальная карта целиком');
  });

  it('routes buyOther/buyMatrix cleanly, restores pending RuStore subscriptions via restoreRuStorePurchases, and never fakes paid tips on pending', () => {
    const canvasApp = read('components/canvasApp/CanvasApp.tsx');
    expect(canvasApp).toContain("kind === 'buyMatrix' || kind === 'buyOther' || kind === 'buyPerson'");
    expect(read('lib/canvasApp/checkoutSelection.ts')).toContain("buyPair: 'person_reading'");
    expect(canvasApp).toContain('restoreRuStorePurchases(profileId)');
    expect(canvasApp).not.toContain("if (String(product).startsWith('tips_'))");
  });

  it('includes one_time_purchases in admin billing revenue and payments endpoints with channel, sandbox, and negative-bigint isolation', () => {
    const revenue = read('pages/api/admin/v2/billing/revenue.ts');
    const payments = read('pages/api/admin/v2/billing/payments.ts');
    const analyticsStudio = read('lib/admin/analyticsStudio.ts');
    const ownerAlerts = read('lib/ownerCriticalAlerts.ts');
    expect(revenue).toContain('FROM one_time_purchases');
    expect(revenue).toContain('oneTimeRevenueRub');
    expect(revenue).toContain('oneTimeUnpriced');
    expect(revenue).toContain('byChannel');
    expect(revenue).toContain("COALESCE(pe.metadata->>'sandbox', 'false') <> 'true'");
    expect(payments).toContain('FROM one_time_purchases');
    expect(payments).toContain("to_regclass('one_time_purchases')");
    expect(payments).toContain('is_sandbox');
    expect(payments).toContain("p.user_id ~ '^-?[0-9]+$'");
    expect(analyticsStudio).toContain("COALESCE(to_jsonb(sp)->>'is_sandbox', 'false') = 'false'");
    expect(ownerAlerts).toContain("COALESCE(payload_json->>'sandbox', 'false') <> 'true'");
  });

  it('isolates sandbox validation on production strictly to exact allowlisted tester IDs (including negative bigint), ignores RUSTORE_ALLOW_SANDBOX_TESTERS=1, and blocks sandbox ops delivery', async () => {
    const prevMode = process.env.RUSTORE_PAY_MODE;
    const prevAllow = process.env.RUSTORE_ALLOW_SANDBOX_TESTERS;
    const prevIds = process.env.RUSTORE_SANDBOX_TESTER_USER_IDS;
    const prevOpsEnabled = process.env.NEBO_OPS_TELEGRAM_ENABLED;
    process.env.RUSTORE_PAY_MODE = 'production';
    process.env.RUSTORE_ALLOW_SANDBOX_TESTERS = '1';
    process.env.RUSTORE_SANDBOX_TESTER_USER_IDS = '777, -9001, *, all';
    process.env.NEBO_OPS_TELEGRAM_ENABLED = '1';

    try {
      // Real purchase strictly stays on production endpoint (never falls back to sandbox).
      await expect(resolveRuStoreRequestSandboxMode(false, '999')).resolves.toBe(false);
      // Global RUSTORE_ALLOW_SANDBOX_TESTERS=1 has ZERO effect on production; non-listed users/admins are rejected with 403.
      await expect(resolveRuStoreRequestSandboxMode(true, '999')).rejects.toMatchObject({
        code: 'RUSTORE_SANDBOX_NOT_ALLOWED',
      });
      await expect(resolveRuStoreRequestSandboxMode(true, '42')).rejects.toMatchObject({
        code: 'RUSTORE_SANDBOX_NOT_ALLOWED',
      });
      // Wildcards in RUSTORE_SANDBOX_TESTER_USER_IDS are ignored; sign must match exact ID (-9001 != 9001).
      await expect(resolveRuStoreRequestSandboxMode(true, '*')).rejects.toMatchObject({
        code: 'RUSTORE_SANDBOX_NOT_ALLOWED',
      });
      await expect(resolveRuStoreRequestSandboxMode(true, '9001')).rejects.toMatchObject({
        code: 'RUSTORE_SANDBOX_NOT_ALLOWED',
      });
      expect(rustoreValidationErrorStatus(new RuStorePaymentError('RUSTORE_SANDBOX_NOT_ALLOWED'))).toBe(403);
      expect(rustoreValidationErrorStatus(new RuStorePaymentError('RUSTORE_SANDBOX_SCHEMA_REQUIRED'))).toBe(503);
      // Exact positive and negative bigint tester IDs are allowed on production without changing global RUSTORE_PAY_MODE.
      await expect(resolveRuStoreRequestSandboxMode(true, '777')).resolves.toBe(true);
      await expect(resolveRuStoreRequestSandboxMode(true, '-9001')).resolves.toBe(true);

      process.env.RUSTORE_SANDBOX_TESTER_USER_IDS = '9223372036854775807,-9223372036854775808,9223372036854775808,-9223372036854775809,007,0';
      for (const id of ['9223372036854775807', '-9223372036854775808']) {
        await expect(resolveRuStoreRequestSandboxMode(true, id)).resolves.toBe(true);
        await expect(resolveRuStoreRequestSandboxMode(false, id)).resolves.toBe(false);
      }
      for (const id of ['9223372036854775808', '-9223372036854775809', '007', '0', '-0', '7']) {
        await expect(resolveRuStoreRequestSandboxMode(true, id)).rejects.toMatchObject({ code: 'RUSTORE_SANDBOX_NOT_ALLOWED' });
      }
      for (const marker of [false, null, [], ' ', undefined, 1]) {
        expect(() => assertRuStoreSubscriptionEnvironment({ purchaseType: marker }, true)).toThrow('RUSTORE_SANDBOX_NOT_ALLOWED');
      }
      expect(() => assertRuStoreSubscriptionEnvironment({}, false)).not.toThrow();
      // Defense-in-depth: sandbox events never enter nebo_ops_outbox or pass Telegram delivery filter.
      expect(shouldDeliverNeboOpsEvent('payment_confirmed', { sandbox: true })).toBe(false);
      expect(shouldDeliverNeboOpsEvent('payment_confirmed', { sandbox: false })).toBe(true);
      const fakeDb = { query: jest.fn() };
      await enqueueNeboOpsEvent(fakeDb, {
        eventKey: 'rustore:test:payment_confirmed',
        eventType: 'payment_confirmed',
        userId: '-9001',
        payload: { provider: 'rustore', productId: 'premium_month', sandbox: true },
      });
      expect(fakeDb.query).not.toHaveBeenCalled();
    } finally {
      if (prevMode === undefined) delete process.env.RUSTORE_PAY_MODE; else process.env.RUSTORE_PAY_MODE = prevMode;
      if (prevAllow === undefined) delete process.env.RUSTORE_ALLOW_SANDBOX_TESTERS; else process.env.RUSTORE_ALLOW_SANDBOX_TESTERS = prevAllow;
      if (prevIds === undefined) delete process.env.RUSTORE_SANDBOX_TESTER_USER_IDS; else process.env.RUSTORE_SANDBOX_TESTER_USER_IDS = prevIds;
      if (prevOpsEnabled === undefined) delete process.env.NEBO_OPS_TELEGRAM_ENABLED; else process.env.NEBO_OPS_TELEGRAM_ENABLED = prevOpsEnabled;
    }
  });

  it('never substitutes catalog prices as actual revenue in metrics or ops messages when provider omits amount', async () => {
    const period = {
      start: new Date('2026-12-30T21:00:00.000Z'),
      end: new Date('2026-12-31T21:00:00.000Z'),
    };
    const metricsDb = {
      query: jest.fn()
        .mockResolvedValueOnce({ rows: [{}] })
        .mockResolvedValueOnce({
          rows: [{
            paid: [
              { product: 'premium_month', renewal: false, count: 1, known_rub: 0, unpriced_count: 1 },
              { product: 'natal_full', renewal: false, count: 1, known_rub: 99, unpriced_count: 0 },
            ],
            buyers: 2,
          }],
        })
        .mockResolvedValueOnce({ rows: [{}] })
        .mockResolvedValueOnce({ rows: [{ total_requests: 0, failed_requests: 0 }] }),
    } as any;

    const metrics = await collectMetrics(period, metricsDb);
    expect(metrics.payments).toBe(2);
    expect(metrics.revenueRub).toBe(99);
    expect(metrics.unpricedPeriods).toBe(1);

    const seriesDb = {
      query: jest.fn().mockResolvedValueOnce({
        rows: [{
          day: '2026-12-31',
          active: 2,
          first_launches: 1,
          registrations: 1,
          paid: [
            { product: 'premium_month', amount_rub: null },
            { product: 'natal_full', amount_rub: 99 },
          ],
        }],
      }),
    } as any;
    const series = await collectDailySeriesForPeriod(period, seriesDb);
    expect(series[0].revenueRub).toBe(99);
    expect(series[0].unpricedPeriods).toBe(1);

    const msgWithoutAmount = renderNeboOpsMessage({
      event_type: 'payment_confirmed',
      user_id: '42',
      occurred_at: '2026-12-31T08:00:00.000Z',
      payload_json: { provider: 'rustore', productId: 'premium_month', sandbox: false },
    });
    expect(msgWithoutAmount).not.toContain('249 ₽');
    expect(msgWithoutAmount).toContain('💵 Сумма: не передана провайдером');
  });

  it('propagates sandbox flag from RuStorePayPlugin.java and restores subscriptions on startup in CanvasApp', () => {
    const javaPlugin = read('android/app/src/rustore/java/ru/tvoygoroskop/app/rustore/RuStorePayPlugin.java');
    const canvasApp = read('components/canvasApp/CanvasApp.tsx');
    expect(javaPlugin).toContain('payload.put("sandbox", result.getSandbox())');
    expect(javaPlugin).toContain('value.put("sandbox", purchase.getSandbox())');
    expect(canvasApp).toContain('restoreRuStorePurchases(startupUserId)');
    expect(canvasApp).toContain('resumePendingPurchases(startupUserId)');
  });
});
