import { createHash } from 'node:crypto';
import * as engine from 'astronomy-engine';
import { buildCanvasMonthCalendar, monthDaySignature, personalPoints, type MonthCalendarCopy, type MonthCalendarDay } from './canvasApp/monthCalendar';
import { buildWeekOverview, type WeekOverview } from './canvasApp/weekOverview';
import { buildMonthCopyRequest, MONTH_CALCULATION_VERSION, MONTH_COPY_VERSION, validateMonthCopy } from './monthCalendarCopy';
import { createOpenAILunaStructuredResponse } from './openaiResponses';
import { withContentGenerationLock } from './contentGenerationLock';
import { db } from './db';
import { natalChartV2Repository } from './natalChartV2Repository';
import { isCanonicalNatalChartDataComplete } from './natalChartCanonical';
import { normalizeRequestLanguage, type RequestLanguage } from './requestLanguage';

export function buildPeriodCacheIdentity(input: {
  chartInputHash: string;
  chartId: number | string;
  natal: unknown;
  key: string;
  version: string;
  language?: RequestLanguage;
}): { hash: string; cacheKey: string; language: RequestLanguage } {
  const language = normalizeRequestLanguage(input.language) ?? 'ru';
  const hash = createHash('sha256')
    .update(JSON.stringify([
      input.chartInputHash,
      input.chartId,
      input.natal,
      input.key,
      input.version,
      MONTH_CALCULATION_VERSION,
      ...(language === 'ru' ? [] : [language]),
    ]))
    .digest('hex');
  const cacheKey = language === 'ru'
    ? `${input.version}:${hash}`
    : `${input.version}:${language}:${hash}`;
  return { hash, cacheKey, language };
}

async function context(userId: string, key: string, version: string, language: RequestLanguage = 'ru') {
  const chart = await natalChartV2Repository.getPrimary(userId);
  if (!chart || String(chart.user_id) !== userId || !isCanonicalNatalChartDataComplete(chart.chart_data)) throw new Error('CHART_REQUIRED');
  const natal = personalPoints(chart.chart_data);
  if (!natal) throw new Error('CHART_REQUIRED');
  const { hash, cacheKey, language: resolvedLang } = buildPeriodCacheIdentity({
    chartInputHash: String(chart.input_hash || ''),
    chartId: chart.id,
    natal,
    key,
    version,
    language,
  });
  const variant = key.length === 7 ? 'monthly' : 'weekly';
  const read = async () => (await db.content_interpretations.getByUser(userId, 'premium', 'forecast', variant, cacheKey, true))?.content;
  const save = async (content: unknown) => {
    const row = await db.content_interpretations.upsertByUser(userId, {
      accessTier: 'premium', contentSurface: 'forecast', contentVariant: variant, cacheKey,
      inputHash: hash, promptVersion: version, calculationVersion: MONTH_CALCULATION_VERSION,
      content, validTo: new Date(Date.parse(key + (variant === 'monthly' ? '-01' : '') + 'T00:00Z') + 62 * 86400000),
    });
    if (!row) throw new Error('PERIOD_STORAGE_FAILED');
  };
  return { natal, language: resolvedLang, read, save, lockKey: 'nebo:period:' + userId + ':' + cacheKey };
}

export async function prepareWeekOverview(userId: string, monday: string, language: RequestLanguage = 'ru') {
  const { natal, language: resolvedLang, read, save, lockKey } = await context(userId, monday, 'week-spheres-v3', language);
  return withContentGenerationLock<WeekOverview>({
    lockKey, operation: 'week-overview',
    readCached: async () => {
      const value = await read();
      return value?.monday === monday ? { value } : null;
    },
    generate: async () => {
      const week = buildWeekOverview(engine, natal, monday, resolvedLang);
      await save(week);
      return week;
    },
  });
}

export async function makeMonthCopy(
  days: MonthCalendarDay[],
  requestOrLanguage: typeof createOpenAILunaStructuredResponse | RequestLanguage = createOpenAILunaStructuredResponse,
  maybeRequest?: typeof createOpenAILunaStructuredResponse,
) {
  const language: RequestLanguage = typeof requestOrLanguage === 'string'
    ? (normalizeRequestLanguage(requestOrLanguage) ?? 'ru')
    : 'ru';
  const request = typeof requestOrLanguage === 'function'
    ? requestOrLanguage
    : (maybeRequest ?? createOpenAILunaStructuredResponse);
  const first = days[0]?.key;
  if (!first?.endsWith('-01') || days.length !== new Date(Date.UTC(+first.slice(0,4), +first.slice(5,7), 0)).getUTCDate()
    || days.some((d, i) => d.key !== first.slice(0, 8) + String(i + 1).padStart(2, '0'))) throw new Error('MONTH_COPY_WINDOW_INCOMPLETE');
  const response = await request({ ...buildMonthCopyRequest(days, language), singleAttempt: true });
  if (response.incompleteReason) throw new Error('MONTH_COPY_RESPONSE_INCOMPLETE');
  return validateMonthCopy(JSON.parse(response.content), days, language);
}

type MonthState = { copy?: MonthCalendarCopy; pendingUntil?: number; pausedUntil?: number };

function monthResult(days: MonthCalendarDay[], state?: MonthState) {
  const pending = !!state?.pendingUntil && state.pendingUntil > Date.now();
  return { days, copy: state?.copy, pending, paused: !pending && !!state?.pausedUntil && state.pausedUntil > Date.now() };
}

export async function monthCalendar(userId: string, month: string, prepare: boolean, language: RequestLanguage = 'ru') {
  const { natal, language: resolvedLang, read, save, lockKey } = await context(userId, month, MONTH_COPY_VERSION, language);
  const days = buildCanvasMonthCalendar(engine, natal, month);
  const readCached = async () => {
    const state: MonthState | null = await read();
    if (state?.copy && days.every(day => state.copy?.[day.key]?.signature === monthDaySignature(day))) return { value: state };
    return state?.pausedUntil && state.pausedUntil > Date.now() ? { value: state } : null;
  };
  if (!prepare) return monthResult(days, (await readCached())?.value);
  const result = await withContentGenerationLock<MonthState>({
    lockKey, operation: 'month-calendar', allowLocalLockFallback: false, readCached,
    generate: async () => {
      // A restart or a malformed response must not trigger a new bill on every open.
      const pausedUntil = Date.now() + 90_000;
      await save({ pendingUntil: Date.now() + 125000, pausedUntil });
      let copy: MonthCalendarCopy;
      try {
        copy = await makeMonthCopy(days, resolvedLang);
      } catch (error) {
        await save({ pausedUntil });
        throw error;
      }
      if ((await context(userId, month, MONTH_COPY_VERSION, resolvedLang)).lockKey !== lockKey) throw new Error('CHART_CHANGED');
      await save({ copy });
      return { copy };
    },
  });
  if (result.status === 'in_progress') return { ...monthResult(days), pending: true };
  return monthResult(days, result.value);
}
