import { getPool } from './db';
import {
  OPENAI_LUNA_FALLBACK_MODEL,
  OPENAI_LUNA_PRIMARY_DAILY_LIMIT,
  OPENAI_LUNA_PRIMARY_MODEL,
} from './openai-models';

export type OpenAILunaModelId = typeof OPENAI_LUNA_PRIMARY_MODEL | typeof OPENAI_LUNA_FALLBACK_MODEL;

type DailyBudgetState = {
  utcDay: string;
  memTokens: number;
  dbTokens: number;
  dbSyncedAt: number;
};

const DB_SYNC_INTERVAL_MS = 60_000;

let state: DailyBudgetState = {
  utcDay: '',
  memTokens: 0,
  dbTokens: 0,
  dbSyncedAt: 0,
};

/** OpenAI Build tier free sharing quotas reset daily at 00:00 UTC (03:00 MSK). */
export function getOpenAIQuotaUtcDay(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function getPrimaryDailyLimit(env: NodeJS.ProcessEnv = process.env): number {
  const raw = Number(env.OPENAI_LUNA_56_DAILY_LIMIT);
  if (Number.isFinite(raw) && raw > 0) return Math.floor(raw);
  return OPENAI_LUNA_PRIMARY_DAILY_LIMIT;
}

function ensureCurrentDay(now: Date = new Date()): void {
  const today = getOpenAIQuotaUtcDay(now);
  if (state.utcDay !== today) {
    state = { utcDay: today, memTokens: 0, dbTokens: 0, dbSyncedAt: 0 };
  }
}

async function syncDbUsageIfNeeded(now: Date = new Date()): Promise<void> {
  ensureCurrentDay(now);
  if (!process.env.DATABASE_URL) return;
  const nowMs = now.getTime();
  if (state.dbSyncedAt > 0 && nowMs - state.dbSyncedAt < DB_SYNC_INTERVAL_MS) return;
  state.dbSyncedAt = nowMs;
  try {
    const pool = getPool();
    const res = await pool.query<{ total: string | number }>(
      `SELECT COALESCE(SUM(COALESCE(tokens_prompt, 0) + COALESCE(tokens_completion, 0)), 0) AS total
       FROM app_ai_requests
       WHERE provider = 'openai'
         AND model = $1
         AND created_at >= date_trunc('day', NOW() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'`,
      [OPENAI_LUNA_PRIMARY_MODEL],
    );
    const total = Number(res.rows[0]?.total ?? 0);
    if (Number.isFinite(total) && total >= 0) {
      state.dbTokens = total;
      if (total > state.memTokens) state.memTokens = total;
    }
  } catch {
    // Graceful degradation when DB is unavailable (tests / local dev).
  }
}

/**
 * Selects gpt-5.6-luna while daily UTC (03:00 MSK reset) tokens stay safely below
 * the 2.5M free quota, then switches automatically to gpt-6-luna for the rest of the day.
 */
export async function selectOpenAILunaModel(
  options: { now?: Date; env?: NodeJS.ProcessEnv; skipDbSync?: boolean } = {},
): Promise<{ model: OpenAILunaModelId; spentToday: number; limit: number; utcDay: string }> {
  const now = options.now ?? new Date();
  const env = options.env ?? process.env;
  ensureCurrentDay(now);
  if (!options.skipDbSync) await syncDbUsageIfNeeded(now);
  const limit = getPrimaryDailyLimit(env);
  const spentToday = Math.max(state.memTokens, state.dbTokens);
  const model: OpenAILunaModelId = spentToday < limit
    ? OPENAI_LUNA_PRIMARY_MODEL
    : OPENAI_LUNA_FALLBACK_MODEL;
  return { model, spentToday, limit, utcDay: state.utcDay };
}

/** Records input + output tokens spent on OpenAI Luna immediately after a response returns. */
export function recordOpenAILunaTokens(
  model: string,
  inputTokens: number,
  outputTokens: number,
  now: Date = new Date(),
): void {
  ensureCurrentDay(now);
  if (model !== OPENAI_LUNA_PRIMARY_MODEL) return;
  const delta = Math.max(0, Math.round(inputTokens || 0)) + Math.max(0, Math.round(outputTokens || 0));
  if (delta > 0) state.memTokens += delta;
}

/** Test helper to reset in-memory counter between unit test cases. */
export function __resetOpenAILunaBudgetForTest(): void {
  state = { utcDay: '', memTokens: 0, dbTokens: 0, dbSyncedAt: 0 };
}
