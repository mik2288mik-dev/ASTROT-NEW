import https from 'node:https';
import type { TLSSocket } from 'node:tls';

const agent = new https.Agent({ keepAlive: true, maxSockets: 2, timeout: 8_000 });
export const TELEGRAM_RESPONSE_FAILED = 'TELEGRAM_RESPONSE_FAILED';
export const TELEGRAM_CONNECT_FAILED = 'TELEGRAM_CONNECT_FAILED';

// A null response means request.end() was never called, so a connection retry
// is safe. Once the payload is handed to Node, delivery is potentially complete
// even if Telegram's acknowledgement is lost. Never retry that case here.
function directAttempt(path: string, body: string, signal?: AbortSignal): Promise<Response | null> {
  if (signal?.aborted) return Promise.resolve(null);
  return new Promise((resolve, reject) => {
    let handedOff = false;
    const request = https.request({
      hostname: 'api.telegram.org', method: 'POST', path, agent,
      headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(body) },
    }, response => {
      const chunks: Buffer[] = [];
      const lost = () => reject(new Error(TELEGRAM_RESPONSE_FAILED));
      response.on('data', chunk => chunks.push(chunk));
      response.once('error', lost);
      response.once('aborted', lost);
      response.once('end', () => {
        const status = response.statusCode || 502;
        resolve(new Response(status === 204 || status === 304 ? null : Buffer.concat(chunks).toString('utf8'),
          { status: status >= 200 && status < 600 ? status : 502 }));
      });
    });
    const abort = () => request.destroy(new Error('TELEGRAM_REQUEST_ABORTED'));
    const deadline = setTimeout(() => request.destroy(new Error('CONNECT_TIMEOUT')), 1_800);
    signal?.addEventListener('abort', abort, { once: true });
    request.once('close', () => signal?.removeEventListener('abort', abort));
    request.once('error', () => {
      clearTimeout(deadline);
      signal?.removeEventListener('abort', abort);
      if (handedOff) reject(new Error(TELEGRAM_RESPONSE_FAILED));
      else resolve(null);
    });
    request.once('socket', socket => {
      const secure = socket as TLSSocket;
      const send = () => {
        clearTimeout(deadline);
        if (request.destroyed) return;
        if (!secure.authorized) return request.destroy(new Error('TLS_UNAUTHORIZED'));
        handedOff = true;
        request.setTimeout(5_000, () => request.destroy(new Error('RESPONSE_TIMEOUT')));
        request.end(body);
      };
      if (request.reusedSocket || secure.authorized) send();
      else secure.once('secureConnect', send);
    });
  });
}

export async function directTelegramApiRequest(
  token: string,
  method: string,
  payload?: unknown,
  signal?: AbortSignal,
): Promise<Response> {
  const path = `/bot${token}/${method}`;
  const body = JSON.stringify(payload ?? {});
  for (let attempt = 0; attempt < 5 && !signal?.aborted; attempt++) {
    const response = await directAttempt(path, body, signal);
    if (response) return response;
  }
  throw new Error(TELEGRAM_CONNECT_FAILED);
}
