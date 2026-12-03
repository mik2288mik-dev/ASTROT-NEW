import { getPool } from './db';
import { getAutoFeedForDate, type NeboFeedPost } from './neboFeed';
import { createLunaStructuredResponse } from './openaiResponses';
import { getNeboCoreVoice } from './voice/core';

const SLOT_HOUR_MSK = 17;
const SCHEMA = `CREATE TABLE IF NOT EXISTS nebo_feed_editor_posts (
  post_id text PRIMARY KEY, published_at timestamptz NOT NULL, payload jsonb NOT NULL
)`;
let schema: Promise<unknown> | undefined;
function ensureSchema() {
  return schema ??= getPool().query(SCHEMA).catch((err) => { schema = undefined; throw err; });
}
export function neboFeedEditorEnabled() {
  return process.env.NEBO_FEED_EDITOR_ENABLED === '1';
}

export function getNeboEditorSlot(now: Date) {
  const local = new Date(now.getTime() + 3 * 3_600_000);
  const dateKey = local.toISOString().slice(0, 10);
  return { dateKey, due: local.getUTCHours() >= SLOT_HOUR_MSK };
}

export function selectNeboEditorBrief(dateKey: string): NeboFeedPost | undefined {
  // Published editorial material is context for discussion, not independent fact verification.
  return getAutoFeedForDate(dateKey, (SLOT_HOUR_MSK - 1) * 60)
    .find((post) => post.kind === 'editorial' || post.kind === 'event');
}

export function parseNeboEditorCopy(content: string): { title: string; body: string } {
  const data = JSON.parse(content) as { title?: unknown; question?: unknown } | null;
  const clean = (x: unknown) => typeof x === 'string'
    ? x.trim().replace(/\s*\u2014\s*/gu, ', ').replace(/\s+/gu, ' ') : '';
  const title = clean(data?.title);
  const body = clean(data?.question);
  if (!title || title.length > 72 || body.length < 20 || body.length > 280
    || !body.endsWith('?') || (body.match(/\?/g)?.length !== 1)
    || /[\d<>@#]|https?:|www\./iu.test(title + body)) {
    throw new Error('Invalid editorial question');
  }
  return { title, body };
}

export async function publishNeboEditorPost(now = new Date()) {
  if (!neboFeedEditorEnabled()) return 'disabled' as const;
  const { dateKey, due } = getNeboEditorSlot(now);
  if (!due) return 'not_due' as const;
  const brief = selectNeboEditorBrief(dateKey);
  if (!brief) return 'no_brief' as const;
  const id = 'nebo-editor-' + dateKey;
  await ensureSchema();
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const lock = await client.query('SELECT pg_try_advisory_xact_lock(hashtext($1)) AS acquired', [id]);
    if (!lock.rows[0]?.acquired) return 'busy' as const;
    if ((await client.query('SELECT 1 FROM nebo_feed_editor_posts WHERE post_id = $1', [id])).rowCount) {
      return 'already_published' as const;
    }
    const result = await createLunaStructuredResponse({
      instructions: getNeboCoreVoice('ru') + '\nТы редактор NEBO News. Напиши короткий заголовок и один живой открытый вопрос читателям по теме справки. Справка задаёт только тему, не ссылайся на неё, не повторяй и не утверждай фактов или статистики. Не изображай пользователя, не придумывай ответы или реакции. Не спрашивай про персональные данные. Без ссылок и эмодзи. Это самостоятельный пост для обсуждения.',
      input: JSON.stringify({ topic: brief.title, category: brief.category }),
      schemaName: 'nebo_feed_editor',
      schema: { type: 'object', additionalProperties: false, properties: {
        title: { type: 'string' }, question: { type: 'string' },
      }, required: ['title', 'question'] },
      maxOutputTokens: 400,
      reasoningEffort: 'low',
      store: false,
    });
    const copy = parseNeboEditorCopy(result.content);
    const post: NeboFeedPost = {
      id, dateKey, publishedAt: now.toISOString(),
      timeMsk: new Date(now.getTime() + 3 * 3_600_000).toISOString().slice(11, 16),
      category: 'Редакция', title: copy.title, body: copy.body,
      imageUrl: null, emoji: null, kind: 'editorial',
    };
    await client.query('INSERT INTO nebo_feed_editor_posts (post_id, published_at, payload) VALUES ($1, $2, $3)', [id, now, post]);
    await client.query('COMMIT');
    return 'published' as const;
  } finally {
    try { await client.query('ROLLBACK'); client.release(); }
    catch (error) { client.release(error as Error); }
  }
}

export async function isNeboEditorPostId(id: string): Promise<boolean> {
  if (!neboFeedEditorEnabled() || !/^nebo-editor-\d{4}-\d{2}-\d{2}$/.test(id)) return false;
  await ensureSchema();
  const result = await getPool().query('SELECT 1 FROM nebo_feed_editor_posts WHERE post_id = $1 AND published_at <= now()', [id]);
  return Boolean(result.rowCount);
}

export async function getRecentNeboEditorPosts(days: number, now = new Date()): Promise<NeboFeedPost[]> {
  if (!neboFeedEditorEnabled()) return [];
  await ensureSchema();
  const earliest = new Date(now.getTime() - days * 86_400_000);
  const result = await getPool().query<{ payload: NeboFeedPost }>(
    'SELECT payload FROM nebo_feed_editor_posts WHERE published_at BETWEEN $1 AND $2 ORDER BY published_at DESC LIMIT $3',
    [earliest, now, days]
  );
  return result.rows.map((row) => row.payload);
}

const runtime = globalThis as { __neboFeedEditorTimer?: ReturnType<typeof setInterval> };
export function scheduleNeboFeedEditor() {
  if (!neboFeedEditorEnabled() || runtime.__neboFeedEditorTimer) return;
  let completedDate = '';
  let running = false;
  const tick = async () => {
    const now = new Date();
    const { dateKey, due } = getNeboEditorSlot(now);
    if (!due || running || completedDate === dateKey) return;
    running = true;
    try {
      const result = await publishNeboEditorPost(now);
      if (result !== 'busy') completedDate = dateKey;
    } catch (error) {
      // Retry on a subsequent tick; do not leak generated copy or credentials to logs.
      console.warn('[nebo-feed-editor] daily post did not publish', error instanceof Error ? error.name : 'unknown failure');
    } finally { running = false; }
  };
  runtime.__neboFeedEditorTimer = setInterval(() => void tick(), 30 * 60_000);
  runtime.__neboFeedEditorTimer.unref?.();
  void tick();
}
