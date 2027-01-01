import { CapacitorHttp, type HttpResponse } from '@capacitor/core';
import { diagnosticLog } from '../lib/runtimeDiagnostics';
import { DEVICE_PREFERENCE_KEYS } from '../lib/theme';
import { isAccountAvatarKey } from '../lib/avatar';
import { captureAppTrace, currentTraceScreen, traceGeneration, hasTraceIdentity } from './appTelemetryClient';
import { traceOperation } from '../lib/appTelemetry';
import {
  diagnosticErrorCode,
  formatDiagnosticFields,
  NEBO_TRACE_HEADER,
  normalizeDiagnosticTraceId,
} from '../lib/diagnosticTrace';
import {
  getOrCreateNativeInstallId,
  nativeSessionStore,
  type NativeSessionBundle,
  type StoredNativeSession,
} from './nativeSessionStore';
import { assertNativeNetworkAvailable } from './nativeNetwork';
import { isNativeAndroidRuntime, isNativeAppRuntime as hasNativeAppRuntime } from './nativeRuntime';
import { CLIENT_RUNTIME_HEADER } from '../lib/clientRuntimeMetadata';
import { getClientRuntimeHeader } from './clientRuntimeMetadata';
import {
  getAuthSessionMode,
  requiresExplicitAuthentication,
} from './authSessionIntent';
import { type RequestLanguage } from '../lib/requestLanguage';
import { resolveClientLanguage } from './clientLanguage';
export { resolveClientLanguage };

const DEFAULT_TIMEOUT_MS = 30_000;
const NATIVE_SESSION_READ_TIMEOUT_MS = 2_000;
const NATIVE_HTTP_MAX_CONNECT_TIMEOUT_MS = 8_000;
const NATIVE_REFRESH_RECOVERY_DELAYS_MS = [0, 75, 150, 300] as const;
const SESSION_REFRESH_PATH = '/api/auth/session/refresh';
const REFRESHABLE_ACCESS_CODES = new Set(['APP_SESSION_EXPIRED', 'APP_AUTH_REQUIRED']);
const TERMINAL_SESSION_CODES = new Set([
  'APP_SESSION_INVALID',
  'APP_SESSION_REVOKED',
  'APP_SESSION_REFRESH_INVALID',
  'APP_SESSION_REFRESH_EXPIRED',
  'APP_SESSION_REFRESH_REUSED',
  'ACCOUNT_BLOCKED',
]);

export const APP_SESSION_INVALIDATED_EVENT = 'lumia:app-session-invalidated';
export type AppSessionInvalidatedDetail = {
  code: string;
  status: number;
};

export type NativeSessionResponse = {
  sessionVersion?: number;
  token?: string;
  accessToken?: string;
  refreshToken?: string;
  accessExpiresAt?: number;
  refreshExpiresAt?: number;
  absoluteExpiresAt?: number;
  profile?: unknown;
};

let nativeSessionRequest: Promise<NativeSessionResponse> | null = null;
let nativeRefreshRequest: Promise<NativeSessionBundle | null> | null = null;
let webRefreshRequest: Promise<boolean> | null = null;
let webBootstrapAttempted = false;
let webAccessExpiresAt = 0;
let nativeSessionMutation = 0;

async function responseSessionCode(response: Response): Promise<string | null> {
  if (![400, 401, 403, 409].includes(response.status)) return null;
  const payload = await response.clone().json().catch(() => ({})) as {
    code?: unknown;
    error?: unknown;
  };
  return [payload.code, payload.error].find((value): value is string => typeof value === 'string') || null;
}

async function sessionInvalidationFromResponse(
  response: Response,
): Promise<AppSessionInvalidatedDetail | null> {
  if (response.status !== 401 && response.status !== 403) return null;
  const code = await responseSessionCode(response);
  return code && TERMINAL_SESSION_CODES.has(code) ? { code, status: response.status } : null;
}

function dispatchSessionInvalidation(detail: AppSessionInvalidatedDetail): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(APP_SESSION_INVALIDATED_EVENT, { detail }));
}

export function isNativeAppRuntime(): boolean {
  return hasNativeAppRuntime();
}

function configuredApiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL || '').trim().replace(/\/+$/, '');
}

export function getApiBaseUrl(): string {
  if (!isNativeAppRuntime()) return '';
  const baseUrl = configuredApiBaseUrl();
  if (!baseUrl) throw new Error('NEXT_PUBLIC_API_URL is required for the native application');
  if (!baseUrl.startsWith('https://')) throw new Error('The native API URL must use HTTPS');
  return baseUrl;
}

export function apiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    if (isNativeAppRuntime() && new URL(path).origin !== new URL(getApiBaseUrl()).origin) {
      throw new Error('Native authenticated requests must use NEXT_PUBLIC_API_URL');
    }
    return path;
  }
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${getApiBaseUrl()}${normalizedPath}`;
}

function usesAndroidNativeHttp(): boolean {
  // The mobile bundle is compiled specifically for Capacitor. Rely on the
  // platform bridge rather than a second native-platform flag, which can lag
  // during WebView startup on some Android devices.
  return isNativeAndroidRuntime();
}

function requestWasAborted(): Error {
  const error = new Error('The request was aborted.');
  error.name = 'AbortError';
  return error;
}

function isAbortError(error: unknown): boolean {
  return (error as { name?: unknown } | null)?.name === 'AbortError';
}

function headersAsNativeObject(headersInit: HeadersInit | undefined): Record<string, string> {
  return Object.fromEntries(new Headers(headersInit || {}).entries());
}

function responseHeader(headers: Record<string, string>, name: string): string {
  const target = name.toLowerCase();
  return Object.entries(headers).find(([key]) => key.toLowerCase() === target)?.[1] || '';
}

function decodeNativeBase64(value: string): Uint8Array | string {
  try {
    const source = atob(value.replace(/\s/g, ''));
    const bytes = new Uint8Array(source.length);
    for (let index = 0; index < source.length; index += 1) bytes[index] = source.charCodeAt(index);
    return bytes;
  } catch {
    return value;
  }
}

function nativeHttpResponse(raw: HttpResponse): Response {
  const headers = raw.headers || {};
  const contentType = responseHeader(headers, 'content-type').toLowerCase();
  const data = raw.data;
  // Capacitor returns an empty string for bodyless responses on Android.
  // The Fetch Response constructor rejects any body for these status codes,
  // including an empty string or empty Uint8Array.
  const body: BodyInit | null = [204, 205, 304].includes(raw.status)
    ? null
    : data == null
    ? null
    : contentType.includes('json')
      ? (typeof data === 'string' ? data : JSON.stringify(data))
      : typeof data === 'string'
        ? decodeNativeBase64(data)
        : JSON.stringify(data);
  return new Response(body, { status: raw.status, headers });
}

function canUseNativeHttpBody(body: RequestInit['body']): body is string | null | undefined {
  return body == null || typeof body === 'string';
}

function nativeDiagnosticPath(url: string): string {
  try {
    return new URL(url).pathname;
  } catch {
    return 'unknown';
  }
}

function nativeResponseErrorCode(raw: HttpResponse): string | undefined {
  if (raw.status < 400) return undefined;
  let payload = raw.data;
  if (typeof payload === 'string') {
    try { payload = JSON.parse(payload); } catch { return `HTTP_${raw.status}`; }
  }
  if (!payload || typeof payload !== 'object') return `HTTP_${raw.status}`;
  const value = (payload as { code?: unknown; error?: unknown }).code
    || (payload as { error?: unknown }).error;
  return typeof value === 'string'
    ? diagnosticErrorCode({ code: value }, `HTTP_${raw.status}`)
    : `HTTP_${raw.status}`;
}

function raceNativeRequest<T>(request: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return request;
  if (signal.aborted) {
    void request.catch(() => undefined);
    return Promise.reject(requestWasAborted());
  }

  return new Promise<T>((resolve, reject) => {
    const abort = () => {
      cleanup();
      reject(requestWasAborted());
    };
    const complete = (callback: (value: T) => void) => (value: T) => {
      cleanup();
      callback(value);
    };
    const fail = (error: unknown) => {
      cleanup();
      reject(error);
    };
    const cleanup = () => signal.removeEventListener('abort', abort);
    signal.addEventListener('abort', abort, { once: true });
    request.then(complete(resolve), fail);
  });
}

type AndroidApiTransport = 'native' | 'webview';
let preferredAndroidApiTransport: AndroidApiTransport = 'native';

function canRetryAcrossAndroidTransports(method: string): boolean {
  return method === 'GET' || method === 'HEAD' || method === 'OPTIONS';
}

async function webViewTransportFetch(
  url: string,
  init: RequestInit,
  method: string,
  path: string,
  traceId?: string,
): Promise<Response> {
  const startedAt = Date.now();
  diagnosticLog('INFO', 'webview_http_start', `${method} ${path} ${formatDiagnosticFields({
    traceId,
    side: 'client',
    stage: 'request',
    status: 'start',
    source: 'webview',
  })}`);
  try {
    const response = await fetch(url, init);
    diagnosticLog(response.status >= 400 ? 'WARN' : 'INFO', 'webview_http_end', `${method} ${path} ${formatDiagnosticFields({
      traceId,
      side: 'client',
      stage: 'response',
      status: response.status >= 400 ? 'error' : 'ok',
      durationMs: Date.now() - startedAt,
      httpStatus: response.status,
      source: 'webview',
    })}`);
    return response;
  } catch (error) {
    const aborted = isAbortError(error);
    diagnosticLog(aborted ? 'WARN' : 'ERROR', 'webview_http_failed', `${method} ${path} ${formatDiagnosticFields({
      traceId,
      side: 'client',
      stage: 'transport',
      status: aborted ? 'timeout' : 'error',
      durationMs: Date.now() - startedAt,
      errorCode: diagnosticErrorCode(error, aborted ? 'REQUEST_ABORTED' : 'WEBVIEW_HTTP_FAILED'),
      source: 'webview',
    })}`);
    throw error;
  }
}

async function nativeTransportFetch(
  url: string,
  init: RequestInit,
  timeoutMs: number,
  method: string,
  path: string,
  traceId?: string,
): Promise<Response> {
  const nativeTimeout = Math.max(1, Math.floor(timeoutMs));
  const startedAt = Date.now();
  diagnosticLog('INFO', 'native_http_start', `${method} ${path} ${formatDiagnosticFields({
    traceId,
    side: 'client',
    stage: 'request',
    status: 'start',
    source: 'native',
  })}`);
  try {
    const raw = await raceNativeRequest(
      CapacitorHttp.request({
        url,
        method: init.method || 'GET',
        headers: headersAsNativeObject(init.headers),
        ...(init.body == null ? {} : { data: init.body }),
        connectTimeout: Math.min(nativeTimeout, NATIVE_HTTP_MAX_CONNECT_TIMEOUT_MS),
        readTimeout: nativeTimeout,
        // API responses are JSON or binary. The native bridge still parses
        // JSON by its content type and returns base64 for binary response data.
        responseType: 'arraybuffer',
      }),
      init.signal || undefined,
    );
    diagnosticLog(raw.status >= 400 ? 'WARN' : 'INFO', 'native_http_end', `${method} ${path} ${formatDiagnosticFields({
      traceId,
      side: 'client',
      stage: 'response',
      status: raw.status >= 400 ? 'error' : 'ok',
      durationMs: Date.now() - startedAt,
      httpStatus: raw.status,
      errorCode: nativeResponseErrorCode(raw),
      source: 'native',
    })}`);
    return nativeHttpResponse(raw);
  } catch (error) {
    const aborted = isAbortError(error);
    diagnosticLog(aborted ? 'WARN' : 'ERROR', 'native_http_failed', `${method} ${path} ${formatDiagnosticFields({
      traceId,
      side: 'client',
      stage: 'transport',
      status: aborted ? 'timeout' : 'error',
      durationMs: Date.now() - startedAt,
      errorCode: diagnosticErrorCode(error, aborted ? 'REQUEST_ABORTED' : 'NATIVE_HTTP_FAILED'),
      source: 'native',
    })}`);
    if (aborted) throw error;
    const networkError = new TypeError('Failed to fetch');
    (networkError as TypeError & { cause?: unknown }).cause = error;
    throw networkError;
  }
}

/**
 * Android uses an adaptive transport. Native HTTP remains the default because it
 * avoids vendor WebView regressions, but safe read requests automatically fall
 * back to the WebView network stack when the native route cannot connect.
 *
 * Once a safe request succeeds through WebView, the app keeps that transport for
 * the session so auth/profile POSTs do not repeatedly hit a broken native route.
 * Mutating requests are never replayed across transports after a transport error.
 */
async function apiTransportFetch(
  url: string,
  init: RequestInit,
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<Response> {
  if (!usesAndroidNativeHttp() || !canUseNativeHttpBody(init.body)) {
    return fetch(url, init);
  }
  if (init.signal?.aborted) throw requestWasAborted();

  const method = (init.method || 'GET').toUpperCase();
  const path = nativeDiagnosticPath(url);
  const traceId = normalizeDiagnosticTraceId(new Headers(init.headers || {}).get(NEBO_TRACE_HEADER)) || undefined;

  if (preferredAndroidApiTransport === 'webview') {
    try {
      return await webViewTransportFetch(url, init, method, path, traceId);
    } catch (error) {
      if (isAbortError(error) || !canRetryAcrossAndroidTransports(method)) throw error;
      diagnosticLog('WARN', 'android_transport_fallback', `${method} ${path} ${formatDiagnosticFields({
        traceId,
        side: 'client',
        stage: 'transport_fallback',
        status: 'start',
        source: 'webview_to_native',
      })}`);
      const response = await nativeTransportFetch(url, init, timeoutMs, method, path, traceId);
      preferredAndroidApiTransport = 'native';
      return response;
    }
  }

  try {
    return await nativeTransportFetch(url, init, timeoutMs, method, path, traceId);
  } catch (error) {
    if (isAbortError(error) || !canRetryAcrossAndroidTransports(method)) throw error;
    diagnosticLog('WARN', 'android_transport_fallback', `${method} ${path} ${formatDiagnosticFields({
      traceId,
      side: 'client',
      stage: 'transport_fallback',
      status: 'start',
      source: 'native_to_webview',
    })}`);
    const response = await webViewTransportFetch(url, init, method, path, traceId);
    preferredAndroidApiTransport = 'webview';
    return response;
  }
}

function asNativeSessionBundle(payload: NativeSessionResponse): NativeSessionBundle | null {
  const accessToken = payload.accessToken || payload.token;
  if (
    payload.sessionVersion !== 2
    || typeof accessToken !== 'string'
    || !accessToken
    || typeof payload.refreshToken !== 'string'
    || !payload.refreshToken
    || !Number.isSafeInteger(payload.accessExpiresAt)
    || !Number.isSafeInteger(payload.refreshExpiresAt)
    || !Number.isSafeInteger(payload.absoluteExpiresAt)
  ) return null;
  return {
    version: 2,
    accessToken,
    refreshToken: payload.refreshToken,
    accessExpiresAt: payload.accessExpiresAt!,
    refreshExpiresAt: payload.refreshExpiresAt!,
    absoluteExpiresAt: payload.absoluteExpiresAt!,
  };
}

async function readNativeSession(): Promise<StoredNativeSession | null> {
  const compatibleStore = nativeSessionStore as typeof nativeSessionStore & {
    getSession?: () => Promise<StoredNativeSession | null>;
  };
  if (typeof compatibleStore.getSession === 'function') return compatibleStore.getSession();
  const token = await nativeSessionStore.getToken();
  return token ? { version: 1, accessToken: token } : null;
}

function nativeSessionAdvanced(
  previous: StoredNativeSession,
  latest: StoredNativeSession | null,
): latest is NativeSessionBundle {
  if (!latest || latest.version !== 2) return false;
  if (previous.version === 1) return true;
  return latest.accessToken !== previous.accessToken
    || latest.refreshToken !== previous.refreshToken
    || latest.accessExpiresAt > previous.accessExpiresAt;
}

async function waitForNativeRefreshRecovery(
  previous: StoredNativeSession,
  signal?: AbortSignal,
): Promise<NativeSessionBundle | null> {
  for (const delayMs of NATIVE_REFRESH_RECOVERY_DELAYS_MS) {
    if (signal?.aborted) throw requestWasAborted();
    if (delayMs > 0) {
      await new Promise<void>((resolve, reject) => {
        let settled = false;
        const cleanup = () => signal?.removeEventListener('abort', abort);
        const finish = () => {
          if (settled) return;
          settled = true;
          cleanup();
          resolve();
        };
        const abort = () => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          cleanup();
          reject(requestWasAborted());
        };
        const timer = setTimeout(finish, delayMs);
        signal?.addEventListener('abort', abort, { once: true });
      });
    }
    const latest = await readNativeSession().catch(() => null);
    if (nativeSessionAdvanced(previous, latest)) return latest;
  }
  return null;
}

/**
 * A fresh native install has no app session yet. Resolve that state locally so
 * startup can render the sign-in gate instead of waiting for an unauthenticated
 * profile request to cross the network.
 */
export async function hasNativeAppSession(
  timeoutMs = NATIVE_SESSION_READ_TIMEOUT_MS,
): Promise<boolean> {
  if (!isNativeAppRuntime()) return false;

  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      readNativeSession().then((session) => session !== null).catch(() => false),
      new Promise<boolean>((resolve) => {
        timeout = setTimeout(() => resolve(false), timeoutMs);
      }),
    ]);
  } finally {
    if (timeout !== undefined) clearTimeout(timeout);
  }
}

export async function persistNativeSessionResponse(payload: NativeSessionResponse): Promise<void> {
  const bundle = asNativeSessionBundle(payload);
  nativeSessionMutation += 1;
  if (bundle) {
    const compatibleStore = nativeSessionStore as typeof nativeSessionStore & {
      setSession?: (session: NativeSessionBundle) => Promise<void>;
    };
    if (typeof compatibleStore.setSession === 'function') {
      await compatibleStore.setSession(bundle);
      return;
    }
  }
  const token = payload.token || payload.accessToken;
  if (!token) throw new Error('NATIVE_SESSION_TOKEN_MISSING');
  await nativeSessionStore.setToken(token);
}

async function safeReadNativeInstallId(): Promise<string | null> {
  if (typeof getOrCreateNativeInstallId !== 'function') return null;
  try {
    const id = await getOrCreateNativeInstallId();
    return typeof id === 'string' && id.trim() ? id.trim() : null;
  } catch {
    return null;
  }
}

function guestRequestError(payload: { error?: string; code?: string; message?: string }, status: number): Error & { code: string; status: number } {
  const error = new Error(payload.message || payload.error || `Native session failed: ${status}`) as Error & {
    code: string;
    status: number;
  };
  error.code = String(payload.code || payload.error || 'GUEST_SESSION_FAILED');
  error.status = status;
  return error;
}

/**
 * Single shared native guest session flight across both explicit «Continue
 * without sign-in» taps and background API requests. Prevents two concurrent
 * POST /api/auth/native-guest calls from creating duplicate guest rows.
 */
export async function ensureNativeGuestSession(options?: {
  signal?: AbortSignal;
  traceId?: string;
  timeoutMs?: number;
}): Promise<NativeSessionResponse> {
  if (nativeSessionRequest) return nativeSessionRequest;

  const traceHeaders: Record<string, string> = {};
  const normalizedTrace = normalizeDiagnosticTraceId(options?.traceId);
  if (normalizedTrace) traceHeaders[NEBO_TRACE_HEADER] = normalizedTrace;
  const timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  nativeSessionRequest = (async () => {
    const existing = await readNativeSession().catch(() => null);
    if (existing?.accessToken) {
      const existingResponse = await apiFetchUnauthenticated('/api/auth/native-guest', {
        method: 'POST',
        credentials: 'omit',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${existing.accessToken}`,
          ...traceHeaders,
        },
        body: JSON.stringify({ sessionVersion: 2 }),
        signal: options?.signal,
      }, timeoutMs);
      const existingPayload = await existingResponse.json().catch(() => ({})) as NativeSessionResponse & {
        error?: string;
        code?: string;
        message?: string;
      };
      if (existingResponse.ok && (existingPayload.token || existingPayload.accessToken || existingPayload.profile)) {
        return {
          ...existingPayload,
          token: existingPayload.token || existing.accessToken,
          accessToken: existingPayload.accessToken || existing.accessToken,
        };
      }
      if (existingResponse.status !== 401 && existingResponse.status !== 403) {
        throw guestRequestError(existingPayload, existingResponse.status);
      }
      await clearNativeSession().catch(() => undefined);
    }

    const installId = await safeReadNativeInstallId();
    const response = await apiFetchUnauthenticated('/api/auth/native-guest', {
      method: 'POST',
      credentials: 'omit',
      headers: {
        'Content-Type': 'application/json',
        ...traceHeaders,
      },
      body: JSON.stringify({
        sessionVersion: 2,
        ...(installId ? { installId } : {}),
      }),
      signal: options?.signal,
    }, timeoutMs);
    const payload = await response.json().catch(() => ({})) as NativeSessionResponse & {
      error?: string;
      code?: string;
      message?: string;
    };
    if (!response.ok || !(payload.token || payload.accessToken)) {
      throw guestRequestError(payload, response.status);
    }
    await persistNativeSessionResponse(payload);
    return payload;
  })().finally(() => {
    nativeSessionRequest = null;
  });

  return nativeSessionRequest;
}

async function requestNativeSession(signal?: AbortSignal): Promise<NativeSessionResponse> {
  return ensureNativeGuestSession({ signal });
}

function refreshResponseError(status: number, code: string): Error & { status: number; code: string } {
  const error = new Error(code) as Error & { status: number; code: string };
  error.status = status;
  error.code = code;
  return error;
}

async function fetchRefresh(init: RequestInit): Promise<Response> {
  await assertNativeNetworkAvailable();
  const controller = new AbortController();
  const externalSignal = init.signal;
  const abortFromExternal = () => controller.abort(externalSignal?.reason);
  if (externalSignal) {
    if (externalSignal.aborted) abortFromExternal();
    else externalSignal.addEventListener('abort', abortFromExternal, { once: true });
  }
  const timeout = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);
  try {
    return await apiTransportFetch(
      apiUrl(SESSION_REFRESH_PATH),
      { ...init, signal: controller.signal },
      DEFAULT_TIMEOUT_MS,
    );
  } finally {
    clearTimeout(timeout);
    externalSignal?.removeEventListener('abort', abortFromExternal);
  }
}

async function refreshNativeSession(
  session: StoredNativeSession,
  signal?: AbortSignal,
): Promise<NativeSessionBundle | null> {
  if (nativeRefreshRequest) return nativeRefreshRequest;
  const startingMutation = nativeSessionMutation;
  nativeRefreshRequest = (async () => {
    const authorization = session.version === 2
      ? `Refresh ${session.refreshToken}`
      : `Bearer ${session.accessToken}`;
    const response = await fetchRefresh({
      method: 'POST',
      credentials: 'omit',
      headers: { Authorization: authorization },
      signal,
    });
    if ((response.status === 404 || response.status === 405) && session.version === 1) return null;
    const code = await responseSessionCode(response);
    if (!response.ok) {
      if (response.status === 409 && code === 'APP_SESSION_REFRESH_CONCURRENT') {
        const recovered = await waitForNativeRefreshRecovery(session, signal);
        if (recovered) return recovered;
      }
      throw refreshResponseError(response.status, code || 'APP_SESSION_REFRESH_FAILED');
    }
    const payload = await response.json().catch(() => ({})) as NativeSessionResponse;
    const bundle = asNativeSessionBundle(payload);
    if (!bundle) throw refreshResponseError(502, 'APP_SESSION_REFRESH_RESPONSE_INVALID');
    if (nativeSessionMutation !== startingMutation) {
      const recovered = await readNativeSession().catch(() => null);
      if (nativeSessionAdvanced(session, recovered)) return recovered;
      throw refreshResponseError(409, 'APP_SESSION_CHANGED');
    }
    await persistNativeSessionResponse(payload);
    return bundle;
  })().finally(() => {
    nativeRefreshRequest = null;
  });
  return nativeRefreshRequest;
}

async function refreshWebSession(retryConcurrent = true, signal?: AbortSignal): Promise<boolean> {
  if (webRefreshRequest) return webRefreshRequest;
  webRefreshRequest = (async () => {
    const response = await fetchRefresh({ method: 'POST', credentials: 'include', signal });
    const code = await responseSessionCode(response);
    if (response.ok) {
      const payload = await response.clone().json().catch(() => ({})) as { accessExpiresAt?: unknown };
      webAccessExpiresAt = Number.isSafeInteger(payload.accessExpiresAt)
        ? Number(payload.accessExpiresAt)
        : Math.floor(Date.now() / 1000) + 15 * 60;
      return true;
    }
    if (response.status === 409 && code === 'APP_SESSION_REFRESH_CONCURRENT' && retryConcurrent) {
      await new Promise((resolve) => setTimeout(resolve, 75));
      const retry = await fetchRefresh({ method: 'POST', credentials: 'include', signal });
      if (retry.ok) {
        const payload = await retry.clone().json().catch(() => ({})) as { accessExpiresAt?: unknown };
        webAccessExpiresAt = Number.isSafeInteger(payload.accessExpiresAt)
          ? Number(payload.accessExpiresAt)
          : Math.floor(Date.now() / 1000) + 15 * 60;
        return true;
      }
      const retryCode = await responseSessionCode(retry);
      throw refreshResponseError(retry.status, retryCode || 'APP_SESSION_REFRESH_FAILED');
    }
    throw refreshResponseError(response.status, code || 'APP_SESSION_REFRESH_FAILED');
  })().finally(() => {
    webRefreshRequest = null;
  });
  return webRefreshRequest;
}

async function prepareSessionBeforeRequest(path: string, signal?: AbortSignal): Promise<void> {
  if (path === SESSION_REFRESH_PATH) return;
  if (!isNativeAppRuntime()) {
    if (typeof window === 'undefined') return;
    if (path === '/api/users/session/logout') {
      try {
        await refreshWebSession(true, signal);
      } catch (error: any) {
        if (error?.status !== 401 && error?.status !== 403) throw error;
      }
      return;
    }
    const accessNearExpiry = webAccessExpiresAt > 0
      && webAccessExpiresAt <= Math.floor(Date.now() / 1000) + 90;
    if (!webBootstrapAttempted || webAccessExpiresAt === 0 || accessNearExpiry) {
      webBootstrapAttempted = true;
      await refreshWebSession(true, signal).catch(() => false);
    }
    return;
  }

  const mode = getAuthSessionMode();
  if (requiresExplicitAuthentication(mode)) return;
  const session = await readNativeSession();
  if (!session) return;
  const now = Math.floor(Date.now() / 1000);
  const needsRefresh = session.version === 1 || session.accessExpiresAt <= now + 90;
  if (!needsRefresh) return;
  const refreshMutation = nativeSessionMutation;
  try {
    await refreshNativeSession(session, signal);
  } catch (error: any) {
    if (error?.code && TERMINAL_SESSION_CODES.has(error.code)) {
      await invalidateSession({ code: error.code, status: error.status || 401 }, refreshMutation);
      throw error;
    }
    if (session.version === 2 && session.accessExpiresAt <= now) throw error;
  }
}

export async function getAppAuthHeaders(signal?: AbortSignal): Promise<Record<string, string>> {
  if (isNativeAppRuntime()) {
    const mode = getAuthSessionMode();
    if (requiresExplicitAuthentication(mode)) return {};
    const storedSession = await readNativeSession();
    if (storedSession) return { Authorization: `Bearer ${storedSession.accessToken}` };

    if (mode !== 'guest') return {};
    const payload = await requestNativeSession(signal);
    const token = payload.accessToken || payload.token;
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
  return {};
}

async function fetchOnce(
  path: string,
  init: RequestInit,
  timeoutMs: number,
  includeSessionAuth = true,
): Promise<Response> {
  await assertNativeNetworkAvailable();
  const controller = new AbortController();
  const externalSignal = init.signal;
  const abortFromExternal = () => controller.abort(externalSignal?.reason);
  if (externalSignal) {
    if (externalSignal.aborted) abortFromExternal();
    else externalSignal.addEventListener('abort', abortFromExternal, { once: true });
  }
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const headers = new Headers(init.headers || {});
    applyClientLanguageHeaders(headers);
    // Keep device metadata on these relative API routes, never on arbitrary URLs.
    const metadataPath = path.split(/[?#]/, 1)[0];
    if (isNativeAppRuntime() && (
      /^\/api\/auth\/[A-Za-z0-9/_-]+$/.test(metadataPath)
      || metadataPath === '/api/users/session'
      || metadataPath === '/api/users/events'
      || metadataPath === '/api/telemetry'
      || metadataPath === '/api/app/client-error'
    )) {
      if (controller.signal.aborted) throw requestWasAborted();
      const runtimeHeader = await getClientRuntimeHeader().catch(() => null);
      if (controller.signal.aborted) throw requestWasAborted();
      if (runtimeHeader) headers.set(CLIENT_RUNTIME_HEADER, runtimeHeader);
    }
    if (includeSessionAuth) {
      const authHeaders = await getAppAuthHeaders(controller.signal);
      Object.entries(authHeaders).forEach(([name, value]) => {
        if (!headers.has(name)) headers.set(name, value);
      });
    }
    return await apiTransportFetch(apiUrl(path), {
      ...init,
      credentials: isNativeAppRuntime() ? 'omit' : (init.credentials || 'include'),
      headers,
      signal: controller.signal,
    }, timeoutMs);
  } finally {
    clearTimeout(timer);
    externalSignal?.removeEventListener('abort', abortFromExternal);
  }
}

/**
 * Sends a deliberate unauthenticated request through the same bounded Android
 * transport as the rest of the app. This must be used for creating a native
 * guest session so `apiFetch` does not bootstrap that same session twice.
 */
export async function apiFetchUnauthenticated(
  path: string,
  init: RequestInit = {},
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<Response> {
  return traceApiRequest(path, init, () => fetchOnce(path, init, timeoutMs, false));
}

async function invalidateSession(
  detail: AppSessionInvalidatedDetail,
  expectedNativeMutation?: number,
): Promise<void> {
  if (isNativeAppRuntime()) {
    if (
      expectedNativeMutation !== undefined
      && expectedNativeMutation !== nativeSessionMutation
    ) return;
    await clearNativeSession().catch(() => undefined);
  } else {
    webAccessExpiresAt = 0;
  }
  dispatchSessionInvalidation(detail);
}

async function tryRefreshAfterAccessFailure(code: string, signal?: AbortSignal): Promise<boolean> {
  if (!REFRESHABLE_ACCESS_CODES.has(code)) return false;
  if (!isNativeAppRuntime()) return refreshWebSession(true, signal);
  const session = await readNativeSession();
  if (!session) return false;
  return !!(await refreshNativeSession(session, signal));
}

async function apiFetchCore(
  path: string,
  init: RequestInit = {},
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<Response> {
  const callerSuppliedAuthorization = new Headers(init.headers || {}).has('Authorization');
  const requestSignal = init.signal || undefined;
  if (!callerSuppliedAuthorization && !(path === '/api/telemetry' && !hasTraceIdentity())) await prepareSessionBeforeRequest(path, requestSignal);
  const requestNativeMutation = nativeSessionMutation;
  const response = await fetchOnce(path, init, timeoutMs);
  const code = await responseSessionCode(response);

  if (!callerSuppliedAuthorization && code && REFRESHABLE_ACCESS_CODES.has(code)) {
    try {
      if (await tryRefreshAfterAccessFailure(code, requestSignal)) {
        const retryNativeMutation = nativeSessionMutation;
        const retried = await fetchOnce(path, init, timeoutMs);
        const retryInvalidation = await sessionInvalidationFromResponse(retried);
        if (retryInvalidation) await invalidateSession(retryInvalidation, retryNativeMutation);
        return retried;
      }
      await invalidateSession({ code, status: response.status }, requestNativeMutation);
    } catch (error: any) {
      if (error?.status === 409 || error?.status === 429 || error?.status >= 500) throw error;
      if (error?.code && TERMINAL_SESSION_CODES.has(error.code)) {
        await invalidateSession(
          { code: error.code, status: error.status || 401 },
          requestNativeMutation,
        );
        return response;
      }
      throw error;
    }
  }

  if (!callerSuppliedAuthorization) {
    const invalidatedSession = await sessionInvalidationFromResponse(response);
    if (invalidatedSession) await invalidateSession(invalidatedSession, requestNativeMutation);
  }
  return response;
}

async function traceApiRequest(path: string, init: RequestInit, execute: () => Promise<Response>): Promise<Response> {
  const operation = traceOperation(path);
  const started = Date.now();
  const origin = currentTraceScreen();
  const generation = traceGeneration();
  const requestId = operation && typeof globalThis.crypto?.randomUUID === 'function' ? crypto.randomUUID() : null;
  if (requestId) captureAppTrace('request_started', { request_id: requestId, operation: operation! });
  try {
    const response = await execute();
    if (requestId && generation === traceGeneration()) {
      const op = operation!;
      const opPath = op.split('?')[0];
      const isExpectedUnauth = response.status === 401 && (
        opPath.startsWith('/api/users/me')
        || opPath.startsWith('/api/users/profile')
        || opPath.startsWith('/api/app/promo-popup')
        || opPath.startsWith('/api/app/entry-announcement')
        || opPath.startsWith('/api/auth/')
        || opPath.startsWith('/api/content/forecast/year')
      );
      const isCacheMiss = response.status === 404 && (
        opPath.includes('/forecast/personal')
        || opPath.includes('/content/natal/reading')
      );
      const outcome = response.ok
        ? 'success'
        : isExpectedUnauth
          ? 'expected_unauth'
          : isCacheMiss
            ? 'cache_miss'
            : 'http_error';
      captureAppTrace('request_finished', {
        request_id: requestId,
        operation: op,
        duration_ms: Date.now() - started,
        status: response.status,
        outcome,
      }, origin);
    }
    return response;
  } catch (error) {
    if (requestId && generation === traceGeneration()) captureAppTrace('request_finished', { request_id: requestId, operation: operation!, duration_ms: Date.now() - started,
      status: 0, outcome: init.signal?.aborted ? 'cancelled' : 'network_error' }, origin);
    throw error;
  }
}

export function applyClientLanguageHeaders(
  headers: Headers,
  explicitLanguage?: RequestLanguage,
): Headers {
  const lang = explicitLanguage ?? resolveClientLanguage();
  if (!headers.has('X-NEBO-Lang')) headers.set('X-NEBO-Lang', lang);
  if (!headers.has('Accept-Language')) headers.set('Accept-Language', lang);
  return headers;
}

export async function apiFetch(path: string, init: RequestInit = {}, timeoutMs = DEFAULT_TIMEOUT_MS): Promise<Response> {
  return traceApiRequest(path, init, () => apiFetchCore(path, init, timeoutMs));
}

export async function clearNativeSession(): Promise<void> {
  nativeSessionMutation += 1;
  await nativeSessionStore.clearToken();
}

export async function clearAppSessionAndLocalData(): Promise<void> {
  await Promise.allSettled([clearNativeSession()]);
  if (typeof window !== 'undefined') {
    try {
      // The theme and button colour belong to the device, not the account.
      const avatarKeys = Object.keys(window.localStorage).filter(isAccountAvatarKey);
      const kept = [...DEVICE_PREFERENCE_KEYS, ...avatarKeys].map((key) => [key, window.localStorage.getItem(key)] as const);
      window.localStorage.clear();
      window.sessionStorage.clear();
      kept.forEach(([key, value]) => { if (value) window.localStorage.setItem(key, value); });
    } catch { /* unavailable storage */ }
  }
}
