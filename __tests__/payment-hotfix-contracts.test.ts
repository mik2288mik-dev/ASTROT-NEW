import fs from 'node:fs';
import path from 'node:path';
import { sanitizeTraceEvent } from '../lib/appTelemetry';
import { purchaseReturnState } from '../lib/canvasApp/accessJourney';
import { canvasCheckoutEvent, canvasTraceView } from '../lib/canvasApp/telemetry';
import { renderNeboOpsMessage } from '../lib/neboOps';
import { collectDailySeriesForPeriod, collectMetrics, planLabel, planPriceRub } from '../lib/productMetrics';
import { resolveRuStoreRequestSandboxMode, RuStorePaymentError } from '../lib/rustorePayments';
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
    expect(canvasApp).toContain("buyOther: 'person_reading'");
    expect(canvasApp).toContain("if (kind === 'buyMatrix')");
    expect(canvasApp).toContain('restoreRuStorePurchases(profileId)');
    expect(canvasApp).not.toContain("if (String(product).startsWith('tips_'))");
  });

  it('includes one_time_purchases in admin billing revenue and payments endpoints with channel isolation', () => {
    const revenue = read('pages/api/admin/v2/billing/revenue.ts');
    const payments = read('pages/api/admin/v2/billing/payments.ts');
    expect(revenue).toContain('FROM one_time_purchases');
    expect(revenue).toContain('oneTimeRevenueRub');
    expect(revenue).toContain('oneTimeUnpriced');
    expect(revenue).toContain('byChannel');
    expect(payments).toContain('FROM one_time_purchases');
    expect(payments).toContain("to_regclass('one_time_purchases')");
    expect(payments).toContain('is_sandbox');
  });

  it('isolates sandbox validation on production strictly to authorized testers/admins and never downgrades real purchases', async () => {
    const prevMode = process.env.RUSTORE_PAY_MODE;
    const prevAllow = process.env.RUSTORE_ALLOW_SANDBOX_TESTERS;
    const prevIds = process.env.RUSTORE_SANDBOX_TESTER_USER_IDS;
    process.env.RUSTORE_PAY_MODE = 'production';
    delete process.env.RUSTORE_ALLOW_SANDBOX_TESTERS;
    process.env.RUSTORE_SANDBOX_TESTER_USER_IDS = '777';

    const nonAdminPool = { query: jest.fn().mockResolvedValue({ rows: [{ allowed: false }] }) } as any;
    const adminPool = { query: jest.fn().mockResolvedValue({ rows: [{ allowed: true }] }) } as any;

    try {
      // Real purchase strictly stays on production endpoint (never falls back to sandbox).
      await expect(resolveRuStoreRequestSandboxMode(false, '999', nonAdminPool)).resolves.toBe(false);
      // Ordinary user attempting sandbox=true on production is rejected with terminal 403.
      await expect(resolveRuStoreRequestSandboxMode(true, '999', nonAdminPool)).rejects.toMatchObject({
        code: 'RUSTORE_SANDBOX_NOT_ALLOWED',
      });
      expect(rustoreValidationErrorStatus(new RuStorePaymentError('RUSTORE_SANDBOX_NOT_ALLOWED'))).toBe(403);
      // Admin user or allowlisted tester can validate sandbox purchase on /public/sandbox/v4 without changing global prod mode.
      await expect(resolveRuStoreRequestSandboxMode(true, '42', adminPool)).resolves.toBe(true);
      await expect(resolveRuStoreRequestSandboxMode(true, '777', nonAdminPool)).resolves.toBe(true);
    } finally {
      if (prevMode === undefined) delete process.env.RUSTORE_PAY_MODE; else process.env.RUSTORE_PAY_MODE = prevMode;
      if (prevAllow === undefined) delete process.env.RUSTORE_ALLOW_SANDBOX_TESTERS; else process.env.RUSTORE_ALLOW_SANDBOX_TESTERS = prevAllow;
      if (prevIds === undefined) delete process.env.RUSTORE_SANDBOX_TESTER_USER_IDS; else process.env.RUSTORE_SANDBOX_TESTER_USER_IDS = prevIds;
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
