/**
 * Рассылки в Android-приложение без Firebase/RuStore Push: устройство регистрирует
 * случайный токен, а затем само раз в пару часов забирает новые сообщения по нему
 * (NeboNotificationReceiver.pollInbox). Telegram-бот здесь не участвует.
 */
import type { Pool } from 'pg';
import { getPool } from './db';
import { ZODIAC_SIGNS } from './zodiac-utils';
import { APP_PUSH_SCHEMA_SQL } from './appPushSchema';
import { APP_PUSH_BODY_MAX, APP_PUSH_ROUTES, APP_PUSH_TITLE_MAX, type AppPushRoute } from './appPushLimits';

export type { AppPushRoute };
export type AppPushAudience = 'all' | 'user' | 'sign';
const INBOX_BATCH = 3;

let schemaReady: Promise<void> | null = null;
/** Схема ставится миграцией; здесь — страховка, если деплой прошёл без `npm run migrate`. */
export function ensureAppPushSchema(pool: Pool = getPool()): Promise<void> {
  if (!schemaReady) {
    schemaReady = pool.query(APP_PUSH_SCHEMA_SQL).then(() => undefined);
    schemaReady.catch(() => { schemaReady = null; });
  }
  return schemaReady;
}

export function isAppPushToken(value: unknown): value is string {
  return typeof value === 'string' && /^[a-f0-9]{48}$/.test(value);
}
function plainText(value: string): string {
  // Android rejects the entire message for even one ISO control or a trailing space.
  return value.replace(/[\s\x00-\x1f\x7f-\x9f]+/g, ' ').trim();
}

function inboxText(value: string, max: number): string {
  return plainText(value).slice(0, max).replace(/[\uD800-\uDBFF]$/, '').trimEnd();
}

function cleanText(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const text = plainText(value);
  return text && text.length <= max ? text : null;
}

export async function registerAppPushDevice(input: {
  userId: string; token: string; language: unknown; sign: unknown;
}): Promise<{ cursor: number }> {
  const pool = getPool();
  await ensureAppPushSchema(pool);
  const language = input.language === 'en' ? 'en' : 'ru';
  const requestedSign = typeof input.sign === 'string' ? input.sign.trim().toLowerCase() : '';
  const sign = ZODIAC_SIGNS.find((item) => item.toLowerCase() === requestedSign) || null;
  // start_cursor фиксируется при первой регистрации: новое устройство не получает старые рассылки.
  const result = await pool.query(
    `INSERT INTO app_push_devices (token, user_id, language, sign, start_cursor)
     VALUES ($1, $2, $3, $4, (SELECT COALESCE(MAX(id), 0) FROM app_push_messages))
     ON CONFLICT (token) DO UPDATE SET user_id = EXCLUDED.user_id, language = EXCLUDED.language,
       sign = EXCLUDED.sign, last_seen_at = NOW()
     RETURNING start_cursor`,
    [input.token, input.userId, language, sign],
  );
  return { cursor: Number(result.rows[0]?.start_cursor || 0) };
}

export type AppPushInboxMessage = { id: number; title: string; body: string; route: AppPushRoute };

type NativeInboxMessage = Omit<AppPushInboxMessage, 'route'> & { route: AppPushRoute | `friend:${string}` };

export async function readAppPushInbox(token: string, after: number, shown?: number[]): Promise<NativeInboxMessage[] | null> {
  const pool = getPool();
  await ensureAppPushSchema(pool);
  const device = await pool.query(
    `UPDATE app_push_devices SET last_seen_at = NOW() WHERE token = $1 RETURNING user_id, sign, start_cursor, created_at`,
    [token],
  );
  const row = device.rows[0];
  if (!row) return null;
  const start = Number(row.start_cursor || 0);
  const userId = String(row.user_id);
  const sign = row.sign || '';
  const addressed = `send_at <= NOW() AND (audience = 'all' OR (audience = 'user' AND target = $2)
       OR (audience = 'sign' AND $3 <> '' AND LOWER(target) = LOWER($3)))`;
  // Reject empty payloads before LIMIT so they cannot occupy all three slots forever.
  const nonBlank = '[^[:space:][:cntrl:]\u007f-\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]';
  const visible = `cancelled_at IS NULL AND expires_at > NOW() AND ${addressed}
       AND title COLLATE "C" ~ '${nonBlank}' AND body COLLATE "C" ~ '${nonBlank}'`;
  if (shown?.length) {
    // The APK reports successful displays on its next poll, possibly after expiry.
    await pool.query(
      `INSERT INTO app_push_deliveries (message_id, device_token)
       SELECT m.id, $1 FROM app_push_messages m WHERE m.id = ANY($4::bigint[]) AND ${addressed}
         AND cancelled_at IS NULL AND expires_at > $5 AND (m.id > $6 OR send_at >= $5 OR audience = 'user')
       ON CONFLICT DO NOTHING`,
      [token, userId, sign, shown, row.created_at, start],
    );
  }

  // v2 can recover a still-live personal push queued before registration, but
  // must not replay old broadcasts or a personal push shown on another device.
  const messages = shown
    ? await pool.query(
      `SELECT m.id, m.title, m.body, m.route, m.created_by FROM app_push_messages m
       WHERE ${visible}
         AND (m.id > $4 OR m.send_at >= $5 OR (
           m.audience = 'user' AND NOT EXISTS (
             SELECT 1 FROM app_push_deliveries previous WHERE previous.message_id = m.id
           )
         ))
         AND NOT EXISTS (SELECT 1 FROM app_push_deliveries d WHERE d.message_id = m.id AND d.device_token = $1)
       ORDER BY m.send_at, m.id LIMIT ${INBOX_BATCH}`,
      [token, userId, sign, start, row.created_at],
    )
    : await pool.query(
      `SELECT id, title, body, route FROM app_push_messages
       WHERE id > $1 AND ${visible} ORDER BY id ASC LIMIT ${INBOX_BATCH}`,
      [Math.max(after, start), userId, sign],
    );
  if (!shown && messages.rows.length) {
    await pool.query(
      `INSERT INTO app_push_deliveries (message_id, device_token)
       SELECT UNNEST($1::bigint[]), $2 ON CONFLICT DO NOTHING`,
      [messages.rows.map((m) => m.id), token],
    );
  }
  return messages.rows.map((m) => ({
    id: Number(m.id),
    title: inboxText(m.title, APP_PUSH_TITLE_MAX),
    body: inboxText(m.body, APP_PUSH_BODY_MAX),
    route: shown && /^friend:-?\d{1,20}$/.test(m.created_by) ? m.created_by
      : APP_PUSH_ROUTES.includes(m.route) ? m.route : 'today',
  }));
}

export type AppPushDraft = {
  title: string; body: string; route: AppPushRoute; audience: AppPushAudience;
  target: string | null; sendAt: Date; expiresAt: Date;
};

/** Проверка формы из админки. Возвращает текст ошибки или черновик. */
export function validateAppPushDraft(input: any, now = new Date()): AppPushDraft | string {
  const title = cleanText(input?.title, APP_PUSH_TITLE_MAX);
  if (!title) return `Заголовок обязателен, до ${APP_PUSH_TITLE_MAX} символов`;
  const body = cleanText(input?.body, APP_PUSH_BODY_MAX);
  if (!body) return `Текст обязателен, до ${APP_PUSH_BODY_MAX} символов`;
  const route = APP_PUSH_ROUTES.find((item) => item === input?.route);
  if (!route) return 'Выбери, какой экран открыть';
  const audience: AppPushAudience | undefined = (['all', 'user', 'sign'] as const).find((item) => item === input?.audience);
  if (!audience) return 'Выбери, кому отправить';
  let target: string | null = null;
  if (audience === 'user') {
    target = String(input?.target ?? '').trim();
    if (!/^-?\d{1,20}$/.test(target)) return 'Нужен числовой ID пользователя';
  }
  if (audience === 'sign') {
    target = ZODIAC_SIGNS.find((item) => item === input?.target) || null;
    if (!target) return 'Выбери знак';
  }
  const sendAt = input?.sendAt ? new Date(input.sendAt) : now;
  if (!Number.isFinite(sendAt.getTime())) return 'Неверное время отправки';
  if (sendAt.getTime() > now.getTime() + 30 * 86_400_000) return 'Запланировать можно не дальше чем на 30 дней';
  const hours = Number(input?.ttlHours ?? 48);
  if (!Number.isFinite(hours) || hours < 1 || hours > 168) return 'Срок жизни, от 1 до 168 часов';
  const start = sendAt.getTime() < now.getTime() ? now : sendAt;
  return { title, body, route, audience, target, sendAt: start, expiresAt: new Date(start.getTime() + hours * 3_600_000) };
}

export async function createAppPushMessage(draft: AppPushDraft, createdBy: string): Promise<number> {
  const pool = getPool();
  await ensureAppPushSchema(pool);
  const result = await pool.query(
    `INSERT INTO app_push_messages (title, body, route, audience, target, send_at, expires_at, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
    [draft.title, draft.body, draft.route, draft.audience, draft.target, draft.sendAt, draft.expiresAt, createdBy],
  );
  return Number(result.rows[0].id);
}

export async function cancelAppPushMessage(id: number): Promise<boolean> {
  const pool = getPool();
  await ensureAppPushSchema(pool);
  const result = await pool.query(
    `UPDATE app_push_messages SET cancelled_at = NOW() WHERE id = $1 AND cancelled_at IS NULL RETURNING id`, [id],
  );
  return (result.rowCount || 0) > 0;
}

export async function getAppPushOverview() {
  const pool = getPool();
  await ensureAppPushSchema(pool);
  const [devices, messages] = await Promise.all([
    pool.query(`SELECT COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE last_seen_at > NOW() - INTERVAL '7 days')::int AS active7d,
        COUNT(DISTINCT user_id)::int AS users
      FROM app_push_devices`),
    pool.query(`SELECT m.id, m.title, m.body, m.route, m.audience, m.target, m.send_at, m.expires_at,
        m.cancelled_at, m.created_at, m.created_by,
        (SELECT COUNT(*)::int FROM app_push_deliveries d WHERE d.message_id = m.id) AS delivered
      FROM app_push_messages m ORDER BY m.id DESC LIMIT 50`),
  ]);
  const iso = (value: any) => value ? new Date(value).toISOString() : null;
  return {
    devices: devices.rows[0] || { total: 0, active7d: 0, users: 0 },
    messages: messages.rows.map((m: any) => ({
      id: Number(m.id), title: m.title, body: m.body, route: m.route, audience: m.audience, target: m.target,
      sendAt: iso(m.send_at), expiresAt: iso(m.expires_at), cancelledAt: iso(m.cancelled_at),
      createdAt: iso(m.created_at), createdBy: m.created_by, delivered: m.delivered,
    })),
  };
}

export type UserInboxMessage = AppPushInboxMessage & { sentAt: string };

/** In-app «Входящие»: the messages meant for this person (all, them, or their sign), newest first. */
export async function readUserInbox(userId: string, sign: string | null, limit = 30): Promise<UserInboxMessage[]> {
  const pool = getPool();
  await ensureAppPushSchema(pool);
  const messages = await pool.query(
    `SELECT id, title, body, route, send_at FROM app_push_messages
     WHERE cancelled_at IS NULL AND send_at <= NOW() AND expires_at > NOW()
       AND (audience = 'all' OR (audience = 'user' AND target = $1) OR (audience = 'sign' AND LOWER(target) = LOWER($2)))
     ORDER BY send_at DESC, id DESC LIMIT $3`,
    [userId, sign || '', Math.max(1, Math.min(limit, 50))],
  );
  return messages.rows.map((m: any) => ({ id: Number(m.id), title: m.title, body: m.body, route: m.route, sentAt: new Date(m.send_at).toISOString() }));
}
