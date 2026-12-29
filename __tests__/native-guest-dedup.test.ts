import {
  enqueueNeboOpsEvent,
  processNeboOpsOutbox,
  renderNeboOpsMessage,
  sanitizeNeboOpsPayload,
} from '../lib/neboOps';
import { getPool } from '../lib/db';
import { collectDailySeriesForPeriod, collectMetrics, ghostGuestDuplicateExcludeSql } from '../lib/productMetrics';
import { resolveRange } from '../lib/admin/ranges';

jest.mock('../lib/db', () => ({
  getPool: jest.fn(),
  db: { users: { set: jest.fn(), get: jest.fn() } },
}));

const OWNER_ID = '123456789';
const TOKEN = '123456:abcdefghijklmnopqrstuvwxyz_TEST';
const originalEnv = process.env;
const originalFetch = globalThis.fetch;

function installBrowserStorage() {
  const values = new Map<string, string>();
  const localStorage = {
    get length() { return values.size; },
    clear: () => values.clear(),
    getItem: (key: string) => values.get(key) ?? null,
    key: (index: number) => Array.from(values.keys())[index] ?? null,
    removeItem: (key: string) => { values.delete(key); },
    setItem: (key: string, value: string) => { values.set(key, String(value)); },
  };
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      localStorage,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    },
  });
  return values;
}

function mockRes() {
  const result = { statusCode: 200, body: null as any, headers: {} as Record<string, string> };
  const response = {
    status(code: number) { result.statusCode = code; return response; },
    json(body: any) { result.body = body; return response; },
    setHeader(name: string, value: string) { result.headers[name] = value; },
  };
  return { response: response as any, result };
}

describe('native guest deduplication (client singleton + installId + ops/metrics)', () => {
  afterEach(() => {
    process.env = originalEnv;
    jest.restoreAllMocks();
    jest.dontMock('../lib/db');
    jest.dontMock('../services/nativeSessionStore');
    Object.defineProperty(globalThis, 'fetch', { value: originalFetch, configurable: true });
    delete (globalThis as any).window;
  });

  it('sends only one POST /api/auth/native-guest when explicit guest tap races with a background apiFetch', async () => {
    jest.resetModules();
    installBrowserStorage();
    process.env = {
      ...originalEnv,
      NODE_ENV: 'test',
      NEXT_PUBLIC_MOBILE_BUILD: '1',
      NEXT_PUBLIC_API_URL: 'https://api.example.test',
    };

    let savedSession: any = null;
    const installId = '11111111-2222-4333-8444-555555555555';
    const store = {
      getSession: jest.fn(async () => savedSession),
      setSession: jest.fn(async (s: any) => { savedSession = s; }),
      getToken: jest.fn(async () => savedSession?.accessToken ?? null),
      getRefreshToken: jest.fn(async () => savedSession?.refreshToken ?? null),
      setToken: jest.fn(async (token: string) => { savedSession = { version: 1, accessToken: token }; }),
      clearToken: jest.fn(async () => { savedSession = null; }),
    };
    jest.doMock('../services/nativeSessionStore', () => ({
      nativeSessionStore: store,
      getOrCreateNativeInstallId: jest.fn(async () => installId),
    }));

    let guestPostCount = 0;
    const guestBodies: any[] = [];
    const feedAuthHeaders: Array<string | null> = [];
    const fetchMock = jest.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith('/api/auth/native-guest')) {
        guestPostCount += 1;
        guestBodies.push(JSON.parse(String(init?.body || '{}')));
        await new Promise((r) => setTimeout(r, 25));
        return new Response(JSON.stringify({
          sessionVersion: 2,
          token: 'guest-access-token-1',
          accessToken: 'guest-access-token-1',
          refreshToken: 'guest-refresh-token-1',
          accessExpiresAt: Math.floor(Date.now() / 1000) + 900,
          refreshExpiresAt: Math.floor(Date.now() / 1000) + 86400,
          absoluteExpiresAt: Math.floor(Date.now() / 1000) + 86400 * 30,
          profile: { id: '-100500', name: 'Гость', isGuest: true },
        }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (url.endsWith('/api/app/feed')) {
        feedAuthHeaders.push(new Headers(init?.headers).get('Authorization'));
        return new Response(JSON.stringify({ items: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } });
    });
    Object.defineProperty(globalThis, 'fetch', { value: fetchMock, configurable: true });

    const { setAuthSessionMode } = require('../services/authSessionIntent');
    const { ensureWebGuestSession } = require('../services/sessionService');
    const { apiFetch } = require('../services/apiClient');

    // Exact sequence from CanvasApp.tsx access.guest():
    setAuthSessionMode('guest');
    const [profile, feedRes] = await Promise.all([
      ensureWebGuestSession(),
      apiFetch('/api/app/feed'),
    ]);

    expect(profile).toMatchObject({ id: '-100500', isGuest: true });
    expect(feedRes.status).toBe(200);
    expect(guestPostCount).toBe(1);
    expect(guestBodies).toEqual([{ sessionVersion: 2, installId }]);
    expect(feedAuthHeaders).toEqual(['Bearer guest-access-token-1']);
  });

  it('reuses the same guest user on POST /api/auth/native-guest when the same installId arrives twice', async () => {
    jest.resetModules();
    process.env = {
      ...originalEnv,
      NODE_ENV: 'test',
      APP_SESSION_SECRET: 'native-test-session-secret-that-is-long-enough',
    };
    delete process.env.DATABASE_URL;

    const users = new Map<string, any>();
    const set = jest.fn(async (id: string, profile: any) => {
      users.set(id, { id, is_guest: true, ...profile });
      return users.get(id);
    });
    const get = jest.fn(async (id: string) => users.get(id));
    jest.doMock('../lib/db', () => ({ db: { users: { set, get } }, getPool: jest.fn() }));

    const handler = require('../pages/api/auth/native-guest').default;
    const installId = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';

    const first = mockRes();
    await handler({ method: 'POST', headers: {}, body: { sessionVersion: 2, installId } } as any, first.response);
    const second = mockRes();
    await handler({ method: 'POST', headers: {}, body: { sessionVersion: 2, installId } } as any, second.response);

    expect(first.result.statusCode).toBe(200);
    expect(second.result.statusCode).toBe(200);
    expect(second.result.body.profile.id).toBe(first.result.body.profile.id);
    expect(users.size).toBe(1);
    expect(set).toHaveBeenCalledTimes(1);
  });

  it('sanitizes clientFingerprint safely, delays native guest first_launch by 8s, and suppresses ghost race duplicate alerts', async () => {
    process.env = {
      ...originalEnv,
      NODE_ENV: 'test',
      NEBO_OPS_TELEGRAM_ENABLED: '1',
      NEBO_OPS_BOT_TOKEN: TOKEN,
      NEBO_OPS_CHAT_ID: OWNER_ID,
      OWNER_ID,
    };

    expect(sanitizeNeboOpsPayload({ clientFingerprint: 'a1b2c3d4e5f60718' })).toEqual({
      clientFingerprint: 'a1b2c3d4e5f60718',
    });
    expect(sanitizeNeboOpsPayload({ clientFingerprint: '192.168.0.1' })).toEqual({});
    const rendered = renderNeboOpsMessage({
      event_type: 'login',
      user_id: '-39984636579432849',
      payload_json: {
        isFirstLogin: true,
        provider: 'guest',
        runtime: 'native',
        deviceModel: 'HONOR LBU-LX1',
        osName: 'Android',
        osVersion: '16',
        appVersion: '1.0.42',
        versionCode: 47,
        distributionChannel: 'rustore',
        clientFingerprint: 'a1b2c3d4e5f60718',
      },
      occurred_at: '2026-12-29T20:39:55Z',
    }, { name: 'Гость', is_guest: true });
    expect(rendered).not.toContain('a1b2c3d4e5f60718');

    const enqueueQuery = jest.fn(async () => ({ rows: [], rowCount: 1 }));
    await enqueueNeboOpsEvent({ query: enqueueQuery } as any, {
      eventKey: 'auth:guest-1',
      eventType: 'login',
      userId: '-39984636579432849',
      occurredAt: new Date('2026-12-29T20:39:55Z'),
      payload: { isFirstLogin: true, provider: 'guest', runtime: 'native', deviceModel: 'HONOR LBU-LX1' },
    });
    const insertCall = enqueueQuery.mock.calls.find(([sql]: any[]) => String(sql).includes('INSERT INTO nebo_ops_outbox'))!;
    expect(insertCall[0]).toContain("INTERVAL '8 seconds'");

    const markedDead: unknown[][] = [];
    const poolQuery = jest.fn(async (sql: string, values?: unknown[]) => {
      if (sql.includes('RETURNING id, event_type, user_id')) {
        return {
          rows: [{
            id: '101',
            event_type: 'login',
            user_id: '-39984636579432849',
            payload_json: {
              isFirstLogin: true,
              provider: 'guest',
              runtime: 'native',
              deviceModel: 'HONOR LBU-LX1',
              osVersion: '16',
              appVersion: '1.0.42',
              versionCode: 47,
              distributionChannel: 'rustore',
              clientFingerprint: 'a1b2c3d4e5f60718',
            },
            occurred_at: '2026-12-29T20:39:55Z',
            attempts: 1,
            lease_token: values?.[1],
          }],
        };
      }
      if (sql.includes('SELECT u.name, u.language, u.auth_provider')) {
        return { rows: [{ name: 'Гость', language: 'ru', auth_provider: 'native', is_guest: true }] };
      }
      if (sql.includes("INTERVAL '15 seconds'") && sql.includes('deviceModel')) {
        return { rows: [{ '?column?': 1 }], rowCount: 1 };
      }
      if (sql.includes("last_error_code = 'DUPLICATE_GUEST_RACE'")) {
        markedDead.push(values || []);
      }
      return { rows: [], rowCount: 1 };
    });
    (getPool as jest.Mock).mockReturnValue({ query: poolQuery, connect: jest.fn() });
    const fetchSpy = jest.spyOn(globalThis, 'fetch');

    await expect(processNeboOpsOutbox(1)).resolves.toEqual({ claimed: 1, sent: 0, failed: 0 });
    expect(markedDead).toHaveLength(1);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('excludes abandoned ghost guest race duplicates in both collectMetrics and collectDailySeriesForPeriod SQL', async () => {
    const sqlFragment = ghostGuestDuplicateExcludeSql('u');
    expect(sqlFragment).toContain("last_error_code = 'DUPLICATE_GUEST_RACE'");
    expect(sqlFragment).toContain("INTERVAL '15 seconds'");

    const range = resolveRange('today', new Date('2026-12-29T20:45:00Z'));
    const dailyQuery = jest.fn().mockResolvedValue({
      rows: [{ day: '2026-12-29', active: 1, first_launches: 1, registrations: 0, paid: [] }],
    });
    await collectDailySeriesForPeriod(range, { query: dailyQuery } as any);
    expect(String(dailyQuery.mock.calls[0][0])).toContain("last_error_code = 'DUPLICATE_GUEST_RACE'");

    const metricsQuery = jest.fn().mockResolvedValue({ rows: [{}] });
    await collectMetrics(range, { query: metricsQuery } as any);
    expect(String(metricsQuery.mock.calls[0][0])).toContain("last_error_code = 'DUPLICATE_GUEST_RACE'");
  });
});
