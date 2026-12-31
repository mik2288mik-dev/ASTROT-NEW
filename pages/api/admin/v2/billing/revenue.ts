import type { NextApiRequest, NextApiResponse } from 'next';
import { handleAdminError } from '../../../../../lib/adminAuth';
import { requireAdminPermission } from '../../../../../lib/admin/rbac';
import { getPool } from '../../../../../lib/db';
import { withAdminSource } from '../../../../../lib/admin/dataSource';

/** Сводка по доходу (Telegram Stars + подписки + разовые покупки по каналам). Право billing.view. */
async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  try {
    await requireAdminPermission(req, 'billing.view');
    const pool = getPool();
    const [rev, store, oneTime, subs] = await Promise.all([
      pool.query(`
        SELECT
          COALESCE(SUM(stars_amount) FILTER (WHERE COALESCE(status, 'completed') <> 'refunded'), 0)::bigint AS total_stars,
          COUNT(*) FILTER (WHERE COALESCE(status, 'completed') <> 'refunded')::int AS total_payments,
          COALESCE(SUM(stars_amount) FILTER (WHERE COALESCE(status, 'completed') <> 'refunded' AND created_at >= NOW() - INTERVAL '30 days'), 0)::bigint AS stars_30d,
          COUNT(*) FILTER (WHERE COALESCE(status, 'completed') <> 'refunded' AND created_at >= NOW() - INTERVAL '30 days')::int AS payments_30d,
          COUNT(*) FILTER (WHERE status = 'refunded')::int AS refunds,
          COALESCE(SUM(stars_amount) FILTER (WHERE status = 'refunded'), 0)::bigint AS refunded_stars
        FROM star_payments`).catch(() => ({ rows: [{}] })),
      pool.query(`SELECT
          COUNT(*) FILTER (WHERE status IN ('paid', 'grace', 'cancelled_active') AND COALESCE(is_sandbox, FALSE) = FALSE)::int AS total_purchases,
          COUNT(*) FILTER (WHERE status IN ('paid', 'grace', 'cancelled_active') AND COALESCE(is_sandbox, FALSE) = FALSE
            AND COALESCE(purchased_at, created_at) >= NOW() - INTERVAL '30 days')::int AS purchases_30d,
          COUNT(*) FILTER (WHERE provider = 'rustore' AND status IN ('paid', 'grace', 'cancelled_active') AND COALESCE(is_sandbox, FALSE) = FALSE)::int AS rustore_subs,
          COUNT(*) FILTER (WHERE provider = 'rustore' AND status IN ('paid', 'grace', 'cancelled_active') AND COALESCE(is_sandbox, FALSE) = FALSE
            AND COALESCE(purchased_at, created_at) >= NOW() - INTERVAL '30 days')::int AS rustore_subs_30d,
          COUNT(*) FILTER (WHERE provider = 'google_play' AND status IN ('paid', 'grace', 'cancelled_active') AND COALESCE(is_sandbox, FALSE) = FALSE)::int AS google_play_subs,
          COUNT(*) FILTER (WHERE provider = 'google_play' AND status IN ('paid', 'grace', 'cancelled_active') AND COALESCE(is_sandbox, FALSE) = FALSE
            AND COALESCE(purchased_at, created_at) >= NOW() - INTERVAL '30 days')::int AS google_play_subs_30d
        FROM store_purchases`).catch(() =>
        pool.query(`SELECT
          COUNT(*) FILTER (WHERE status IN ('paid', 'grace', 'cancelled_active'))::int AS total_purchases,
          COUNT(*) FILTER (WHERE status IN ('paid', 'grace', 'cancelled_active')
            AND COALESCE(purchased_at, created_at) >= NOW() - INTERVAL '30 days')::int AS purchases_30d,
          COUNT(*) FILTER (WHERE provider = 'rustore' AND status IN ('paid', 'grace', 'cancelled_active'))::int AS rustore_subs,
          COUNT(*) FILTER (WHERE provider = 'rustore' AND status IN ('paid', 'grace', 'cancelled_active')
            AND COALESCE(purchased_at, created_at) >= NOW() - INTERVAL '30 days')::int AS rustore_subs_30d,
          COUNT(*) FILTER (WHERE provider = 'google_play' AND status IN ('paid', 'grace', 'cancelled_active'))::int AS google_play_subs,
          COUNT(*) FILTER (WHERE provider = 'google_play' AND status IN ('paid', 'grace', 'cancelled_active')
            AND COALESCE(purchased_at, created_at) >= NOW() - INTERVAL '30 days')::int AS google_play_subs_30d
        FROM store_purchases`).catch(() => ({ rows: [{}] }))),
      pool.query(`SELECT
          COUNT(*) FILTER (WHERE COALESCE(sandbox, FALSE) = FALSE)::int AS total_one_time,
          COUNT(*) FILTER (WHERE COALESCE(sandbox, FALSE) = FALSE AND created_at >= NOW() - INTERVAL '30 days')::int AS one_time_30d,
          COALESCE(SUM(amount_kopecks) FILTER (WHERE COALESCE(sandbox, FALSE) = FALSE AND provider = 'rustore'), 0)::bigint AS rustore_kopecks,
          COALESCE(SUM(amount_kopecks) FILTER (WHERE COALESCE(sandbox, FALSE) = FALSE AND provider = 'rustore' AND created_at >= NOW() - INTERVAL '30 days'), 0)::bigint AS rustore_kopecks_30d,
          COUNT(*) FILTER (WHERE COALESCE(sandbox, FALSE) = FALSE AND provider = 'rustore')::int AS rustore_one_time,
          COUNT(*) FILTER (WHERE COALESCE(sandbox, FALSE) = FALSE AND provider = 'rustore' AND created_at >= NOW() - INTERVAL '30 days')::int AS rustore_one_time_30d,
          COUNT(*) FILTER (WHERE COALESCE(sandbox, FALSE) = FALSE AND amount_kopecks IS NULL)::int AS one_time_unpriced,
          COUNT(*) FILTER (WHERE COALESCE(sandbox, FALSE) = FALSE AND amount_kopecks IS NULL AND created_at >= NOW() - INTERVAL '30 days')::int AS one_time_unpriced_30d,
          COUNT(*) FILTER (WHERE COALESCE(sandbox, FALSE) = FALSE AND provider = 'google_play')::int AS google_play_one_time,
          COUNT(*) FILTER (WHERE COALESCE(sandbox, FALSE) = FALSE AND provider = 'google_play' AND created_at >= NOW() - INTERVAL '30 days')::int AS google_play_one_time_30d
        FROM one_time_purchases`).catch(() => ({ rows: [{}] })),
      pool.query(`
        SELECT
          COUNT(DISTINCT id) FILTER (WHERE premium_until > NOW())::int AS active_premium,
          COUNT(*) FILTER (WHERE trial_started_at IS NOT NULL AND (premium_until IS NULL OR premium_until <= NOW()))::int AS trials
        FROM (
          SELECT u.id, u.trial_started_at,
                 GREATEST(u.premium_until, MAX(pe.ends_at) AT TIME ZONE 'UTC') AS premium_until
          FROM users u
          LEFT JOIN premium_entitlements pe ON pe.user_id = u.id
            AND pe.status = 'active' AND pe.ends_at > (NOW() AT TIME ZONE 'UTC')
          GROUP BY u.id
        ) premium_users
        `),
    ]);
    const r = rev.rows[0] || {};
    const storeRow = store.rows[0] || {};
    const oneTimeRow = oneTime.rows[0] || {};
    const s = subs.rows[0] || {};
    const rustoreTotal = Number(storeRow.rustore_subs ?? storeRow.total_purchases ?? 0) + Number(oneTimeRow.rustore_one_time || 0);
    const rustore30d = Number(storeRow.rustore_subs_30d ?? storeRow.purchases_30d ?? 0) + Number(oneTimeRow.rustore_one_time_30d || 0);
    return res.status(200).json({
      totalStars: Number(r.total_stars || 0),
      totalPayments: Number(r.total_payments || 0) + Number(storeRow.total_purchases || 0) + Number(oneTimeRow.total_one_time || 0),
      stars30d: Number(r.stars_30d || 0),
      payments30d: Number(r.payments_30d || 0) + Number(storeRow.purchases_30d || 0) + Number(oneTimeRow.one_time_30d || 0),
      rustorePurchases: rustoreTotal,
      rustorePurchases30d: rustore30d,
      oneTimePurchases: Number(oneTimeRow.total_one_time || 0),
      oneTimePurchases30d: Number(oneTimeRow.one_time_30d || 0),
      oneTimeUnpriced: Number(oneTimeRow.one_time_unpriced || 0),
      oneTimeUnpriced30d: Number(oneTimeRow.one_time_unpriced_30d || 0),
      oneTimeRevenueRub: Math.round(Number(oneTimeRow.rustore_kopecks || 0)) / 100,
      oneTimeRevenue30dRub: Math.round(Number(oneTimeRow.rustore_kopecks_30d || 0)) / 100,
      byChannel: {
        rustore: {
          subscriptions: Number(storeRow.rustore_subs || 0),
          subscriptions30d: Number(storeRow.rustore_subs_30d || 0),
          oneTime: Number(oneTimeRow.rustore_one_time || 0),
          oneTime30d: Number(oneTimeRow.rustore_one_time_30d || 0),
          oneTimeRevenueRub: Math.round(Number(oneTimeRow.rustore_kopecks || 0)) / 100,
          oneTimeRevenue30dRub: Math.round(Number(oneTimeRow.rustore_kopecks_30d || 0)) / 100,
        },
        google_play: {
          subscriptions: Number(storeRow.google_play_subs || 0),
          subscriptions30d: Number(storeRow.google_play_subs_30d || 0),
          oneTime: Number(oneTimeRow.google_play_one_time || 0),
          oneTime30d: Number(oneTimeRow.google_play_one_time_30d || 0),
        },
        telegram_stars: {
          payments: Number(r.total_payments || 0),
          payments30d: Number(r.payments_30d || 0),
          stars: Number(r.total_stars || 0),
          stars30d: Number(r.stars_30d || 0),
        },
      },
      refunds: Number(r.refunds || 0),
      refundedStars: Number(r.refunded_stars || 0),
      activePremium: Number(s.active_premium || 0),
      trials: Number(s.trials || 0),
    });
  } catch (error) {
    return handleAdminError(res, error);
  }
}

export default withAdminSource(handler);
