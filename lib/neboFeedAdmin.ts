import fs from 'node:fs';
import path from 'node:path';
import { getPool } from './db';
import { ensureAppPushSchema } from './appPush';
import type { AppPushRoute } from './appPushLimits';
import { getAutoFeedForDate, getCategoryEmoji, type NeboFeedPost } from './neboFeed';
import { NEBO_FEED_COMMUNITY_SCHEMA_SQL } from './neboFeedCommunitySchema';
import { buildFeedPushVariants, type FeedPushVariant } from './neboFeedPush';

const ADMIN_FEED_SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS nebo_feed_admin_posts (
    post_id TEXT PRIMARY KEY,
    date_key TEXT NOT NULL,
    time_msk TEXT NOT NULL DEFAULT '12:00',
    overrides_id TEXT,
    hidden BOOLEAN NOT NULL DEFAULT FALSE,
    payload JSONB NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
  CREATE INDEX IF NOT EXISTS nebo_feed_admin_posts_date_idx ON nebo_feed_admin_posts (date_key, time_msk DESC);
  CREATE TABLE IF NOT EXISTS nebo_feed_push_log (
    id BIGSERIAL PRIMARY KEY,
    post_id TEXT NOT NULL,
    app_push_id BIGINT NOT NULL,
    audience TEXT NOT NULL,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    sent_by TEXT NOT NULL,
    sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
  CREATE INDEX IF NOT EXISTS nebo_feed_push_log_post_idx ON nebo_feed_push_log (post_id, sent_at DESC);
`;

let schemaReady: Promise<unknown> | null = null;
async function ensureAdminFeedSchema() {
  if (!schemaReady) {
    schemaReady = getPool()
      .query(`${ADMIN_FEED_SCHEMA_SQL}\n${NEBO_FEED_COMMUNITY_SCHEMA_SQL}`)
      .catch((err) => {
        schemaReady = null;
        throw err;
      });
  }
  await schemaReady;
}

export interface AdminFeedCommentRow {
  id: number;
  postId: string;
  authorName: string;
  body: string;
  createdAt: string;
}

export interface AdminFeedPushLogRow {
  id: number;
  postId: string;
  appPushId: number;
  audience: string;
  title: string;
  body: string;
  sentAt: string;
  delivered: number;
}

export interface AdminFeedItem {
  id: string;
  baseId: string;
  source: 'auto' | 'custom' | 'override';
  hidden: boolean;
  dateKey: string;
  timeMsk: string;
  category: string;
  title: string;
  body: string;
  imageUrl: string | null;
  emoji: string | null;
  pushHighlight: boolean;
  pushTitle: string;
  pushBody: string;
  pushRoute: AppPushRoute;
  pushVariants: FeedPushVariant[];
  pushesSent: AdminFeedPushLogRow[];
  views: number;
  commentsCount: number;
  comments: AdminFeedCommentRow[];
}

interface AdminPostRow {
  post_id: string;
  date_key: string;
  time_msk: string;
  overrides_id: string | null;
  hidden: boolean;
  payload: NeboFeedPost;
}

export function listBundledFeedImages(limit = 48): string[] {
  try {
    const dir = path.join(process.cwd(), 'public', 'assets', 'nebo-feed');
    if (!fs.existsSync(dir)) return [];
    return fs
      .readdirSync(dir)
      .filter((f) => /\.(?:webp|png|jpe?g)$/i.test(f))
      .sort()
      .slice(0, limit)
      .map((f) => `/assets/nebo-feed/${f}`);
  } catch {
    return [];
  }
}

export async function isAdminCustomFeedPost(postId: string): Promise<boolean> {
  if (!/^nebo-admin-[a-z0-9_-]{4,64}$/i.test(postId)) return false;
  try {
    await ensureAdminFeedSchema();
    const res = await getPool().query(
      'SELECT 1 FROM nebo_feed_admin_posts WHERE post_id = $1 AND hidden = FALSE LIMIT 1',
      [postId],
    );
    return Boolean(res.rowCount);
  } catch {
    return false;
  }
}

/** Merges admin custom posts, overrides, and hidden flags into the live user feed. */
export async function applyAdminFeedOverrides(
  autoPosts: NeboFeedPost[],
  days: number,
  now = new Date(),
): Promise<NeboFeedPost[]> {
  try {
    await ensureAdminFeedSchema();
    const mskNow = new Date(now.getTime() + 3 * 3_600_000);
    const todayKey = mskNow.toISOString().slice(0, 10);
    const earliest = new Date(mskNow.getTime() - days * 86_400_000).toISOString().slice(0, 10);
    const nowTimeMsk = mskNow.toISOString().slice(11, 16);

    const res = await getPool().query<AdminPostRow>(
      `SELECT post_id, date_key, time_msk, overrides_id, hidden, payload
         FROM nebo_feed_admin_posts
        WHERE date_key BETWEEN $1 AND $2`,
      [earliest, todayKey],
    );
    if (!res.rows.length) return autoPosts;

    const hiddenIds = new Set<string>();
    const overrides = new Map<string, NeboFeedPost>();
    const customs: NeboFeedPost[] = [];

    for (const row of res.rows) {
      const due = row.date_key < todayKey || (row.date_key === todayKey && row.time_msk <= nowTimeMsk);
      if (row.overrides_id) {
        if (row.hidden) {
          hiddenIds.add(row.overrides_id);
        } else if (due) {
          overrides.set(row.overrides_id, row.payload);
        }
      } else if (!row.hidden && due) {
        customs.push(row.payload);
      }
    }

    const merged: NeboFeedPost[] = [];
    for (const post of autoPosts) {
      if (hiddenIds.has(post.id)) continue;
      merged.push(overrides.get(post.id) ?? post);
    }
    return [...merged, ...customs].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  } catch {
    return autoPosts;
  }
}

/** Returns all scheduled/published posts for a given Moscow date (`YYYY-MM-DD`) with views & comments. */
export async function getAdminFeedDayView(dateKey: string): Promise<{
  dateKey: string;
  items: AdminFeedItem[];
  gallery: string[];
}> {
  const autoPosts = getAutoFeedForDate(dateKey);
  let dbRows: AdminPostRow[] = [];
  const viewsMap = new Map<string, number>();
  const commentsMap = new Map<string, AdminFeedCommentRow[]>();
  const pushLogMap = new Map<string, AdminFeedPushLogRow[]>();

  try {
    await ensureAdminFeedSchema();
    await ensureAppPushSchema().catch(() => undefined);
    const adminRes = await getPool().query<AdminPostRow>(
      `SELECT post_id, date_key, time_msk, overrides_id, hidden, payload
         FROM nebo_feed_admin_posts
        WHERE date_key = $1
        ORDER BY time_msk ASC`,
      [dateKey],
    );
    dbRows = adminRes.rows;

    const allIds = new Set<string>();
    for (const p of autoPosts) allIds.add(p.id);
    for (const r of dbRows) {
      allIds.add(r.post_id);
      if (r.overrides_id) allIds.add(r.overrides_id);
    }

    const idList = Array.from(allIds);
    if (idList.length) {
      const [vRes, cRes, pRes] = await Promise.all([
        getPool().query<{ post_id: string; view_count: number }>(
          'SELECT post_id, view_count FROM nebo_feed_view_totals WHERE post_id = ANY($1::text[])',
          [idList],
        ),
        getPool().query<{ id: number; post_id: string; author_name: string; body: string; created_at: string }>(
          `SELECT id, post_id, author_name, body, created_at
             FROM nebo_feed_comments
            WHERE post_id = ANY($1::text[])
            ORDER BY id DESC
            LIMIT 200`,
          [idList],
        ),
        getPool().query<{
          id: number;
          post_id: string;
          app_push_id: number;
          audience: string;
          title: string;
          body: string;
          sent_at: string;
          delivered: number;
        }>(
          `SELECT l.id, l.post_id, l.app_push_id, l.audience, l.title, l.body, l.sent_at,
                  (SELECT COUNT(*)::int FROM app_push_deliveries d WHERE d.message_id = l.app_push_id) AS delivered
             FROM nebo_feed_push_log l
            WHERE l.post_id = ANY($1::text[])
            ORDER BY l.sent_at DESC
            LIMIT 100`,
          [idList],
        ).catch(() => ({ rows: [] })),
      ]);
      for (const r of vRes.rows) viewsMap.set(r.post_id, Number(r.view_count) || 0);
      for (const r of cRes.rows) {
        const list = commentsMap.get(r.post_id) ?? [];
        list.push({
          id: Number(r.id),
          postId: r.post_id,
          authorName: r.author_name,
          body: r.body,
          createdAt: new Date(r.created_at).toISOString(),
        });
        commentsMap.set(r.post_id, list);
      }
      for (const r of pRes.rows) {
        const list = pushLogMap.get(r.post_id) ?? [];
        list.push({
          id: Number(r.id),
          postId: r.post_id,
          appPushId: Number(r.app_push_id),
          audience: r.audience,
          title: r.title,
          body: r.body,
          sentAt: new Date(r.sent_at).toISOString(),
          delivered: Number(r.delivered) || 0,
        });
        pushLogMap.set(r.post_id, list);
      }
    }
  } catch {
    // Graceful fallback if DB is unreachable locally
  }

  const overrideByAutoId = new Map<string, AdminPostRow>();
  const customRows: AdminPostRow[] = [];
  for (const row of dbRows) {
    if (row.overrides_id) overrideByAutoId.set(row.overrides_id, row);
    else customRows.push(row);
  }

  const items: AdminFeedItem[] = [];
  for (const auto of autoPosts) {
    const ov = overrideByAutoId.get(auto.id);
    const effective = ov ? ov.payload : auto;
    const comms = commentsMap.get(auto.id) ?? [];
    const category = effective.category || auto.category;
    const pushVariants = buildFeedPushVariants({
      id: auto.id,
      category,
      title: effective.title,
      body: effective.body,
      pushTitle: effective.pushTitle || auto.pushTitle || null,
      pushBody: effective.pushBody || auto.pushBody || null,
    });
    const leadPush = pushVariants[0];
    items.push({
      id: auto.id,
      baseId: auto.id,
      source: ov ? 'override' : 'auto',
      hidden: Boolean(ov?.hidden),
      dateKey: effective.dateKey || dateKey,
      timeMsk: effective.timeMsk || auto.timeMsk,
      category,
      title: effective.title,
      body: effective.body,
      imageUrl: effective.imageUrl ?? null,
      emoji: effective.emoji ?? null,
      pushHighlight: Boolean(effective.pushHighlight),
      pushTitle: leadPush.title,
      pushBody: leadPush.body,
      pushRoute: leadPush.route,
      pushVariants,
      pushesSent: pushLogMap.get(auto.id) ?? [],
      views: viewsMap.get(auto.id) ?? 0,
      commentsCount: comms.length,
      comments: comms,
    });
  }

  for (const row of customRows) {
    const p = row.payload;
    const comms = commentsMap.get(row.post_id) ?? [];
    const category = p.category || 'Редакция';
    const pushVariants = buildFeedPushVariants({
      id: row.post_id,
      category,
      title: p.title,
      body: p.body,
      pushTitle: p.pushTitle || null,
      pushBody: p.pushBody || null,
    });
    const leadPush = pushVariants[0];
    items.push({
      id: row.post_id,
      baseId: row.post_id,
      source: 'custom',
      hidden: Boolean(row.hidden),
      dateKey: row.date_key,
      timeMsk: row.time_msk,
      category,
      title: p.title,
      body: p.body,
      imageUrl: p.imageUrl ?? null,
      emoji: p.emoji ?? null,
      pushHighlight: Boolean(p.pushHighlight),
      pushTitle: leadPush.title,
      pushBody: leadPush.body,
      pushRoute: leadPush.route,
      pushVariants,
      pushesSent: pushLogMap.get(row.post_id) ?? [],
      views: viewsMap.get(row.post_id) ?? 0,
      commentsCount: comms.length,
      comments: comms,
    });
  }

  items.sort((a, b) => a.timeMsk.localeCompare(b.timeMsk));
  return { dateKey, items, gallery: listBundledFeedImages(48) };
}

export async function saveAdminFeedPost(input: {
  postId?: string | null;
  overridesId?: string | null;
  dateKey: string;
  timeMsk?: string;
  category?: string;
  title: string;
  body: string;
  imageUrl?: string | null;
  hidden?: boolean;
  pushHighlight?: boolean;
  pushTitle?: string | null;
  pushBody?: string | null;
}): Promise<NeboFeedPost> {
  await ensureAdminFeedSchema();
  const dateKey = /^\d{4}-\d{2}-\d{2}$/.test(input.dateKey)
    ? input.dateKey
    : new Date(Date.now() + 3 * 3_600_000).toISOString().slice(0, 10);
  const timeMsk = /^\d{2}:\d{2}$/.test(String(input.timeMsk || '')) ? String(input.timeMsk) : '12:00';
  const category = String(input.category || 'Редакция').trim() || 'Редакция';
  const title = String(input.title || '').trim();
  const body = String(input.body || '').trim();
  const imageUrl = typeof input.imageUrl === 'string' && input.imageUrl.trim() ? input.imageUrl.trim() : null;
  const overridesId = typeof input.overridesId === 'string' && input.overridesId.trim() ? input.overridesId.trim() : null;
  const postId = overridesId
    ? `ov:${overridesId}`
    : (typeof input.postId === 'string' && /^nebo-admin-[a-z0-9_-]+$/i.test(input.postId)
      ? input.postId
      : `nebo-admin-${Date.now().toString(36)}`);
  const customPushTitle = typeof input.pushTitle === 'string' ? input.pushTitle.trim() : '';
  const customPushBody = typeof input.pushBody === 'string' ? input.pushBody.trim() : '';

  const payload: NeboFeedPost = {
    id: overridesId || postId,
    publishedAt: `${dateKey}T${timeMsk}:00+03:00`,
    dateKey,
    timeMsk,
    category,
    title,
    body,
    imageUrl,
    emoji: imageUrl ? null : getCategoryEmoji(category),
    kind: 'editorial',
    ...(input.pushHighlight ? { pushHighlight: true } : {}),
    ...(customPushTitle ? { pushTitle: customPushTitle } : {}),
    ...(customPushBody ? { pushBody: customPushBody } : {}),
  };

  await getPool().query(
    `INSERT INTO nebo_feed_admin_posts (post_id, date_key, time_msk, overrides_id, hidden, payload, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, NOW())
     ON CONFLICT (post_id) DO UPDATE SET
       date_key = EXCLUDED.date_key,
       time_msk = EXCLUDED.time_msk,
       overrides_id = EXCLUDED.overrides_id,
       hidden = EXCLUDED.hidden,
       payload = EXCLUDED.payload,
       updated_at = NOW()`,
    [postId, dateKey, timeMsk, overridesId, Boolean(input.hidden), JSON.stringify(payload)],
  );
  return payload;
}

export async function deleteAdminFeedPost(postId: string): Promise<void> {
  await ensureAdminFeedSchema();
  await getPool().query('DELETE FROM nebo_feed_admin_posts WHERE post_id = $1 OR overrides_id = $1', [postId]);
}

export async function deleteAdminFeedComment(commentId: number): Promise<void> {
  await ensureAdminFeedSchema();
  await getPool().query('DELETE FROM nebo_feed_comments WHERE id = $1', [commentId]);
}

export async function recordFeedPostPushSent(input: {
  postId: string;
  appPushId: number;
  audience: string;
  title: string;
  body: string;
  sentBy: string;
}): Promise<void> {
  await ensureAdminFeedSchema();
  await getPool().query(
    `INSERT INTO nebo_feed_push_log (post_id, app_push_id, audience, title, body, sent_by)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [input.postId, input.appPushId, input.audience, input.title, input.body, input.sentBy],
  );
}
