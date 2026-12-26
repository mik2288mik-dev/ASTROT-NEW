import type { PoolClient } from 'pg';
import { getPool } from '../db';
import { CHECKOUT_EVENTS, INTERNAL_USER_EXCLUDE_SQL, PAYWALL_EVENTS, type MetricsFilterOptions, type Period } from '../productMetrics';
import { STEP_LABELS, ONBOARDING_STEPS } from '../journeyTelemetry';
import { TRACE_SCREEN_LABELS } from '../appTelemetry';
import { operationLabel, readableLabel } from './telemetryCopy';
import { aiScenarioLabel } from '../aiScenarioLabels';

/** Path, waits and reading: what the admin shows under «Путь и воронки». */

type Queryable = Pick<PoolClient, 'query'>;
const n = (value: unknown) => Number(value || 0);

export type FunnelStep = { key: string; label: string; hint: string; count: number; eligible?: number };

/** Independent outcomes of the new-account cohort (unified classic + Canvas telemetry). */
export async function collectProductFunnel(
  period: Period,
  db: Queryable = getPool(),
  options: MetricsFilterOptions = {},
): Promise<FunnelStep[]> {
  const userFilter = options.excludeInternal ? ` AND ${INTERNAL_USER_EXCLUDE_SQL('u')}` : '';
  const result = await db.query(
    `WITH fresh AS (
       SELECT u.id,u.created_at,(u.created_at AT TIME ZONE 'Europe/Moscow')::date AS d0
       FROM users u WHERE u.created_at >= $1::timestamptz AND u.created_at < $2::timestamptz${userFilter}
     ), ev AS (
       SELECT e.user_id,e.event_type,(e.occurred_at AT TIME ZONE 'UTC') AS at FROM user_app_events e JOIN fresh f ON f.id=e.user_id
       WHERE e.occurred_at >= f.created_at AT TIME ZONE 'UTC' AND e.occurred_at < $2::timestamptz AT TIME ZONE 'UTC'
         AND COALESCE(e.source, '') NOT IN ('rustore_callback', 'entitlement_expiry')
     ), trace_ev AS (
       SELECT v.user_id, e.event_type, e.payload_json->>'event_name' AS event_name, e.occurred_at AS at
       FROM product_trace_events e JOIN product_trace_visits v ON v.id = e.visit_id JOIN fresh f ON f.id = v.user_id
       WHERE v.metadata->>'distributionChannel' IS DISTINCT FROM 'development'
         AND e.occurred_at >= f.created_at AND e.occurred_at < $2::timestamptz
     ), charts AS (
       SELECT DISTINCT c.user_id FROM natal_charts c JOIN fresh f ON f.id=c.user_id
       WHERE c.created_at >= f.created_at AT TIME ZONE 'UTC' AND c.created_at < $2::timestamptz AT TIME ZONE 'UTC'
     ), following_day_closed AS (
       SELECT id,d0 FROM fresh WHERE ((d0+2)::timestamp AT TIME ZONE 'Europe/Moscow') <= $2::timestamptz
     )
     SELECT
       (SELECT COUNT(*) FROM fresh)::int AS launched,
       (SELECT COUNT(*) FROM fresh f WHERE EXISTS (SELECT 1 FROM charts c WHERE c.user_id=f.id)
          OR EXISTS (SELECT 1 FROM ev e WHERE e.user_id=f.id AND e.event_type IN ('birth_data_completed','natal_chart_generated')))::int AS birth_data,
       (SELECT COUNT(*) FROM charts)::int AS chart,
       (SELECT COUNT(DISTINCT uid) FROM (
          SELECT user_id AS uid FROM ev WHERE event_type IN ('first_value_viewed','first_result_ready')
          UNION SELECT user_id AS uid FROM charts
          UNION SELECT user_id AS uid FROM trace_ev WHERE event_type = 'screen_view'
       ) fv)::int AS first_value,
       (SELECT COUNT(*) FROM fresh f WHERE EXISTS (SELECT 1 FROM account_identities i WHERE i.user_id=f.id
          AND i.created_at >= f.created_at AT TIME ZONE 'UTC' AND i.created_at < $2::timestamptz AT TIME ZONE 'UTC'))::int AS registered,
       (SELECT COUNT(*) FROM following_day_closed)::int AS returned_eligible,
       (SELECT COUNT(*) FROM following_day_closed f WHERE
          EXISTS (SELECT 1 FROM ev e WHERE e.user_id=f.id AND (e.at AT TIME ZONE 'Europe/Moscow')::date = f.d0+1)
          OR EXISTS (SELECT 1 FROM trace_ev t WHERE t.user_id=f.id AND (t.at AT TIME ZONE 'Europe/Moscow')::date = f.d0+1))::int AS returned,
       (SELECT COUNT(DISTINCT uid) FROM (
          SELECT user_id AS uid FROM ev WHERE event_type = ANY($3::text[])
          UNION SELECT user_id AS uid FROM trace_ev WHERE event_type = 'product_event' AND event_name = ANY($3::text[])
       ) pw)::int AS paywall,
       (SELECT COUNT(DISTINCT uid) FROM (
          SELECT user_id AS uid FROM ev WHERE event_type = ANY($4::text[])
          UNION SELECT user_id AS uid FROM trace_ev WHERE event_type = 'product_event' AND event_name = ANY($4::text[])
       ) ck)::int AS checkout,
       (SELECT COUNT(DISTINCT o.user_id) FROM nebo_ops_outbox o JOIN fresh f ON f.id=o.user_id
          WHERE o.event_type='payment_confirmed'
            AND COALESCE(o.payload_json->>'provider', 'rustore') <> 'telegram_stars'
            AND COALESCE(o.payload_json->>'productId', '') <> ''
            AND COALESCE(o.payload_json->>'sandbox','false')<>'true'
            AND o.occurred_at >= f.created_at AND o.occurred_at < $2::timestamptz)::int AS paid`,
    [period.start.toISOString(), period.end.toISOString(), PAYWALL_EVENTS, CHECKOUT_EVENTS],
  );
  const r = result.rows[0] || {};
  return [
    { key:'launched',label:'Создали аккаунт',hint:'Включая гостей; не установки',count:n(r.launched) },
    { key:'birth_data',label:'Указали данные рождения',hint:'Есть событие или сохранённая карта',count:n(r.birth_data) },
    { key:'chart',label:'Получили натальную карту',hint:'Карта создана после аккаунта до конца периода',count:n(r.chart) },
    { key:'first_value',label:'Получили первый результат',hint:'Есть соответствующее событие',count:n(r.first_value) },
    { key:'registered',label:'Зарегистрировались',hint:'Привязали подтверждённый способ входа до конца периода',count:n(r.registered) },
    { key:'returned',label:'Активность на следующий день',hint:'События на следующий московский день; только закрытые сутки',count:n(r.returned),eligible:n(r.returned_eligible) },
    { key:'paywall',label:'Увидели предложение Premium',hint:'По записанным событиям экрана оплаты',count:n(r.paywall) },
    { key:'checkout',label:'Начали оплату',hint:'По событиям начала оплаты',count:n(r.checkout) },
    { key:'paid',label:'Подтверждена оплата RuStore',hint:'По служебному событию Premium; без проверочных оплат',count:n(r.paid) },
  ];
}

const PLACEMENT_LABELS: Record<string, string> = {
  matrix: 'Матрица судьбы', today: 'Прогноз на сегодня', week: 'Прогноз на неделю', month: 'Прогноз на месяц',
  deep_natal: 'Подробный разбор карты', personality_deep: 'Разбор личности', natal_questions: 'Спросить о себе',
  compatibility_by_charts: 'Совместимость по картам', saved_people: 'Мои люди', settings: 'Настройки',
};

/** From which place in the app people open the Premium offer, and how many of them then paid. */
export async function collectPaywallPlacements(period: Period, db: Queryable = getPool()): Promise<Array<{ label: string; count: number; note?: string }>> {
  const result = await db.query(
    `WITH views AS (
       SELECT e.user_id, COALESCE(NULLIF(e.payload_json->>'placement', ''), e.section, 'unknown') AS placement, MIN(e.occurred_at) AS viewed_at
       FROM user_app_events e
       WHERE e.event_type = ANY($3::text[])
         AND e.occurred_at >= $1::timestamptz AT TIME ZONE 'UTC' AND e.occurred_at < $2::timestamptz AT TIME ZONE 'UTC'
         AND e.user_id IS NOT NULL GROUP BY 1,2
     )
     SELECT placement, COUNT(*)::int AS people,
            COUNT(*) FILTER (WHERE EXISTS (SELECT 1 FROM nebo_ops_outbox o WHERE o.user_id = v.user_id
              AND o.event_type = 'payment_confirmed' AND o.occurred_at >= v.viewed_at AT TIME ZONE 'UTC'
              AND o.occurred_at < $2::timestamptz AND COALESCE(o.payload_json->>'sandbox', 'false') <> 'true'))::int AS paid
     FROM views v GROUP BY 1 ORDER BY people DESC LIMIT 12`,
    [period.start.toISOString(), period.end.toISOString(), PAYWALL_EVENTS],
  );
  return result.rows.map((row) => ({
    label: PLACEMENT_LABELS[String(row.placement)] || (row.placement === 'unknown' ? 'Место не известно' : String(row.placement).replace(/_/g, ' ')),
    count: n(row.people),
    note: n(row.paid) ? `оплатили ${n(row.paid)}` : undefined,
  }));
}
export type OnboardingStep = { step: string; label: string; reached: number; leftHere: number; medianSeconds: number | null };

/** Where the first acquaintance loses people: the last step each attempt reached. */
export async function collectOnboarding(period: Period, db: Queryable = getPool()): Promise<{ attempts: number; finished: number; steps: OnboardingStep[] }> {
  const result = await db.query(
    `WITH views AS (
       SELECT e.user_id, COALESCE(e.payload_json->>'attempt_id', e.user_id::text) AS attempt,
              e.payload_json->>'step' AS step, e.event_type, e.occurred_at,
              CASE WHEN COALESCE(e.payload_json->>'visible_ms', '') ~ '^[0-9]+$' THEN (e.payload_json->>'visible_ms')::bigint ELSE NULL END AS visible_ms
       FROM user_app_events e
       WHERE e.event_type IN ('onboarding_step_view', 'onboarding_step_exit', 'onboarding_completed')
         AND e.occurred_at >= $1::timestamptz AT TIME ZONE 'UTC' AND e.occurred_at < $2::timestamptz AT TIME ZONE 'UTC'
     ),
     last_step AS (
       SELECT DISTINCT ON (attempt) attempt, step FROM views
       WHERE event_type = 'onboarding_step_view' ORDER BY attempt, occurred_at DESC
     ),
     finished AS (SELECT DISTINCT attempt FROM views WHERE event_type = 'onboarding_completed')
     SELECT
       (SELECT COUNT(DISTINCT attempt) FROM views)::int AS attempts,
       (SELECT COUNT(*) FROM finished)::int AS finished,
       (SELECT COALESCE(jsonb_object_agg(step, c), '{}'::jsonb) FROM (
          SELECT step, COUNT(DISTINCT attempt)::int AS c FROM views WHERE event_type = 'onboarding_step_view' GROUP BY step) x) AS reached,
       (SELECT COALESCE(jsonb_object_agg(step, c), '{}'::jsonb) FROM (
          SELECT l.step, COUNT(*)::int AS c FROM last_step l
          WHERE NOT EXISTS (SELECT 1 FROM finished f WHERE f.attempt = l.attempt) GROUP BY l.step) x) AS left_here,
       (SELECT COALESCE(jsonb_object_agg(step, m), '{}'::jsonb) FROM (
          SELECT step, percentile_cont(0.5) WITHIN GROUP (ORDER BY visible_ms) / 1000.0 AS m FROM views
          WHERE event_type = 'onboarding_step_exit' AND visible_ms IS NOT NULL GROUP BY step) x) AS median`,
    [period.start.toISOString(), period.end.toISOString()],
  );
  const r = result.rows[0] || {};
  const steps = ONBOARDING_STEPS
    .map((step) => ({
      step, label: STEP_LABELS[step] || step,
      reached: n(r.reached?.[step]), leftHere: n(r.left_here?.[step]),
      medianSeconds: r.median?.[step] == null ? null : Math.round(Number(r.median[step])),
    }))
    .filter((step) => step.reached > 0);
  return { attempts: n(r.attempts), finished: n(r.finished), steps };
}

export type WaitRow = { key: string; label: string; count: number; failed: number; medianSeconds: number | null; p90Seconds: number | null };

async function tableExists(db: Queryable, name: string): Promise<boolean> {
  const result = await db.query('SELECT to_regclass($1) IS NOT NULL AS ok', [name]);
  return result.rows[0]?.ok === true;
}

/**
 * How long people wait. Three honest sources: the natal reading queue (server),
 * every AI request (server), and loading spinners measured on the phone.
 */
export async function collectWaits(period: Period, db: Queryable = getPool()): Promise<{ server: WaitRow[]; ai: WaitRow[]; screens: WaitRow[] }> {
  const params = [period.start.toISOString(), period.end.toISOString()];
  const server: WaitRow[] = [];
  if (await tableExists(db, 'natal_reading_jobs')) {
    const jobs = (await db.query(
      `SELECT COUNT(*) FILTER (WHERE status = 'ready')::int AS ready,
              COUNT(*) FILTER (WHERE status = 'failed')::int AS failed,
              percentile_cont(0.5) WITHIN GROUP (ORDER BY EXTRACT(EPOCH FROM updated_at - created_at))
                FILTER (WHERE status = 'ready' AND EXTRACT(EPOCH FROM updated_at - created_at) BETWEEN 1 AND 1800) AS median,
              percentile_cont(0.9) WITHIN GROUP (ORDER BY EXTRACT(EPOCH FROM updated_at - created_at))
                FILTER (WHERE status = 'ready' AND EXTRACT(EPOCH FROM updated_at - created_at) BETWEEN 1 AND 1800) AS p90
       FROM natal_reading_jobs WHERE created_at >= $1::timestamptz AND created_at < $2::timestamptz`, params,
    )).rows[0] || {};
    server.push({ key: 'natal_reading', label: 'Подробный разбор натальной карты', count: n(jobs.ready) + n(jobs.failed),
      failed: n(jobs.failed), medianSeconds: jobs.median == null ? null : Math.round(jobs.median), p90Seconds: jobs.p90 == null ? null : Math.round(jobs.p90) });
  }
  const onboardingWaits = (await db.query(
    `SELECT e.payload_json->>'phase' AS phase, COUNT(*)::int AS count,
            COUNT(*) FILTER (WHERE e.payload_json->>'outcome' IN ('failed', 'cancelled'))::int AS failed,
            percentile_cont(0.5) WITHIN GROUP (ORDER BY (e.payload_json->>'elapsed_ms')::bigint) / 1000.0 AS median,
            percentile_cont(0.9) WITHIN GROUP (ORDER BY (e.payload_json->>'elapsed_ms')::bigint) / 1000.0 AS p90
     FROM user_app_events e
     WHERE e.event_type = 'onboarding_wait_finished' AND COALESCE(e.payload_json->>'elapsed_ms', '') ~ '^[0-9]+$'
       AND e.occurred_at >= $1::timestamptz AT TIME ZONE 'UTC' AND e.occurred_at < $2::timestamptz AT TIME ZONE 'UTC'
     GROUP BY 1`, params,
  )).rows;
  for (const row of onboardingWaits) {
    server.push({ key: `onboarding_${row.phase}`, label: row.phase === 'reading' ? 'Ожидание первого разбора при знакомстве' : 'Ожидание расчёта карты при знакомстве',
      count: n(row.count), failed: n(row.failed), medianSeconds: Math.round(Number(row.median || 0)), p90Seconds: Math.round(Number(row.p90 || 0)) });
  }
  const ai = (await db.query(
    `SELECT scenario, COUNT(*)::int AS count, COUNT(*) FILTER (WHERE status <> 'success')::int AS failed,
            percentile_cont(0.5) WITHIN GROUP (ORDER BY duration_ms) / 1000.0 AS median,
            percentile_cont(0.9) WITHIN GROUP (ORDER BY duration_ms) / 1000.0 AS p90
     FROM app_ai_requests WHERE created_at >= $1::timestamptz AND created_at < $2::timestamptz
       AND scenario <> 'content_diagnostic'
     GROUP BY scenario ORDER BY count DESC LIMIT 20`, params,
  ).catch(() => ({ rows: [] as any[] }))).rows.map((row) => ({
    key: String(row.scenario), label: aiScenarioLabel(String(row.scenario)), count: n(row.count), failed: n(row.failed),
    medianSeconds: row.median == null ? null : Math.round(Number(row.median) * 10) / 10,
    p90Seconds: row.p90 == null ? null : Math.round(Number(row.p90) * 10) / 10,
  }));
  let screens: WaitRow[] = [];
  if (await tableExists(db, 'product_trace_events')) {
    const rows = (await db.query(
      `SELECT e.payload_json->>'operation' AS operation, COUNT(*)::int AS count,
              COUNT(*) FILTER (WHERE
                e.payload_json->>'outcome' NOT IN ('success', 'cancelled', 'aborted', 'expected_unauth', 'cache_miss')
                AND NOT (e.payload_json->>'status' = '401' AND split_part(COALESCE(e.payload_json->>'operation',''), '?', 1) ~ '^/api/(users/(me|profile)|app/(promo-popup|entry-announcement)|auth/|content/forecast/year)')
                AND NOT (e.payload_json->>'status' = '404' AND split_part(COALESCE(e.payload_json->>'operation',''), '?', 1) ~ '/(forecast/personal|content/natal/reading)')
              )::int AS failed,
              percentile_cont(0.5) WITHIN GROUP (ORDER BY (e.payload_json->>'duration_ms')::bigint) / 1000.0 AS median,
              percentile_cont(0.9) WITHIN GROUP (ORDER BY (e.payload_json->>'duration_ms')::bigint) / 1000.0 AS p90
       FROM product_trace_events e JOIN product_trace_visits v ON v.id = e.visit_id
       WHERE e.event_type = 'request_finished' AND COALESCE(e.payload_json->>'duration_ms', '') ~ '^[0-9]+$' AND e.payload_json ? 'operation'
         AND v.metadata->>'distributionChannel' IS DISTINCT FROM 'development'
         AND e.occurred_at >= $1::timestamptz AND e.occurred_at < $2::timestamptz
       GROUP BY 1`, params,
    )).rows;
    const grouped = new Map<string, { count: number; failed: number; weightedMed: number; maxP90: number }>();
    for (const row of rows) {
      const label = operationLabel(String(row.operation));
      const c = n(row.count);
      const cur = grouped.get(label) || { count: 0, failed: 0, weightedMed: 0, maxP90: 0 };
      grouped.set(label, {
        count: cur.count + c,
        failed: cur.failed + n(row.failed),
        weightedMed: cur.weightedMed + Number(row.median || 0) * c,
        maxP90: Math.max(cur.maxP90, Number(row.p90 || 0)),
      });
    }
    screens = [...grouped.entries()]
      .map(([label, g]) => ({
        key: label,
        label,
        count: g.count,
        failed: g.failed,
        medianSeconds: g.count > 0 ? Math.round((g.weightedMed / g.count) * 10) / 10 : 0,
        p90Seconds: Math.round(g.maxP90 * 10) / 10,
      }))
      .sort((a, b) => (b.p90Seconds || 0) - (a.p90Seconds || 0))
      .slice(0, 15);
  }
  return { server, ai, screens };
}

export type ReadingRow = { screen: string; block: string; people: number; medianSeconds: number; focusSeconds: number };

/** Which blocks people actually read: time on screen per block, from the phone. */
export async function collectReading(period: Period, db: Queryable = getPool()): Promise<{ blocks: ReadingRow[]; screens: Array<{ screen: string; people: number; medianSeconds: number }> }> {
  if (!(await tableExists(db, 'product_trace_events'))) return { blocks: [], screens: [] };
  const params = [period.start.toISOString(), period.end.toISOString()];
  const blocks = (await db.query(
    `WITH per_view AS (
       SELECT v.user_id, COALESCE(v.user_id::text, v.id::text) AS who, e.screen, e.payload_json->>'block' AS block,
              e.payload_json->>'view_id' AS view_id,
              MAX(CASE WHEN COALESCE(e.payload_json->>'visible_ms', '') ~ '^[0-9]+$' THEN (e.payload_json->>'visible_ms')::bigint ELSE 0 END) AS visible_ms,
              MAX(CASE WHEN COALESCE(e.payload_json->>'focus_ms', '') ~ '^[0-9]+$' THEN (e.payload_json->>'focus_ms')::bigint ELSE 0 END) AS focus_ms
       FROM product_trace_events e JOIN product_trace_visits v ON v.id = e.visit_id
       WHERE e.event_type = 'content_view' AND e.payload_json ? 'block'
         AND e.payload_json->>'block' NOT LIKE 'Блок %'
         AND e.occurred_at >= $1::timestamptz AND e.occurred_at < $2::timestamptz
       GROUP BY 1, 2, 3, 4, 5
     )
     SELECT screen, block, COUNT(DISTINCT who)::int AS people,
            percentile_cont(0.5) WITHIN GROUP (ORDER BY visible_ms) / 1000.0 AS median,
            AVG(focus_ms) / 1000.0 AS focus
     FROM per_view GROUP BY 1, 2 ORDER BY people DESC, median DESC LIMIT 40`, params,
  )).rows.map((row) => ({
    screen: TRACE_SCREEN_LABELS[String(row.screen)] || String(row.screen), block: readableLabel(row.block, 'Блок без названия'),
    people: n(row.people), medianSeconds: Math.round(Number(row.median || 0)), focusSeconds: Math.round(Number(row.focus || 0)),
  }));
  const screens = (await db.query(
    `SELECT e.screen, COUNT(DISTINCT COALESCE(v.user_id::text, v.id::text))::int AS people,
            percentile_cont(0.5) WITHIN GROUP (ORDER BY (e.payload_json->>'visible_ms')::bigint) / 1000.0 AS median
     FROM product_trace_events e JOIN product_trace_visits v ON v.id = e.visit_id
     WHERE e.event_type = 'screen_exit' AND COALESCE(e.payload_json->>'visible_ms', '') ~ '^[0-9]+$'
       AND e.occurred_at >= $1::timestamptz AND e.occurred_at < $2::timestamptz
     GROUP BY 1 ORDER BY people DESC LIMIT 20`, params,
  )).rows.map((row) => ({
    screen: TRACE_SCREEN_LABELS[String(row.screen)] || String(row.screen), people: n(row.people), medianSeconds: Math.round(Number(row.median || 0)),
  }));
  return { blocks, screens };
}

/** People who did not get a chart within two hours of the first launch (for the bot and the admin). */
export async function collectAbandonedOnboarding(sinceHours: number, db: Queryable = getPool()): Promise<Array<{ id: string; name: string | null; createdAt: string; lastStep: string | null }>> {
  const result = await db.query(
    `SELECT u.id, u.name, u.created_at,
            (SELECT e.payload_json->>'step' FROM user_app_events e WHERE e.user_id = u.id
               AND e.event_type = 'onboarding_step_view' ORDER BY e.occurred_at DESC LIMIT 1) AS last_step
     FROM users u
     WHERE u.created_at >= NOW() - $1 * INTERVAL '1 hour' AND u.created_at <= NOW() - INTERVAL '2 hours'
       AND NOT EXISTS (SELECT 1 FROM natal_charts c WHERE c.user_id = u.id)
     ORDER BY u.created_at DESC LIMIT 50`,
    [Math.max(3, Math.min(24 * 7, sinceHours))],
  );
  return result.rows.map((row) => ({
    id: String(row.id), name: row.name || null, createdAt: new Date(row.created_at).toISOString(),
    lastStep: row.last_step ? STEP_LABELS[String(row.last_step)] || String(row.last_step) : null,
  }));
}

