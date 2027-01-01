import crypto from 'node:crypto';

const mockQuery = jest.fn();
const mockConnect = jest.fn();

jest.mock('../lib/db', () => ({
  getPool: () => ({
    query: (...args: unknown[]) => mockQuery(...args),
    connect: (...args: unknown[]) => mockConnect(...args),
  }),
}));
jest.mock('../lib/contentArchitecture', () => ({
  getPremiumEntitlementState: jest.fn(),
  publicPremiumEntitlementSnapshot: jest.fn(),
}));

import { processPendingRuStoreEvents, processRuStoreCallback } from '../lib/rustorePayments';

function encryptPayload(value: unknown, key: Buffer): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(value), 'utf8'), cipher.final()]);
  return Buffer.concat([iv, encrypted, cipher.getAuthTag()]).toString('base64');
}

describe('RuStore callback ingress contract', () => {
  const key = Buffer.alloc(32, 7);
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = {
      ...originalEnv,
      RUSTORE_CONSOLE_APP_ID: '12345',
      RUSTORE_NOTIFICATION_AES_KEY: key.toString('base64'),
      RUSTORE_ALLOWED_PRODUCT_IDS: 'premium.month',
      RUSTORE_PAY_MODE: 'sandbox',
    };
    mockQuery.mockResolvedValue({ rowCount: 1, rows: [{ id: 91 }] });
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  function callback(data: Record<string, unknown>, notificationType = 'SUBSCRIPTION_EVENT_SANDBOX') {
    return {
      id: `event-${crypto.randomUUID()}`,
      timestamp: '2099-01-01T00:00:00.000Z',
      payload: encryptPayload({
        app_id: 12345,
        notification_type: notificationType,
        data: JSON.stringify(data),
      }, key),
    };
  }

  const validData = {
    product_code: 'premium.month',
    purchase_id: 'purchase-1',
    event_time: '2026-08-13T10:00:00.000Z',
    subscription_event_type: 'PAYMENT_FAILED',
    status_new: 'ACTIVE',
    period_new: 'GRACE',
    autorenewing: true,
  };

  it('queues only a complete allowlisted subscription callback', async () => {
    await expect(processRuStoreCallback(callback(validData))).resolves.toEqual({
      duplicate: false,
      queued: true,
    });
    expect(mockQuery).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(mockQuery.mock.calls[0][1])).not.toContain('purchase_token');
  });

  it('does not substitute the delivery timestamp for missing encrypted event_time', async () => {
    const { event_time: _eventTime, ...missingEventTime } = validData;
    await expect(processRuStoreCallback(callback(missingEventTime))).rejects.toMatchObject({
      code: 'RUSTORE_CALLBACK_EVENT_TIME_REQUIRED',
    });
    expect(mockQuery).not.toHaveBeenCalled();
  });

  it.each([
    [{ ...validData, product_code: 'unpublished.product' }, 'RUSTORE_PRODUCT_NOT_ALLOWED'],
    [{ ...validData, subscription_event_type: 'UNKNOWN' }, 'RUSTORE_CALLBACK_EVENT_TYPE_INVALID'],
    [{ ...validData, status_new: 'UNKNOWN' }, 'RUSTORE_CALLBACK_STATUS_INVALID'],
    [{ ...validData, period_new: 'UNKNOWN' }, 'RUSTORE_CALLBACK_PERIOD_INVALID'],
    [{ ...validData, autorenewing: 'true' }, 'RUSTORE_CALLBACK_AUTORENEW_REQUIRED'],
  ])('rejects a malformed newer event before it can clear a provider overlay', async (data, code) => {
    await expect(processRuStoreCallback(callback(data))).rejects.toMatchObject({ code });
    expect(mockQuery).not.toHaveBeenCalled();
  });

  it('rejects non-subscription payment callbacks in this subscription lifecycle', async () => {
    await expect(processRuStoreCallback(callback(validData, 'INVOICE_STATUS_SANDBOX')))
      .rejects.toMatchObject({ code: 'RUSTORE_CALLBACK_TYPE_UNSUPPORTED' });
  });

  it('does not replace a real queue entry on a replayed TEST_EVENT id', async () => {
    const event = callback({}, 'TEST_EVENT_SANDBOX');
    mockQuery.mockResolvedValueOnce({ rowCount: 0, rows: [] });
    await expect(processRuStoreCallback(event)).resolves.toEqual({ duplicate: true, test: true });
    expect(mockQuery.mock.calls[0][0]).toContain('ON CONFLICT (provider, external_event_id) DO NOTHING');
  });

  it('on production, ignores RUSTORE_ALLOW_SANDBOX_TESTERS=1 and accepts sandbox callbacks ONLY for linked is_sandbox=TRUE rows of allowlisted tester IDs (including negative bigint)', async () => {
    process.env.RUSTORE_PAY_MODE = 'production';
    process.env.RUSTORE_ALLOW_SANDBOX_TESTERS = '1';
    delete process.env.RUSTORE_SANDBOX_TESTER_USER_IDS;

    // Global flag must NOT allow sandbox callbacks on production.
    await expect(processRuStoreCallback(callback(validData, 'SUBSCRIPTION_EVENT_SANDBOX')))
      .rejects.toMatchObject({ code: 'RUSTORE_CALLBACK_ENVIRONMENT_MISMATCH' });

    // Even with an allowlist set, unlinked or non-tester rows are rejected, and missing is_sandbox column fails closed.
    process.env.RUSTORE_SANDBOX_TESTER_USER_IDS = '-9001';
    mockQuery.mockResolvedValueOnce({ rowCount: 0, rows: [] });
    await expect(processRuStoreCallback(callback(validData, 'SUBSCRIPTION_EVENT_SANDBOX')))
      .rejects.toMatchObject({ code: 'RUSTORE_CALLBACK_ENVIRONMENT_MISMATCH' });

    mockQuery.mockResolvedValueOnce({ rowCount: 1, rows: [{ user_id: '42' }] });
    await expect(processRuStoreCallback(callback(validData, 'SUBSCRIPTION_EVENT_SANDBOX')))
      .rejects.toMatchObject({ code: 'RUSTORE_CALLBACK_ENVIRONMENT_MISMATCH' });

    mockQuery.mockRejectedValueOnce(Object.assign(new Error('column "is_sandbox" does not exist'), { code: '42703' }));
    await expect(processRuStoreCallback(callback(validData, 'SUBSCRIPTION_EVENT_SANDBOX')))
      .rejects.toMatchObject({ code: 'RUSTORE_CALLBACK_ENVIRONMENT_MISMATCH' });

    // Linked is_sandbox=TRUE row owned by allowlisted negative bigint tester succeeds.
    mockQuery
      .mockResolvedValueOnce({ rowCount: 1, rows: [{ user_id: '-9001' }] })
      .mockResolvedValueOnce({ rowCount: 1, rows: [{ id: 99 }] });
    await expect(processRuStoreCallback(callback(validData, 'SUBSCRIPTION_EVENT_SANDBOX')))
      .resolves.toEqual({ duplicate: false, queued: true });

    // Real production callback works normally regardless of sandbox allowlist.
    delete process.env.RUSTORE_SANDBOX_TESTER_USER_IDS;
    mockQuery.mockResolvedValueOnce({ rowCount: 1, rows: [{ id: 100 }] });
    await expect(processRuStoreCallback(callback(validData, 'SUBSCRIPTION_EVENT')))
      .resolves.toEqual({ duplicate: false, queued: true });
  });

  it('prevents cross-environment callback processing in worker when event.sandbox mismatches store_purchases.is_sandbox or schema lacks is_sandbox', async () => {
    process.env.RUSTORE_PAY_MODE = 'production';
    process.env.RUSTORE_SANDBOX_TESTER_USER_IDS = '-9001';

    const claimedEvents = [
      {
        id: 1,
        external_purchase_id: 'real-purchase-1',
        sandbox: true,
        attempts: 0,
        event_payload: { productId: 'premium.month', eventTime: '2026-08-13T10:00:00.000Z' },
      },
      {
        id: 2,
        external_purchase_id: 'sandbox-purchase-no-col',
        sandbox: true,
        attempts: 0,
        event_payload: { productId: 'premium.month', eventTime: '2026-08-13T10:00:00.000Z' },
      },
    ];
    const claimClient = {
      query: jest.fn(async (sql: string) => {
        if (sql.includes('FOR UPDATE SKIP LOCKED')) return { rows: claimedEvents };
        return { rows: [], rowCount: 1 };
      }),
      release: jest.fn(),
    };
    mockConnect.mockResolvedValueOnce(claimClient);

    const retryErrors: Array<{ id: unknown; err: unknown }> = [];
    mockQuery.mockImplementation(async (sql: string, params?: unknown[]) => {
      if (sql.includes('FROM store_purchases') && params?.[0] === 'real-purchase-1') {
        return { rows: [{ user_id: '-9001', external_product_id: 'premium.month', external_invoice_id: null, is_sandbox: false }] };
      }
      if (sql.includes('FROM store_purchases') && params?.[0] === 'sandbox-purchase-no-col') {
        throw Object.assign(new Error('column "is_sandbox" does not exist'), { code: '42703' });
      }
      if (sql.includes('UPDATE payment_provider_events') && sql.includes('last_error = $3')) {
        retryErrors.push({ id: params?.[0], err: params?.[2] });
      }
      return { rows: [], rowCount: 1 };
    });

    const summary = await processPendingRuStoreEvents(10);
    expect(summary).toEqual({ claimed: 2, processed: 0, retried: 2, failed: 0 });
    expect(retryErrors).toEqual([
      { id: 1, err: 'RUSTORE_CALLBACK_ENVIRONMENT_MISMATCH' },
      { id: 2, err: 'RUSTORE_SANDBOX_SCHEMA_REQUIRED' },
    ]);
  });
});
