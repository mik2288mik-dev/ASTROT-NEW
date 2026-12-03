import fs from 'fs';
import path from 'path';
import type { SignHoroscopeReadingV2 } from '../types';
import { ZODIAC_KEYS, type ZodiacKey } from '../lib/zodiacKeys';
import {
  getScheduledSignMonthKeys,
  isSignMonthComplete,
  isSignMonthSchedulerAllowedByEnv,
  runSignMonthAutoCheck,
} from '../lib/horoscope/signMonthScheduler';

const ROOT = path.resolve(__dirname, '..');

function fullCachedBatch(period: 'day' | 'week' | 'month', periodKey: string) {
  const readings: Partial<Record<ZodiacKey, SignHoroscopeReadingV2>> = {};
  for (const sign of ZODIAC_KEYS) {
    readings[sign] = {
      schemaVersion: 'sign-horoscope-reading-v5',
      sign,
      period,
      periodKey,
      headline: 'Спокойный день',
      text: 'Сделай один конкретный шаг без лишней суеты.',
    };
  }
  return readings;
}

describe('automatic monthly DeepSeek sign horoscope scheduler', () => {
  it('is wired into instrumentation.node.ts alongside the other background schedulers', () => {
    const source = fs.readFileSync(path.join(ROOT, 'instrumentation.node.ts'), 'utf8');
    expect(source).toContain('scheduleSignMonthPrewarm');
  });

  it('checks only the current month before the 25th and adds next month from the 25th onward', () => {
    expect(getScheduledSignMonthKeys(new Date('2026-12-03T09:00:00Z'))).toEqual(['2026-12']);
    expect(getScheduledSignMonthKeys(new Date('2026-12-24T20:59:59Z'))).toEqual(['2026-12']);
    // 2026-12-24T21:00:00Z is 2026-12-25 00:00 MSK -> rolls into next month prewarm
    expect(getScheduledSignMonthKeys(new Date('2026-12-24T21:00:00Z'))).toEqual(['2026-12', '2027-01']);
    expect(getScheduledSignMonthKeys(new Date('2026-12-28T10:00:00Z'))).toEqual(['2026-12', '2027-01']);
  });

  it('respects runtime, NODE_ENV, and DEEPSEEK_API_KEY while staying active when DISABLE_INPROCESS_CRON=1', () => {
    expect(isSignMonthSchedulerAllowedByEnv({ NODE_ENV: 'production', DEEPSEEK_API_KEY: 'sk-test' })).toBe(true);
    expect(isSignMonthSchedulerAllowedByEnv({ NODE_ENV: 'production', DISABLE_INPROCESS_CRON: '1', DEEPSEEK_API_KEY: 'sk-test' })).toBe(true);
    expect(isSignMonthSchedulerAllowedByEnv({ NODE_ENV: 'production' })).toBe(false);
    expect(isSignMonthSchedulerAllowedByEnv({ NODE_ENV: 'development', DEEPSEEK_API_KEY: 'sk-test' })).toBe(false);
    expect(isSignMonthSchedulerAllowedByEnv({ NODE_ENV: 'test', DEEPSEEK_API_KEY: 'sk-test' })).toBe(false);
    expect(isSignMonthSchedulerAllowedByEnv({ NODE_ENV: 'production', NEXT_RUNTIME: 'edge', DEEPSEEK_API_KEY: 'sk-test' })).toBe(false);
  });

  it('short-circuits on the first missing priority target and triggers DeepSeek catch-up', async () => {
    const readCached = jest.fn().mockResolvedValue({});
    const prewarm = jest.fn().mockResolvedValue({
      targetMonthKey: '2026-12',
      totalTargets: 37,
      scannedTargets: 37,
      cached: 0,
      generated: 37,
      inProgress: 0,
      failed: 0,
    });
    const notifyFailure = jest.fn().mockResolvedValue(undefined);
    const now = new Date('2026-12-03T09:00:00Z');
    const results = await runSignMonthAutoCheck({ now, readCached, prewarm, notifyFailure, hasDeepSeekKey: true });

    expect(readCached).toHaveBeenCalledTimes(1);
    expect(readCached).toHaveBeenCalledWith('day', '2026-12-03', 'ru', ZODIAC_KEYS);
    expect(prewarm).toHaveBeenCalledTimes(1);
    expect(prewarm).toHaveBeenCalledWith({ targetMonthKey: '2026-12', now });
    expect(notifyFailure).not.toHaveBeenCalled();
    expect(results).toEqual([
      { monthKey: '2026-12', action: 'prewarmed', generated: 37, cached: 0, failed: 0, inProgress: 0 },
    ]);
  });

  it('skips DeepSeek completely when the entire scheduled month is already cached', async () => {
    const readCached = jest.fn(async (period: 'day' | 'week' | 'month', periodKey: string) =>
      fullCachedBatch(period, periodKey),
    );
    const prewarm = jest.fn();
    const notifyFailure = jest.fn().mockResolvedValue(undefined);
    const now = new Date('2026-12-03T09:00:00Z');

    expect(await isSignMonthComplete('2026-12', now, readCached)).toBe(true);
    const results = await runSignMonthAutoCheck({ now, readCached, prewarm, notifyFailure, hasDeepSeekKey: true });
    expect(prewarm).not.toHaveBeenCalled();
    expect(notifyFailure).not.toHaveBeenCalled();
    expect(results).toEqual([{ monthKey: '2026-12', action: 'skipped_complete' }]);
  });

  it('prewarms next month on Dec 25 once current month is complete', async () => {
    const readCached = jest.fn(async (period: 'day' | 'week' | 'month', periodKey: string) => {
      if (periodKey.startsWith('2026-12') || (period === 'week' && periodKey.startsWith('2026-W'))) {
        return fullCachedBatch(period, periodKey);
      }
      return {};
    });
    const prewarm = jest.fn().mockResolvedValue({
      targetMonthKey: '2027-01',
      totalTargets: 37,
      scannedTargets: 37,
      cached: 0,
      generated: 37,
      inProgress: 0,
      failed: 0,
    });
    const notifyFailure = jest.fn().mockResolvedValue(undefined);
    const now = new Date('2026-12-25T09:00:00Z');
    const results = await runSignMonthAutoCheck({ now, readCached, prewarm, notifyFailure, hasDeepSeekKey: true });

    expect(prewarm).toHaveBeenCalledTimes(1);
    expect(prewarm).toHaveBeenCalledWith({ targetMonthKey: '2027-01', now });
    expect(notifyFailure).not.toHaveBeenCalled();
    expect(results).toEqual([
      { monthKey: '2026-12', action: 'skipped_complete' },
      { monthKey: '2027-01', action: 'prewarmed', generated: 37, cached: 0, failed: 0, inProgress: 0 },
    ]);
  });

  it('alerts the owner Telegram errors bot when DeepSeek fails or leaves targets incomplete', async () => {
    const readCached = jest.fn().mockResolvedValue({});
    const notifyFailure = jest.fn().mockResolvedValue(undefined);
    const now = new Date('2026-12-03T09:00:00Z');

    // Case 1: missing DEEPSEEK_API_KEY
    const missingKey = await runSignMonthAutoCheck({
      now, readCached, prewarm: jest.fn(), notifyFailure, hasDeepSeekKey: false,
    });
    expect(missingKey).toEqual([{ monthKey: '2026-12', action: 'error', error: 'SIGN_HOROSCOPE_GENERATION_UNAVAILABLE' }]);
    expect(notifyFailure).toHaveBeenCalledWith({
      monthKey: '2026-12', errorCode: 'SIGN_HOROSCOPE_GENERATION_UNAVAILABLE', now,
    });

    // Case 2: DeepSeek batch returned partial failures
    notifyFailure.mockClear();
    const prewarmPartial = jest.fn().mockResolvedValue({
      targetMonthKey: '2026-12', totalTargets: 37, scannedTargets: 3, cached: 0, generated: 0, inProgress: 0, failed: 3,
    });
    await runSignMonthAutoCheck({
      now, readCached, prewarm: prewarmPartial, notifyFailure, hasDeepSeekKey: true,
    });
    expect(notifyFailure).toHaveBeenCalledWith({
      monthKey: '2026-12', errorCode: 'SIGN_HOROSCOPE_PREWARM_INCOMPLETE', now,
    });
  });

  it('routes tomorrow in CanvasApp directly to cached sign-daily and gates tomorrow behind Premium', () => {
    const canvasApp = fs.readFileSync(path.join(ROOT, 'components/canvasApp/CanvasApp.tsx'), 'utf8');
    const signDaily = fs.readFileSync(path.join(ROOT, 'pages/api/content/horoscope/sign-daily.ts'), 'utf8');
    expect(canvasApp).toContain("getCachedDailySignHoroscope(sign, tomorrow, 'ru', true)");
    expect(canvasApp).not.toContain('loadZodiacFuture');
    expect(signDaily).toContain('const isTomorrow = date === tomorrow;');
    expect(signDaily).toContain("code: 'PREMIUM_REQUIRED'");
    expect(signDaily).toContain('getCachedSignDailyHoroscope(sign, date, language)');
  });
});
