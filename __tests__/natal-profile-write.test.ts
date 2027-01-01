import type { NextApiRequest, NextApiResponse } from 'next';

const mockGetUser = jest.fn();
const mockUpdateUser = jest.fn();
const mockEnsureChart = jest.fn();
const mockEnqueueReading = jest.fn();
const mockBirthGet = jest.fn();
const mockBirthSet = jest.fn();
const mockApiFetch = jest.fn();
jest.mock('../services/apiClient', () => ({ apiFetch: (...args: unknown[]) => mockApiFetch(...args) }));
jest.mock('../services/sessionService', () => ({ getTelegramInitDataHeaders: () => ({}) }));
jest.mock('../services/accountAuthService', () => ({}));
jest.mock('../services/mobileBuildIdentity', () => ({ getMobileBuildIdentity: async () => ({}) }));
jest.mock('../lib/db', () => ({
  db: { users: { get: (...args: unknown[]) => mockGetUser(...args), updateExisting: (...args: unknown[]) => mockUpdateUser(...args), ensureReferralCode: async () => 'TEST' } },
  getPool: () => ({ query: async () => ({ rows: [] }) }),
}));
jest.mock('../lib/birthProfileRepository', () => ({ birthProfileRepository: {
  get: (...args: unknown[]) => mockBirthGet(...args), set: (...args: unknown[]) => mockBirthSet(...args),
} }));
jest.mock('../lib/natalChartPersistence', () => ({ ensureCanonicalPrimaryChart: (...args: unknown[]) => mockEnsureChart(...args) }));
jest.mock('../lib/natalReading/preparation', () => ({ enqueueNatalReadingPreparation: (...args: unknown[]) => mockEnqueueReading(...args) }));
jest.mock('../lib/auth/appAuth', () => ({ requireAppUser: async () => ({ userId: '42' }) }));
jest.mock('../lib/adminAuth', () => ({ AdminAuthError: class extends Error {}, getConfiguredOwnerId: () => null, handleAdminError: jest.fn() }));
jest.mock('../lib/database-url', () => ({ hasDatabaseUrl: () => true }));
jest.mock('../lib/contentArchitecture', () => ({ getPremiumEntitlementState: async () => ({ isPremium: false }), publicPremiumEntitlementSnapshot: (value: unknown) => value }));
jest.mock('../lib/personalForecastPrewarm', () => ({ buildPersonalForecastPrewarmProfile: () => null, queuePersonalForecastPrewarm: jest.fn(), queuePersonalForecastPrewarmForUser: jest.fn() }));

import handler from '../pages/api/users/[id]';
import { chartsForOwner, saveDisplayName, getProfile, type ChartListItem } from '../services/storageService';
import { toPublicAppProfile } from '../lib/auth/profile';
import type { AppUserContext } from '../lib/auth/appAuth';
import { completeEntry } from '../services/canvasAccess';
import type { UserProfile } from '../types';
import { canonicalNatalChart } from './fixtures/canonicalNatalChart';

async function request(body: Record<string, unknown>, method = 'POST') {
  const response = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
  await handler({ method, query: { id: '42' }, body } as unknown as NextApiRequest, response as unknown as NextApiResponse);
  return response;
}

describe('birth profile writes use the canonical snapshot transaction', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetUser.mockResolvedValue({ id: '42', name: 'Mira', birth_date: '1990-01-01', birth_time: '10:00:00', birth_place: 'Moscow', language: 'ru', theme: 'light', is_setup: true, ref_code: 'TEST' });
    mockBirthGet.mockResolvedValue({ birth_time_mode: 'exact' });
    mockUpdateUser.mockResolvedValue({ id: '42', name: 'Mira' });
    mockEnsureChart.mockResolvedValue({ chart: { id: 1 }, source: 'cache' });
  });

  it('PATCH only updates name, keeps the signed-in identity and returns the saved name on a fresh profile read', async () => {
    const stored = { id: '42', name: 'Ватер', birth_date: '1990-01-01', birth_place: 'Москва', is_setup: true };
    mockUpdateUser.mockImplementationOnce(async (_id: string, data: { name: string }) => Object.assign(stored, data));
    mockApiFetch.mockImplementationOnce(async (url: string, options: RequestInit) => {
      expect(url).toBe('/api/users/42');
      expect(options.method).toBe('PATCH');
      const body = JSON.parse(String(options.body));
      expect(body).toEqual({ name: 'Анна Мария' });
      const res = await request(body, options.method);
      return Response.json(res.json.mock.calls[0][0], { status: res.status.mock.calls[0][0] });
    });
    await expect(saveDisplayName('42', '  Анна   Мария ')).resolves.toBe('Анна Мария');
    expect(mockUpdateUser).toHaveBeenCalledWith('42', { name: 'Анна Мария' });
    expect(mockBirthGet).not.toHaveBeenCalled();
    expect(mockEnsureChart).not.toHaveBeenCalled();
    expect(mockEnqueueReading).not.toHaveBeenCalled();
    mockApiFetch.mockImplementationOnce(async (url: string, options: RequestInit) => {
      expect(url).toBe('/api/users/me');
      expect(options.cache).toBe('no-store');
      return Response.json(toPublicAppProfile(stored, { userId: '42' } as AppUserContext));
    });
    await expect(getProfile({ maxAttempts: 1 })).resolves.toMatchObject({
      id: '42', name: 'Анна Мария', birthDate: '1990-01-01', birthPlace: 'Москва',
    });
  });

  it('rejects invalid names, foreign profiles and fields outside a display name edit', async () => {
    for (const name of ['', '  ', 'a\nb', '\u200b', 'x'.repeat(201), '<b>Anne</b>', null, {}, 12]) {
      expect((await request({ name }, 'PATCH')).status).toHaveBeenCalledWith(400);
    }
    expect((await request({ name: 'Ева', isPremium: true }, 'PATCH')).status).toHaveBeenCalledWith(400);
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn().mockReturnThis() };
    await handler({ method: 'PATCH', query: { id: '43' }, body: { name: 'Ева' } } as unknown as NextApiRequest, res as unknown as NextApiResponse);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(mockUpdateUser).not.toHaveBeenCalled();
    mockApiFetch.mockResolvedValueOnce(Response.json({ id: '43', name: 'Ева' }));
    await expect(saveDisplayName('42', 'Ева')).rejects.toThrow('NAME_SAVE_FAILED');
  });

  it('only accepts active chart IDs for the requested account when the session changes', () => {
    const charts = [null, { id: 1, user_id: '42' }, { id: 2, user_id: '-83', archived_at: '2025-02-01' },
      { id: 3, user_id: '-83' }, { id: 3, user_id: '-83' }, { id: 4 }, { id: 'bad', user_id: '-83' }] as unknown as ChartListItem[];
    expect(chartsForOwner(charts, '-83').map(chart => chart.id)).toEqual([3]);
    expect(chartsForOwner(charts, '42').map(chart => chart.id)).toEqual([1]);
    expect(chartsForOwner(charts, '100')).toEqual([]);
  });

  it('keeps the selected birth city through both saves and a stale chart response', async () => {
    const birthPlace = 'Советск, Калининградская область, Россия';
    const coordinates = { lat: 55.08, lon: 21.88, timezone: 'Europe/Kaliningrad' };
    const city = { ...coordinates, name: 'Советск', label: birthPlace };
    const old = canonicalNatalChart({ birthPlace: 'Советск, Кировская область, Россия',
      coordinates: { lat: 57.58, lon: 48.96, timezone: 'Europe/Kirov' } });
    const selected = canonicalNatalChart({ birthPlace, coordinates });
    const save = async (url: string, options: RequestInit) => {
      expect(url).toBe('/api/users/42');
      const res = await request(JSON.parse(String(options.body)), options.method);
      return Response.json(res.json.mock.calls[0][0], { status: res.status.mock.calls[0][0] });
    };
    mockApiFetch
      .mockResolvedValueOnce(Response.json({ documents: ['terms', 'personal_data'].map(documentType => ({ documentType, accepted: true })) }))
      .mockImplementationOnce(save)
      .mockResolvedValueOnce(Response.json({ charts: [{ subject_type: 'self', chart_data: old }] }))
      .mockResolvedValueOnce(Response.json({ chart_data: selected }))
      .mockImplementationOnce(save);
    await completeEntry({ id: '42', language: 'ru' } as UserProfile, {
      name: 'Анна', gender: 'female', birthDate: '1990-01-01', birthTime: '08:15', birthPlace, city,
    });
    expect(mockEnsureChart).toHaveBeenCalledTimes(2);
    for (const [args] of mockEnsureChart.mock.calls) {
      expect(args).toMatchObject({ userId: '42', birthPlace, coordinates });
    }
    const [url, options] = mockApiFetch.mock.calls[3];
    expect(url).toBe('/api/charts');
    expect(JSON.parse(options.body)).toMatchObject({
      birthPlace, latitude: coordinates.lat, longitude: coordinates.lon, timezone: coordinates.timezone,
    });
    expect(mockUpdateUser.mock.calls.map(([, data]) => data.is_setup)).toEqual([false, true]);
  });

  it('never sends coordinates from a superseded selection with manually corrected text', async () => {
    mockApiFetch
      .mockResolvedValueOnce(Response.json({ documents: ['terms', 'personal_data'].map(documentType => ({ documentType, accepted: true })) }))
      .mockResolvedValueOnce(Response.json({}))
      .mockResolvedValueOnce(Response.json({ charts: [{ subject_type: 'self', chart_data: canonicalNatalChart() }] }))
      .mockResolvedValueOnce(Response.json({}));
    await completeEntry({ id: '42', language: 'ru' } as UserProfile, {
      name: 'Анна', gender: null, birthDate: '1990-01-01', birthTime: '08:15', birthPlace: ' Москва ',
      city: { label: 'Казань, Россия', name: 'Казань', lat: 55.79, lon: 49.12, timezone: 'Europe/Moscow' },
    });
    expect(JSON.parse(mockApiFetch.mock.calls[1][1].body)).toMatchObject({
      birthPlace: 'Москва', birthLatitude: null, birthLongitude: null, birthTimezone: null,
    });
    expect(JSON.parse(mockApiFetch.mock.calls[3][1].body)).toMatchObject({
      birthPlace: 'Москва', birthLatitude: 55.75, birthLongitude: 37.62, birthTimezone: 'Europe/Moscow',
    });
  });

  it('creates the complete snapshot before applying profile attributes and never rewrites birth fields afterward', async () => {
    const response = await request({ name: 'Mira', birthDate: '1990-01-02', birthTime: '10:30', birthPlace: 'Kazan', birthLatitude: 55.79, birthLongitude: 49.12, birthTimezone: 'Europe/Moscow', isSetup: true });
    expect(response.status).toHaveBeenCalledWith(200);
    expect(mockEnsureChart).toHaveBeenCalledWith(expect.objectContaining({
      userId: '42', birthDate: '1990-01-02', birthTime: '10:30', birthPlace: 'Kazan',
      coordinates: { lat: 55.79, lon: 49.12, timezone: 'Europe/Moscow' },
    }));
    expect(mockEnsureChart.mock.invocationCallOrder[0]).toBeLessThan(mockUpdateUser.mock.invocationCallOrder[0]);
    expect(mockEnqueueReading).toHaveBeenCalledWith({ id: 1 }, 'ru');
    expect(mockEnsureChart.mock.invocationCallOrder[0]).toBeLessThan(mockEnqueueReading.mock.invocationCallOrder[0]);
    expect(mockUpdateUser.mock.calls[0][1]).not.toHaveProperty('birth_date');
    expect(mockUpdateUser.mock.calls[0][1]).not.toHaveProperty('birth_time');
    expect(mockUpdateUser.mock.calls[0][1]).not.toHaveProperty('birth_place');
    expect(mockBirthSet).not.toHaveBeenCalled();
  });

  it('does not mutate the profile if the new snapshot fails', async () => {
    mockEnsureChart.mockRejectedValueOnce(new Error('EPHEMERIS_UNAVAILABLE'));
    const response = await request({ birthDate: '1990-01-02' });
    expect(response.status).toHaveBeenCalledWith(500);
    expect(mockUpdateUser).not.toHaveBeenCalled();
    expect(mockBirthSet).not.toHaveBeenCalled();
  });

  it('does not enter calculation on a profile read or a non-birth settings write', async () => {
    expect((await request({}, 'GET')).status).toHaveBeenCalledWith(200);
    expect((await request({ theme: 'dark', name: 'Maria' })).status).toHaveBeenCalledWith(200);
    expect(mockEnsureChart).not.toHaveBeenCalled();
    expect(mockEnqueueReading).not.toHaveBeenCalled();
  });

  it('preserves unknown-time accuracy when the user explicitly changes it', async () => {
    const response = await request({ birthTimeMode: 'unknown', birthTime: '' });
    expect(response.status).toHaveBeenCalledWith(200);
    expect(mockEnsureChart).toHaveBeenCalledWith(expect.objectContaining({
      birthDate: '1990-01-01', birthPlace: 'Moscow', birthTime: undefined, birthTimeMode: 'unknown',
    }));
  });

  it('allows account settings before birth setup without creating a partial snapshot', async () => {
    mockGetUser.mockResolvedValue({ id: '42', name: 'Mira', birth_date: null, birth_time: null, birth_place: null, is_setup: false });
    mockBirthGet.mockResolvedValue(null);
    const response = await request({ birthDate: '', birthPlace: '', birthTime: '', isSetup: false, theme: 'dark' });
    expect(response.status).toHaveBeenCalledWith(200);
    expect(mockEnsureChart).not.toHaveBeenCalled();
    expect(mockUpdateUser).toHaveBeenCalledWith('42', expect.objectContaining({ theme: 'dark' }));
  });
});
