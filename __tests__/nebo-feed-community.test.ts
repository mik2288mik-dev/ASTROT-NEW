const mockUser = jest.fn();
const mockRate = jest.fn();
const mockAdmin = jest.fn();
const mockQuery = jest.fn();
const mockPosts = jest.fn();

jest.mock('../lib/auth/appAuth', () => ({ requireAppUser: (...args: unknown[]) => mockUser(...args) }));
jest.mock('../lib/auth/authRateLimit', () => ({ consumeAuthRateLimit: (...args: unknown[]) => mockRate(...args) }));
jest.mock('../lib/admin/rbac', () => ({ requireAdminPermission: (...args: unknown[]) => mockAdmin(...args) }));
jest.mock('../lib/db', () => ({ getPrimaryPool: () => ({ query: (...args: unknown[]) => mockQuery(...args) }) }));
jest.mock('../lib/neboFeed', () => ({ getRecentAutoFeed: (...args: unknown[]) => mockPosts(...args) }));

import type { NextApiRequest, NextApiResponse } from 'next';
import { AdminAuthError } from '../lib/adminAuth';
import comments from '../pages/api/app/feed-comments';
import reactions from '../pages/api/app/feed-reactions';
import views from '../pages/api/app/feed-view';
import adminViews from '../pages/api/admin/feed-views';
import { loadFeedCommunitySummary, recordFeedView } from '../lib/neboFeedCommunity';
import { NEBO_FEED_COMMUNITY_SCHEMA_SQL } from '../lib/neboFeedCommunitySchema';

const postId = 'nebo-news-0001';
const createdAt = '2026-12-03T17:08:00.000Z';
const req = (method: string, body?: unknown, contentType = 'application/json', id = postId) => ({
  method, body, query: { postId: id }, headers: { 'content-type': contentType },
}) as unknown as NextApiRequest;
function result() {
  const mock = { status: jest.fn(), json: jest.fn(), end: jest.fn(), setHeader: jest.fn() };
  mock.status.mockReturnValue(mock);
  return [mock as unknown as NextApiResponse, mock] as const;
}

const ownerBefore = process.env.OWNER_ID;
const editorBefore = process.env.NEBO_FEED_EDITOR_ENABLED;
beforeEach(() => {
  jest.resetAllMocks();
  process.env.OWNER_ID = '12345';
  delete process.env.NEBO_FEED_EDITOR_ENABLED;
  mockPosts.mockReturnValue([{ id: postId, title: 'Snow' }]);
  mockUser.mockResolvedValue({ userId: '44', isGuest: false });
  mockAdmin.mockResolvedValue({ userId: '12345', isOwner: true, role: 'super_admin' });
  mockQuery.mockResolvedValue({ rows: [] });
});
afterAll(() => {
  if (ownerBefore === undefined) delete process.env.OWNER_ID;
  else process.env.OWNER_ID = ownerBefore;
  if (editorBefore === undefined) delete process.env.NEBO_FEED_EDITOR_ENABLED;
  else process.env.NEBO_FEED_EDITOR_ENABLED = editorBefore;
});

it('serves shared public comments without an account or exposing the author identity or views', async () => {
  mockQuery.mockImplementation(async (sql: string) => {
    if (sql === NEBO_FEED_COMMUNITY_SCHEMA_SQL) return { rows: [] };
    return { rows: [
      { id: '18', name: 'Sasha', text: 'Yes', created_at: createdAt, total: '106', author_id: '9918' },
      { id: '17', name: 'Alex', text: 'Hello', created_at: createdAt, total: '106' },
    ] };
  });
  const [res, out] = result();
  await comments(req('GET'), res);
  expect(out.status).toHaveBeenCalledWith(200);
  expect(out.json).toHaveBeenCalledWith({ comments: [
    { id: '17', name: 'Alex', text: 'Hello', createdAt },
    { id: '18', name: 'Sasha', text: 'Yes', createdAt },
  ], total: 106 });
  expect(mockUser).not.toHaveBeenCalled();
});

it('uses only the authenticated author and makes a persisted comment available to a second request', async () => {
  const [res, out] = result();
  let stored: { id: string; name: string; text: string; created_at: string } | null = null;
  mockQuery.mockImplementation(async (sql: string, values: string[]) => {
    if (sql.includes('SELECT name FROM users')) return { rows: [{ name: 'Sasha PrivateSurname' }] };
    if (sql.includes('INSERT INTO nebo_feed_comments')) {
      stored = { id: '3', name: values[2], text: values[3], created_at: createdAt };
      return { rows: [stored] };
    }
    return { rows: stored ? [{ ...stored, total: '1' }] : [] };
  });
  await comments(req('POST', { postId, name: 'Forged name', text: 'Hello \u2014 there' }), res);
  expect(out.status).toHaveBeenCalledWith(201);
  expect(out.json).toHaveBeenCalledWith({ comment: { id: '3', name: 'Sasha', text: 'Hello - there', createdAt } });
  expect(mockRate).toHaveBeenCalledWith(expect.objectContaining({ key: '44', maxAttempts: 6 }));
  expect(mockQuery).toHaveBeenCalledWith(expect.stringContaining('INSERT INTO nebo_feed_comments'), [postId, '44', 'Sasha', 'Hello - there']);
  const [guestRes, guestOut] = result();
  await comments(req('GET'), guestRes);
  expect(guestOut.json).toHaveBeenCalledWith({ comments: [{ id: '3', name: 'Sasha', text: 'Hello - there', createdAt }], total: 1 });
});

it.each([
  [{ postId, text: 'https://example.test/ spam' }, 422, 'COMMENT_REJECTED'],
  [{ postId, text: '   ' }, 400, 'INVALID_COMMENT'],
  [{ postId: 'unlisted_id', text: 'Hi' }, 404, 'POST_NOT_FOUND'],
])('rejects invalid public writes', async (body, status, error) => {
  const [res, out] = result();
  await comments(req('POST', body), res);
  expect(out.status).toHaveBeenCalledWith(status);
  expect(out.json).toHaveBeenCalledWith({ error });
  expect(mockQuery).not.toHaveBeenCalled();
});

it('blocks guest writes and handles rate limiting using a stable client code', async () => {
  mockUser.mockResolvedValueOnce({ userId: '-1', isGuest: true });
  const [guestRes, guestOut] = result();
  await comments(req('POST', { postId, text: 'Hi' }), guestRes);
  expect(guestOut.status).toHaveBeenCalledWith(403);
  expect(guestOut.json).toHaveBeenCalledWith({ error: 'SIGN_IN_REQUIRED' });
  mockRate.mockRejectedValueOnce(new AdminAuthError(429, 'AUTH_RATE_LIMITED', 'rate'));
  const [res, out] = result();
  await comments(req('POST', { postId, text: 'Hi' }), res);
  expect(out.status).toHaveBeenCalledWith(429);
  expect(out.json).toHaveBeenCalledWith({ error: 'COMMENT_RATE_LIMITED' });
  expect(mockQuery).not.toHaveBeenCalled();
});

it('requires JSON for mutations and validates existence of generated posts', async () => {
  const [relayedForm, formOut] = result();
  await comments(req('POST', { postId, text: 'Hi' }, 'text/plain'), relayedForm);
  expect(formOut.status).toHaveBeenCalledWith(415);
  expect(mockUser).not.toHaveBeenCalled();
  process.env.NEBO_FEED_EDITOR_ENABLED = '1';
  const editorPostId = 'nebo-editor-2026-12-03';
  mockQuery.mockResolvedValueOnce({ rows: [{ ok: true }] });
  const [res, out] = result();
  await comments(req('GET', undefined, 'application/json', editorPostId), res);
  expect(mockQuery).toHaveBeenCalledWith(expect.stringContaining('published_at <= NOW()'), [editorPostId]);
  expect(out.status).toHaveBeenCalledWith(200);
});

it('accepts a view from an authenticated guest and provides no count in the response', async () => {
  mockUser.mockResolvedValueOnce({ userId: '-987645424', isGuest: true });
  const [res, out] = result();
  await views(req('POST', { postId, views: 999 }), res);
  expect(out.status).toHaveBeenCalledWith(204);
  expect(out.end).toHaveBeenCalledWith();
  expect(out.json).not.toHaveBeenCalled();
  expect(mockQuery.mock.calls[0][1][2]).toMatch(/^[a-f0-9]{64}$/);
  expect(mockQuery.mock.calls[0][1]).not.toContain('-987645424');
  expect(mockQuery.mock.calls[0][1]).not.toContain(999);
});

it('deduplicates identity by UTC day and post with one atomic SQL update', async () => {
  const dayOne = new Date('2026-12-03T00:02:00.000Z');
  const dayTwo = new Date('2026-12-04T00:02:00.000Z');
  const alternatePost = 'nebo-news-0002';
  await recordFeedView(postId, '111', dayOne);
  await recordFeedView(postId, '111', dayOne);
  await recordFeedView(postId, '111', dayTwo);
  await recordFeedView(alternatePost, '111', dayOne);
  const attempts = mockQuery.mock.calls.filter(([sql]) => sql.includes('WITH new_view AS'));
  expect(attempts.map(([, keys]) => keys[0])).toEqual(['2026-12-03', '2026-12-03', '2026-12-04', '2026-12-03']);
  expect(attempts[0][1][2]).toBe(attempts[1][1][2]);
  expect(new Set(attempts.map(([, keys]) => keys[2])).size).toBe(3);
  expect(attempts[0][0]).toContain('ON CONFLICT DO NOTHING RETURNING post_id');
  expect(attempts[0][0]).toContain('SELECT post_id, 1 FROM new_view');
  expect(NEBO_FEED_COMMUNITY_SCHEMA_SQL).toContain('PRIMARY KEY (view_day, post_id, viewer_hash)');
});

it('excludes other admins, including a relayed super-admin, and reports views only to the configured owner', async () => {
  mockAdmin.mockResolvedValueOnce({ userId: '9', isOwner: false, role: 'admin' });
  const [notOwner, denied] = result();
  await adminViews(req('GET'), notOwner);
  expect(denied.status).toHaveBeenCalledWith(403);
  expect(mockQuery).not.toHaveBeenCalled();
  mockAdmin.mockResolvedValueOnce({ userId: '99', isOwner: true, role: 'super_admin' });
  const [notRelayOwner, relayDenied] = result();
  await adminViews(req('GET'), notRelayOwner);
  expect(relayDenied.status).toHaveBeenCalledWith(403);
  expect(mockQuery).toHaveBeenCalledWith(expect.stringContaining('account_identities'), ['99', '12345']);

  mockQuery.mockResolvedValueOnce({ rows: [{ post_id: postId, view_count: '4' }] });
  const [res, out] = result();
  await adminViews(req('GET'), res);
  expect(out.status).toHaveBeenCalledWith(200);
  expect(out.setHeader).toHaveBeenCalledWith('Cache-Control', 'private, no-store');
  expect(out.json).toHaveBeenCalledWith({ posts: [{ postId, title: 'Snow', views: 4 }] });
});

it('saves and removes shared feed reactions for both signed-in users and guests', async () => {
  mockUser.mockResolvedValueOnce({ userId: '-505', isGuest: true });
  mockQuery.mockImplementation(async (sql: string) => {
    if (sql.includes('SELECT id FROM users')) return { rows: [{ id: '-505' }] };
    if (sql.includes('GROUP BY emoji')) return { rows: [{ emoji: '🔥', cnt: 3 }, { emoji: '👍', cnt: 1 }] };
    return { rows: [] };
  });
  const [res, out] = result();
  await reactions(req('POST', { postId, emoji: '🔥' }), res);
  expect(out.status).toHaveBeenCalledWith(200);
  expect(out.json).toHaveBeenCalledWith({
    postId,
    reactionCounts: { '🔥': 3, '👍': 1 },
    myReaction: '🔥',
  });
  expect(mockQuery).toHaveBeenCalledWith(
    expect.stringContaining('INSERT INTO nebo_feed_reactions'),
    [postId, '-505', '🔥'],
  );

  // Removing reaction (emoji: null) deletes user's row and returns updated totals
  mockQuery.mockClear();
  mockUser.mockResolvedValueOnce({ userId: '44', isGuest: false });
  mockQuery.mockImplementation(async (sql: string) => {
    if (sql.includes('GROUP BY emoji')) return { rows: [{ emoji: '🔥', cnt: 2 }] };
    return { rows: [] };
  });
  const [clearRes, clearOut] = result();
  await reactions(req('POST', { postId, emoji: null }), clearRes);
  expect(clearOut.status).toHaveBeenCalledWith(200);
  expect(clearOut.json).toHaveBeenCalledWith({
    postId,
    reactionCounts: { '🔥': 2 },
    myReaction: null,
  });
  expect(mockQuery).toHaveBeenCalledWith(
    expect.stringContaining('DELETE FROM nebo_feed_reactions'),
    [postId, '44'],
  );
});

it('rejects invalid feed reaction emojis and summarizes reactions + comments per post', async () => {
  const [badRes, badOut] = result();
  await reactions(req('POST', { postId, emoji: '💀' }), badRes);
  expect(badOut.status).toHaveBeenCalledWith(400);
  expect(badOut.json).toHaveBeenCalledWith({ error: 'INVALID_REACTION' });

  mockQuery.mockImplementation(async (sql: string) => {
    if (sql.includes('FROM nebo_feed_reactions') && sql.includes('GROUP BY post_id, emoji')) {
      return { rows: [{ post_id: postId, emoji: '❤️', cnt: 4 }, { post_id: postId, emoji: '😸', cnt: 2 }] };
    }
    if (sql.includes('FROM nebo_feed_comments') && sql.includes('GROUP BY post_id')) {
      return { rows: [{ post_id: postId, cnt: 7 }] };
    }
    if (sql.includes('FROM nebo_feed_reactions') && sql.includes('WHERE user_id = $1')) {
      return { rows: [{ post_id: postId, emoji: '❤️' }] };
    }
    return { rows: [] };
  });
  const summary = await loadFeedCommunitySummary([postId, 'nebo-news-0002'], '44');
  expect(summary.get(postId)).toEqual({
    reactionCounts: { '❤️': 4, '😸': 2 },
    myReaction: '❤️',
    commentCount: 7,
  });
  expect(summary.get('nebo-news-0002')).toEqual({
    reactionCounts: {},
    myReaction: null,
    commentCount: 0,
  });
  expect(NEBO_FEED_COMMUNITY_SCHEMA_SQL).toContain('CREATE TABLE IF NOT EXISTS nebo_feed_reactions');
  expect(NEBO_FEED_COMMUNITY_SCHEMA_SQL).toContain('PRIMARY KEY (post_id, user_id)');
});
