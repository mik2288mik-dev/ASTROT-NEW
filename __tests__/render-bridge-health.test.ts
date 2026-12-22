import { startRenderBridgeHealth } from '../lib/renderBridgeHealth';

it('checks only the configured Render origin every ten minutes without credentials or AI generation', async () => {
  const env = process.env;
  jest.useFakeTimers();
  const request = jest.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json({ ok: true }));
  jest.spyOn(console, 'info').mockImplementation(() => {});
  try {
    process.env = { ...env, NODE_ENV: 'production', OPENAI_RELAY_DIRECT: '0' };
    for (const host of ['old.up.railway.app', 'not.onrender.com.example.org', 'user@demo.onrender.com']) {
      process.env.NEBO_TELEGRAM_RELAY_URL = 'https://' + host + '/api/internal/telegram';
      startRenderBridgeHealth();
    }
    expect(request).not.toHaveBeenCalled();
    process.env.NEBO_TELEGRAM_RELAY_URL = 'https://demo.onrender.com/api/internal/telegram';
    startRenderBridgeHealth();
    startRenderBridgeHealth();
    expect(request).toHaveBeenCalledTimes(1);
    expect(String(request.mock.calls[0][0])).toBe('https://demo.onrender.com/api/health');
    expect(request.mock.calls[0][1]?.headers).toBeUndefined();
    await jest.advanceTimersByTimeAsync(600000);
    expect(request).toHaveBeenCalledTimes(2);
  } finally {
    process.env = env;
    jest.clearAllTimers();
    jest.useRealTimers();
    jest.restoreAllMocks();
  }
});
