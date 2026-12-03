import handler from '../pages/api/app/feed';
import { getPool } from '../lib/db';
import { createLunaStructuredResponse } from '../lib/openaiResponses';
import { getNeboEditorSlot, parseNeboEditorCopy, publishNeboEditorPost } from '../lib/neboFeedEditor';

jest.mock('../lib/db', () => ({ getPool: jest.fn() }));
jest.mock('../lib/openaiResponses', () => ({ createLunaStructuredResponse: jest.fn() }));
jest.mock('../lib/auth/appAuth', () => ({ requireAppUser: jest.fn(async () => null) }));
const writer = createLunaStructuredResponse as jest.Mock;
const now = new Date('2026-12-03T14:05:00Z');
const opt = process.env.NEBO_FEED_EDITOR_ENABLED;
afterEach(() => {
  if (opt === undefined) delete process.env.NEBO_FEED_EDITOR_ENABLED;
  else process.env.NEBO_FEED_EDITOR_ENABLED = opt;
  jest.clearAllMocks();
});

test('uses the 17:00 Moscow slot and rejects questionable or malformed output', () => {
  expect(getNeboEditorSlot(now)).toEqual({ dateKey: '2026-12-03', due: true });
  expect(getNeboEditorSlot(new Date('2026-12-03T13:59:00Z')).due).toBe(false);
  expect(() => parseNeboEditorCopy(JSON.stringify({ title: 'Title', question: 'Does everyone prefer 7 new things?' }))).toThrow();
  expect(parseNeboEditorCopy(JSON.stringify({ title: 'Title \u2014 sky', question: 'What did you notice first in the night sky?' })).title).toBe('Title, sky');
});

test('flag off never touches DB or model', async () => {
  delete process.env.NEBO_FEED_EDITOR_ENABLED;
  expect(await publishNeboEditorPost(now)).toBe('disabled');
  expect(getPool).not.toHaveBeenCalled();
  expect(writer).not.toHaveBeenCalled();
});

test('publishes once and exposes the stored editorial post through the same guest feed GET', async () => {
  process.env.NEBO_FEED_EDITOR_ENABLED = '1';
  const date = new Date();
  const slot = getNeboEditorSlot(date);
  const day = slot.due ? slot.dateKey : new Date(date.getTime() - 86400000 + 10800000).toISOString().slice(0, 10);
  const runAt = new Date(day + 'T17:00:00+03:00');
  let saved: unknown;
  const query = jest.fn(async (sql: string, values?: unknown[]) => {
    if (sql.includes('pg_try_advisory_xact_lock')) return { rows: [{ acquired: true }] };
    if (sql.includes('SELECT 1 FROM nebo_feed_editor_posts')) return { rowCount: saved ? 1 : 0 };
    if (sql.startsWith('INSERT INTO')) saved = values?.[2];
    if (sql.includes('SELECT payload')) return { rows: [{ payload: saved }] };
    return { rows: [], rowCount: 0 };
  });
  const release = jest.fn();
  (getPool as jest.Mock).mockReturnValue({ query, connect: async () => ({ query, release }) });
  writer.mockResolvedValue({ content: JSON.stringify({ title: 'Look up', question: 'What did you notice first in the night sky?' }) });
  expect(await publishNeboEditorPost(runAt)).toBe('published');
  expect(await publishNeboEditorPost(runAt)).toBe('already_published');
  expect(writer).toHaveBeenCalledTimes(1);
  const res = { setHeader: jest.fn(), status: jest.fn().mockReturnThis(), json: jest.fn() };
  await handler({ method: 'GET', query: {} } as never, res as never);
  const posts = res.json.mock.calls[0][0].posts;
  expect(posts).toContainEqual(expect.objectContaining({ id: 'nebo-editor-' + day, title: 'Look up', kind: 'editorial' }));
});
