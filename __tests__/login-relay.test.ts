import { createDecipheriv, createHmac } from 'node:crypto';
import { EventEmitter } from 'node:events';
import { loginTelegramRequest, pollLoginRelay } from '../lib/loginRelay';

const original = process.env;
const key = (scope: string) => createHmac('sha256', 'test').update('nebo-login-v1:' + scope).digest();
function poll(body = {}, credential = key('poll').toString('hex')) {
  const res = Object.assign(new EventEmitter(), {
    setHeader: jest.fn(), status: jest.fn().mockReturnThis(), end: jest.fn(), json: jest.fn(),
  });
  const req = { method: 'POST', headers: { authorization: 'Bearer ' + credential }, body };
  const done = pollLoginRelay(req as any, res as any);
  return { res, done };
}

beforeEach(() => {
  jest.useFakeTimers();
  process.env = { ...original, OPENAI_API_KEY: 'test', OPENAI_RELAY_DIRECT: '0',
    NEBO_TELEGRAM_RELAY_URL: 'https://relay.example.test/api/internal/telegram' };
});
afterEach(() => {
  process.env = original;
  jest.useRealTimers();
  jest.restoreAllMocks();
});

it('rejects unauthorized polling', async () => {
  const { res, done } = poll({}, 'bad');
  await done;
  expect(res.status).toHaveBeenCalledWith(404);
});

it('encrypts the login and waits for the matching Telegram response', async () => {
  const first = poll();
  const reply = loginTelegramRequest('secret-token', 'sendMessage', { text: 'private' });
  await first.done;
  const { packet } = first.res.json.mock.calls[0][0];
  const bytes = Buffer.from(packet, 'base64');
  const decipher = createDecipheriv('aes-256-gcm', key('packet'), bytes.subarray(0, 12));
  decipher.setAuthTag(bytes.subarray(12, 28));
  const job = JSON.parse(Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]).toString());
  expect(job).toMatchObject({ token: 'secret-token', method: 'sendMessage', payload: { text: 'private' } });
  const stale = poll({ id: 'wrong', ok: true, status: 200, messageId: 7 });
  const next = poll({ id: job.id, ok: true, status: 200, messageId: 8 });
  await stale.done;
  expect(stale.res.json).not.toHaveBeenCalled();
  expect(await (await reply).json()).toEqual({ ok: true, result: { message_id: 8 } });
  next.res.emit('close');
  await next.done;
});

it('does not send twice if Railway disconnects after taking the job', async () => {
  const forward = jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('unexpected forward'));
  const first = poll();
  const reply = loginTelegramRequest('test', 'sendMessage', {});
  await first.done;
  jest.advanceTimersByTime(13_001);
  await expect(reply).rejects.toThrow('LOGIN_RELAY_TIMEOUT');
  const next = poll();
  jest.advanceTimersByTime(18_001);
  await next.done;
  expect(next.res.status).toHaveBeenCalledWith(204);
  expect(forward).not.toHaveBeenCalled();
});

it('contacts Telegram directly if the Railway service is offline', async () => {
  const forward = jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ ok: true }));
  jest.advanceTimersByTime(60_000);
  await loginTelegramRequest('test', 'getMe', {});
  expect(forward).toHaveBeenCalledTimes(1);
  expect(forward).toHaveBeenCalledWith('https://api.telegram.org/bottest/getMe',
    expect.objectContaining({ method: 'POST', redirect: 'error' }));
});
