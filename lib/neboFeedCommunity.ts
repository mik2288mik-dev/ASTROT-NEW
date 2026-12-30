import crypto from 'node:crypto';
import type { NextApiRequest, NextApiResponse } from 'next';
import { AdminAuthError, getConfiguredOwnerId } from './adminAuth';
import type { AdminContext } from './admin/rbac';
import { getPrimaryPool } from './db';
import { getRecentAutoFeed } from './neboFeed';
import { isAdminCustomFeedPost } from './neboFeedAdmin';
import { NEBO_FEED_COMMUNITY_SCHEMA_SQL } from './neboFeedCommunitySchema';

let feedCommunitySchemaReady: Promise<void> | null = null;
async function ensureFeedCommunitySchema(): Promise<void> {
  if (!feedCommunitySchemaReady) {
    feedCommunitySchemaReady = getPrimaryPool()
      .query(NEBO_FEED_COMMUNITY_SCHEMA_SQL)
      .then(() => undefined)
      .catch((error) => {
        feedCommunitySchemaReady = null;
        throw error;
      });
  }
  await feedCommunitySchemaReady;
}

export function __resetFeedCommunitySchemaCacheForTest(): void {
  feedCommunitySchemaReady = null;
}

export type FeedComment = { id: string; name: string; text: string; createdAt: string };
export type FeedReactionState = { reactionCounts: Record<string, number>; myReaction: string | null };
export type FeedPostCommunitySummary = FeedReactionState & { commentCount: number };
export type AdminFeedView = { postId: string; views: number; title?: string };
export const FEED_REACTION_EMOJIS = ['👍', '👎', '❤️', '🔥', '😸', '😻', '😹', '😼', '🙀', '😽'] as const;
const FEED_REACTION_EMOJI_SET = new Set<string>(FEED_REACTION_EMOJIS);
const LEGACY_ARTICLES = new Set([
  'h34-moon', 'h34-cat', 'h34-love-test', 'h28-pisces-car', 'h28-sun',
  'h28-chinese', 'h28-asc', 'h28-runes', 'h28-pair', 'h28-welcome',
]);
const EDITOR_POST_ID = /^nebo-editor-\d{4}-\d{2}-\d{2}$/;
const POST_ID = /^[a-zA-Z0-9][a-zA-Z0-9_:-]{0,119}$/;

export function parseFeedPostId(input: unknown): string {
  if (typeof input !== 'string' || !POST_ID.test(input)) {
    throw new AdminAuthError(400, 'INVALID_POST_ID', 'Invalid feed post identifier');
  }
  return input;
}

export function parseFeedReactionEmoji(input: unknown): string | null {
  if (input === null || input === undefined) return null;
  if (typeof input !== 'string') {
    throw new AdminAuthError(400, 'INVALID_REACTION', 'Invalid feed reaction');
  }
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (!FEED_REACTION_EMOJI_SET.has(trimmed)) {
    throw new AdminAuthError(400, 'INVALID_REACTION', 'Invalid feed reaction');
  }
  return trimmed;
}

export async function assertPublishedFeedPost(postId: string): Promise<void> {
  if (LEGACY_ARTICLES.has(postId)) return;
  if (await isAdminCustomFeedPost(postId)) return;
  if (EDITOR_POST_ID.test(postId)) {
    if (process.env.NEBO_FEED_EDITOR_ENABLED === '1') {
      const row = await getPrimaryPool().query(
        'SELECT 1 FROM nebo_feed_editor_posts WHERE post_id = $1 AND published_at <= NOW()',
        [postId],
      );
      if (row.rows.length) return;
    }
  } else if (
    (['ru', 'en', 'es'] as const).some((lang) =>
      getRecentAutoFeed(30, undefined, lang).some((item) => item.id === postId),
    )
  ) {
    return;
  }
  throw new AdminAuthError(404, 'POST_NOT_FOUND', 'Feed post was not found');
}

export function requireFeedJson(req: NextApiRequest): void {
  if (!/^application\/json(?:\s*;|$)/i.test(String(req.headers['content-type'] || ''))) {
    throw new AdminAuthError(415, 'JSON_REQUIRED', 'JSON request body is required');
  }
}

export function feedCommunityError(res: NextApiResponse, error: unknown) {
  if (error instanceof AdminAuthError && error.status < 500) {
    if (error.status === 429) res.setHeader('Retry-After', '600');
    return res.status(error.status).json({
      error: error.code === 'AUTH_RATE_LIMITED' ? 'COMMENT_RATE_LIMITED' : error.code,
    });
  }
  console.error('[neboFeedCommunity] 503 error:', error instanceof Error ? error.message : String(error));
  return res.status(503).json({ error: 'FEED_COMMUNITY_UNAVAILABLE' });
}

export function normalizeFeedComment(raw: unknown): string {
  if (typeof raw !== 'string' || raw.length > 2400) {
    throw new AdminAuthError(400, 'INVALID_COMMENT', 'Invalid comment');
  }
  const normalized = raw.normalize('NFKC').replace(/\p{Cf}/gu, '').replace(/\s+/gu, ' ').trim();
  if (!normalized || Array.from(normalized).length > 600 || /\p{Cc}/u.test(normalized)) {
    throw new AdminAuthError(400, 'INVALID_COMMENT', 'Invalid comment');
  }
  const normalizedForModeration = normalized.toLowerCase().replace(/ё/g, 'е');
  if (/(?:https?:|www\.|t\.me\/|[\p{L}\d._%+-]+@[\p{L}\d.-]+\.[\p{L}]{2,}|\+?\d(?:[\s()-]*\d){9})/iu.test(normalized)
    || /(?:^|[\s\p{P}])(?:бля(?:дь|ть)?|сука|хуй|пизд[\p{L}]*|ебат[\p{L}]*|мудак|долбоеб|уебок|идиот|нахуй|fuck[\p{L}]*)(?=$|[\s\p{P}])/u.test(normalizedForModeration)) {
    throw new AdminAuthError(422, 'COMMENT_REJECTED', 'Comment did not pass moderation');
  }
  return normalized.replace(/\u2014/g, '-');
}

function publicAuthorName(raw: unknown): string {
  const clean = typeof raw === 'string'
    ? raw.normalize('NFKC').trim().replace(/\p{Cf}/gu, '').split(/\s+/u)[0]
    : '';
  if (!clean || !/^[\p{L}][\p{L}\p{M}’'_-]{0,31}$/u.test(clean)
    || /^(?:nebo|небо|admin|админ|редакция|модератор|moderator)$/iu.test(clean)) {
    return 'Участник';
  }
  return clean;
}

type FeedCommentRow = { id: string; name: string; text: string; created_at: Date | string; total?: string };
const COMMENT_PAGE_SIZE = 100;
function commentFromRow(row: FeedCommentRow): FeedComment {
  return { id: String(row.id), name: row.name, text: row.text, createdAt: new Date(row.created_at).toISOString() };
}

export async function listFeedComments(postId: string): Promise<{ comments: FeedComment[]; total: number }> {
  await ensureFeedCommunitySchema();
  const result = await getPrimaryPool().query<FeedCommentRow>(
    `SELECT id, author_name AS name, body AS text, created_at, COUNT(*) OVER () AS total
       FROM nebo_feed_comments WHERE post_id = $1 ORDER BY id DESC LIMIT $2`,
    [postId, COMMENT_PAGE_SIZE],
  );
  return { comments: result.rows.map(commentFromRow).reverse(), total: Number(result.rows[0]?.total || 0) };
}

export async function createFeedComment(postId: string, userId: string, body: string): Promise<FeedComment> {
  await ensureFeedCommunitySchema();
  const pool = getPrimaryPool();
  const author = await pool.query<{ name: string | null }>(
    'SELECT name FROM users WHERE id = $1 AND is_guest IS NOT TRUE AND is_blocked IS NOT TRUE',
    [userId],
  );
  if (!author.rows.length) throw new AdminAuthError(403, 'SIGN_IN_REQUIRED', 'A signed account is required');
  const result = await pool.query<FeedCommentRow>(
    `INSERT INTO nebo_feed_comments (post_id, author_id, author_name, body)
     VALUES ($1, $2, $3, $4) RETURNING id, author_name AS name, body AS text, created_at`,
    [postId, userId, publicAuthorName(author.rows[0].name), body],
  );
  return commentFromRow(result.rows[0]);
}

export async function setFeedReaction(
  postId: string,
  userId: string,
  emoji: string | null,
): Promise<FeedReactionState> {
  await ensureFeedCommunitySchema();
  const pool = getPrimaryPool();
  if (emoji === null) {
    await pool.query(
      'DELETE FROM nebo_feed_reactions WHERE post_id = $1 AND user_id = $2',
      [postId, userId],
    );
  } else {
    const active = await pool.query<{ id: string }>(
      'SELECT id FROM users WHERE id = $1 AND is_blocked IS NOT TRUE',
      [userId],
    );
    if (!active.rows.length) {
      throw new AdminAuthError(403, 'USER_NOT_ALLOWED', 'Account is not allowed to react');
    }
    await pool.query(
      `INSERT INTO nebo_feed_reactions (post_id, user_id, emoji, updated_at)
       VALUES ($1, $2, $3, NOW())
       ON CONFLICT (post_id, user_id) DO UPDATE SET
         emoji = EXCLUDED.emoji,
         updated_at = NOW()`,
      [postId, userId, emoji],
    );
  }
  const counts = await pool.query<{ emoji: string; cnt: number | string }>(
    'SELECT emoji, COUNT(*)::int AS cnt FROM nebo_feed_reactions WHERE post_id = $1 GROUP BY emoji',
    [postId],
  );
  const reactionCounts: Record<string, number> = {};
  for (const row of counts.rows) {
    const count = Number(row.cnt || 0);
    if (count > 0 && FEED_REACTION_EMOJI_SET.has(row.emoji)) {
      reactionCounts[row.emoji] = count;
    }
  }
  return { reactionCounts, myReaction: emoji };
}

export async function loadFeedCommunitySummary(
  postIds: readonly string[],
  userId?: string | null,
): Promise<Map<string, FeedPostCommunitySummary>> {
  const uniqueIds = Array.from(new Set(postIds.filter((id) => typeof id === 'string' && POST_ID.test(id))));
  const summary = new Map<string, FeedPostCommunitySummary>();
  if (!uniqueIds.length) return summary;
  for (const id of uniqueIds) {
    summary.set(id, { reactionCounts: {}, myReaction: null, commentCount: 0 });
  }
  await ensureFeedCommunitySchema();
  const pool = getPrimaryPool();
  const [reactionRows, commentRows, mineRows] = await Promise.all([
    pool.query<{ post_id: string; emoji: string; cnt: number | string }>(
      `SELECT post_id, emoji, COUNT(*)::int AS cnt
         FROM nebo_feed_reactions
        WHERE post_id = ANY($1::text[])
        GROUP BY post_id, emoji`,
      [uniqueIds],
    ),
    pool.query<{ post_id: string; cnt: number | string }>(
      `SELECT post_id, COUNT(*)::int AS cnt
         FROM nebo_feed_comments
        WHERE post_id = ANY($1::text[])
        GROUP BY post_id`,
      [uniqueIds],
    ),
    userId
      ? pool.query<{ post_id: string; emoji: string }>(
          `SELECT post_id, emoji
             FROM nebo_feed_reactions
            WHERE user_id = $1 AND post_id = ANY($2::text[])`,
          [userId, uniqueIds],
        )
      : Promise.resolve({ rows: [] as Array<{ post_id: string; emoji: string }> }),
  ]);
  for (const row of reactionRows.rows) {
    const entry = summary.get(row.post_id);
    const count = Number(row.cnt || 0);
    if (entry && count > 0 && FEED_REACTION_EMOJI_SET.has(row.emoji)) {
      entry.reactionCounts[row.emoji] = count;
    }
  }
  for (const row of commentRows.rows) {
    const entry = summary.get(row.post_id);
    if (entry) entry.commentCount = Math.max(0, Number(row.cnt || 0));
  }
  for (const row of mineRows.rows) {
    const entry = summary.get(row.post_id);
    if (entry && FEED_REACTION_EMOJI_SET.has(row.emoji)) {
      entry.myReaction = row.emoji;
    }
  }
  return summary;
}

const VIEW_CLEANUP_INTERVAL_MS = 60 * 60 * 1000;
let lastCleanupAt = 0;
export async function recordFeedView(postId: string, userId: string, now = new Date()): Promise<void> {
  await ensureFeedCommunitySchema();
  const day = now.toISOString().slice(0, 10);
  const configuredSecret = [
    process.env.APP_SESSION_SECRET,
    process.env.AUTH_SESSION_SECRET,
    process.env.SESSION_SECRET,
    process.env.TELEGRAM_BOT_TOKEN,
  ].map((v) => String(v || '').trim()).find((v) => Buffer.byteLength(v) >= 32) || '';
  if (process.env.NODE_ENV === 'production' && !configuredSecret) {
    throw new AdminAuthError(503, 'FEED_COMMUNITY_UNAVAILABLE', 'Feed view key not configured');
  }
  const viewerHash = crypto.createHmac('sha256', configuredSecret || 'local-feed-views-only')
    .update(JSON.stringify(['nebo-feed-view-v1', day, postId, userId]))
    .digest('hex');
  const pool = getPrimaryPool();
  // Count only a successfully inserted daily key; both writes commit together.
  await pool.query(
    `WITH new_view AS (
       INSERT INTO nebo_feed_view_daily_keys (view_day, post_id, viewer_hash)
       VALUES ($1, $2, $3) ON CONFLICT DO NOTHING RETURNING post_id
     )
     INSERT INTO nebo_feed_view_totals (post_id, view_count)
     SELECT post_id, 1 FROM new_view WHERE TRUE
     ON CONFLICT (post_id) DO UPDATE SET
       view_count = nebo_feed_view_totals.view_count + 1,
       last_view_at = NOW()`,
    [day, postId, viewerHash],
  );
  if (now.getTime() - lastCleanupAt >= VIEW_CLEANUP_INTERVAL_MS) {
    lastCleanupAt = now.getTime();
    await pool.query(
      'DELETE FROM nebo_feed_view_daily_keys WHERE view_day < $1::date - 1',
      [day],
    ).catch(() => { lastCleanupAt = 0; });
  }
}

export async function assertFeedViewsOwner(context: AdminContext): Promise<void> {
  const ownerId = getConfiguredOwnerId();
  if (ownerId && context.isOwner && context.userId === ownerId) return;
  // Admin relay marks any super_admin as owner. Independently bind to the configured owner.
  if (ownerId && context.isOwner) {
    const linked = await getPrimaryPool().query(
      "SELECT 1 FROM account_identities WHERE user_id = $1 AND provider = 'telegram' AND provider_subject = $2",
      [context.userId, ownerId],
    );
    if (linked.rows.length) return;
  }
  throw new AdminAuthError(403, 'OWNER_REQUIRED', 'Only the owner may read feed views');
}

export async function listAdminFeedViews(): Promise<AdminFeedView[]> {
  await ensureFeedCommunitySchema();
  const pool = getPrimaryPool();
  const result = await pool.query<{ post_id: string; view_count: string }>(
    'SELECT post_id, view_count FROM nebo_feed_view_totals ORDER BY last_view_at DESC, post_id LIMIT 300',
  );
  const titles = new Map(getRecentAutoFeed(30).map((post) => [post.id, post.title]));
  const editorIds = result.rows.filter((row) => EDITOR_POST_ID.test(row.post_id)).map((row) => row.post_id);
  if (editorIds.length && process.env.NEBO_FEED_EDITOR_ENABLED === '1') {
    const editor = await pool.query<{ post_id: string; title: string }>(
      "SELECT post_id, payload->>'title' AS title FROM nebo_feed_editor_posts WHERE post_id = ANY($1::text[])",
      [editorIds],
    );
    for (const row of editor.rows) if (row.title) titles.set(row.post_id, row.title);
  }
  return result.rows.map((row) => {
    const title = titles.get(row.post_id);
    return { postId: row.post_id, views: Number(row.view_count), ...(title ? { title } : {}) };
  });
}
