import { createCipheriv, createHmac, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { TELEGRAM_RESPONSE_FAILED } from './telegramDirect';
import type { NextApiRequest, NextApiResponse } from 'next';
import { telegramApiRequest, useTelegramRelay } from './telegramRelay';

// Only the current handoff lives in memory. The existing outbox owns retries and delivery.
type Pending = { finish: (reply: Response) => void; packet: string };
type Bridge = { waiting?: (replace?: boolean) => void; jobs: Map<string, Pending>; lastPoll?: number };
const state = globalThis as typeof globalThis & { __neboLoginRelay?: Bridge };
const bridge: Bridge = state.__neboLoginRelay ??= { jobs: new Map() };

function key(purpose: string) {
  return createHmac('sha256', process.env.OPENAI_API_KEY!.trim()).update('nebo-login-v1:' + purpose).digest();
}

function seal(job: object): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key('packet'), iv);
  const data = Buffer.concat([cipher.update(JSON.stringify(job), 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString('base64');
}

export async function loginTelegramRequest(token: string, method: 'sendMessage' | 'getMe', payload: unknown) {
  if (!useTelegramRelay()) return telegramApiRequest(token, method, payload, { signal: AbortSignal.timeout(8_000) });
  if (!bridge.lastPoll || Date.now() - bridge.lastPoll > 35_000) {
    // The relay can have handed a message to Telegram even if its reply is lost.
    // Treat that outcome as unknown so the outbox does not send a duplicate.
    try {
      const response = await telegramApiRequest(token, method, payload, { signal: AbortSignal.timeout(25_000) });
      if (method === 'sendMessage' && response.status >= 500) throw new Error(TELEGRAM_RESPONSE_FAILED);
      return response;
    } catch (error) {
      if (method === 'sendMessage') throw new Error(TELEGRAM_RESPONSE_FAILED);
      throw error;
    }
  }
  const id = randomUUID();
  const packet = seal({ id, token, method, payload, until: Date.now() + 10_000 });
  return new Promise<Response>((resolve, reject) => {
    // Once handed to Railway never race a second send against a lost acknowledgement.
    const timer = setTimeout(() => {
      bridge.jobs.delete(id);
      reject(new Error('LOGIN_RELAY_TIMEOUT'));
    }, 13_000);
    bridge.jobs.set(id, {
      packet,
      finish(reply) {
        if (this.packet) return;
        clearTimeout(timer);
        bridge.jobs.delete(id);
        resolve(reply);
      },
    });
    bridge.waiting?.();
  });
}

export async function pollLoginRelay(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'no-store');
  const auth = Buffer.from(req.headers.authorization || '');
  const expected = useTelegramRelay() ? Buffer.from('Bearer ' + key('poll').toString('hex')) : null;
  if (req.method !== 'POST' || !expected || auth.length !== expected.length || !timingSafeEqual(auth, expected)) {
    return res.status(404).end();
  }
  bridge.lastPoll = Date.now();
  const ack = req.body;
  if (typeof ack?.id === 'string') {
    const status = Number.isInteger(ack.status) && ack.status >= 400 && ack.status <= 599 ? ack.status : 502;
    const reply = ack.status === 200 && ack.ok === true
      ? Response.json({ ok: true, result: { message_id: ack.messageId } })
      : Response.json({ ok: false, parameters: { retry_after: ack.retryAfter } }, { status });
    bridge.jobs.get(ack.id)?.finish(reply);
  }
  // Railway holds one request open. A replacement poll releases the old one.
  bridge.waiting?.(true);
  await new Promise<void>((resolve) => {
    const close = () => {
      clearTimeout(timer);
      if (bridge.waiting === respond) bridge.waiting = undefined;
      res.off('close', close);
      resolve();
    };
    const idle = () => { close(); res.status(204).end(); };
    const respond = (replace = false) => {
      if (replace) return idle();
      for (const job of bridge.jobs.values()) {
        if (!job.packet) continue;
        const packet = job.packet;
        job.packet = '';
        close();
        res.status(200).json({ packet });
        return;
      }
    };
    const timer = setTimeout(idle, 18_000);
    res.once('close', close);
    bridge.waiting = respond;
    respond();
  });
}
