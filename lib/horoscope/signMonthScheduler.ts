import { getMoscowIsoWeekKey, getMoscowMonthKey, getMoscowTodayKey } from '../date-utils';
import { enqueueNeboOpsEventNow } from '../neboOps';
import { ZODIAC_KEYS } from '../zodiacKeys';
import { getCachedSignHoroscopes } from './signCache';
import {
  buildSignMonthPrewarmTargets,
  prewarmSignMonth,
  type SignPrewarmTarget,
} from './signPrewarm';

const MSK_TZ = 'Europe/Moscow';
export const NEXT_MONTH_PREWARM_START_DAY = 25;
const DEFAULT_INITIAL_DELAY_MS = 10_000;
const DEFAULT_CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000;

export type SignMonthFailureCode =
  | 'SIGN_HOROSCOPE_GENERATION_UNAVAILABLE'
  | 'SIGN_HOROSCOPE_GENERATION_FAILED'
  | 'SIGN_HOROSCOPE_PREWARM_INCOMPLETE';

export type SignMonthFailureAlert = {
  monthKey: string;
  errorCode: SignMonthFailureCode;
  now: Date;
};

export type SignMonthAutoCheckItem = {
  monthKey: string;
  action: 'skipped_complete' | 'prewarmed' | 'error';
  generated?: number;
  cached?: number;
  failed?: number;
  inProgress?: number;
  error?: string;
};

export type SignMonthSchedulerState = {
  started: boolean;
  inFlight: Promise<SignMonthAutoCheckItem[]> | null;
  lastCheckedAt: string | null;
  lastResults: SignMonthAutoCheckItem[];
  skipReason: string | null;
  bootError: string | null;
};

const schedulerGlobal = globalThis as typeof globalThis & {
  __neboSignMonthSchedulerV1?: SignMonthSchedulerState;
  __neboSignMonthBootError?: string;
};

function getSchedulerState(): SignMonthSchedulerState {
  if (!schedulerGlobal.__neboSignMonthSchedulerV1) {
    schedulerGlobal.__neboSignMonthSchedulerV1 = {
      started: false,
      inFlight: null,
      lastCheckedAt: null,
      lastResults: [],
      skipReason: null,
      bootError: null,
    };
  }
  return schedulerGlobal.__neboSignMonthSchedulerV1;
}

export function getSignMonthSchedulerStatus(): Omit<SignMonthSchedulerState, 'inFlight'> & {
  running: boolean;
  hasOpenAIKey: boolean;
  disableInProcessCron: boolean;
  nodeEnv: string;
} {
  const state = getSchedulerState();
  return {
    started: state.started,
    running: state.inFlight !== null,
    lastCheckedAt: state.lastCheckedAt,
    lastResults: state.lastResults.map((item) => ({ ...item })),
    skipReason: state.skipReason,
    bootError: state.bootError ?? schedulerGlobal.__neboSignMonthBootError ?? null,
    hasOpenAIKey: Boolean(String(process.env.OPENAI_API_KEY || '').trim()),
    disableInProcessCron: process.env.DISABLE_INPROCESS_CRON === '1',
    nodeEnv: String(process.env.NODE_ENV || 'unset'),
  };
}

export function getSignMonthSchedulerSkipReason(env: NodeJS.ProcessEnv = process.env): string | null {
  if (env.NEXT_RUNTIME === 'edge') return 'edge_runtime';
  if (env.NEXT_PUBLIC_MOBILE_BUILD === '1') return 'mobile_build';
  if (env.NODE_ENV === 'development') return 'development_env';
  if (env.NODE_ENV === 'test') return 'test_env';
  return null;
}

export function isSignMonthSchedulerRuntimeAllowed(env: NodeJS.ProcessEnv = process.env): boolean {
  return getSignMonthSchedulerSkipReason(env) === null;
}

export function isSignMonthSchedulerAllowedByEnv(env: NodeJS.ProcessEnv = process.env): boolean {
  if (!isSignMonthSchedulerRuntimeAllowed(env)) return false;
  if (!String(env.OPENAI_API_KEY || '').trim()) return false;
  return true;
}

export async function notifySignMonthFailure(alert: SignMonthFailureAlert): Promise<void> {
  const todayKey = getMoscowTodayKey(alert.now);
  const slot = Math.floor(alert.now.getUTCHours() / 6);
  const eventKey = `sign-month:${alert.errorCode}:${alert.monthKey}:${todayKey}:${slot}`;
  try {
    await enqueueNeboOpsEventNow({
      eventKey,
      eventType: 'ai_error',
      occurredAt: alert.now,
      payload: {
        operation: 'sign_month_prewarm',
        period: 'month',
        stage: 'lazy_refresh',
        errorCode: alert.errorCode,
      },
    });
  } catch (error) {
    console.warn(
      '[sign-month-scheduler] owner alert enqueue failed:',
      error instanceof Error ? error.message : error,
    );
  }
}

export function getMoscowDayOfMonth(now = new Date()): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: MSK_TZ,
    day: '2-digit',
  }).formatToParts(now);
  return Number(parts.find((part) => part.type === 'day')?.value || '1');
}

export function nextMonthKey(monthKey: string): string {
  const [year, month] = monthKey.split('-').map(Number);
  const next = new Date(Date.UTC(year, month, 1, 12));
  return `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, '0')}`;
}

/**
 * Always checks the current Moscow month (automatic catch-up if the 1st was missed
 * or a prior run stopped early), and starting on the 25th also prepares next month
 * ahead of the month rollover.
 */
export function getScheduledSignMonthKeys(now = new Date()): string[] {
  const currentMonth = getMoscowMonthKey(now);
  if (getMoscowDayOfMonth(now) >= NEXT_MONTH_PREWARM_START_DAY) {
    return [currentMonth, nextMonthKey(currentMonth)];
  }
  return [currentMonth];
}

function prioritizeForCompletenessCheck(
  targets: SignPrewarmTarget[],
  targetMonthKey: string,
  now: Date,
): SignPrewarmTarget[] {
  const ordered = [...targets];
  const todayKey = getMoscowTodayKey(now);
  const priorities: SignPrewarmTarget[] = [
    { period: 'day', periodKey: todayKey },
    { period: 'week', periodKey: getMoscowIsoWeekKey(now) },
    { period: 'month', periodKey: targetMonthKey },
  ];
  for (const priority of priorities.reverse()) {
    const index = ordered.findIndex(
      (target) => target.period === priority.period && target.periodKey === priority.periodKey,
    );
    if (index >= 0) ordered.unshift(...ordered.splice(index, 1));
  }
  return ordered;
}

export async function isSignMonthComplete(
  targetMonthKey: string,
  now = new Date(),
  readCached: typeof getCachedSignHoroscopes = getCachedSignHoroscopes,
): Promise<boolean> {
  const targets = prioritizeForCompletenessCheck(
    buildSignMonthPrewarmTargets(targetMonthKey),
    targetMonthKey,
    now,
  );
  for (const target of targets) {
    const cached = await readCached(target.period, target.periodKey, 'ru', ZODIAC_KEYS);
    if (!ZODIAC_KEYS.every((sign) => !!cached[sign])) return false;
  }
  return true;
}

export function runSignMonthAutoCheck(options: {
  now?: Date;
  readCached?: typeof getCachedSignHoroscopes;
  prewarm?: typeof prewarmSignMonth;
  notifyFailure?: (alert: SignMonthFailureAlert) => Promise<void>;
  hasOpenAIKey?: boolean;
} = {}): Promise<SignMonthAutoCheckItem[]> {
  const state = getSchedulerState();
  if (state.inFlight) return state.inFlight;

  const now = options.now ?? new Date();
  const readCached = options.readCached ?? getCachedSignHoroscopes;
  const prewarm = options.prewarm ?? prewarmSignMonth;
  const reportFailure = options.notifyFailure ?? notifySignMonthFailure;
  const hasOpenAIKey = options.hasOpenAIKey ?? Boolean(String(process.env.OPENAI_API_KEY || '').trim());

  const task = (async (): Promise<SignMonthAutoCheckItem[]> => {
    const monthKeys = getScheduledSignMonthKeys(now);
    const results: SignMonthAutoCheckItem[] = [];
    for (const monthKey of monthKeys) {
      try {
        if (await isSignMonthComplete(monthKey, now, readCached)) {
          results.push({ monthKey, action: 'skipped_complete' });
          continue;
        }
        if (!hasOpenAIKey) {
          console.warn(`[sign-month-scheduler] month ${monthKey} incomplete, but OPENAI_API_KEY is missing`);
          await reportFailure({ monthKey, errorCode: 'SIGN_HOROSCOPE_GENERATION_UNAVAILABLE', now });
          results.push({ monthKey, action: 'error', error: 'SIGN_HOROSCOPE_GENERATION_UNAVAILABLE' });
          continue;
        }
        console.log(`[sign-month-scheduler] month ${monthKey} incomplete, starting OpenAI Luna prewarm`);
        const summary = await prewarm({ targetMonthKey: monthKey, now });
        console.log('[sign-month-scheduler] finished', JSON.stringify(summary));
        if (summary.failed > 0) {
          await reportFailure({ monthKey, errorCode: 'SIGN_HOROSCOPE_PREWARM_INCOMPLETE', now });
        }
        results.push({
          monthKey,
          action: 'prewarmed',
          generated: summary.generated,
          cached: summary.cached,
          failed: summary.failed,
          inProgress: summary.inProgress,
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.warn(`[sign-month-scheduler] failed for ${monthKey}:`, message);
        await reportFailure({ monthKey, errorCode: 'SIGN_HOROSCOPE_GENERATION_FAILED', now });
        results.push({ monthKey, action: 'error', error: message.slice(0, 160) });
      }
    }
    state.lastCheckedAt = new Date().toISOString();
    state.lastResults = results;
    return results;
  })().finally(() => {
    state.inFlight = null;
  });

  state.inFlight = task;
  return task;
}

/**
 * Automatically ensures the current month (catch-up) and, from the 25th onward,
 * the next month of OpenAI Luna Zodiac sign horoscopes are generated and cached.
 * Checks once per day (plus at startup) and generates any missing month in one pass.
 * Runs independently of DISABLE_INPROCESS_CRON (just like sleep story prewarm),
 * because /api/cron/tick intentionally never triggers monthly zodiac generation.
 */
export function scheduleSignMonthPrewarm(
  delayMs = DEFAULT_INITIAL_DELAY_MS,
  intervalMs = DEFAULT_CHECK_INTERVAL_MS,
): void {
  const state = getSchedulerState();
  if (state.started) return;
  const skipReason = getSignMonthSchedulerSkipReason();
  if (skipReason) {
    state.skipReason = skipReason;
    return;
  }
  state.skipReason = null;
  state.started = true;

  const run = () => {
    void runSignMonthAutoCheck().catch((error: unknown) => {
      console.warn(
        '[sign-month-scheduler] unexpected error:',
        error instanceof Error ? error.message : error,
      );
    });
  };

  const first = setTimeout(run, delayMs);
  const every = setInterval(run, intervalMs);
  first.unref?.();
  every.unref?.();
  console.log(
    `[sign-month-scheduler] started (first check in ${Math.round(delayMs / 1000)}s, interval ${Math.round(intervalMs / 3_600_000)}h)`,
  );
}
