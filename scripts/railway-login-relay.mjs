// Runs alongside the existing Railway function. The Timeweb outbox owns all retries.
import { createDecipheriv, createHmac } from 'node:crypto';

async function receiveVisits() {
  const secret = process.env.OPENAI_API_KEY?.trim();
  if (!secret) return;
  const key = purpose => createHmac('sha256', secret).update('nebo-login-v1:' + purpose).digest();
  const authorization = 'Bearer ' + key('poll').toString('hex');
  const packetKey = key('packet');
  let ack = {};
  for (;;) {
    try {
      const result = await fetch('https://api.tvoi-goroskop.ru/api/internal/login-relay', {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(25000),
        headers: { authorization, 'content-type': 'application/json' }, body: JSON.stringify(ack),
      });
      if (result.status === 204) { ack = {}; continue; }
      if (result.status !== 200) throw new Error('Poll unavailable');
      const data = Buffer.from((await result.json()).packet, 'base64');
      const decipher = createDecipheriv('aes-256-gcm', packetKey, data.subarray(0, 12));
      decipher.setAuthTag(data.subarray(12, 28));
      const job = JSON.parse(Buffer.concat([decipher.update(data.subarray(28)), decipher.final()]).toString());
      if (job.id === ack.id) continue;
      if (!Number.isFinite(job.until) || job.until <= Date.now() ||
          !['sendMessage', 'getMe'].includes(job.method) || !/^\d+:[\w-]{20,}$/.test(job.token)) {
        throw new Error('Invalid job');
      }
      ack = { id: job.id, status: 502 };
      const response = await fetch('https://api.telegram.org/bot' + job.token + '/' + job.method, {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(7000),
        headers: { 'content-type': 'application/json' }, body: JSON.stringify(job.payload),
      });
      const reply = await response.json();
      ack = { id: job.id, status: response.status, ok: reply.ok === true,
        messageId: reply.result?.message_id, retryAfter: reply.parameters?.retry_after };
    } catch {
      // Keep the receipt on a lost connection. Never log the token, chat or message.
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }
}

void receiveVisits();
