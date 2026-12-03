import { getMoscowIsoWeekKey, getMoscowMonthKey, getMoscowTodayKey } from '../date-utils';
import { ZODIAC_KEYS } from '../zodiacKeys';
import { getCachedSignHoroscopes } from './signCache';
import {
  buildSignMonthPrewarmTargets,
  prewarmSignMonth,
  type SignPrewarmTarget,
} from './signPrewarm';

const MSK_TZ = 'Europe/Moscow';
export const NEXT_MONTH_PREWARM_START_DAY = 25;
const DEFAULT_INITIAL_DELAY_MS = 45_000;
const DEFAULT_CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000;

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
};

const schedulerGlobal = globalThis as typeof globalThis & {
  __neboSignMonthSchedulerV1?: SignMonthSchedulerState;
};

function getSchedulerState(): SignMonthSchedulerState {
  if (!schedulerGlobal.__neboSignMonthSchedulerV1) {
    schedulerGlobal.__neboSignMonthSchedulerV1 = {
      started: false,
      inFlight: null,
      lastCheckedAt: null,
      lastResults: [],
    };
  }
  return schedulerGlobal.__neboSignMonthSchedulerV1;
}

export function getSignMonthSchedulerStatus(): Omit<SignMonthSchedulerState, 'inFlight'> & { running: boolean } {
  const state = getSchedulerState();
  return {
    started: state.started,
    running: state.inFlight !== null,
    lastCheckedAt: state.lastCheckedAt,
    lastResults: state.lastResults.map((item) => ({ ...item })),
  };
}

export function isSignMonthSchedulerAllowedByEnv(env: NodeJS.ProcessEnv = process.env): boolean {
  if (env.NEXT_RUNTIME === 'edge') return false;
  if (env.DISABLE_INPROCESS_CRON === '1') return false;
  if (env.NODE_ENV === 'development') return false;
  if (env.NODE_ENV === 'test') return false;
  if (!String(env.DEEPSEEK_API_KEY || '').trim()) return false;
  return true;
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
} = {}): Promise<SignMonthAutoCheckItem[]> {
  const state = getSchedulerState();
  if (state.inFlight) return state.inFlight;

  const now = options.now ?? new Date();
  const readCached = options.readCached ?? getCachedSignHoroscopes;
  const prewarm = options.prewarm ?? prewarmSignMonth;

  const task = (async (): Promise<SignMonthAutoCheckItem[]> => {
    const monthKeys = getScheduledSignMonthKeys(now);
    const results: SignMonthAutoCheckItem[] = [];
    for (const monthKey of monthKeys) {
      try {
        if (await isSignMonthComplete(monthKey, now, readCached)) {
          results.push({ monthKey, action: 'skipped_complete' });
          continue;
        }
        console.log(`[sign-month-scheduler] month ${monthKey} incomplete, starting DeepSeek prewarm`);
        const summary = await prewarm({ targetMonthKey: monthKey, now });
        console.log('[sign-month-scheduler] finished', JSON.stringify(summary));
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
 * the next month of DeepSeek Zodiac sign horoscopes are generated and cached.
 */
export function scheduleSignMonthPrewarm(
  delayMs = DEFAULT_INITIAL_DELAY_MS,
  intervalMs = DEFAULT_CHECK_INTERVAL_MS,
): void {
  const state = getSchedulerState();
  if (state.started) return;
  if (!isSignMonthSchedulerAllowedByEnv()) return;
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
