let started = false;

/** Check the configured Render app from the same host that issues generation jobs. */
export function startRenderBridgeHealth() {
  if (started || process.env.NODE_ENV !== 'production' || process.env.NEXT_PHASE === 'phase-production-build') return;
  if (process.env.OPENAI_RELAY_DIRECT === '1') return;
  const relay = process.env.NEBO_TELEGRAM_RELAY_URL?.trim() || '';
  if (!/^https:\/\/[a-z0-9-]+\.onrender\.com\/api\/internal\/telegram\/?$/.test(relay)) return;
  const health = new URL('/api/health', relay);
  started = true;
  let previous: boolean | undefined;
  async function check() {
    let ok = false;
    try {
      const result = await fetch(health, {
        method: 'GET', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(85_000),
      });
      ok = result.ok && (await result.json()).ok === true;
    } catch { /* The next check is independent of the outbox and AI scheduler. */ }
    if (previous !== ok) {
      console.info('[render-bridge] health check', ok ? 'ok' : 'failed');
      previous = ok;
    }
  }
  void check();
  setInterval(check, 10 * 60_000).unref();
}
