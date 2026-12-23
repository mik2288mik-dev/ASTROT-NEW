import { createDecipheriv, createHmac } from 'node:crypto';
import { EventEmitter } from 'node:events';
import https from 'node:https';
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

function mockTelegram(failures: number, loseReply = false) {
  const write = jest.fn();
  const connect = jest.spyOn(https, 'request').mockImplementation(((_options: unknown, handler: Function) => {
    const request = Object.assign(new EventEmitter(), {
      setTimeout: jest.fn(),
      destroy: (error: Error) => request.emit('error', error),
      end: (body: string) => {
        write(body);
        if (loseReply) return request.emit('error', new Error('dropped'));
        const reply = Object.assign(new EventEmitter(), { statusCode: 200 });
        handler(reply);
        reply.emit('data', Buffer.from('{"ok":true}'));
        reply.emit('end');
      },
    });
    void Promise.resolve().then(() => {
      if (failures-- > 0) request.emit('error', new Error('connect failed'));
      else request.emit('socket', Object.assign(new EventEmitter(), { authorized: true }));
    });
    return request;
  }) as any);
  jest.advanceTimersByTime(60_000);
  return { write, connect };
}

it('retries failed connections but writes the login just once', async () => {
  process.env.NEBO_TELEGRAM_DIRECT = '1';
  const { write, connect } = mockTelegram(3);
  const response = await loginTelegramRequest('test', 'sendMessage', { text: 'login' });
  expect(response.ok).toBe(true);
  expect(connect).toHaveBeenCalledTimes(4);
  expect(write).toHaveBeenCalledTimes(1);
  expect(write).toHaveBeenCalledWith('{"text":"login"}');
});

it('never retries inline after handing the message to Telegram', async () => {
  process.env.NEBO_TELEGRAM_DIRECT = '1';
  const { write, connect } = mockTelegram(0, true);
  await expect(loginTelegramRequest('test', 'sendMessage', {})).rejects.toThrow('TELEGRAM_RESPONSE_FAILED');
  expect(connect).toHaveBeenCalledTimes(1);
  expect(write).toHaveBeenCalledTimes(1);
});

it('distinguishes a completely offline connection from a lost reply', async () => {
  process.env.NEBO_TELEGRAM_DIRECT = '1';
  const { write, connect } = mockTelegram(10);
  await expect(loginTelegramRequest('test', 'getMe', {})).rejects.toThrow('TELEGRAM_CONNECT_FAILED');
  expect(connect).toHaveBeenCalledTimes(5);
  expect(write).not.toHaveBeenCalled();
});

it('sends a visit through the configured relay when the polling connection is absent', async () => {
  const state = (globalThis as any).__neboLoginRelay;
  state.lastPoll = 0;
  const fetch = jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ ok: true }));
  const response = await loginTelegramRequest('test', 'sendMessage', { text: 'login' });
  expect(response.ok).toBe(true);
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(fetch.mock.calls[0][0]).toBe(process.env.NEBO_TELEGRAM_RELAY_URL);
});

it('does not retry a visit when the relay response is ambiguous', async () => {
  const state = (globalThis as any).__neboLoginRelay;
  state.lastPoll = 0;
  const fetch = jest.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 502 }));
  await expect(loginTelegramRequest('test', 'sendMessage', {})).rejects.toThrow('TELEGRAM_RESPONSE_FAILED');
  expect(fetch).toHaveBeenCalledTimes(1);
});

it('uses the direct Bot API for non-login requests when opted in, even with a stale relay', async () => {
  const { telegramApiRequest, useTelegramRelay } = await import('../lib/telegramRelay');
  process.env.NEBO_TELEGRAM_DIRECT = '1';
  const fetch = jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('stale relay'));
  const { write, connect } = mockTelegram(2);
  const response = await telegramApiRequest('test', 'sendPhoto', { chat_id: 1, photo: 'image' });
  expect(useTelegramRelay()).toBe(false);
  expect(response.ok).toBe(true);
  expect(connect).toHaveBeenCalledTimes(3);
  expect(write).toHaveBeenCalledTimes(1);
  expect(connect.mock.calls[0][0]).toMatchObject({ hostname: 'api.telegram.org', path: '/bottest/sendPhoto' });
  expect(fetch).not.toHaveBeenCalled();
});

it('does not retry or fall back to the relay after a non-login request was handed off', async () => {
  const { telegramApiRequest } = await import('../lib/telegramRelay');
  process.env.NEBO_TELEGRAM_DIRECT = '1';
  const fetch = jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('stale relay'));
  const { write, connect } = mockTelegram(0, true);
  await expect(telegramApiRequest('test', 'sendMessage', {})).rejects.toThrow('TELEGRAM_RESPONSE_FAILED');
  expect(write).toHaveBeenCalledTimes(1);
  expect(connect).toHaveBeenCalledTimes(1);
  expect(fetch).not.toHaveBeenCalled();
});

it('does not open a direct connection when the caller already cancelled', async () => {
  const { telegramApiRequest } = await import('../lib/telegramRelay');
  process.env.NEBO_TELEGRAM_DIRECT = '1';
  const { write, connect } = mockTelegram(0);
  await expect(telegramApiRequest('test', 'getMe', {}, { signal: AbortSignal.abort() }))
    .rejects.toThrow('TELEGRAM_CONNECT_FAILED');
  expect(connect).not.toHaveBeenCalled();
  expect(write).not.toHaveBeenCalled();
});
