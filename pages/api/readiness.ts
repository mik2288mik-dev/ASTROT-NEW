import type { NextApiRequest, NextApiResponse } from 'next';
import { getPool } from '../../lib/db';
import { getMoscowTodayKey } from '../../lib/date-utils';
import { getSignMonthSchedulerStatus } from '../../lib/horoscope/signMonthScheduler';
import { getSwissEphemerisHealth } from '../../lib/swisseph-calculator';

/** Dependency readiness for deploy orchestration; /api/health remains liveness. */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  const swiss = getSwissEphemerisHealth();
  if (!swiss.ok) return res.status(503).json({ ready: false, checks: { database: false, swissEphemeris: false } });
  try {
    const pool = getPool();
    await pool.query('SELECT 1');
    const todayKey = getMoscowTodayKey();
    let readyToday = 0;
    try {
      const counts = await pool.query<{ ready: number }>(
        `SELECT COUNT(DISTINCT zodiac_sign)::int AS ready
         FROM content_cache
         WHERE content_type = 'sign_daily_horoscope' AND period_key = $1 AND content_key = 'ru'`,
        [todayKey],
      );
      readyToday = Number(counts.rows[0]?.ready || 0);
    } catch {
      // Sign cache diagnostics must never block deploy readiness.
    }
    return res.status(200).json({
      ready: true,
      checks: { database: true, swissEphemeris: true },
      signHoroscopes: {
        todayKey,
        readyToday,
        scheduler: getSignMonthSchedulerStatus(),
      },
    });
  } catch (error) {
    const candidate = error as { name?: unknown; code?: unknown; message?: unknown; errno?: unknown } | null;
    console.error('[readiness] database check failed', {
      name: String(candidate?.name || 'Error'),
      code: String(candidate?.code || candidate?.errno || 'UNKNOWN'),
      message: String(candidate?.message || 'Database readiness check failed').slice(0, 500),
    });
    return res.status(503).json({ ready: false, checks: { database: false, swissEphemeris: true } });
  }
}
