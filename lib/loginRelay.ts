import { createCipheriv, createHmac, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import https from 'node:https';
import type { TLSSocket } from 'node:tls';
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

const agent = new https.Agent({ keepAlive: true, maxSockets: 2, timeout: 8_000 });

// Return null only when no HTTP request was sent. After end(), even a lost
// response has to go through the normal delivery queue instead of an inline retry.
function directAttempt(path: string, body: string): Promise<Response | null> {
  return new Promise((resolve, reject) => {
    let sent = false;
    const request = https.request({
      hostname: 'api.telegram.org', method: 'POST', path, agent,
      headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(body) },
    }, response => {
      const chunks: Buffer[] = [];
      response.on('data', chunk => chunks.push(chunk));
      response.once('error', () => reject(new Error('TELEGRAM_RESPONSE_FAILED')));
      response.once('end', () => {
        const status = response.statusCode || 502;
        resolve(new Response(Buffer.concat(chunks).toString('utf8'),
          { status: status === 200 || (status >= 400 && status < 600) ? status : 502 }));
      });
    });
    const deadline = setTimeout(() => request.destroy(new Error('CONNECT_TIMEOUT')), 1_800);
    request.once('error', () => {
      clearTimeout(deadline);
      if (sent) reject(new Error('TELEGRAM_RESPONSE_FAILED'));
      else resolve(null);
    });
    request.once('socket', socket => {
      const secure = socket as TLSSocket;
      const send = () => {
        clearTimeout(deadline);
        if (request.destroyed) return;
        if (!secure.authorized) return request.destroy(new Error('TLS_UNAUTHORIZED'));
        sent = true;
        request.setTimeout(5_000, () => request.destroy(new Error('RESPONSE_TIMEOUT')));
        request.end(body);
      };
      if (request.reusedSocket || secure.authorized) send();
      else secure.once('secureConnect', send);
    });
  });
}

export async function loginTelegramRequest(token: string, method: 'sendMessage' | 'getMe', payload: unknown) {
  if (!useTelegramRelay()) return telegramApiRequest(token, method, payload, { signal: AbortSignal.timeout(8_000) });
  if (!bridge.lastPoll || Date.now() - bridge.lastPoll > 35_000) {
    const body = JSON.stringify(payload);
    for (let attempt = 0; attempt < 5; attempt++) {
      const response = await directAttempt(`/bot${token}/${method}`, body);
      if (response) return response;
    }
    throw new Error('LOGIN_CONNECT_FAILED');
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
