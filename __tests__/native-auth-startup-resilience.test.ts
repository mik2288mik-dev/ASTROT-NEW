const mockApiFetch = jest.fn();
const mockPersistNativeSessionResponse = jest.fn();
const mockIsNativeAppRuntime = jest.fn();
const mockIsNativeAndroidRuntime = jest.fn();
const mockSetAuthSessionMode = jest.fn();
const mockNativeSignIn = jest.fn();
const mockGoogleConfiguration = jest.fn();

jest.mock('../services/apiClient', () => ({
  apiFetch: mockApiFetch,
  persistNativeSessionResponse: mockPersistNativeSessionResponse,
}));

jest.mock('../services/nativeRuntime', () => ({
  isNativeAppRuntime: mockIsNativeAppRuntime,
  isNativeAndroidRuntime: mockIsNativeAndroidRuntime,
}));

jest.mock('../services/authSessionIntent', () => ({
  getRawTelegramInitData: jest.fn(),
  setAuthSessionMode: mockSetAuthSessionMode,
}));

jest.mock('../services/nativeIdentityAuthBridge', () => ({
  nativeIdentityAuth: {
    signIn: mockNativeSignIn,
    getGoogleSignInConfiguration: mockGoogleConfiguration,
    clearCredentialState: jest.fn(),
  },
}));

import {
  authenticateWithProvider,
  getAccountAuthCapabilities,
  getInstalledPlayRegionMode,
  getLocalAccountAuthCapabilities,
} from '../services/accountAuthService';

function setNodeEnv(value: string): void {
  Object.defineProperty(process.env, 'NODE_ENV', {
    configurable: true,
    enumerable: true,
    value,
    writable: true,
  });
}

describe('native auth startup resilience', () => {
  const originalChannel = process.env.NEXT_PUBLIC_DISTRIBUTION_CHANNEL;
  const originalNodeEnv = process.env.NODE_ENV;
  const originalPlayFeature = process.env.NEXT_PUBLIC_PLAY_GOOGLE_IDENTITY_ENABLED;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.NEXT_PUBLIC_DISTRIBUTION_CHANNEL = 'development';
    delete process.env.NEXT_PUBLIC_PLAY_GOOGLE_IDENTITY_ENABLED;
    mockIsNativeAppRuntime.mockReturnValue(true);
    mockIsNativeAndroidRuntime.mockReturnValue(true);
    mockPersistNativeSessionResponse.mockResolvedValue(undefined);
  });

  afterAll(() => {
    if (originalChannel === undefined) delete process.env.NEXT_PUBLIC_DISTRIBUTION_CHANNEL;
    else process.env.NEXT_PUBLIC_DISTRIBUTION_CHANNEL = originalChannel;
    setNodeEnv(originalNodeEnv);
    if (originalPlayFeature === undefined) delete process.env.NEXT_PUBLIC_PLAY_GOOGLE_IDENTITY_ENABLED;
    else process.env.NEXT_PUBLIC_PLAY_GOOGLE_IDENTITY_ENABLED = originalPlayFeature;
  });

  it('keeps compiled Android Yandex/VK visible while loading remote email capabilities', async () => {
    mockApiFetch.mockResolvedValue(new Response(JSON.stringify({
      yandex: true,
      vk: true,
      emailDelivery: true,
      emailPassword: true,
    }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
    expect(getLocalAccountAuthCapabilities()).toMatchObject({ yandex: true, vk: true });

    await expect(getAccountAuthCapabilities()).resolves.toMatchObject({
      yandex: true,
      vk: true,
      emailDelivery: true,
      emailPassword: true,
    });

    expect(mockApiFetch).toHaveBeenCalledWith(
      '/api/auth/capabilities?runtime=native&channel=development',
      expect.objectContaining({ headers: expect.objectContaining({ 'X-Nebo-Trace-Id': expect.any(String) }) }),
      8_000,
    );
  });

  it('keeps Yandex sign-in usable when an old Android bundle has no channel', async () => {
    setNodeEnv('production');
    delete process.env.NEXT_PUBLIC_DISTRIBUTION_CHANNEL;
    mockNativeSignIn.mockResolvedValue({ accessToken: 'provider-token' });
    mockApiFetch
      .mockResolvedValueOnce(new Response(JSON.stringify({
        challengeId: 'challenge-id',
        provider: 'yandex',
        config: { clientId: 'android-client-id' },
      }), { status: 200, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        profile: { id: '42', isGuest: false },
        token: 'app-session-token',
      }), { status: 200, headers: { 'Content-Type': 'application/json' } }));

    await expect(authenticateWithProvider('yandex')).resolves.toMatchObject({ id: '42' });

    const startHeaders = mockApiFetch.mock.calls[0]?.[1]?.headers as Record<string, string>;
    const completeHeaders = mockApiFetch.mock.calls[1]?.[1]?.headers as Record<string, string>;
    const nativeLaunch = mockNativeSignIn.mock.calls[0]?.[0];
    expect(nativeLaunch.traceId).toBe(startHeaders['X-Nebo-Trace-Id']);
    expect(completeHeaders['X-Nebo-Trace-Id']).toBe(startHeaders['X-Nebo-Trace-Id']);
    expect(nativeLaunch).not.toHaveProperty('challengeId');

    expect(mockApiFetch).toHaveBeenNthCalledWith(
      1,
      '/api/auth/provider/yandex/start',
      expect.objectContaining({ method: 'POST' }),
      10_000,
    );
  });

  it('shows Google only after matching the configured Play native bridge to the server', async () => {
    process.env.NEXT_PUBLIC_DISTRIBUTION_CHANNEL = 'google_play';
    process.env.NEXT_PUBLIC_PLAY_GOOGLE_IDENTITY_ENABLED = '1';
    const webClientId = 'play-test.apps.googleusercontent.com';
    const availability = () => new Response(JSON.stringify({ google: true, googleWebClientId: webClientId }));
    expect(getLocalAccountAuthCapabilities()?.google).toBe(false);
    mockGoogleConfiguration.mockResolvedValue({ webClientId });
    mockApiFetch.mockResolvedValueOnce(availability());
    await expect(getInstalledPlayRegionMode()).resolves.toBe('international');
    await expect(getAccountAuthCapabilities()).resolves.toMatchObject({ google: true, vk: false, yandex: false });
    expect(mockApiFetch.mock.calls[0][0]).toContain('&nativeGoogle=available');
    mockGoogleConfiguration.mockResolvedValue({});
    mockApiFetch.mockResolvedValueOnce(availability());
    await expect(getInstalledPlayRegionMode()).resolves.toBe('ru');
    await expect(getAccountAuthCapabilities()).resolves.toMatchObject({ google: false, vk: true, yandex: true });
    expect(mockApiFetch.mock.calls[1][0]).not.toContain('nativeGoogle=');
    await expect(authenticateWithProvider('google')).rejects.toThrow('AUTH_PROVIDER_NOT_AVAILABLE_IN_CHANNEL');
    expect(mockNativeSignIn).not.toHaveBeenCalled();
    mockGoogleConfiguration.mockResolvedValue({ webClientId: 'different.apps.googleusercontent.com' });
    mockApiFetch.mockResolvedValueOnce(availability());
    await expect(getAccountAuthCapabilities()).resolves.toMatchObject({ google: false });

    process.env.NEXT_PUBLIC_DISTRIBUTION_CHANNEL = 'rustore';
    mockGoogleConfiguration.mockClear();
    mockApiFetch.mockResolvedValueOnce(availability());
    await expect(getAccountAuthCapabilities()).resolves.toMatchObject({ google: false });
    await expect(authenticateWithProvider('google')).rejects.toThrow('AUTH_PROVIDER_NOT_AVAILABLE_IN_CHANNEL');
    expect(mockGoogleConfiguration).not.toHaveBeenCalled();
    expect(mockNativeSignIn).not.toHaveBeenCalled();
  });

  it('starts the native account chooser from Play, completes proof, and persists the NEBO session', async () => {
    process.env.NEXT_PUBLIC_DISTRIBUTION_CHANNEL = 'google_play';
    process.env.NEXT_PUBLIC_PLAY_GOOGLE_IDENTITY_ENABLED = '1';
    const webClientId = 'play-test.apps.googleusercontent.com';
    mockGoogleConfiguration.mockResolvedValue({ webClientId });
    mockNativeSignIn.mockResolvedValue({ idToken: 'signed-google-proof' });
    mockApiFetch.mockResolvedValueOnce(new Response(JSON.stringify({
      challengeId: 'first-play-challenge', provider: 'google', config: { webClientId, nonce: 'test-nonce' },
    }))).mockResolvedValueOnce(new Response(JSON.stringify({
      profile: { id: 'existing-nebo-account' }, accessToken: 'nebo-session', refreshToken: 'refresh-session',
    })));
    await expect(authenticateWithProvider('google')).resolves.toMatchObject({ id: 'existing-nebo-account' });
    expect(mockNativeSignIn).toHaveBeenCalledWith(expect.objectContaining({ provider: 'google', clientId: webClientId, nonce: 'test-nonce' }));
    expect(mockApiFetch).toHaveBeenNthCalledWith(2, '/api/auth/provider/google/complete', expect.objectContaining({
      body: expect.stringContaining('signed-google-proof'),
    }), 20_000);
    expect(mockPersistNativeSessionResponse).toHaveBeenCalledWith(expect.objectContaining({ accessToken: 'nebo-session' }));
    expect(mockSetAuthSessionMode).toHaveBeenCalledWith('account');
  });

  it('does not advertise or start Google in a default Google Play build', async () => {
    process.env.NEXT_PUBLIC_DISTRIBUTION_CHANNEL = 'google_play';
    mockGoogleConfiguration.mockResolvedValue({ webClientId: 'play-test.apps.googleusercontent.com' });
    mockApiFetch.mockResolvedValueOnce(new Response(JSON.stringify({ google: true, googleWebClientId: 'play-test.apps.googleusercontent.com' })));
    await expect(getAccountAuthCapabilities()).resolves.toMatchObject({ google: false });
    await expect(authenticateWithProvider('google')).rejects.toThrow('AUTH_PROVIDER_NOT_AVAILABLE_IN_CHANNEL');
    expect(mockGoogleConfiguration).not.toHaveBeenCalled();
    expect(mockNativeSignIn).not.toHaveBeenCalled();
  });

  it('retains remote discovery for browser OAuth and email configuration', async () => {
    mockIsNativeAppRuntime.mockReturnValue(false);
    mockIsNativeAndroidRuntime.mockReturnValue(false);
    mockApiFetch.mockResolvedValue(new Response(JSON.stringify({
      yandex: true,
      vk: true,
      emailDelivery: true,
      emailPassword: true,
    }), { status: 200, headers: { 'Content-Type': 'application/json' } }));

    await expect(getAccountAuthCapabilities()).resolves.toMatchObject({
      yandex: true,
      vk: true,
      emailDelivery: true,
      emailPassword: true,
    });

    expect(mockApiFetch).toHaveBeenCalledWith(
      '/api/auth/capabilities?runtime=browser&channel=development',
      expect.objectContaining({ headers: expect.objectContaining({ 'X-Nebo-Trace-Id': expect.any(String) }) }),
      8_000,
    );
  });
});
