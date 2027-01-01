import { formatInTimeZone, fromZonedTime } from 'date-fns-tz';
import type { PoolClient } from 'pg';
import { getPool } from './db';
import { isOneTimeProductId, ONE_TIME_PRODUCTS } from './oneTimeProducts';
import { getPremiumPlan } from './premiumPricing';

/**
 * The only place where owner-facing numbers are defined. The admin and every
 * owner bot read these functions, so the same period always gives the same
 * numbers everywhere. Days are Moscow days.
 *
 * Definitions (also shown to the owner, see METRIC_GLOSSARY):
 * - firstLaunches: legacy API field, counts new accounts (including guests), not first launches or installs;
 * - registration: the first sign-in with VK ID, Яндекс, email, Google or Telegram;
 * - active («заходили»): any trace of a person in the app in the period;
 * - payments include verified, non-test purchases. Only reported amounts enter revenue.
 * - activation: a first launch that got a natal chart or a first result within 24 hours.
 */

type Queryable = Pick<PoolClient, 'query'>;
export type Period = { start: Date; end: Date };
export type Count = { label: string; count: number };

const TZ = 'Europe/Moscow';
const DAY_MS = 24 * 60 * 60 * 1000;
export const PAYWALL_EVENTS = ['paywall_view', 'paywall_viewed', 'paywall_impression'];
export const CHECKOUT_EVENTS = ['checkout_start', 'checkout_started'];
const FIRST_VALUE_EVENTS = ['first_value_viewed', 'first_result_ready'];
const SYSTEM_EVENT_SOURCES = ['rustore_callback', 'entitlement_expiry'];

export const METRIC_GLOSSARY: Record<string, string> = {
  firstLaunches: 'Созданные аккаунты, включая гостевые. Это не число установок или первых запусков. Установки учитывает магазин.',
  registrations: 'Регистрации: первый вход через VK ID, Яндекс, почту, Google или Telegram.',
  active: 'Разные аккаунты, у которых есть событие активности или отметка сессии. Один человек с несколькими аккаунтами может войти в счёт несколько раз.',
  dau: 'За день: сколько разных людей заходило сегодня.',
  wau: 'За неделю: сколько разных людей заходило за последние 7 дней.',
  mau: 'За месяц: сколько разных людей заходило за последние 30 дней.',
  payments: 'Оплаты: оплаченные периоды Premium в RuStore, и первые покупки, и продления. Тестовые оплаты не считаются.',
  revenue: 'Подтверждённая сумма списаний по данным платёжного провайдера. Платежи без фактической суммы от провайдера не подменяются ценой из каталога и считаются отдельно в unpricedPeriods.',
  activation: 'Активация за 24 часа: доля новых людей, которые за первые сутки получили натальную карту или первый результат.',
  retention: 'Доля аккаунтов с активностью ровно на N-й московский день после создания аккаунта. Незавершённый N-й день не учитывается.',
  paywall: 'Экран оплаты: сколько людей открыли предложение Premium, сколько начали оплату и сколько оплатили.',
};

export const PROVIDER_LABELS: Record<string, string> = {
  telegram: 'Telegram', web_guest: 'Гость', guest: 'Гость', native: 'Гость',
  vk: 'VK ID', vk_id: 'VK ID', yandex: 'Яндекс ID', google: 'Google',
  email: 'Почта', password: 'Почта', admin_link: 'Ссылка из бота',
};
export const CHANNEL_LABELS: Record<string, string> = {
  rustore: 'RuStore', google_play: 'Google Play', telegram: 'Telegram', development: 'Тестовая сборка',
  native: 'Приложение', web: 'Сайт', site: 'Сайт',
};
export const SCREEN_LABELS: Record<string, string> = {
  dashboard: 'Сегодня', today: 'Сегодня', personal_forecast: 'Личный прогноз',
  horoscope: 'Гороскоп', zodiac: 'Гороскоп', chart: 'Натальная карта',
  natal_map: 'Натальная карта', natal_reading: 'Разбор карты', natal_questions: 'Спросить о себе',
  natal_matrix: 'Матрица судьбы', synastry: 'Совместимость', compatibility: 'Совместимость',
  settings: 'Настройки', menu: 'Меню', services: 'Меню', onboarding: 'Знакомство',
  premium: 'Premium', paywall: 'Premium', encyclopedia: 'Энциклопедия',
  charts: 'Сохранённые карты', personality: 'Разбор карты', natal_story: 'Разбор карты',
  natal: 'Натальная карта', matrix: 'Матрица судьбы', sounds: 'Звуки', tests: 'Тесты', stories: 'Рассказы',
  future: 'Будущее', knowledge: 'Энциклопедия', mood: 'Настроение', antistress: 'Антистресс',
  auth: 'Вход', legal: 'Согласие', startup: 'Запуск',
};
const PLAN_LABELS: Record<string, string> = {
  premium_week: 'Неделя', premium_month: 'Месяц', premium_quarter: '3 месяца', premium_year: 'Год',
};

export function planPriceRub(productId: string): number {
  return getPremiumPlan(productId)?.priceRub
    ?? (isOneTimeProductId(productId) ? ONE_TIME_PRODUCTS[productId].priceRub : 0);
}
export function planLabel(productId: string): string {
  return PLAN_LABELS[productId]
    || (isOneTimeProductId(productId) ? ONE_TIME_PRODUCTS[productId].title : '')
    || productId
    || 'тариф не известен';
}

export function moscowDayStart(date: Date): Date {
  return fromZonedTime(`${formatInTimeZone(date, TZ, 'yyyy-MM-dd')}T00:00:00`, TZ);
}
export function moscowDay(date: Date): string {
  return formatInTimeZone(date, TZ, 'yyyy-MM-dd');
}
/** Start of the Moscow day `days` days before the day of `date`. */
export function moscowDaysBack(date: Date, days: number): Date {
  return moscowDayStart(new Date(moscowDayStart(date).getTime() - days * DAY_MS + DAY_MS / 2));
}
export function moscowMonthStart(date: Date): Date {
  return fromZonedTime(`${formatInTimeZone(date, TZ, 'yyyy-MM')}-01T00:00:00`, TZ);
}

export const INTERNAL_USER_EXCLUDE_SQL = (alias = 'u') =>
  `COALESCE(${alias}.is_admin, FALSE) = FALSE AND NOT EXISTS (SELECT 1 FROM admin_users au WHERE au.user_id = ${alias}.id AND au.status = 'active')`;

const EXCLUDE_INTERNAL_BY_ID_SQL = (col = 'user_id') =>
  `NOT EXISTS (SELECT 1 FROM users _iu WHERE _iu.id = ${col} AND (COALESCE(_iu.is_admin, FALSE) = TRUE OR EXISTS (SELECT 1 FROM admin_users _au WHERE _au.user_id = _iu.id AND _au.status = 'active')))`;

export function buildActivitySql(excludeInternal = false): string {
  const internalFilter = excludeInternal ? ` AND ${EXCLUDE_INTERNAL_BY_ID_SQL('user_id')}` : '';
  const internalFilterAlias = (alias: string) => (excludeInternal ? ` AND ${EXCLUDE_INTERNAL_BY_ID_SQL(`${alias}.user_id`)}` : '');
  return `acts AS (
  SELECT e.user_id, e.occurred_at AT TIME ZONE 'UTC' AS at FROM user_app_events e
  WHERE e.user_id IS NOT NULL AND e.occurred_at >= $1::timestamptz AT TIME ZONE 'UTC' AND e.occurred_at < $2::timestamptz AT TIME ZONE 'UTC'
    AND COALESCE(e.source, '') <> ALL('{${SYSTEM_EVENT_SOURCES.join(',')}}'::text[])${internalFilterAlias('e')}
  UNION ALL SELECT v.user_id, v.started_at AS at FROM product_trace_visits v
  WHERE v.user_id IS NOT NULL AND v.metadata->>'distributionChannel' IS DISTINCT FROM 'development'
    AND v.started_at >= $1::timestamptz AND v.started_at < $2::timestamptz${internalFilterAlias('v')}
  UNION ALL SELECT v.user_id, v.last_at AS at FROM product_trace_visits v
  WHERE v.user_id IS NOT NULL AND v.metadata->>'distributionChannel' IS DISTINCT FROM 'development'
    AND v.last_at IS NOT NULL AND v.last_at >= $1::timestamptz AND v.last_at < $2::timestamptz${internalFilterAlias('v')}
  UNION ALL SELECT s.user_id, s.created_at AT TIME ZONE 'UTC' FROM app_sessions s
  WHERE s.created_at >= $1::timestamptz AT TIME ZONE 'UTC' AND s.created_at < $2::timestamptz AT TIME ZONE 'UTC'${internalFilterAlias('s')}
  UNION ALL SELECT s.user_id, s.last_seen_at AT TIME ZONE 'UTC' FROM app_sessions s
  WHERE s.last_seen_at >= $1::timestamptz AT TIME ZONE 'UTC' AND s.last_seen_at < $2::timestamptz AT TIME ZONE 'UTC'${internalFilterAlias('s')}
  UNION ALL SELECT us.user_id, us.started_at AT TIME ZONE 'UTC' FROM user_sessions us
  WHERE us.started_at >= $1::timestamptz AT TIME ZONE 'UTC' AND us.started_at < $2::timestamptz AT TIME ZONE 'UTC'${internalFilterAlias('us')}
  UNION ALL SELECT us.user_id, us.last_seen_at AT TIME ZONE 'UTC' FROM user_sessions us
  WHERE us.last_seen_at >= $1::timestamptz AT TIME ZONE 'UTC' AND us.last_seen_at < $2::timestamptz AT TIME ZONE 'UTC'${internalFilterAlias('us')}
  UNION ALL SELECT o.user_id, o.occurred_at FROM nebo_ops_outbox o
  WHERE o.user_id IS NOT NULL AND o.event_type IN ('login', 'activity')
    AND o.occurred_at >= $1::timestamptz AND o.occurred_at < $2::timestamptz${internalFilter}
)`;
}

/**
 * Rows (user_id, at) for every trace of a person between $1 and $2 (timestamptz).
 * Legacy TIMESTAMP columns store UTC wall time, TIMESTAMPTZ columns absolute instants.
 */
export const ACTIVITY_SQL = buildActivitySql(false);

/** Paid RuStore periods between $1 and $2 (excluding Telegram Stars and sandbox); renewal is any paid RuStore period after the person's first one. */
function buildPaymentsSql(excludeInternal = false): string {
  const internalFilter = excludeInternal ? ` AND ${EXCLUDE_INTERNAL_BY_ID_SQL('o.user_id')}` : '';
  return `pays AS (
  SELECT o.user_id,
         o.payload_json->>'productId' AS product,
         CASE
           WHEN COALESCE(o.payload_json->>'amountRub', '') ~ '^[0-9]+([.][0-9]+)?$'
             THEN (o.payload_json->>'amountRub')::numeric
           WHEN COALESCE(o.payload_json->>'amountMinor', '') ~ '^[0-9]+$'
             AND UPPER(COALESCE(o.payload_json->>'currency', 'RUB')) = 'RUB'
             THEN (o.payload_json->>'amountMinor')::numeric / 100.0
           ELSE NULL
         END AS amount_rub,
         o.occurred_at,
         COALESCE(o.payload_json->>'paymentType', 'subscription') <> 'one_time'
           AND EXISTS (SELECT 1 FROM nebo_ops_outbox p WHERE p.user_id = o.user_id AND p.event_type = 'payment_confirmed'
                   AND COALESCE(p.payload_json->>'provider', 'rustore') = COALESCE(o.payload_json->>'provider', 'rustore')
                   AND COALESCE(p.payload_json->>'paymentType', 'subscription') <> 'one_time'
                   AND COALESCE(p.payload_json->>'productId', '') <> ''
                   AND p.occurred_at < o.occurred_at AND COALESCE(p.payload_json->>'sandbox', 'false') <> 'true') AS renewal
  FROM nebo_ops_outbox o
  WHERE o.event_type = 'payment_confirmed'
    AND COALESCE(o.payload_json->>'provider', 'rustore') <> 'telegram_stars'
    AND COALESCE(o.payload_json->>'productId', '') <> ''
    AND COALESCE(o.payload_json->>'sandbox', 'false') <> 'true'
    AND o.occurred_at >= $1::timestamptz AND o.occurred_at < $2::timestamptz${internalFilter}
)`;
}

const PAYMENTS_SQL = buildPaymentsSql(false);

export type Metrics = {
  firstLaunches: number;
  firstLaunchesApp: number;
  registrations: number;
  registrationsByProvider: Count[];
  active: number;
  returning: number;
  payments: number;
  firstPayments: number;
  renewals: number;
  revenueRub: number;
  unpricedPeriods?: number;
  paymentsByPlan: Count[];
  trials: number;
  cancellations: number;
  refunds: number;
  expired: number;
  stars: { payments: number; amount: number };
  paywallViewers: number;
  checkoutStarted: number;
  buyers: number;
  checkoutFailedAccounts?: number;
  checkoutCancelledAccounts?: number;
  activation: { cohort: number; activated: number };
  supportTickets: number;
  errors: number;
  sources: Count[];
  totalUsers: number;
  premiumActive: number;
  newWithChart?: number;
  newNonGuest?: number;
  appHealth?: { totalRequests: number; failedRequests: number; okRatePct: number | null };
};

const n = (value: unknown) => Number(value || 0);
function counts(value: unknown, labels: Record<string, string> = {}, fallback = 'Не определено'): Count[] {
  const merged = new Map<string, number>();
  for (const item of Array.isArray(value) ? value : []) {
    const raw = String((item as { label?: unknown }).label ?? '');
    const label = labels[raw] || raw || fallback;
    merged.set(label, (merged.get(label) || 0) + n((item as { count?: unknown }).count));
  }
  return [...merged].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

/** Where a new person came from: ad attribution first, then a campaign link, then the store or the website. */
const SOURCE_SQL = `COALESCE(
  NULLIF(CONCAT_WS(' · ', NULLIF(mt.traffic_source, ''), NULLIF(mt.campaign_title, '')), ''),
  CASE WHEN ak.source IS NOT NULL THEN CONCAT_WS(' · ', INITCAP(ak.source), ak.campaign_key) END,
  CASE (SELECT o.payload_json->>'distributionChannel' FROM nebo_ops_outbox o
          WHERE o.user_id = u.id AND o.payload_json ? 'distributionChannel' ORDER BY o.occurred_at LIMIT 1)
    WHEN 'rustore' THEN 'RuStore, канал сборки' WHEN 'google_play' THEN 'Google Play' WHEN 'development' THEN 'Тестовая сборка' ELSE NULL END,
  CASE WHEN u.platform = 'native' THEN 'Приложение, источник не известен'
       WHEN u.platform = 'telegram' OR u.auth_provider = 'telegram' THEN 'Telegram'
       ELSE 'Сайт' END
)`;
export const PERSON_SOURCE_SQL = SOURCE_SQL;
export const PERSON_SOURCE_JOINS = `LEFT JOIN mytracker_users mt ON mt.user_id = u.id
  LEFT JOIN user_acquisition_keys ak ON ak.user_id = u.id`;

export type MetricsFilterOptions = { excludeInternal?: boolean; onlyWithChart?: boolean };

/**
 * Excludes abandoned ghost guest rows created by the legacy native first-launch
 * double-POST race (two identical-device native guest inserts within 15 seconds
 * where the discarded row never recorded a chart, identity, payment, or event).
 */
export function ghostGuestDuplicateExcludeSql(alias = 'u'): string {
  return `NOT (
    ${alias}.is_guest = TRUE
    AND ${alias}.platform = 'native'
    AND NOT EXISTS (SELECT 1 FROM natal_charts c WHERE c.user_id = ${alias}.id)
    AND NOT EXISTS (SELECT 1 FROM account_identities ai WHERE ai.user_id = ${alias}.id)
    AND NOT EXISTS (SELECT 1 FROM nebo_ops_outbox p WHERE p.user_id = ${alias}.id AND p.event_type = 'payment_confirmed')
    AND NOT EXISTS (SELECT 1 FROM user_app_events ev WHERE ev.user_id = ${alias}.id)
    AND (
      EXISTS (
        SELECT 1 FROM nebo_ops_outbox og
        WHERE og.user_id = ${alias}.id
          AND og.event_type = 'login'
          AND og.last_error_code = 'DUPLICATE_GUEST_RACE'
      )
      OR EXISTS (
        SELECT 1
        FROM nebo_ops_outbox o1
        JOIN nebo_ops_outbox o2
          ON o2.event_type = 'login'
         AND o2.user_id IS NOT NULL
         AND o2.user_id <> ${alias}.id
         AND COALESCE(o2.payload_json->>'isFirstLogin', 'false') = 'true'
         AND COALESCE(o2.payload_json->>'runtime', '') = 'native'
         AND COALESCE(o2.payload_json->>'deviceModel', '') <> ''
         AND COALESCE(o2.payload_json->>'appVersion', '') <> ''
         AND COALESCE(o2.payload_json->>'deviceModel', '') = COALESCE(o1.payload_json->>'deviceModel', '')
         AND COALESCE(o2.payload_json->>'osVersion', '') = COALESCE(o1.payload_json->>'osVersion', '')
         AND COALESCE(o2.payload_json->>'appVersion', '') = COALESCE(o1.payload_json->>'appVersion', '')
         AND COALESCE(o2.payload_json->>'versionCode', '') = COALESCE(o1.payload_json->>'versionCode', '')
         AND COALESCE(o2.payload_json->>'distributionChannel', '') = COALESCE(o1.payload_json->>'distributionChannel', '')
         AND (
           COALESCE(o1.payload_json->>'clientFingerprint', '') = ''
           OR COALESCE(o2.payload_json->>'clientFingerprint', '') = ''
           OR o2.payload_json->>'clientFingerprint' = o1.payload_json->>'clientFingerprint'
         )
        JOIN users u2
          ON u2.id = o2.user_id
         AND u2.is_guest = TRUE
         AND u2.platform = 'native'
         AND (u2.created_at > ${alias}.created_at OR (u2.created_at = ${alias}.created_at AND u2.id > ${alias}.id))
         AND u2.created_at <= ${alias}.created_at + INTERVAL '15 seconds'
        WHERE o1.user_id = ${alias}.id
          AND o1.event_type = 'login'
          AND COALESCE(o1.payload_json->>'isFirstLogin', 'false') = 'true'
          AND COALESCE(o1.payload_json->>'runtime', '') = 'native'
      )
    )
  )`;
}

export async function collectMetrics(
  period: Period,
  db: Queryable = getPool(),
  options: MetricsFilterOptions = {},
): Promise<Metrics> {
  const excludeInternal = options.excludeInternal === true;
  const userFilter = excludeInternal ? ` AND ${INTERNAL_USER_EXCLUDE_SQL('u')}` : '';
  const idFilter = (col: string) => (excludeInternal ? ` AND ${EXCLUDE_INTERNAL_BY_ID_SQL(col)}` : '');
  const activityCte = buildActivitySql(excludeInternal);
  const paymentsCte = buildPaymentsSql(excludeInternal);
  const params = [period.start.toISOString(), period.end.toISOString()];
  const [people, money, lists, health] = await Promise.all([
    db.query(
      `WITH ${activityCte},
       fresh AS (SELECT u.id, u.created_at, u.platform, u.is_guest FROM users u
                 WHERE u.created_at >= $1::timestamptz AND u.created_at < $2::timestamptz
                   AND ${ghostGuestDuplicateExcludeSql('u')}${userFilter}),
       first_identity AS (SELECT user_id, MIN(created_at) AS at FROM account_identities GROUP BY user_id),
       trace_pe AS (
         SELECT v.user_id, e.payload_json->>'event_name' AS event_name
         FROM product_trace_events e JOIN product_trace_visits v ON v.id = e.visit_id
         WHERE e.event_type = 'product_event' AND v.user_id IS NOT NULL
           AND v.metadata->>'distributionChannel' IS DISTINCT FROM 'development'
           AND e.occurred_at >= $1::timestamptz AND e.occurred_at < $2::timestamptz${idFilter('v.user_id')}
       )
       SELECT
         (SELECT COUNT(*) FROM fresh)::int AS first_launches,
         (SELECT COUNT(*) FROM fresh WHERE platform = 'native')::int AS first_launches_app,
         (SELECT COUNT(*) FROM fresh WHERE COALESCE(is_guest, FALSE) = FALSE)::int AS new_non_guest,
         (SELECT COUNT(*) FROM fresh f WHERE EXISTS (SELECT 1 FROM natal_charts c WHERE c.user_id = f.id))::int AS new_with_chart,
         (SELECT COUNT(DISTINCT user_id) FROM acts)::int AS active,
         (SELECT COUNT(DISTINCT a.user_id) FROM acts a WHERE NOT EXISTS (SELECT 1 FROM fresh f WHERE f.id = a.user_id))::int AS returning,
         (SELECT COUNT(*) FROM first_identity fi
            WHERE fi.at >= $1::timestamptz AT TIME ZONE 'UTC' AND fi.at < $2::timestamptz AT TIME ZONE 'UTC'${idFilter('fi.user_id')})::int AS registrations,
         (SELECT COUNT(DISTINCT uid) FROM (
            SELECT e.user_id AS uid FROM user_app_events e
            WHERE e.event_type = ANY($3::text[]) AND e.user_id IS NOT NULL
              AND e.occurred_at >= $1::timestamptz AT TIME ZONE 'UTC' AND e.occurred_at < $2::timestamptz AT TIME ZONE 'UTC'${idFilter('e.user_id')}
            UNION
            SELECT user_id AS uid FROM trace_pe WHERE event_name = ANY($3::text[])
         ) pv)::int AS paywall_viewers,
         (SELECT COUNT(DISTINCT uid) FROM (
            SELECT e.user_id AS uid FROM user_app_events e
            WHERE e.event_type = ANY($4::text[]) AND e.user_id IS NOT NULL
              AND e.occurred_at >= $1::timestamptz AT TIME ZONE 'UTC' AND e.occurred_at < $2::timestamptz AT TIME ZONE 'UTC'${idFilter('e.user_id')}
            UNION
            SELECT user_id AS uid FROM trace_pe WHERE event_name = ANY($4::text[])
         ) cs)::int AS checkout_started,
         (SELECT COUNT(DISTINCT uid) FROM (
            SELECT e.user_id AS uid FROM user_app_events e WHERE e.event_type = 'purchase_failed' AND e.user_id IS NOT NULL
              AND e.occurred_at >= $1::timestamptz AT TIME ZONE 'UTC' AND e.occurred_at < $2::timestamptz AT TIME ZONE 'UTC'${idFilter('e.user_id')}
            UNION
            SELECT user_id AS uid FROM trace_pe WHERE event_name = 'purchase_failed'
         ) cf)::int AS checkout_failed,
         (SELECT COUNT(DISTINCT uid) FROM (
            SELECT e.user_id AS uid FROM user_app_events e WHERE e.event_type = 'purchase_cancelled' AND e.user_id IS NOT NULL
              AND e.occurred_at >= $1::timestamptz AT TIME ZONE 'UTC' AND e.occurred_at < $2::timestamptz AT TIME ZONE 'UTC'${idFilter('e.user_id')}
            UNION
            SELECT user_id AS uid FROM trace_pe WHERE event_name = 'purchase_cancelled'
         ) cc)::int AS checkout_cancelled,
         (SELECT COUNT(*) FROM fresh f WHERE f.created_at <= $2::timestamptz - INTERVAL '24 hours')::int AS activation_cohort,
         (SELECT COUNT(*) FROM fresh f WHERE f.created_at <= $2::timestamptz - INTERVAL '24 hours' AND (
            EXISTS (SELECT 1 FROM natal_charts c WHERE c.user_id = f.id
              AND c.created_at >= f.created_at AT TIME ZONE 'UTC' AND c.created_at < (f.created_at + INTERVAL '24 hours') AT TIME ZONE 'UTC')
            OR EXISTS (SELECT 1 FROM user_app_events e WHERE e.user_id = f.id AND e.event_type = ANY($5::text[])
              AND e.occurred_at >= f.created_at AT TIME ZONE 'UTC' AND e.occurred_at < (f.created_at + INTERVAL '24 hours') AT TIME ZONE 'UTC')))::int AS activated,
         (SELECT COUNT(*) FROM support_tickets t
            WHERE t.created_at >= $1::timestamptz AT TIME ZONE 'UTC' AND t.created_at < $2::timestamptz AT TIME ZONE 'UTC')::int AS support_tickets,
         (SELECT COUNT(*) FROM nebo_ops_outbox o WHERE o.event_type IN ('ai_error', 'technical_error')
            AND o.occurred_at >= $1::timestamptz AND o.occurred_at < $2::timestamptz)::int AS errors,
         (SELECT COUNT(*) FROM users u WHERE TRUE${userFilter})::int AS total_users,
         (SELECT COUNT(DISTINCT u.id) FROM users u
            LEFT JOIN premium_entitlements pe ON pe.user_id = u.id AND pe.status = 'active'
              AND pe.ends_at > (NOW() AT TIME ZONE 'UTC')
              AND COALESCE(pe.metadata->>'sandbox', 'false') <> 'true'
           WHERE (u.premium_until > NOW() OR pe.user_id IS NOT NULL)${userFilter})::int AS premium_active`,
      [...params, PAYWALL_EVENTS, CHECKOUT_EVENTS, FIRST_VALUE_EVENTS],
    ),
    db.query(
      `WITH ${paymentsCte}
       SELECT
         (SELECT COALESCE(jsonb_agg(jsonb_build_object('product', product, 'renewal', renewal, 'count', count, 'known_rub', known_rub, 'unpriced_count', unpriced_count)), '[]'::jsonb)
            FROM (SELECT product, renewal, COUNT(*)::int AS count, COALESCE(SUM(amount_rub), 0)::numeric AS known_rub, COUNT(*) FILTER (WHERE amount_rub IS NULL)::int AS unpriced_count FROM pays GROUP BY 1, 2) x) AS paid,
         (SELECT COUNT(DISTINCT user_id) FROM pays)::int AS buyers,
         ${['trial_started', 'subscription_cancelled', 'payment_refunded', 'subscription_expired'].map((type) =>
           `(SELECT COUNT(*) FROM nebo_ops_outbox o WHERE o.event_type = '${type}'
              AND COALESCE(o.payload_json->>'sandbox', 'false') <> 'true'
              AND o.occurred_at >= $1::timestamptz AND o.occurred_at < $2::timestamptz${idFilter('o.user_id')})::int AS ${type}`).join(',\n         ')},
         (SELECT COUNT(*) FROM star_payments p WHERE COALESCE(p.status, 'completed') <> 'refunded'
            AND p.created_at >= $1::timestamptz AT TIME ZONE 'UTC' AND p.created_at < $2::timestamptz AT TIME ZONE 'UTC'${idFilter('p.user_id')})::int AS stars_payments,
         (SELECT COALESCE(SUM(p.stars_amount), 0) FROM star_payments p WHERE COALESCE(p.status, 'completed') <> 'refunded'
            AND p.created_at >= $1::timestamptz AT TIME ZONE 'UTC' AND p.created_at < $2::timestamptz AT TIME ZONE 'UTC'${idFilter('p.user_id')})::int AS stars_amount`,
      params,
    ),
    db.query(
      `WITH fresh AS (SELECT u.* FROM users u WHERE u.created_at >= $1::timestamptz AND u.created_at < $2::timestamptz${userFilter}),
       first_identity AS (SELECT DISTINCT ON (user_id) user_id, provider, created_at FROM account_identities ORDER BY user_id, created_at, id)
       SELECT
         (SELECT COALESCE(jsonb_agg(jsonb_build_object('label', label, 'count', count)), '[]'::jsonb) FROM (
            SELECT ${SOURCE_SQL} AS label, COUNT(*)::int AS count
            FROM fresh u ${PERSON_SOURCE_JOINS} GROUP BY 1) x) AS sources,
         (SELECT COALESCE(jsonb_agg(jsonb_build_object('label', provider, 'count', count)), '[]'::jsonb) FROM (
            SELECT provider, COUNT(*)::int AS count FROM first_identity
            WHERE created_at >= $1::timestamptz AT TIME ZONE 'UTC' AND created_at < $2::timestamptz AT TIME ZONE 'UTC'${idFilter('user_id')}
            GROUP BY 1) x) AS providers`,
      params,
    ),
    db.query(
      `SELECT
         COUNT(*)::int AS total_requests,
         COUNT(*) FILTER (WHERE
           e.payload_json->>'outcome' NOT IN ('success', 'cancelled', 'aborted', 'expected_unauth', 'cache_miss')
           AND NOT (e.payload_json->>'status' = '401' AND split_part(COALESCE(e.payload_json->>'operation',''), '?', 1) ~ '^/api/(users/(me|profile)|app/(promo-popup|entry-announcement)|auth/|content/forecast/year)')
           AND NOT (e.payload_json->>'status' = '404' AND split_part(COALESCE(e.payload_json->>'operation',''), '?', 1) ~ '/(forecast/personal|content/natal/reading)')
         )::int AS failed_requests
       FROM product_trace_events e JOIN product_trace_visits v ON v.id = e.visit_id
       WHERE e.event_type = 'request_finished'
         AND v.metadata->>'distributionChannel' IS DISTINCT FROM 'development'
         AND e.occurred_at >= $1::timestamptz AND e.occurred_at < $2::timestamptz`,
      params,
    ).catch(() => ({ rows: [{ total_requests: 0, failed_requests: 0 }] })),
  ]);
  const p = people.rows[0] || {};
  const m = money.rows[0] || {};
  const l = lists.rows[0] || {};
  const h = health.rows[0] || {};
  const totalReq = n(h.total_requests);
  const failedReq = n(h.failed_requests);
  const paid = (Array.isArray(m.paid) ? m.paid : []) as Array<{ product: string; renewal: boolean; count: number; known_rub?: number; unpriced_count?: number }>;
  const byPlan = new Map<string, number>();
  for (const row of paid) byPlan.set(planLabel(row.product), (byPlan.get(planLabel(row.product)) || 0) + n(row.count));
  const rowConfirmedRevenue = (row: { known_rub?: number }) => {
    const known = Number(row.known_rub);
    return Number.isFinite(known) && known > 0 ? known : 0;
  };
  const rowUnpricedCount = (row: { count: number; known_rub?: number; unpriced_count?: number }) => (
    typeof row.unpriced_count === 'number'
      ? n(row.unpriced_count)
      : (Number(row.known_rub || 0) > 0 ? 0 : n(row.count))
  );
  return {
    firstLaunches: n(p.first_launches),
    firstLaunchesApp: n(p.first_launches_app),
    newWithChart: n(p.new_with_chart),
    newNonGuest: n(p.new_non_guest),
    registrations: n(p.registrations),
    registrationsByProvider: counts(l.providers, PROVIDER_LABELS),
    active: n(p.active),
    returning: n(p.returning),
    payments: paid.reduce((sum, row) => sum + n(row.count), 0),
    firstPayments: paid.filter((row) => !row.renewal).reduce((sum, row) => sum + n(row.count), 0),
    renewals: paid.filter((row) => row.renewal).reduce((sum, row) => sum + n(row.count), 0),
    revenueRub: Math.round(paid.reduce((sum, row) => sum + rowConfirmedRevenue(row), 0)),
    unpricedPeriods: paid.reduce((sum, row) => sum + rowUnpricedCount(row), 0),
    paymentsByPlan: [...byPlan].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count),
    trials: n(m.trial_started),
    cancellations: n(m.subscription_cancelled),
    refunds: n(m.payment_refunded),
    expired: n(m.subscription_expired),
    stars: { payments: n(m.stars_payments), amount: n(m.stars_amount) },
    paywallViewers: n(p.paywall_viewers),
    checkoutStarted: n(p.checkout_started),
    buyers: n(m.buyers),
    checkoutFailedAccounts: n(p.checkout_failed),
    checkoutCancelledAccounts: n(p.checkout_cancelled),
    activation: { cohort: n(p.activation_cohort), activated: n(p.activated) },
    supportTickets: n(p.support_tickets),
    errors: n(p.errors),
    sources: counts(l.sources),
    totalUsers: n(p.total_users),
    premiumActive: n(p.premium_active),
    appHealth: {
      totalRequests: totalReq,
      failedRequests: failedReq,
      okRatePct: totalReq > 0 ? Math.round(((totalReq - failedReq) * 1000) / totalReq) / 10 : null,
    },
  };
}

export type Audience = { dau: number; wau: number; mau: number };

/** Distinct people today, in the last 7 and in the last 30 Moscow days (including today). */
export async function collectAudience(
  now = new Date(),
  db: Queryable = getPool(),
  options: MetricsFilterOptions = {},
): Promise<Audience> {
  const today = moscowDayStart(now);
  const result = await db.query(
    `WITH ${buildActivitySql(options.excludeInternal === true)}
     SELECT COUNT(DISTINCT user_id) FILTER (WHERE at >= $3::timestamptz)::int AS dau,
            COUNT(DISTINCT user_id) FILTER (WHERE at >= $4::timestamptz)::int AS wau,
            COUNT(DISTINCT user_id)::int AS mau
     FROM acts`,
    [moscowDaysBack(now, 29).toISOString(), now.toISOString(), today.toISOString(), moscowDaysBack(now, 6).toISOString()],
  );
  const row = result.rows[0] || {};
  return { dau: n(row.dau), wau: n(row.wau), mau: n(row.mau) };
}

export type RetentionPoint = { day: number; cohort: number; returned: number };

/**
 * Classic day-N retention over a stable 90-day cohort window (never shifts when toggling chips).
 * A person counts only once their day N has fully passed.
 */
export async function collectRetention(
  days: number[],
  now = new Date(),
  db: Queryable = getPool(),
  options: MetricsFilterOptions = {},
): Promise<RetentionPoint[]> {
  const wanted = [...new Set(days.filter((d) => Number.isInteger(d) && d >= 1 && d <= 60))].sort((a, b) => a - b);
  if (!wanted.length) return [];
  const from = moscowDaysBack(now, 90);
  const excludeInternal = options.excludeInternal === true;
  const userFilter = excludeInternal ? ` AND ${INTERNAL_USER_EXCLUDE_SQL('u')}` : '';
  const chartFilter = options.onlyWithChart ? ' AND EXISTS (SELECT 1 FROM natal_charts nc WHERE nc.user_id = u.id)' : '';
  const result = await db.query(
    `WITH ${buildActivitySql(excludeInternal)},
     cohort AS (SELECT u.id, (u.created_at AT TIME ZONE '${TZ}')::date AS d0 FROM users u
                WHERE u.created_at >= $1::timestamptz AND u.created_at < $2::timestamptz${userFilter}${chartFilter}),
     act_days AS (SELECT DISTINCT user_id, (at AT TIME ZONE '${TZ}')::date AS d FROM acts)
     SELECT k AS day,
            COUNT(*) FILTER (WHERE c.d0 + k < $3::date)::int AS cohort,
            COUNT(*) FILTER (WHERE c.d0 + k < $3::date AND EXISTS (
              SELECT 1 FROM act_days a WHERE a.user_id = c.id AND a.d = c.d0 + k))::int AS returned
     FROM cohort c CROSS JOIN unnest($4::int[]) AS k
     GROUP BY k ORDER BY k`,
    [from.toISOString(), now.toISOString(), moscowDay(now), wanted],
  );
  const byDay = new Map(result.rows.map((row) => [Number(row.day), row]));
  return wanted.map((day) => ({ day, cohort: n(byDay.get(day)?.cohort), returned: n(byDay.get(day)?.returned) }));
}

export type CohortRetentionCell = { eligible: number; returned: number; pct: number | null };
export type CohortRetentionRow = {
  weekStart: string;
  cohortSize: number;
  days: Record<string, CohortRetentionCell>;
};

/** Weekly cohort retention heatmap matrix (D1, D3, D7, D14, D30) using unified Canvas + classic activity. */
export async function collectCohortRetention(
  weeks = 6,
  now = new Date(),
  db: Queryable = getPool(),
  options: MetricsFilterOptions = {},
): Promise<CohortRetentionRow[]> {
  const safeWeeks = Math.max(2, Math.min(12, Math.trunc(weeks) || 6));
  const checkpoints = [1, 3, 7, 14, 30];
  const from = moscowDaysBack(now, safeWeeks * 7 + 7);
  const excludeInternal = options.excludeInternal === true;
  const userFilter = excludeInternal ? ` AND ${INTERNAL_USER_EXCLUDE_SQL('u')}` : '';
  const chartFilter = options.onlyWithChart ? ' AND EXISTS (SELECT 1 FROM natal_charts nc WHERE nc.user_id = u.id)' : '';
  const result = await db.query(
    `WITH ${buildActivitySql(excludeInternal)},
     cohort AS (
       SELECT u.id,
              (u.created_at AT TIME ZONE '${TZ}')::date AS d0,
              date_trunc('week', (u.created_at AT TIME ZONE '${TZ}')::timestamp)::date AS wk
       FROM users u
       WHERE u.created_at >= $1::timestamptz AND u.created_at < $2::timestamptz${userFilter}${chartFilter}
     ),
     act_days AS (SELECT DISTINCT user_id, (at AT TIME ZONE '${TZ}')::date AS d FROM acts)
     SELECT to_char(c.wk, 'YYYY-MM-DD') AS week_start,
            COUNT(DISTINCT c.id)::int AS cohort_size,
            k AS day,
            COUNT(*) FILTER (WHERE c.d0 + k < $3::date)::int AS eligible,
            COUNT(*) FILTER (WHERE c.d0 + k < $3::date AND EXISTS (
              SELECT 1 FROM act_days a WHERE a.user_id = c.id AND a.d = c.d0 + k))::int AS returned
     FROM cohort c CROSS JOIN unnest($4::int[]) AS k
     GROUP BY c.wk, k
     ORDER BY c.wk DESC, k ASC`,
    [from.toISOString(), now.toISOString(), moscowDay(now), checkpoints],
  );
  const byWeek = new Map<string, CohortRetentionRow>();
  for (const row of result.rows) {
    const wk = String(row.week_start);
    const entry = byWeek.get(wk) || { weekStart: wk, cohortSize: n(row.cohort_size), days: {} };
    const eligible = n(row.eligible);
    const returned = n(row.returned);
    entry.days[String(row.day)] = {
      eligible,
      returned,
      pct: eligible > 0 ? Math.round((returned * 1000) / eligible) / 10 : null,
    };
    byWeek.set(wk, entry);
  }
  return [...byWeek.values()].slice(0, safeWeeks);
}

export type DayPoint = {
  day: string;
  active: number;
  firstLaunches: number;
  registrations: number;
  payments: number;
  revenueRub: number;
  unpricedPeriods?: number;
};

/** One point per Moscow day, oldest first, ending with today. */
export async function collectDailySeries(days: number, now = new Date(), db: Queryable = getPool()): Promise<DayPoint[]> {
  const count = Math.max(2, Math.min(90, Math.trunc(days)));
  return collectDailySeriesForPeriod({ start: moscowDaysBack(now,count-1), end: now },db);
}

export async function collectDailySeriesForPeriod(
  period: Period,
  db: Queryable = getPool(),
  options: MetricsFilterOptions = {},
): Promise<DayPoint[]> {
  const {start:from,end} = period;
  if (+end <= +from) return [];
  const last = new Date(+end-1);
  const excludeInternal = options.excludeInternal === true;
  const userFilter = excludeInternal ? ` AND ${INTERNAL_USER_EXCLUDE_SQL('u')}` : '';
  const idFilter = (col: string) => (excludeInternal ? ` AND ${EXCLUDE_INTERNAL_BY_ID_SQL(col)}` : '');
  const result = await db.query(
    `WITH ${buildActivitySql(excludeInternal)}, ${buildPaymentsSql(excludeInternal)},
     days AS (SELECT d::date AS day FROM generate_series($3::date, $4::date, INTERVAL '1 day') d),
     first_identity AS (SELECT user_id, MIN(created_at) AS at FROM account_identities GROUP BY user_id)
     SELECT to_char(days.day, 'YYYY-MM-DD') AS day,
            (SELECT COUNT(DISTINCT user_id) FROM acts WHERE (at AT TIME ZONE '${TZ}')::date = days.day)::int AS active,
            (SELECT COUNT(*) FROM users u WHERE u.created_at >= $1::timestamptz AND u.created_at < $2::timestamptz
               AND (u.created_at AT TIME ZONE '${TZ}')::date = days.day
               AND ${ghostGuestDuplicateExcludeSql('u')}${userFilter})::int AS first_launches,
            (SELECT COUNT(*) FROM first_identity fi WHERE fi.at >= $1::timestamptz AT TIME ZONE 'UTC' AND fi.at < $2::timestamptz AT TIME ZONE 'UTC'
               AND ((fi.at AT TIME ZONE 'UTC') AT TIME ZONE '${TZ}')::date = days.day${idFilter('fi.user_id')})::int AS registrations,
            (SELECT COALESCE(jsonb_agg(jsonb_build_object('product', product, 'amount_rub', amount_rub)), '[]'::jsonb) FROM pays WHERE (occurred_at AT TIME ZONE '${TZ}')::date = days.day) AS paid
     FROM days ORDER BY days.day`,
    [from.toISOString(), end.toISOString(), moscowDay(from), moscowDay(last)],
  );
  return result.rows.map((row) => {
    const paidRaw = Array.isArray(row.paid) ? row.paid : [];
    const paid: Array<{ product?: string; amount_rub?: number | null }> = paidRaw.map((entry: unknown) =>
      typeof entry === 'string'
        ? { product: entry, amount_rub: null }
        : (entry as { product?: string; amount_rub?: number | null }) || {},
    );
    return {
      day: String(row.day),
      active: n(row.active),
      firstLaunches: n(row.first_launches),
      registrations: n(row.registrations),
      payments: paid.length,
      revenueRub: Math.round(paid.reduce((sum: number, item) => {
        if (item.amount_rub === null || item.amount_rub === undefined) return sum;
        const known = Number(item.amount_rub);
        return Number.isFinite(known) && known >= 0 ? sum + known : sum;
      }, 0)),
      unpricedPeriods: paid.filter((item) => item.amount_rub === null || item.amount_rub === undefined || !Number.isFinite(Number(item.amount_rub))).length,
    };
  });
}

export type VersionStats = { latest: string | null; versions: Count[]; outdated: number; people: number };

export function compareVersions(a: string, b: string): number {
  const pa = a.split(/[.+-]/).map((part) => Number.parseInt(part, 10) || 0);
  const pb = b.split(/[.+-]/).map((part) => Number.parseInt(part, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0);
  }
  return 0;
}

/** App versions of people who used the installed app in the last 30 days (unified classic + Canvas Android). */
export async function collectVersions(now = new Date(), db: Queryable = getPool()): Promise<VersionStats> {
  const result = await db.query(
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
     )
     SELECT version, COUNT(*)::int AS count FROM (
       SELECT DISTINCT ON (user_id) user_id, version
       FROM raw_versions
       ORDER BY user_id, at DESC
     ) latest GROUP BY version`,
    [moscowDaysBack(now, 29).toISOString()],
  );
  const versions = result.rows
    .map((row) => ({ label: String(row.version), count: n(row.count) }))
    .sort((a, b) => compareVersions(b.label, a.label));
  const latest = versions[0]?.label || null;
  const outdated = latest ? versions.filter((v) => compareVersions(v.label, latest) < 0).reduce((s, v) => s + v.count, 0) : 0;
  return { latest, versions, outdated, people: versions.reduce((s, v) => s + v.count, 0) };
}

export function percent(part: number, total: number): number | null {
  return total > 0 ? Math.round((part * 1000) / total) / 10 : null;
}
