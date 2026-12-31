import type { PoolClient } from 'pg';
import { getPool } from '../db';
import {
  buildActivitySql,
  INTERNAL_USER_EXCLUDE_SQL,
  moscowDay,
  moscowDaysBack,
  PAYWALL_EVENTS,
  planPriceRub,
  type MetricsFilterOptions,
  type Period,
} from '../productMetrics';
import { TRACE_SCREEN_LABELS } from '../appTelemetry';
import { aiScenarioLabel } from '../aiScenarioLabels';
import { DETAIL_LABELS } from './telemetryCopy';
import { STEP_LABELS } from '../journeyTelemetry';

type Queryable = Pick<PoolClient, 'query'>;
const TZ = 'Europe/Moscow';
const USD_TO_RUB = 92;
const n = (v: unknown) => Number(v || 0);

const EXCLUDE_INTERNAL_BY_ID_SQL = (col = 'user_id') =>
  `NOT EXISTS (SELECT 1 FROM users _iu WHERE _iu.id = ${col} AND (COALESCE(_iu.is_admin, FALSE) = TRUE OR EXISTS (SELECT 1 FROM admin_users _au WHERE _au.user_id = _iu.id AND _au.status = 'active')))`;

export type StudioDailyPoint = {
  day: string;
  active: number;
  newAccounts: number;
  newWithChart: number;
  registrations: number;
  paywallViewers: number;
  payments: number;
  revenueRub: number;
  requestsTotal: number;
  requestsFailed: number;
  okRatePct: number | null;
};

export type LiveVisitRow = {
  userId: string;
  name: string | null;
  isGuest: boolean;
  appVersion: string | null;
  lastScreen: string;
  hasChart: boolean;
  isPremium: boolean;
  lastAt: string;
  device: string | null;
  recentScreens: string[];
};

export type FeatureUsageRow = {
  key: string;
  label: string;
  users: number;
  sharePct: number;
  opens: number;
  medianSeconds: number;
  paywallTriggers: number;
};

export type VersionComparisonRow = {
  version: string;
  users: number;
  sharePct: number;
  chartRatePct: number;
  d1RetentionPct: number | null;
  medianSessionSeconds: number;
  okRatePct: number | null;
};

export type HoursHeatmapData = {
  days: string[];
  slots: string[];
  matrix: number[][];
  maxCell: number;
  peakLabel: string | null;
};

export type AstrologerSpotlight = {
  uniqueUsers: number;
  totalQuestions: number;
  avgPerUser: number;
  limitHits: number;
  heavyUsers: Array<{ userId: string; name: string | null; questions: number }>;
};

export type FeedSpotlight = {
  totalViews: number;
  periodViews: number;
  periodComments: number;
  topPosts: Array<{ postId: string; views: number; comments: number }>;
};

export type AiEconomicsData = {
  totalRequests: number;
  failedRequests: number;
  totalTokens: number;
  estimatedCostRub: number;
  costPerActiveRub: number | null;
  byScenario: Array<{
    scenario: string;
    label: string;
    requests: number;
    failed: number;
    tokens: number;
    costRub: number;
    sharePct: number;
  }>;
};

export type PremiumBreakdown = {
  activeTotal: number;
  activeRuStore: number;
  activeManualOrOther: number;
  expiring7d: number;
  trialsTotal: number;
};

export type DropoffPerson = {
  id: string;
  name: string | null;
  isGuest: boolean;
  appVersion: string | null;
  at: string;
  detail: string | null;
};

export type FunnelDropoffs = {
  beforeChart: DropoffPerson[];
  sawPaywallNoPay: DropoffPerson[];
};

function screenToFeature(screen: string, detail?: string | null): { key: string; label: string } | null {
  const s = String(screen || '').toLowerCase();
  const d = String(detail || '').toLowerCase();
  if (d === 'astrologer' || s === 'astrologer') return { key: 'astrologer', label: 'Астролог NEBO (чат)' };
  if (d === 'year') return { key: 'year_2027', label: 'Прогноз на 2027 год' };
  if (d === 'feed') return { key: 'feed', label: 'Лента NEBO' };
  if (d === 'week' || d === 'month') return { key: 'forecast_extended', label: 'Неделя и календарь месяца' };
  if (s === 'dashboard' || s === 'today' || s === 'horoscope') return { key: 'today', label: 'Сегодня · Гороскоп' };
  if (s === 'tarot' || d.startsWith('tarot') || d === 'table') return { key: 'tarot', label: 'Таро (карта дня и расклады)' };
  if (s === 'chart' || s === 'natal' || s === 'personality' || d === 'natal' || d === 'chapter') return { key: 'natal', label: 'Натальная карта' };
  if (s === 'synastry' || d === 'pair' || d === 'pairresult') return { key: 'synastry', label: 'Совместимость' };
  if (s === 'moon') return { key: 'moon', label: 'Лунные календари' };
  if (s === 'matrix' || s === 'numbers') return { key: 'matrix', label: 'Матрица судьбы и числа' };
  if (s === 'runes' || d.startsWith('rune')) return { key: 'runes', label: 'Руны' };
  if (s === 'friends' || d === 'friends' || d === 'chat') return { key: 'friends', label: 'Друзья и сообщения' };
  if (s === 'stories' || s === 'sounds' || s === 'antistress' || s === 'mood' || s === 'tests' || d === 'rest') {
    return { key: 'rest', label: 'Отдых, рассказы и дыхание' };
  }
  if (s === 'encyclopedia') return { key: 'encyclopedia', label: 'Энциклопедия' };
  return null;
}

function readableScreen(screen: unknown, detail?: unknown): string {
  const d = String(detail || '').trim();
  if (d && DETAIL_LABELS[d]) return DETAIL_LABELS[d];
  const s = String(screen || '').trim();
  return TRACE_SCREEN_LABELS[s] || DETAIL_LABELS[s] || s || 'Сегодня';
}

function formatDevice(meta: Record<string, any> | null | undefined): string | null {
  if (!meta) return null;
  const maker = String(meta.deviceManufacturer || '').trim();
  const model = String(meta.deviceModel || '').trim();
  const dev = [maker && !model.toLowerCase().startsWith(maker.toLowerCase()) ? maker : '', model].filter(Boolean).join(' ');
  const os = meta.osName ? `${meta.osName}${meta.osVersion ? ` ${meta.osVersion}` : ''}` : '';
  return [dev, os].filter(Boolean).join(' · ') || null;
}

/** Rich daily series for sparklines, multi-metric chart, and interactive zoom modals. */
export async function collectStudioDailySeries(
  period: Period,
  db: Queryable = getPool(),
  options: MetricsFilterOptions = {},
): Promise<StudioDailyPoint[]> {
  const { start: from, end } = period;
  if (+end <= +from) return [];
  const last = new Date(+end - 1);
  const excludeInternal = options.excludeInternal === true;
  const userFilter = excludeInternal ? ` AND ${INTERNAL_USER_EXCLUDE_SQL('u')}` : '';
  const idFilter = (col: string) => (excludeInternal ? ` AND ${EXCLUDE_INTERNAL_BY_ID_SQL(col)}` : '');

  const result = await db.query(
    `WITH ${buildActivitySql(excludeInternal)},
     days AS (SELECT d::date AS day FROM generate_series($3::date, $4::date, INTERVAL '1 day') d),
     first_identity AS (SELECT user_id, MIN(created_at) AS at FROM account_identities GROUP BY user_id),
     pays AS (
       SELECT o.user_id,
              o.payload_json->>'productId' AS product,
              CASE
                WHEN COALESCE(o.payload_json->>'amountRub', '') ~ '^[0-9]+(\\.[0-9]+)?$'
                  THEN (o.payload_json->>'amountRub')::numeric
                WHEN COALESCE(o.payload_json->>'amountMinor', '') ~ '^[0-9]+$'
                  AND UPPER(COALESCE(o.payload_json->>'currency', 'RUB')) = 'RUB'
                  THEN (o.payload_json->>'amountMinor')::numeric / 100.0
                ELSE NULL
              END AS amount_rub,
              (o.occurred_at AT TIME ZONE '${TZ}')::date AS day
       FROM nebo_ops_outbox o
       WHERE o.event_type = 'payment_confirmed'
         AND COALESCE(o.payload_json->>'provider', 'rustore') <> 'telegram_stars'
         AND COALESCE(o.payload_json->>'productId', '') <> ''
         AND COALESCE(o.payload_json->>'sandbox', 'false') <> 'true'
         AND o.occurred_at >= $1::timestamptz AND o.occurred_at < $2::timestamptz${idFilter('o.user_id')}
     ),
     pw AS (
       SELECT (e.occurred_at AT TIME ZONE 'UTC' AT TIME ZONE '${TZ}')::date AS day, e.user_id
       FROM user_app_events e
       WHERE e.event_type = ANY($5::text[]) AND e.user_id IS NOT NULL
         AND e.occurred_at >= $1::timestamptz AT TIME ZONE 'UTC' AND e.occurred_at < $2::timestamptz AT TIME ZONE 'UTC'${idFilter('e.user_id')}
       UNION
       SELECT (e.occurred_at AT TIME ZONE '${TZ}')::date AS day, v.user_id
       FROM product_trace_events e JOIN product_trace_visits v ON v.id = e.visit_id
       WHERE e.event_type = 'product_event' AND e.payload_json->>'event_name' = ANY($5::text[])
         AND v.user_id IS NOT NULL AND v.metadata->>'distributionChannel' IS DISTINCT FROM 'development'
         AND e.occurred_at >= $1::timestamptz AND e.occurred_at < $2::timestamptz${idFilter('v.user_id')}
     ),
     req_health AS (
       SELECT (e.occurred_at AT TIME ZONE '${TZ}')::date AS day,
              COUNT(*)::int AS total,
              COUNT(*) FILTER (WHERE
                e.payload_json->>'outcome' NOT IN ('success', 'cancelled', 'aborted', 'expected_unauth', 'cache_miss')
                AND NOT (e.payload_json->>'status' = '401' AND split_part(COALESCE(e.payload_json->>'operation',''), '?', 1) ~ '^/api/(users/(me|profile)|app/(promo-popup|entry-announcement)|auth/|content/forecast/year)')
                AND NOT (e.payload_json->>'status' = '404' AND split_part(COALESCE(e.payload_json->>'operation',''), '?', 1) ~ '/(forecast/personal|content/natal/reading)')
              )::int AS failed
       FROM product_trace_events e JOIN product_trace_visits v ON v.id = e.visit_id
       WHERE e.event_type = 'request_finished'
         AND v.metadata->>'distributionChannel' IS DISTINCT FROM 'development'
         AND e.occurred_at >= $1::timestamptz AND e.occurred_at < $2::timestamptz
       GROUP BY 1
     )
     SELECT to_char(days.day, 'YYYY-MM-DD') AS day,
            (SELECT COUNT(DISTINCT user_id) FROM acts WHERE (at AT TIME ZONE '${TZ}')::date = days.day)::int AS active,
            (SELECT COUNT(*) FROM users u WHERE u.created_at >= $1::timestamptz AND u.created_at < $2::timestamptz
               AND (u.created_at AT TIME ZONE '${TZ}')::date = days.day${userFilter})::int AS new_accounts,
            (SELECT COUNT(*) FROM users u WHERE u.created_at >= $1::timestamptz AND u.created_at < $2::timestamptz
               AND (u.created_at AT TIME ZONE '${TZ}')::date = days.day${userFilter}
               AND EXISTS (SELECT 1 FROM natal_charts c WHERE c.user_id = u.id))::int AS new_with_chart,
            (SELECT COUNT(*) FROM first_identity fi WHERE fi.at >= $1::timestamptz AT TIME ZONE 'UTC' AND fi.at < $2::timestamptz AT TIME ZONE 'UTC'
               AND ((fi.at AT TIME ZONE 'UTC') AT TIME ZONE '${TZ}')::date = days.day${idFilter('fi.user_id')})::int AS registrations,
            (SELECT COUNT(DISTINCT user_id) FROM pw WHERE pw.day = days.day)::int AS paywall_viewers,
            (SELECT COALESCE(jsonb_agg(jsonb_build_object('product', product, 'amount_rub', amount_rub)), '[]'::jsonb) FROM pays WHERE pays.day = days.day) AS paid,
            COALESCE(rh.total, 0)::int AS req_total,
            COALESCE(rh.failed, 0)::int AS req_failed
     FROM days
     LEFT JOIN req_health rh ON rh.day = days.day
     ORDER BY days.day`,
    [from.toISOString(), end.toISOString(), moscowDay(from), moscowDay(last), PAYWALL_EVENTS],
  );

  return result.rows.map((row) => {
    const paidRaw = Array.isArray(row.paid) ? row.paid : [];
    const revenueRub = Math.round(
      paidRaw.reduce((sum: number, entry: any) => {
        if (entry?.amount_rub === null || entry?.amount_rub === undefined) return sum;
        const known = Number(entry.amount_rub);
        return Number.isFinite(known) && known >= 0 ? sum + known : sum;
      }, 0),
    );
    const reqTotal = n(row.req_total);
    const reqFailed = n(row.req_failed);
    return {
      day: String(row.day),
      active: n(row.active),
      newAccounts: n(row.new_accounts),
      newWithChart: n(row.new_with_chart),
      registrations: n(row.registrations),
      paywallViewers: n(row.paywall_viewers),
      payments: paidRaw.length,
      revenueRub,
      requestsTotal: reqTotal,
      requestsFailed: reqFailed,
      okRatePct: reqTotal > 0 ? Math.round(((reqTotal - reqFailed) * 1000) / reqTotal) / 10 : null,
    };
  });
}

/** Last active real users right now / today with their last screens and version badge. */
export async function collectLiveVisits(
  limit = 8,
  db: Queryable = getPool(),
  options: MetricsFilterOptions = {},
): Promise<LiveVisitRow[]> {
  const safeLimit = Math.max(3, Math.min(20, limit));
  const excludeInternal = options.excludeInternal === true;
  const userFilter = excludeInternal ? ` AND ${INTERNAL_USER_EXCLUDE_SQL('u')}` : '';

  const res = await db.query(
    `WITH recent_visits AS (
       SELECT DISTINCT ON (v.user_id)
              v.user_id, v.id AS visit_id, COALESCE(v.last_at, v.started_at) AS last_at, v.metadata
       FROM product_trace_visits v
       JOIN users u ON u.id = v.user_id
       WHERE v.user_id IS NOT NULL
         AND v.metadata->>'distributionChannel' IS DISTINCT FROM 'development'${userFilter}
       ORDER BY v.user_id, COALESCE(v.last_at, v.started_at) DESC
     ),
     fallback_events AS (
       SELECT DISTINCT ON (e.user_id)
              e.user_id, (e.occurred_at AT TIME ZONE 'UTC') AS last_at, e.section, e.payload_json->>'app_version' AS app_version
       FROM user_app_events e
       JOIN users u ON u.id = e.user_id
       WHERE e.user_id IS NOT NULL
         AND COALESCE(e.source, '') NOT IN ('rustore_callback', 'entitlement_expiry')${userFilter}
         AND e.occurred_at >= (NOW() - INTERVAL '7 days') AT TIME ZONE 'UTC'
       ORDER BY e.user_id, e.occurred_at DESC
     ),
     combined AS (
       SELECT u.id AS user_id, u.name, COALESCE(u.is_guest, FALSE) AS is_guest,
              GREATEST(COALESCE(rv.last_at, '-infinity'::timestamptz), COALESCE(fe.last_at, '-infinity'::timestamptz)) AS last_at,
              rv.visit_id, rv.metadata,
              COALESCE(NULLIF(rv.metadata->>'appVersion', ''), fe.app_version) AS app_version,
              fe.section AS fallback_section,
              EXISTS (SELECT 1 FROM natal_charts c WHERE c.user_id = u.id) AS has_chart,
              (u.premium_until > NOW() OR EXISTS (
                SELECT 1 FROM premium_entitlements pe WHERE pe.user_id = u.id AND pe.status = 'active' AND pe.ends_at > (NOW() AT TIME ZONE 'UTC')
              )) AS is_premium
       FROM users u
       LEFT JOIN recent_visits rv ON rv.user_id = u.id
       LEFT JOIN fallback_events fe ON fe.user_id = u.id
       WHERE (rv.user_id IS NOT NULL OR fe.user_id IS NOT NULL)${userFilter}
     )
     SELECT c.*,
            (SELECT COALESCE(jsonb_agg(jsonb_build_object('screen', x.screen, 'detail', x.detail) ORDER BY x.occurred_at DESC), '[]'::jsonb)
             FROM (
               SELECT e.screen, e.payload_json->>'detail' AS detail, e.occurred_at
               FROM product_trace_events e
               WHERE e.visit_id = c.visit_id AND e.event_type IN ('screen_view', 'section_view')
               ORDER BY e.occurred_at DESC LIMIT 6
             ) x) AS recent_events
     FROM combined c
     ORDER BY c.last_at DESC
     LIMIT $1`,
    [safeLimit],
  ).catch(() => ({ rows: [] as any[] }));

  return res.rows.map((row) => {
    const events = Array.isArray(row.recent_events) ? row.recent_events : [];
    const screens: string[] = [];
    for (const ev of events) {
      const lbl = readableScreen(ev?.screen, ev?.detail);
      if (lbl && !screens.includes(lbl)) screens.push(lbl);
      if (screens.length >= 4) break;
    }
    const lastScreen = screens[0] || readableScreen(row.fallback_section);
    return {
      userId: String(row.user_id),
      name: row.name ? String(row.name).trim().slice(0, 48) : null,
      isGuest: row.is_guest === true,
      appVersion: row.app_version ? String(row.app_version) : null,
      lastScreen,
      hasChart: row.has_chart === true,
      isPremium: row.is_premium === true,
      lastAt: new Date(row.last_at).toISOString(),
      device: formatDevice(row.metadata),
      recentScreens: screens,
    };
  });
}

/** Real NEBO feature adoption (unique users, opens, median duration, paywall triggers). */
export async function collectFeatureUsage(
  period: Period,
  activeTotal: number,
  db: Queryable = getPool(),
  options: MetricsFilterOptions = {},
): Promise<FeatureUsageRow[]> {
  const excludeInternal = options.excludeInternal === true;
  const idFilter = (col: string) => (excludeInternal ? ` AND ${EXCLUDE_INTERNAL_BY_ID_SQL(col)}` : '');
  const params = [period.start.toISOString(), period.end.toISOString()];

  const [traceRes, legacyRes, apiRes] = await Promise.all([
    db.query(
      `SELECT e.screen,
              e.payload_json->>'detail' AS detail,
              e.event_type,
              v.user_id,
              CASE WHEN COALESCE(e.payload_json->>'visible_ms', '') ~ '^[0-9]+$' THEN (e.payload_json->>'visible_ms')::bigint ELSE NULL END AS visible_ms
       FROM product_trace_events e
       JOIN product_trace_visits v ON v.id = e.visit_id
       WHERE v.user_id IS NOT NULL
         AND v.metadata->>'distributionChannel' IS DISTINCT FROM 'development'
         AND e.event_type IN ('screen_view', 'section_view', 'screen_exit')
         AND e.occurred_at >= $1::timestamptz AND e.occurred_at < $2::timestamptz${idFilter('v.user_id')}
       LIMIT 25000`,
      params,
    ).catch(() => ({ rows: [] as any[] })),
    db.query(
      `SELECT e.section AS screen, e.user_id, COUNT(*)::int AS opens
       FROM user_app_events e
       WHERE e.user_id IS NOT NULL AND e.event_type = 'screen_view'
         AND e.occurred_at >= $1::timestamptz AT TIME ZONE 'UTC' AND e.occurred_at < $2::timestamptz AT TIME ZONE 'UTC'${idFilter('e.user_id')}
       GROUP BY 1, 2`,
      params,
    ).catch(() => ({ rows: [] as any[] })),
    db.query(
      `SELECT
         CASE
           WHEN split_part(COALESCE(e.payload_json->>'operation',''), '?', 1) LIKE '%/astrologer/%' THEN 'astrologer'
           WHEN split_part(COALESCE(e.payload_json->>'operation',''), '?', 1) LIKE '%/forecast/year%' THEN 'year_2027'
           WHEN split_part(COALESCE(e.payload_json->>'operation',''), '?', 1) LIKE '%/app/feed%' THEN 'feed'
           ELSE NULL
         END AS fkey,
         COUNT(DISTINCT v.user_id)::int AS users,
         COUNT(*)::int AS opens
       FROM product_trace_events e
       JOIN product_trace_visits v ON v.id = e.visit_id
       WHERE e.event_type = 'request_finished' AND v.user_id IS NOT NULL
         AND v.metadata->>'distributionChannel' IS DISTINCT FROM 'development'
         AND e.occurred_at >= $1::timestamptz AND e.occurred_at < $2::timestamptz${idFilter('v.user_id')}
       GROUP BY 1`,
      params,
    ).catch(() => ({ rows: [] as any[] })),
  ]);

  const map = new Map<string, { label: string; users: Set<string>; opens: number; durations: number[]; paywall: number }>();
  const ensure = (key: string, label: string) => {
    let entry = map.get(key);
    if (!entry) {
      entry = { label, users: new Set(), opens: 0, durations: [], paywall: 0 };
      map.set(key, entry);
    }
    return entry;
  };

  for (const row of traceRes.rows) {
    const feat = screenToFeature(row.screen, row.detail);
    if (!feat) continue;
    const entry = ensure(feat.key, feat.label);
    entry.users.add(String(row.user_id));
    if (row.event_type === 'screen_view' || row.event_type === 'section_view') entry.opens += 1;
    if (row.event_type === 'screen_exit' && Number(row.visible_ms) >= 1000 && Number(row.visible_ms) <= 1_800_000) {
      entry.durations.push(Number(row.visible_ms) / 1000);
    }
  }
  for (const row of legacyRes.rows) {
    const feat = screenToFeature(row.screen);
    if (!feat) continue;
    const entry = ensure(feat.key, feat.label);
    entry.users.add(String(row.user_id));
    entry.opens += n(row.opens);
  }
  const apiLabels: Record<string, string> = {
    astrologer: 'Астролог NEBO (чат)',
    year_2027: 'Прогноз на 2027 год',
    feed: 'Лента NEBO',
  };
  for (const row of apiRes.rows) {
    if (!row.fkey || !apiLabels[row.fkey]) continue;
    const entry = ensure(row.fkey, apiLabels[row.fkey]);
    if (entry.users.size < n(row.users)) {
      for (let i = entry.users.size; i < n(row.users); i++) entry.users.add(`api_${row.fkey}_${i}`);
    }
    entry.opens = Math.max(entry.opens, n(row.opens));
  }

  const denom = Math.max(1, activeTotal);
  return [...map.entries()]
    .map(([key, item]) => {
      const sorted = [...item.durations].sort((a, b) => a - b);
      const med = sorted.length ? Math.round(sorted[Math.floor(sorted.length / 2)]) : 0;
      const users = item.users.size;
      return {
        key,
        label: item.label,
        users,
        sharePct: Math.min(100, Math.round((users * 100) / denom)),
        opens: item.opens,
        medianSeconds: med,
        paywallTriggers: item.paywall,
      };
    })
    .filter((f) => f.users > 0)
    .sort((a, b) => b.users - a.users || b.opens - a.opens);
}

/** Side-by-side comparison of Android versions (e.g. 1.0.35 vs 1.0.12) over last 30 days. */
export async function collectVersionComparison(
  now = new Date(),
  db: Queryable = getPool(),
  options: MetricsFilterOptions = {},
): Promise<VersionComparisonRow[]> {
  const from30 = moscowDaysBack(now, 29).toISOString();
  const excludeInternal = options.excludeInternal === true;
  const userFilter = excludeInternal ? ` AND ${INTERNAL_USER_EXCLUDE_SQL('u')}` : '';

  const res = await db.query(
    `WITH raw_versions AS (
       SELECT e.user_id, e.payload_json->>'app_version' AS version, (e.occurred_at AT TIME ZONE 'UTC') AS at
       FROM user_app_events e
       WHERE e.user_id IS NOT NULL AND e.payload_json->>'runtime' = 'native'
         AND COALESCE(e.payload_json->>'app_version', '') <> ''
         AND e.occurred_at >= $1::timestamptz AT TIME ZONE 'UTC'
       UNION ALL
       SELECT v.user_id, v.metadata->>'appVersion' AS version, COALESCE(v.last_at, v.started_at) AS at
       FROM product_trace_visits v
       WHERE v.user_id IS NOT NULL AND v.metadata->>'runtime' = 'native'
         AND v.metadata->>'distributionChannel' IS DISTINCT FROM 'development'
         AND COALESCE(v.metadata->>'appVersion', '') <> ''
         AND COALESCE(v.last_at, v.started_at) >= $1::timestamptz
     ),
     user_ver AS (
       SELECT DISTINCT ON (rv.user_id) rv.user_id, rv.version, (u.created_at AT TIME ZONE '${TZ}')::date AS d0
       FROM raw_versions rv
       JOIN users u ON u.id = rv.user_id
       WHERE TRUE${userFilter}
       ORDER BY rv.user_id, rv.at DESC
     ),
     visit_dur AS (
       SELECT v.user_id,
              GREATEST(0, EXTRACT(EPOCH FROM (COALESCE(v.last_at, v.started_at) - v.started_at))) AS sec
       FROM product_trace_visits v
       WHERE v.user_id IS NOT NULL AND v.started_at >= $1::timestamptz
         AND v.metadata->>'distributionChannel' IS DISTINCT FROM 'development'
     ),
     req_stats AS (
       SELECT v.metadata->>'appVersion' AS version,
              COUNT(*)::int AS total_req,
              COUNT(*) FILTER (WHERE
                e.payload_json->>'outcome' NOT IN ('success', 'cancelled', 'aborted', 'expected_unauth', 'cache_miss')
                AND NOT (e.payload_json->>'status' = '401' AND split_part(COALESCE(e.payload_json->>'operation',''), '?', 1) ~ '^/api/(users/(me|profile)|app/(promo-popup|entry-announcement)|auth/|content/forecast/year)')
                AND NOT (e.payload_json->>'status' = '404' AND split_part(COALESCE(e.payload_json->>'operation',''), '?', 1) ~ '/(forecast/personal|content/natal/reading)')
              )::int AS failed_req
       FROM product_trace_events e JOIN product_trace_visits v ON v.id = e.visit_id
       WHERE e.event_type = 'request_finished' AND e.occurred_at >= $1::timestamptz
         AND v.metadata->>'distributionChannel' IS DISTINCT FROM 'development'
         AND COALESCE(v.metadata->>'appVersion', '') <> ''
       GROUP BY 1
     ),
     act_days AS (
       SELECT DISTINCT user_id, (at AT TIME ZONE '${TZ}')::date AS d FROM (
         SELECT v.user_id, v.started_at AS at FROM product_trace_visits v WHERE v.user_id IS NOT NULL AND v.started_at >= $1::timestamptz
         UNION ALL
         SELECT e.user_id, (e.occurred_at AT TIME ZONE 'UTC') AS at FROM user_app_events e WHERE e.user_id IS NOT NULL AND e.occurred_at >= $1::timestamptz AT TIME ZONE 'UTC'
       ) s
     )
     SELECT uv.version,
            COUNT(*)::int AS users,
            COUNT(*) FILTER (WHERE EXISTS (SELECT 1 FROM natal_charts c WHERE c.user_id = uv.user_id))::int AS with_chart,
            COUNT(*) FILTER (WHERE uv.d0 + 1 < $2::date)::int AS d1_elig,
            COUNT(*) FILTER (WHERE uv.d0 + 1 < $2::date AND EXISTS (SELECT 1 FROM act_days a WHERE a.user_id = uv.user_id AND a.d = uv.d0 + 1))::int AS d1_ret,
            (SELECT percentile_cont(0.5) WITHIN GROUP (ORDER BY vd.sec) FROM visit_dur vd JOIN user_ver uv2 ON uv2.user_id = vd.user_id WHERE uv2.version = uv.version AND vd.sec BETWEEN 3 AND 3600) AS med_sec,
            COALESCE(MAX(rs.total_req), 0)::int AS total_req,
            COALESCE(MAX(rs.failed_req), 0)::int AS failed_req
     FROM user_ver uv
     LEFT JOIN req_stats rs ON rs.version = uv.version
     GROUP BY uv.version
     ORDER BY users DESC
     LIMIT 6`,
    [from30, moscowDay(now)],
  ).catch(() => ({ rows: [] as any[] }));

  const totalUsers = res.rows.reduce((s, r) => s + n(r.users), 0) || 1;
  return res.rows.map((row) => {
    const users = n(row.users);
    const d1Elig = n(row.d1_elig);
    const d1Ret = n(row.d1_ret);
    const totReq = n(row.total_req);
    const failReq = n(row.failed_req);
    return {
      version: String(row.version),
      users,
      sharePct: Math.round((users * 100) / totalUsers),
      chartRatePct: users > 0 ? Math.round((n(row.with_chart) * 100) / users) : 0,
      d1RetentionPct: d1Elig > 0 ? Math.round((d1Ret * 1000) / d1Elig) / 10 : null,
      medianSessionSeconds: Math.round(Number(row.med_sec || 0)),
      okRatePct: totReq > 0 ? Math.round(((totReq - failReq) * 1000) / totReq) / 10 : null,
    };
  });
}

/** 7 days x 8 Moscow 3-hour slots activity heatmap for push timing. */
export async function collectHoursHeatmap(
  period: Period,
  db: Queryable = getPool(),
  options: MetricsFilterOptions = {},
): Promise<HoursHeatmapData> {
  const days = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  const slots = ['00-03', '03-06', '06-09', '09-12', '12-15', '15-18', '18-21', '21-24'];
  const matrix = Array.from({ length: 7 }, () => Array(8).fill(0));
  const excludeInternal = options.excludeInternal === true;
  const idFilter = (col: string) => (excludeInternal ? ` AND ${EXCLUDE_INTERNAL_BY_ID_SQL(col)}` : '');

  const res = await db.query(
    `WITH hits AS (
       SELECT v.started_at AS at FROM product_trace_visits v
       WHERE v.metadata->>'distributionChannel' IS DISTINCT FROM 'development'
         AND v.started_at >= $1::timestamptz AND v.started_at < $2::timestamptz${idFilter('v.user_id')}
       UNION ALL
       SELECT (e.occurred_at AT TIME ZONE 'UTC') AS at FROM user_app_events e
       WHERE e.event_type IN ('app_open', 'app_opened', 'screen_view')
         AND e.occurred_at >= $1::timestamptz AT TIME ZONE 'UTC' AND e.occurred_at < $2::timestamptz AT TIME ZONE 'UTC'${idFilter('e.user_id')}
     )
     SELECT EXTRACT(ISODOW FROM (at AT TIME ZONE '${TZ}'))::int AS dow,
            FLOOR(EXTRACT(HOUR FROM (at AT TIME ZONE '${TZ}')) / 3)::int AS slot,
            COUNT(*)::int AS cnt
     FROM hits
     GROUP BY 1, 2`,
    [period.start.toISOString(), period.end.toISOString()],
  ).catch(() => ({ rows: [] as any[] }));

  let maxCell = 0;
  const slotTotals = Array(8).fill(0);
  for (const row of res.rows) {
    const d = n(row.dow) - 1;
    const s = n(row.slot);
    const c = n(row.cnt);
    if (d >= 0 && d < 7 && s >= 0 && s < 8) {
      matrix[d][s] = c;
      slotTotals[s] += c;
      if (c > maxCell) maxCell = c;
    }
  }
  const topSlots = slotTotals
    .map((total, idx) => ({ idx, total }))
    .filter((x) => x.total > 0)
    .sort((a, b) => b.total - a.total)
    .slice(0, 2)
    .map((x) => slots[x.idx]);

  return {
    days,
    slots,
    matrix,
    maxCell,
    peakLabel: topSlots.length ? `${topSlots.join(' и ')} МСК` : null,
  };
}

/** Astrologer NEBO chat usage + NEBO Feed engagement. */
export async function collectSpotlights(
  period: Period,
  db: Queryable = getPool(),
  options: MetricsFilterOptions = {},
): Promise<{ astrologer: AstrologerSpotlight; feed: FeedSpotlight }> {
  const excludeInternal = options.excludeInternal === true;
  const idFilter = (col: string) => (excludeInternal ? ` AND ${EXCLUDE_INTERNAL_BY_ID_SQL(col)}` : '');
  const params = [period.start.toISOString(), period.end.toISOString()];

  const [astroRes, feedTotalsRes, feedPeriodRes, feedTopRes] = await Promise.all([
    db.query(
      `SELECT v.user_id, u.name, COUNT(*)::int AS questions
       FROM product_trace_events e
       JOIN product_trace_visits v ON v.id = e.visit_id
       LEFT JOIN users u ON u.id = v.user_id
       WHERE e.event_type = 'request_finished'
         AND split_part(COALESCE(e.payload_json->>'operation',''), '?', 1) LIKE '%/astrologer/chat%'
         AND v.user_id IS NOT NULL
         AND v.metadata->>'distributionChannel' IS DISTINCT FROM 'development'
         AND e.occurred_at >= $1::timestamptz AND e.occurred_at < $2::timestamptz${idFilter('v.user_id')}
       GROUP BY v.user_id, u.name
       ORDER BY questions DESC`,
      params,
    ).catch(() => ({ rows: [] as any[] })),
    db.query(`SELECT COALESCE(SUM(view_count), 0)::bigint AS total_views FROM nebo_feed_view_totals`).catch(() => ({ rows: [{ total_views: 0 }] })),
    db.query(
      `SELECT
         (SELECT COUNT(*) FROM nebo_feed_view_daily_keys WHERE view_day >= ($1::timestamptz AT TIME ZONE '${TZ}')::date AND view_day <= ($2::timestamptz AT TIME ZONE '${TZ}')::date)::int AS period_views,
         (SELECT COUNT(*) FROM nebo_feed_comments WHERE created_at >= $1::timestamptz AND created_at < $2::timestamptz)::int AS period_comments`,
      params,
    ).catch(() => ({ rows: [{ period_views: 0, period_comments: 0 }] })),
    db.query(
      `SELECT t.post_id, t.view_count::int AS views,
              (SELECT COUNT(*) FROM nebo_feed_comments c WHERE c.post_id = t.post_id)::int AS comments
       FROM nebo_feed_view_totals t
       ORDER BY t.view_count DESC
       LIMIT 5`,
    ).catch(() => ({ rows: [] as any[] })),
  ]);

  const uniqueUsers = astroRes.rows.length;
  const totalQuestions = astroRes.rows.reduce((s, r) => s + n(r.questions), 0);
  const heavyUsers = astroRes.rows
    .filter((r) => n(r.questions) >= 4)
    .slice(0, 6)
    .map((r) => ({ userId: String(r.user_id), name: r.name ? String(r.name) : null, questions: n(r.questions) }));

  return {
    astrologer: {
      uniqueUsers,
      totalQuestions,
      avgPerUser: uniqueUsers > 0 ? Math.round((totalQuestions * 10) / uniqueUsers) / 10 : 0,
      limitHits: astroRes.rows.filter((r) => n(r.questions) >= 5).length,
      heavyUsers,
    },
    feed: {
      totalViews: n(feedTotalsRes.rows[0]?.total_views),
      periodViews: n(feedPeriodRes.rows[0]?.period_views),
      periodComments: n(feedPeriodRes.rows[0]?.period_comments),
      topPosts: feedTopRes.rows.map((r) => ({
        postId: String(r.post_id),
        views: n(r.views),
        comments: n(r.comments),
      })),
    },
  };
}

/** Real AI Unit Economics + Premium subscription breakdown. */
export async function collectMoneyAndAi(
  period: Period,
  activeUsers: number,
  db: Queryable = getPool(),
): Promise<{ aiEconomics: AiEconomicsData; premium: PremiumBreakdown }> {
  const params = [period.start.toISOString(), period.end.toISOString()];
  const [aiRes, premRes] = await Promise.all([
    db.query(
      `SELECT scenario,
              COUNT(*)::int AS requests,
              COUNT(*) FILTER (WHERE status <> 'success')::int AS failed,
              COALESCE(SUM(COALESCE(tokens_prompt, 0) + COALESCE(tokens_completion, 0)), 0)::bigint AS tokens,
              COALESCE(SUM(
                CASE
                  WHEN cost_estimated_cents IS NOT NULL AND cost_estimated_cents > 0 THEN cost_estimated_cents
                  ELSE ((COALESCE(tokens_prompt, 0) * 0.000015) + (COALESCE(tokens_completion, 0) * 0.00006))
                END
              ), 0)::numeric AS cost_cents
       FROM app_ai_requests
       WHERE created_at >= $1::timestamptz AND created_at < $2::timestamptz
         AND scenario <> 'content_diagnostic'
       GROUP BY scenario
       ORDER BY cost_cents DESC, requests DESC
       LIMIT 12`,
      params,
    ).catch(() => ({ rows: [] as any[] })),
    db.query(
      `WITH active_p AS (
         SELECT u.id,
                GREATEST(COALESCE(u.premium_until, '-infinity'::timestamptz),
                  COALESCE((SELECT MAX(pe.ends_at) FROM premium_entitlements pe WHERE pe.user_id = u.id AND pe.status = 'active' AND COALESCE(pe.metadata->>'sandbox', 'false') <> 'true') AT TIME ZONE 'UTC', '-infinity'::timestamptz)) AS until_at,
                EXISTS (SELECT 1 FROM store_purchases sp WHERE sp.user_id = u.id AND sp.provider = 'rustore'
                  AND sp.status IN ('paid', 'grace', 'cancelled_active')
                  AND COALESCE(to_jsonb(sp)->>'is_sandbox', 'false') = 'false'
                  AND COALESCE(sp.expires_at, NOW() + INTERVAL '1 day') > NOW()) AS has_rustore
         FROM users u
       )
       SELECT
         COUNT(*) FILTER (WHERE until_at > NOW())::int AS active_total,
         COUNT(*) FILTER (WHERE until_at > NOW() AND has_rustore)::int AS active_rustore,
         COUNT(*) FILTER (WHERE until_at > NOW() AND until_at <= NOW() + INTERVAL '7 days')::int AS expiring_7d,
         (SELECT COUNT(*) FROM users WHERE trial_started_at IS NOT NULL AND (premium_until IS NULL OR premium_until <= NOW()))::int AS trials_total
       FROM active_p`,
    ).catch(() => ({ rows: [{}] })),
  ]);

  const totalRequests = aiRes.rows.reduce((s, r) => s + n(r.requests), 0);
  const failedRequests = aiRes.rows.reduce((s, r) => s + n(r.failed), 0);
  const totalTokens = aiRes.rows.reduce((s, r) => s + n(r.tokens), 0);
  const totalCents = aiRes.rows.reduce((s, r) => s + Number(r.cost_cents || 0), 0);
  const estimatedCostRub = Math.round((totalCents / 100) * USD_TO_RUB);

  const byScenario = aiRes.rows.map((r) => {
    const cents = Number(r.cost_cents || 0);
    const costRub = Math.round((cents / 100) * USD_TO_RUB * 10) / 10;
    return {
      scenario: String(r.scenario),
      label: aiScenarioLabel(String(r.scenario)),
      requests: n(r.requests),
      failed: n(r.failed),
      tokens: n(r.tokens),
      costRub,
      sharePct: totalCents > 0 ? Math.round((cents * 100) / totalCents) : totalRequests > 0 ? Math.round((n(r.requests) * 100) / totalRequests) : 0,
    };
  });

  const pr = premRes.rows[0] || {};
  const activeTotal = n(pr.active_total);
  const activeRuStore = n(pr.active_rustore);

  return {
    aiEconomics: {
      totalRequests,
      failedRequests,
      totalTokens,
      estimatedCostRub,
      costPerActiveRub: activeUsers > 0 ? Math.round((estimatedCostRub * 10) / activeUsers) / 10 : null,
      byScenario,
    },
    premium: {
      activeTotal,
      activeRuStore,
      activeManualOrOther: Math.max(0, activeTotal - activeRuStore),
      expiring7d: n(pr.expiring_7d),
      trialsTotal: n(pr.trials_total),
    },
  };
}

/** Real clickable drop-off people for the connected Funnel drill-down. */
export async function collectFunnelDropoffs(
  period: Period,
  db: Queryable = getPool(),
  options: MetricsFilterOptions = {},
): Promise<FunnelDropoffs> {
  const excludeInternal = options.excludeInternal === true;
  const userFilter = excludeInternal ? ` AND ${INTERNAL_USER_EXCLUDE_SQL('u')}` : '';
  const params = [period.start.toISOString(), period.end.toISOString()];

  const [beforeChartRes, paywallRes] = await Promise.all([
    db.query(
      `SELECT u.id, u.name, COALESCE(u.is_guest, FALSE) AS is_guest, u.created_at AS at,
              COALESCE(
                (SELECT ptv.metadata->>'appVersion' FROM product_trace_visits ptv WHERE ptv.user_id = u.id AND ptv.metadata ? 'appVersion' ORDER BY ptv.started_at DESC LIMIT 1),
                (SELECT e.payload_json->>'app_version' FROM user_app_events e WHERE e.user_id = u.id AND e.payload_json ? 'app_version' ORDER BY e.occurred_at DESC LIMIT 1)
              ) AS app_version,
              COALESCE(
                (SELECT e.screen FROM product_trace_events e JOIN product_trace_visits v ON v.id = e.visit_id WHERE v.user_id = u.id AND e.event_type = 'screen_view' ORDER BY e.occurred_at DESC LIMIT 1),
                (SELECT e.payload_json->>'step' FROM user_app_events e WHERE e.user_id = u.id AND e.event_type = 'onboarding_step_view' ORDER BY e.occurred_at DESC LIMIT 1)
              ) AS last_step
       FROM users u
       WHERE u.created_at >= $1::timestamptz AND u.created_at < $2::timestamptz${userFilter}
         AND NOT EXISTS (SELECT 1 FROM natal_charts c WHERE c.user_id = u.id)
       ORDER BY u.created_at DESC
       LIMIT 12`,
      params,
    ).catch(() => ({ rows: [] as any[] })),
    db.query(
      `WITH pw_users AS (
         SELECT e.user_id, MAX(e.occurred_at AT TIME ZONE 'UTC') AS at
         FROM user_app_events e
         WHERE e.event_type = ANY($3::text[]) AND e.user_id IS NOT NULL
           AND e.occurred_at >= $1::timestamptz AT TIME ZONE 'UTC' AND e.occurred_at < $2::timestamptz AT TIME ZONE 'UTC'
         GROUP BY 1
         UNION ALL
         SELECT v.user_id, MAX(e.occurred_at) AS at
         FROM product_trace_events e JOIN product_trace_visits v ON v.id = e.visit_id
         WHERE e.event_type = 'product_event' AND e.payload_json->>'event_name' = ANY($3::text[])
           AND v.user_id IS NOT NULL AND v.metadata->>'distributionChannel' IS DISTINCT FROM 'development'
           AND e.occurred_at >= $1::timestamptz AND e.occurred_at < $2::timestamptz
         GROUP BY 1
       ),
       dedup AS (SELECT user_id, MAX(at) AS at FROM pw_users GROUP BY 1)
       SELECT u.id, u.name, COALESCE(u.is_guest, FALSE) AS is_guest, d.at,
              (SELECT ptv.metadata->>'appVersion' FROM product_trace_visits ptv WHERE ptv.user_id = u.id AND ptv.metadata ? 'appVersion' ORDER BY ptv.started_at DESC LIMIT 1) AS app_version
       FROM dedup d
       JOIN users u ON u.id = d.user_id
       WHERE TRUE${userFilter}
         AND NOT EXISTS (
           SELECT 1 FROM nebo_ops_outbox o WHERE o.user_id = u.id AND o.event_type = 'payment_confirmed'
             AND COALESCE(o.payload_json->>'provider', 'rustore') <> 'telegram_stars'
             AND COALESCE(o.payload_json->>'sandbox', 'false') <> 'true'
             AND o.occurred_at >= $1::timestamptz AND o.occurred_at < $2::timestamptz
         )
       ORDER BY d.at DESC
       LIMIT 12`,
      [...params, PAYWALL_EVENTS],
    ).catch(() => ({ rows: [] as any[] })),
  ]);

  return {
    beforeChart: beforeChartRes.rows.map((r) => ({
      id: String(r.id),
      name: r.name ? String(r.name) : null,
      isGuest: r.is_guest === true,
      appVersion: r.app_version ? String(r.app_version) : null,
      at: new Date(r.at).toISOString(),
      detail: r.last_step ? (STEP_LABELS[String(r.last_step)] || readableScreen(r.last_step)) : null,
    })),
    sawPaywallNoPay: paywallRes.rows.map((r) => ({
      id: String(r.id),
      name: r.name ? String(r.name) : null,
      isGuest: r.is_guest === true,
      appVersion: r.app_version ? String(r.app_version) : null,
      at: new Date(r.at).toISOString(),
      detail: 'Открыл экран Premium',
    })),
  };
}
