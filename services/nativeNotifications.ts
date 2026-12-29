import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import { isNativeAndroidRuntime } from './nativeRuntime';
import { apiFetch, getApiBaseUrl } from './apiClient';
import { resolveClientLanguage } from './clientLanguage';
import type { RequestLanguage } from '../lib/requestLanguage';
import { primePersonalForecastDayHorizon, readLocalPersonalForecast } from './personalForecastService';
import { buildPersonalForecastBirthProfileFingerprint, getPersonalForecastDayHorizon, type PersonalForecastPackage } from '../lib/personalForecastContract';
import { forecastCopy } from '../lib/nativePushCopy';
import { loadStories } from './storiesService';
import type { UserProfile } from '../types';
import {
  isNativeNotificationQuiet, localNotificationDayKey, makeNativeReadyNotification, NATIVE_NOTIFICATION_ROUTES, NATIVE_PUSH_HOURS,
  normalizeNativeNotificationSettings, normalizeSkyEvents, planNativeNotifications, resolveNotificationSign,
  type NativeDailyCopy, type NativeMoodWeek, type NativeStoryRelease, type NativeNotificationPlan, type NativeNotificationRoute, type NativeNotificationSettings,
} from '../lib/nativeNotificationPolicy';

type Permission = 'granted' | 'prompt' | 'denied' | 'unavailable';
type Context = {
  accountId: string; language: RequestLanguage; isSetup: boolean;
  name?: string; birthDate?: string; selectedSign?: string | null; forecastProfile?: UserProfile;
};
interface NotificationBridge {
  getPermissionState(): Promise<{ display: Permission }>;
  requestDisplayPermission(): Promise<{ display: Permission }>;
  openSettings(): Promise<{ status: string }>;
  sendTest(): Promise<{ status: string }>;
  openBackgroundSettings(): Promise<{ status: string }>;
  configure(input: NativeNotificationSettings & { accountId: string; readDate: string; quietStart: string; quietEnd: string }): Promise<{ status: string }>;
  schedule(input: { notifications: NativeNotificationPlan[] }): Promise<{ status: string }>;
  configureInbox(input: { baseUrl: string; token: string; cursor: number }): Promise<{ status: string }>;
  cancelAll(): Promise<{ status: string }>;
  consumeTap(): Promise<{ route?: string; accountId?: string }>;
  addListener(name: 'notificationAction', callback: () => void): Promise<PluginListenerHandle>;
}
const Native = registerPlugin<NotificationBridge>('NeboNotifications');
let context: Context | null = null;
let generation = 0;
let operations: Promise<unknown> = Promise.resolve();
let foreground = true;
let pendingReady: NativeNotificationPlan | null = null;
let forecastSyncKey = '';
let storySyncKey = '';
let storyRelease: NativeStoryRelease | undefined;
let permissionRequest: Promise<void> | null = null;

export function nativeNotificationsAvailable(): boolean {
  try { return typeof window !== 'undefined' && isNativeAndroidRuntime() && Capacitor.isPluginAvailable('NeboNotifications'); }
  catch { return false; }
}
function key(accountId: string, kind: string): string { return `nebo.native-notifications.v1.${kind}.${accountId}`; }
function read(accountId: string, kind: string): unknown {
  try { return JSON.parse(localStorage.getItem(key(accountId, kind)) || 'null'); } catch { return null; }
}
function write(accountId: string, kind: string, value: unknown): boolean {
  try { localStorage.setItem(key(accountId, kind), JSON.stringify(value)); return true; } catch { return false; }
}
function preferences(accountId: string): NativeNotificationSettings {
  return normalizeNativeNotificationSettings(read(accountId, 'settings'));
}
function readDate(accountId: string): string {
  const value = read(accountId, 'read');
  return typeof value === 'string' ? value : '';
}
function rememberVisit(): boolean {
  if (!context?.isSetup) return false;
  const accountId = context.accountId;
  const day = localNotificationDayKey();
  return read(accountId, 'last-visit') !== day && write(accountId, 'last-visit', day);
}
function enqueue<T>(action: () => Promise<T>): Promise<T> {
  const next = operations.catch(() => undefined).then(action);
  operations = next.catch(() => undefined);
  return next;
}
function randomToken(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Регистрирует устройство для уведомлений из админки: сервер связывает случайный
 * токен с аккаунтом, Android раз в пару часов забирает по нему новые сообщения.
 * Раз в день обновляем знак/язык (рассылки по знаку) и забираем события неба.
 * Возвращает true, если события неба изменились и расписание стоит пересобрать.
 */
async function registerInbox(current: Context): Promise<boolean> {
  const stored = read(current.accountId, 'push-token');
  const token = typeof stored === 'string' && /^[a-f0-9]{48}$/.test(stored) ? stored : randomToken();
  if (token !== stored && !write(current.accountId, 'push-token', token)) return false;
  const today = localNotificationDayKey();
  const storedCursor = read(current.accountId, 'push-cursor');
  if (read(current.accountId, 'push-registered') === `${today}:${token}` && typeof storedCursor === 'number') {
    // Сервер уже знает устройство сегодня; Android мог сбросить токен при смене аккаунта — отдаём заново.
    await Native.configureInbox({ baseUrl: getApiBaseUrl(), token, cursor: storedCursor });
    return false;
  }
  const response = await apiFetch('/api/app/push/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      token, language: resolveClientLanguage(current.language),
      sign: resolveNotificationSign(current.selectedSign, current.birthDate),
    }),
  });
  if (!response.ok) return false;
  const payload = await response.json().catch(() => null) as { cursor?: unknown; events?: unknown } | null;
  const events = normalizeSkyEvents(payload?.events);
  const eventsChanged = JSON.stringify(events) !== JSON.stringify(normalizeSkyEvents(read(current.accountId, 'sky-events')));
  if (eventsChanged) write(current.accountId, 'sky-events', events);
  const cursor = typeof payload?.cursor === 'number' && Number.isSafeInteger(payload.cursor) ? payload.cursor : 0;
  const result = await Native.configureInbox({ baseUrl: getApiBaseUrl(), token, cursor });
  if (result.status === 'configured' && write(current.accountId, 'push-cursor', cursor)) {
    write(current.accountId, 'push-registered', `${today}:${token}`);
  }
  return eventsChanged;
}

async function sync(expectedGeneration: number): Promise<void> {
  if (!nativeNotificationsAvailable() || expectedGeneration !== generation || !context) return;
  const current = context;
  const settings = preferences(current.accountId);
  const configured = await Native.configure({ ...settings, accountId: current.accountId, readDate: readDate(current.accountId), quietStart: NATIVE_PUSH_HOURS.closing, quietEnd: NATIVE_PUSH_HOURS.opening });
  if (configured.status !== 'configured') throw new Error('unavailable');
  if (expectedGeneration !== generation) return;
  if (!settings.enabled) return;
  const permission = await Native.getPermissionState();
  if (permission.display !== 'granted') {
    await Native.cancelAll();
    return;
  }
  if (expectedGeneration !== generation) return;
  let scheduleError: unknown = null;
  try {
    await schedulePlan(current, settings);
  } catch (error) {
    scheduleError = error;
  }
  if (expectedGeneration !== generation) return;
  const profile = current.forecastProfile;
  const refreshKey = profile && `${current.accountId}:${localNotificationDayKey()}:${buildPersonalForecastBirthProfileFingerprint(profile)}:${profile.language}:${profile.isPremium}`;
  if (profile && refreshKey && refreshKey !== forecastSyncKey && current.isSetup) {
    forecastSyncKey = refreshKey;
    void primePersonalForecastDayHorizon(profile).then((results) => {
      if (expectedGeneration !== generation || refreshKey !== forecastSyncKey || !preferences(current.accountId).enabled) return;
      if (!results.length) forecastSyncKey = '';
      void enqueue(async () => {
        if (expectedGeneration === generation && context?.accountId === current.accountId && preferences(current.accountId).enabled) {
          await schedulePlan(context, preferences(current.accountId));
        }
      }).catch(() => undefined);
    }).catch(() => { if (forecastSyncKey === refreshKey) forecastSyncKey = ''; });
  }
  refreshPublishedStory(current, expectedGeneration);
  // Рассылки из админки и события неба — независимый канал; локальный сбой расписания не должен блокировать регистрацию устройства.
  const eventsChanged = await registerInbox(current).catch(() => false);
  if (eventsChanged && expectedGeneration === generation) await schedulePlan(current, settings).catch(() => undefined);
  if (scheduleError) throw scheduleError;
}

function dailyPayload(forecast: PersonalForecastPackage): NativeDailyCopy {
  return { dayKey: forecast.periodKey, title: forecast.overview.title ?? '', text: forecast.overview.text };
}

function readyForecasts(profile: UserProfile | undefined): NativeDailyCopy[] {
  if (!profile) return [];
  return getPersonalForecastDayHorizon(profile.birthTimezone).flatMap((periodKey) => {
    const result = readLocalPersonalForecast({ profile, period: 'day', periodKey });
    return result ? [dailyPayload(result.forecast)] : [];
  });
}

type StoryFollow = { id: string; number: number; readAt: number };

function refreshPublishedStory(current: Context, version: number) {
  const followed = read(current.accountId, 'story-follow') as StoryFollow | null;
  if (!followed || Date.now() - followed.readAt > 4 * 86_400_000) return;
  const day = localNotificationDayKey();
  const key = `${current.accountId}:${day}:${followed.id}:${followed.number}`;
  if (key === storySyncKey) return;
  storySyncKey = key;
  void loadStories().then((overview) => {
    if (version !== generation || storySyncKey !== key) return;
    const series = overview.series.find((item) => item.id === followed.id);
    const episode = series?.episodes.find((item) => item.number === followed.number + 1
      && item.releaseDate === day && item.access !== 'locked');
    if (!series || !episode) return;
    storyRelease = { dayKey: day, seriesTitle: series.title, episodeTitle: episode.title };
    void enqueue(async () => {
      if (version === generation && context?.accountId === current.accountId && preferences(current.accountId).enabled) {
        await schedulePlan(context, preferences(current.accountId));
      }
    }).catch(() => undefined);
  }).catch(() => { if (storySyncKey === key) storySyncKey = ''; });
}

type CopyRotation = Record<string, { next: number; days: Record<string, number> }>;

async function schedulePlan(current: Context, settings: NativeNotificationSettings): Promise<void> {
  const rotation = (read(current.accountId, 'copy-rotation') || {}) as CopyRotation;
  const variant = (group: string, dayKey: string) => {
    const state = rotation[group] ??= { next: 0, days: {} };
    if (state.days[dayKey] === undefined) {
      state.days[dayKey] = state.next++;
      const first = Object.keys(state.days)[0];
      if (first && Object.keys(state.days).length > 45) delete state.days[first];
    }
    return state.days[dayKey];
  };
  const planned = planNativeNotifications({
    ...current, language: resolveClientLanguage(current.language), settings, readDate: readDate(current.accountId),
    lastVisitDay: read(current.accountId, 'last-visit') as string | undefined,
    profile: { sign: resolveNotificationSign(current.selectedSign, current.birthDate), name: current.name, birthDate: current.birthDate },
    skyEvents: normalizeSkyEvents(read(current.accountId, 'sky-events')),
    moodWeek: read(current.accountId, 'mood-week') as NativeMoodWeek | null,
    forecasts: readyForecasts(current.forecastProfile),
    storyRelease,
    variant,
  });
  const earliestReadyAt = Date.now() + 2000;
  const ready = pendingReady && pendingReady.accountId === current.accountId
    && pendingReady.expiresAt > earliestReadyAt && !isNativeNotificationQuiet(new Date(earliestReadyAt))
    ? { ...pendingReady, at: Math.max(pendingReady.at, earliestReadyAt) } : null;
  const result = await Native.schedule({ notifications: ready ? [ready, ...planned.slice(0, 31)] : planned.slice(0, 32) });
  if (result.status !== 'scheduled') throw new Error(result.status);
  write(current.accountId, 'copy-rotation', rotation);
}

/** Lifecycle synchronization never asks Android for permission. */
export function setNativeNotificationContext(next: Context): Promise<void> {
  if (!nativeNotificationsAvailable()) return Promise.resolve();
  if (context?.accountId !== next.accountId) {
    generation += 1;
    forecastSyncKey = '';
    storySyncKey = '';
    storyRelease = undefined;
    pendingReady = null;
  }
  context = next;
  if (foreground) rememberVisit();
  const version = generation;
  return enqueue(() => sync(version)).catch(() => undefined);
}
export function clearNativeNotifications(): Promise<void> {
  generation += 1;
  context = null;
  forecastSyncKey = '';
  storySyncKey = '';
  storyRelease = undefined;
  pendingReady = null;
  return enqueue(async () => { if (nativeNotificationsAvailable()) await Native.cancelAll(); }).then(() => undefined).catch(() => undefined);
}
export function setNativeNotificationForeground(active: boolean): void {
  const visited = (active || foreground) && nativeNotificationsAvailable() && rememberVisit();
  foreground = active;
  if (active) pendingReady = null;
  if (active || visited) {
    const version = generation;
    void enqueue(() => sync(version)).catch(() => undefined);
  }
}
export async function getNativeNotificationSettings(accountId: string) {
  let permission: Permission = 'unavailable';
  if (nativeNotificationsAvailable()) {
    try { permission = (await Native.getPermissionState()).display; } catch { /* Show unavailable in settings. */ }
  }
  return { ...preferences(accountId), permission };
}
export async function saveNativeNotificationSettings(
  accountId: string, patch: Partial<NativeNotificationSettings>, requestPermission = false,
): Promise<void> {
  if (!nativeNotificationsAvailable()) throw new Error('unavailable');
  const version = generation;
  if (context?.accountId !== accountId) throw new Error('account_changed');
  const settings = normalizeNativeNotificationSettings({ ...preferences(accountId), ...patch });
  if (settings.enabled) {
    let permission = (await Native.getPermissionState()).display;
    if (version !== generation || context?.accountId !== accountId) throw new Error('account_changed');
    if (permission === 'prompt' && requestPermission) permission = (await Native.requestDisplayPermission()).display;
    if (permission !== 'granted') throw new Error('permission_required');
  }
  if (version !== generation || context?.accountId !== accountId) throw new Error('account_changed');
  localStorage.setItem(key(accountId, 'settings'), JSON.stringify(settings));
  if (!settings.enabled) pendingReady = null;
  await enqueue(() => sync(version));
}

/** Ask Android once on the first real use, unless the app was disabled. */
export async function offerNativeNotificationsOnce(accountId: string): Promise<void> {
  if (!nativeNotificationsAvailable() || context?.accountId !== accountId || !context.isSetup
    || !foreground || !preferences(accountId).enabled || read(accountId, 'system-offered') === true) return;
  if (permissionRequest) return permissionRequest;
  const version = generation;
  const stillActive = () => version === generation && context?.accountId === accountId && foreground && preferences(accountId).enabled;
  permissionRequest = (async () => {
    const permission = await Native.getPermissionState();
    if (!stillActive()) return;
    if (permission.display === 'unavailable') return;
    if (permission.display === 'prompt') {
      await Native.requestDisplayPermission();
      if (!stillActive()) return;
    }
    write(accountId, 'system-offered', true);
    await enqueue(() => sync(version));
  })().catch(() => undefined).finally(() => { permissionRequest = null; });
  return permissionRequest;
}
/**
 * «Неделя настроения» reminders. Starting a week also offers notifications once
 * (the person asked for reminders), then the plan is rebuilt.
 */
export async function setNativeMoodWeek(accountId: string, week: NativeMoodWeek | null): Promise<'scheduled' | 'off' | 'unavailable'> {
  if (!nativeNotificationsAvailable() || context?.accountId !== accountId) return 'unavailable';
  write(accountId, 'mood-week', week);
  if (!preferences(accountId).enabled) return 'off';
  if (week && (await Native.getPermissionState()).display !== 'granted') return 'off';
  const version = generation;
  await enqueue(() => sync(version)).catch(() => undefined);
  return preferences(accountId).enabled ? 'scheduled' : 'off';
}
export function noteNativeStoryRead(accountId: string, id: string, number: number): void {
  if (!nativeNotificationsAvailable() || context?.accountId !== accountId) return;
  const previous = read(accountId, 'story-follow') as StoryFollow | null;
  if (previous?.id === id && previous.number > number) return;
  write(accountId, 'story-follow', { id, number, readAt: Date.now() });
  storyRelease = undefined;
  storySyncKey = '';
  const version = generation;
  void enqueue(() => sync(version)).catch(() => undefined);
}

export async function sendNativeTestNotification(): Promise<boolean> {
  if (!nativeNotificationsAvailable()) return false;
  try { return (await Native.sendTest()).status === 'sent'; } catch { return false; }
}
export async function openNativeBackgroundSettings(): Promise<boolean> {
  if (!nativeNotificationsAvailable()) return false;
  try { return (await Native.openBackgroundSettings()).status === 'opened'; } catch { return false; }
}
export async function openNativeNotificationSettings(): Promise<void> {
  if (!nativeNotificationsAvailable() || (await Native.openSettings()).status !== 'opened') throw new Error('unavailable');
}
export function markNativeTodayRead(accountId: string): void {
  if (context?.accountId !== accountId || !foreground) return;
  const day = localNotificationDayKey();
  if (readDate(accountId) === day) return;
  try { localStorage.setItem(key(accountId, 'read'), JSON.stringify(day)); } catch { return; }
  if (pendingReady?.route === 'today') pendingReady = null;
  const version = generation;
  void enqueue(() => sync(version)).catch(() => undefined);
}

/** Called by a real successful result. Cached/visible results are remembered, never replayed later. */
export function notifyNativeResultReady(accountId: string, route: 'today' | 'natal' | 'answer', contentKey: string, eligible: boolean, forecast?: PersonalForecastPackage): void {
  if (!nativeNotificationsAvailable() || context?.accountId !== accountId || !contentKey) return;
  if (forecast && forecast.period === 'day') {
    const version = generation;
    void enqueue(() => sync(version)).catch(() => undefined);
  }
  const value = read(accountId, 'seen');
  const seen = Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string').slice(-16) : [];
  const resultKey = `${route}:${contentKey}`;
  if (seen.includes(resultKey)) return;
  try { localStorage.setItem(key(accountId, 'seen'), JSON.stringify([...seen, resultKey].slice(-16))); } catch { return; }
  if (!eligible || foreground) return;
  const copy = forecast ? forecastCopy(forecast.overview.title ?? '', forecast.overview.text) : undefined;
  pendingReady = makeNativeReadyNotification({ ...context, language: resolveClientLanguage(context.language), route, settings: preferences(accountId), copy: copy ?? undefined });
  if (!pendingReady) return;
  const version = generation;
  void enqueue(() => sync(version)).catch(() => undefined);
}
export async function consumeNativeNotificationTap(accountId: string): Promise<NativeNotificationRoute | null> {
  if (!nativeNotificationsAvailable()) return null;
  const version = generation;
  try {
    const tap = await Native.consumeTap();
    return version === generation && context?.accountId === accountId && tap.accountId === accountId
      && (NATIVE_NOTIFICATION_ROUTES.includes(tap.route as NativeNotificationRoute) || /^friend:-?\d{1,20}$/.test(tap.route || ''))
      ? tap.route as NativeNotificationRoute : null;
  } catch { return null; }
}
export function listenNativeNotificationTap(callback: () => void): Promise<PluginListenerHandle> | null {
  return nativeNotificationsAvailable() ? Native.addListener('notificationAction', callback) : null;
}
