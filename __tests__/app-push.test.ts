jest.mock('../lib/db', () => ({ getPool: jest.fn() }));

import { getPool } from '../lib/db';
import { isAppPushToken, readAppPushInbox, registerAppPushDevice, validateAppPushDraft } from '../lib/appPush';

const now = new Date('2026-10-02T09:00:00Z');
const base = { title: 'Доброе утро!', body: 'Новый выпуск уже в приложении.', route: 'horoscope', audience: 'all' };

describe('admin app push draft', () => {
  it('accepts a broadcast and defaults to now with a 48h lifetime', () => {
    const draft = validateAppPushDraft(base, now);
    expect(draft).toMatchObject({ title: 'Доброе утро!', route: 'horoscope', audience: 'all', target: null });
    if (typeof draft === 'string') throw new Error(draft);
    expect(draft.sendAt.getTime()).toBe(now.getTime());
    expect(draft.expiresAt.getTime() - draft.sendAt.getTime()).toBe(48 * 3_600_000);
  });

  it('collapses whitespace and enforces native text limits', () => {
    expect(validateAppPushDraft({ ...base, title: '  Привет \n мир  ' }, now)).toMatchObject({ title: 'Привет мир' });
    expect(validateAppPushDraft({ ...base, body: 'А\u0007Б\u0080' }, now)).toMatchObject({ body: 'А Б' });
    expect(typeof validateAppPushDraft({ ...base, title: 'x'.repeat(71) }, now)).toBe('string');
    expect(typeof validateAppPushDraft({ ...base, body: 'x'.repeat(241) }, now)).toBe('string');
    expect(typeof validateAppPushDraft({ ...base, body: '   ' }, now)).toBe('string');
  });

  it('validates the screen and the audience target', () => {
    expect(typeof validateAppPushDraft({ ...base, route: 'https://evil.example' }, now)).toBe('string');
    expect(typeof validateAppPushDraft({ ...base, audience: 'user', target: 'abc' }, now)).toBe('string');
    expect(validateAppPushDraft({ ...base, audience: 'user', target: ' 12345 ' }, now)).toMatchObject({ target: '12345' });
    expect(typeof validateAppPushDraft({ ...base, audience: 'sign', target: 'Ophiuchus' }, now)).toBe('string');
    expect(validateAppPushDraft({ ...base, audience: 'sign', target: 'Pisces' }, now)).toMatchObject({ target: 'Pisces' });
  });

  it('schedules within 30 days only', () => {
    const later = new Date(now.getTime() + 3 * 3_600_000).toISOString();
    expect(validateAppPushDraft({ ...base, sendAt: later }, now)).toMatchObject({ sendAt: new Date(later) });
    expect(typeof validateAppPushDraft({ ...base, sendAt: new Date(now.getTime() + 31 * 86_400_000).toISOString() }, now)).toBe('string');
    expect(typeof validateAppPushDraft({ ...base, ttlHours: 0 }, now)).toBe('string');
  });

  it('accepts only 48-hex device tokens', () => {
    expect(isAppPushToken('a'.repeat(48))).toBe(true);
    expect(isAppPushToken('A'.repeat(48))).toBe(false);
    expect(isAppPushToken("' OR 1=1 --")).toBe(false);
  });
});

describe('Android inbox compatibility', () => {
  const device = { user_id: '12', sign: null, start_cursor: 4, created_at: now };
  const message = { id: '5', title: 'Оля', body: 'Привет!', route: 'today', created_by: 'friend:8' };

  it('returns a scheduled lower ID and acknowledges only IDs included by the new client', async () => {
    const query = jest.fn().mockImplementation(async (statement: string) => ({
      rows: statement.startsWith('UPDATE') ? [device] : statement.startsWith('SELECT') ? [message] : [],
    }));
    (getPool as jest.Mock).mockReturnValue({ query });
    const token = 'a'.repeat(48);
    expect(await readAppPushInbox(token, 9, [9])).toEqual([{ id: 5, title: 'Оля', body: 'Привет!', route: 'friend:8' }]);
    expect(query).toHaveBeenCalledWith(expect.stringContaining('NOT EXISTS'), [token, '12', '', 4, now]);
    expect(query).toHaveBeenCalledWith(expect.stringContaining('ANY'), [token, '12', '', [9], now, 4]);
    expect(query.mock.calls.filter(([sql]) => sql.includes('INSERT INTO app_push_deliveries'))).toHaveLength(1);
  });

  it('accepts a delayed receipt and recovers only undelivered personal messages before registration', async () => {
    const query = jest.fn(async (sql: string, ..._args: unknown[]) => ({ rows: sql.startsWith('UPDATE') ? [device] : [] }));
    (getPool as jest.Mock).mockReturnValue({ query });
    await readAppPushInbox('a'.repeat(48), 9, [8]);
    const statements = query.mock.calls.map(([sql]) => sql);
    const ack = statements.find((sql) => sql.includes('ANY'));
    expect(ack).toContain('expires_at > $5');
    expect(ack).not.toContain('expires_at > NOW()');
    const read = statements.find((sql) => sql.startsWith('SELECT'));
    expect(read).toContain('expires_at > NOW()');
    expect(read).toContain("m.audience = 'user' AND NOT EXISTS");
    expect(read).toContain('previous.message_id = m.id');
  });

  it('repairs queued texts before Android validates the batch, without splitting emoji', async () => {
    const invalid = { ...message, title: '  Оля\u007f\n привет ', body: 'я'.repeat(239) + ' ' };
    const long = { ...message, id: '6', title: 'я'.repeat(69) + '🎉', created_by: null, route: 'unknown' };
    const query = jest.fn(async (sql: string) => ({
      rows: sql.startsWith('UPDATE') ? [device] : sql.startsWith('SELECT') ? [invalid, long] : [],
    }));
    (getPool as jest.Mock).mockReturnValue({ query });
    expect(await readAppPushInbox('b'.repeat(48), 4, [])).toEqual([
      { id: 5, title: 'Оля привет', body: 'я'.repeat(239), route: 'friend:8' },
      { id: 6, title: 'я'.repeat(69), body: 'Привет!', route: 'today' },
    ]);
  });

  it('normalizes the sign at registration without advancing the device cursor', async () => {
    const query = jest.fn(async () => ({ rows: [device] }));
    (getPool as jest.Mock).mockReturnValue({ query });
    const token = 'c'.repeat(48);
    expect(await registerAppPushDevice({ token, userId: '12', sign: ' leo ', language: 'ru' })).toEqual({ cursor: 4 });
    expect(query).toHaveBeenCalledWith(expect.stringContaining('ON CONFLICT'), [token, '12', 'ru', 'Leo']);
  });

  it('keeps the old cursor and tap route for released APKs', async () => {
    const query = jest.fn().mockImplementation(async (statement: string) => ({
      rows: statement.startsWith('UPDATE') ? [device] : statement.startsWith('SELECT') ? [message] : [],
    }));
    (getPool as jest.Mock).mockReturnValue({ query });
    const token = 'b'.repeat(48);
    expect(await readAppPushInbox(token, 4)).toEqual([{ id: 5, title: 'Оля', body: 'Привет!', route: 'today' }]);
    expect(query).toHaveBeenCalledWith(expect.stringContaining('ORDER BY id ASC'), [4, '12', '']);
    expect(query).toHaveBeenCalledWith(expect.stringContaining('UNNEST'), [['5'], token]);
  });
});
