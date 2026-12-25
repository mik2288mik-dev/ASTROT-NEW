import {
  birthdayCopy, dailyMorningCopy, forecastCopy, holidayCopy, moodCopy, readyCopy, returnCopy, seasonCopy, skyEventCopy, storyCopy,
  type PushCopy, type PushRoute, type SkyEventKind,
} from './nativePushCopy';
import { APPROXIMATE_SUN_SIGN_DATES, ZODIAC_SIGNS, type ZodiacSign } from './zodiac-utils';

export type NativeNotificationSettings = { enabled: boolean };
export type NativeNotificationKind = 'daily' | 'holiday' | 'birthday' | 'season' | 'sky' | 'ready' | 'mood' | 'story' | 'return';
export type NativeNotificationRoute = PushRoute | `friend:${string}`;
export type NativeNotificationPlan = {
  id: number; title: string; body: string; at: number; expiresAt: number;
  accountId: string; kind: NativeNotificationKind; dayKey: string; route: NativeNotificationRoute;
  lastVisitDay?: string;
};
export type NativeSkyEvent = { dayKey: string; kind: SkyEventKind };
export type NativeStoryRelease = { dayKey: string; seriesTitle: string; episodeTitle: string };
export type NativeDailyCopy = { dayKey: string; title: string; text: string };

export const SKY_EVENT_KINDS: readonly SkyEventKind[] = ['full_moon', 'new_moon', 'mercury_rx_start', 'mercury_rx_end'];
export const NATIVE_NOTIFICATION_ROUTES: readonly NativeNotificationRoute[] = ['today', 'natal', 'horoscope', 'compatibility', 'mood', 'stories', 'answer', 'day-card'];
export type NativeNotificationProfile = { sign?: ZodiacSign | null; name?: string; birthDate?: string };
export type NativeMoodWeek = { startDayKey: string; reminderTimes: [string, string] };
export const DEFAULT_NATIVE_NOTIFICATION_SETTINGS: NativeNotificationSettings = { enabled: true };
export const NATIVE_PLAN_DAYS = 14;
export const NATIVE_MAX_PER_DAY = 2;
export const NATIVE_PUSH_HOURS = { opening: '08:30', closing: '22:00', weekday: 510, weekend: 600, evening: 1260 } as const;
const HOUR = 3_600_000;
const MINUTE = 60_000;

export function localNotificationDayKey(date = new Date()): string {
  if (!Number.isFinite(date.getTime())) return '';
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function notificationTimeMinutes(value: unknown): number | null {
  if (typeof value !== 'string' || !/^\d{2}:\d{2}$/.test(value)) return null;
  const [hour, minute] = value.split(':').map(Number);
  return hour < 24 && minute < 60 ? hour * 60 + minute : null;
}

export function normalizeNativeNotificationSettings(value: unknown): NativeNotificationSettings {
  const setting = value as Partial<NativeNotificationSettings> | null | undefined;
  return { enabled: setting?.enabled !== false };
}

export function isNativeNotificationQuiet(date: Date): boolean {
  const minute = date.getHours() * 60 + date.getMinutes();
  return !Number.isFinite(minute) || minute < NATIVE_PUSH_HOURS.weekday || minute >= 22 * 60;
}

export function normalizeSkyEvents(value: unknown): NativeSkyEvent[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is NativeSkyEvent => !!item && typeof item === 'object'
    && typeof (item as NativeSkyEvent).dayKey === 'string' && /^\d{4}-\d{2}-\d{2}$/.test((item as NativeSkyEvent).dayKey)
    && SKY_EVENT_KINDS.includes((item as NativeSkyEvent).kind)).slice(0, 32);
}

/** Знак для текстов: выбранный в профиле, иначе по дате рождения. */
export function resolveNotificationSign(selected: unknown, birthDate: unknown): ZodiacSign | null {
  if (typeof selected === 'string') {
    const match = ZODIAC_SIGNS.find((sign) => sign.toLowerCase() === selected.trim().toLowerCase());
    if (match) return match;
  }
  const parsed = parseBirthDate(birthDate);
  if (!parsed) return null;
  for (const sign of ZODIAC_SIGNS) {
    const range = APPROXIMATE_SUN_SIGN_DATES[sign];
    const afterStart = parsed.month === range.startMonth && parsed.day >= range.startDay;
    const beforeEnd = parsed.month === range.endMonth && parsed.day <= range.endDay;
    const between = range.startMonth < range.endMonth && parsed.month > range.startMonth && parsed.month < range.endMonth;
    if (afterStart || beforeEnd || between) return sign;
  }
  return null;
}
function parseBirthDate(value: unknown): { month: number; day: number } | null {
  if (typeof value !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return null;
  const month = Number(match[2]);
  const day = Number(match[3]);
  return month >= 1 && month <= 12 && day >= 1 && day <= 31 ? { month, day } : null;
}
function hash(value: string): number {
  let result = 0;
  for (let i = 0; i < value.length; i++) result = (result * 31 + value.charCodeAt(i)) | 0;
  return Math.abs(result);
}
function dayNumber(date: Date): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / (24 * HOUR));
}


type Variant = (group: string, dayKey: string) => number;
type Candidate = { kind: NativeNotificationKind; copy: PushCopy; minute: number; lastVisitDay?: string };

export function planNativeNotifications(input: {
  accountId: string; language: 'ru' | 'en' | 'es'; isSetup: boolean; settings: NativeNotificationSettings;
  readDate?: string; lastVisitDay?: string; now?: Date; profile?: NativeNotificationProfile; skyEvents?: NativeSkyEvent[];
  moodWeek?: NativeMoodWeek | null; forecasts?: NativeDailyCopy[]; storyRelease?: NativeStoryRelease; variant?: Variant;
}): NativeNotificationPlan[] {
  const now = input.now || new Date();
  if (!input.accountId || !input.isSetup || !input.settings.enabled || !Number.isFinite(now.getTime())) return [];
  const lang = input.language;
  const sign = input.profile?.sign;
  const birth = parseBirthDate(input.profile?.birthDate);
  const sky = normalizeSkyEvents(input.skyEvents);
  const result: NativeNotificationPlan[] = [];
  const userSeed = hash(input.accountId);
  const lastVisitDay = input.lastVisitDay;
  const lastVisit = lastVisitDay && /^\d{4}-\d{2}-\d{2}$/.test(lastVisitDay)
    ? Date.parse(`${lastVisitDay}T00:00:00Z`) / (24 * HOUR) : NaN;

  for (let offset = 0; offset <= NATIVE_PLAN_DAYS; offset++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    const dayKey = localNotificationDayKey(day);
    const number = dayNumber(day);
    const daysAway = Number.isFinite(lastVisit) ? number - lastVisit : 0;
    const seed = (group: string) => input.variant?.(group, dayKey) ?? userSeed + number;
    const month = day.getMonth() + 1;
    const date = day.getDate();
    const weekday = day.getDay();
    const morning = weekday === 0 || weekday === 6 ? NATIVE_PUSH_HOURS.weekend : NATIVE_PUSH_HOURS.weekday;
    const midday = 13 * 60;
    const candidates: Candidate[] = [];
    if (birth?.month === month && birth.day === date) {
      candidates.push({ kind: 'birthday', copy: birthdayCopy(lang, input.profile?.name || '', seed('birthday')), minute: midday });
    }
    const holiday = holidayCopy(lang, month, date, weekday, seed);
    if (holiday) candidates.push({ kind: 'holiday', copy: holiday, minute: midday });
    if (sign && APPROXIMATE_SUN_SIGN_DATES[sign].startMonth === month && APPROXIMATE_SUN_SIGN_DATES[sign].startDay === date) {
      candidates.push({ kind: 'season', copy: seasonCopy(lang, sign), minute: midday });
    }
    for (const event of sky.filter((item) => item.dayKey === dayKey)) {
      candidates.push({ kind: 'sky', copy: skyEventCopy(lang, event.kind, seed(event.kind)),
        minute: event.kind === 'full_moon' ? 17 * 60 : NATIVE_PUSH_HOURS.evening });
    }
    if (input.storyRelease?.dayKey === dayKey) {
      const release = input.storyRelease;
      const copy = storyCopy(lang, release.seriesTitle, release.episodeTitle, seed('story-chapter'));
      if (copy) candidates.push({ kind: 'story', copy, minute: NATIVE_PUSH_HOURS.evening });
    }
    const forecast = input.forecasts?.find((item) => item.dayKey === dayKey);
    const isReturnDay = Boolean(lastVisitDay && (daysAway === 2 || daysAway === 3 || daysAway === 5 || daysAway === 7 || daysAway === 14));
    if (isReturnDay && (daysAway === 2 || daysAway === 3 || daysAway === 5 || daysAway === 7 || daysAway === 14)) {
      candidates.unshift({ kind: 'return', copy: returnCopy(lang, daysAway, seed(`return-${daysAway}`)), minute: daysAway <= 3 ? morning : midday, lastVisitDay });
    } else if (dayKey !== input.readDate && daysAway <= 1) {
      const copy = (forecast && forecastCopy(forecast.title, forecast.text))
        || dailyMorningCopy(lang, input.profile?.name, seed('daily-morning'));
      if (copy) candidates.unshift({ kind: 'daily', copy, minute: morning });
    }
    const moodTime = moodWeekTime(input.moodWeek, dayKey);
    if (moodTime !== null) candidates.push({ kind: 'mood', copy: moodCopy(lang, seed('mood-morning')), minute: moodTime });

    const slots: number[] = [];
    for (const candidate of candidates) {
      const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, candidate.minute);
      if (slots.length >= NATIVE_MAX_PER_DAY || at <= now || isNativeNotificationQuiet(at)
        || slots.some((minute) => Math.abs(minute - candidate.minute) < 180)) continue;
      const closeOfDay = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 22).getTime();
      slots.push(candidate.minute);
      result.push({
        id: 700000 + (number % 10000) * 3 + slots.length,
        title: candidate.copy.title, body: candidate.copy.body, route: candidate.copy.route,
        at: at.getTime(), expiresAt: Math.min(at.getTime() + (candidate.kind === 'daily' ? 6 * HOUR : 4 * HOUR), closeOfDay),
        accountId: input.accountId, kind: candidate.kind, dayKey,
        ...(candidate.lastVisitDay && { lastVisitDay: candidate.lastVisitDay }),
      });
    }
  }
  return result.sort((a, b) => a.at - b.at);
}

function moodWeekTime(week: NativeMoodWeek | null | undefined, dayKey: string): number | null {
  if (!week || !/^\d{4}-\d{2}-\d{2}$/.test(week.startDayKey)) return null;
  const start = Date.parse(`${week.startDayKey}T12:00:00Z`);
  const offset = Math.round((Date.parse(`${dayKey}T12:00:00Z`) - start) / (24 * HOUR));
  if (!Number.isInteger(offset) || offset < 0 || offset > 6) return null;
  const first = notificationTimeMinutes(week.reminderTimes[0]);
  return first !== null && first >= NATIVE_PUSH_HOURS.weekday && first < 17 * 60 ? first : null;
}

export function makeNativeReadyNotification(input: {
  accountId: string; language: 'ru' | 'en' | 'es'; route: 'today' | 'natal' | 'answer';
  settings: NativeNotificationSettings; copy?: PushCopy; now?: Date;
}): NativeNotificationPlan | null {
  const now = input.now || new Date();
  if (!input.accountId || !input.settings.enabled || isNativeNotificationQuiet(now)
    || isNativeNotificationQuiet(new Date(now.getTime() + 2000))) return null;
  const copy = input.copy ?? readyCopy(input.language, input.route);
  if (!copy) return null;
  return {
    id: input.route === 'today' ? 62001 : input.route === 'natal' ? 62002 : 62003,
    title: copy.title, body: copy.body, at: now.getTime() + 2000, expiresAt: now.getTime() + HOUR / 2,
    accountId: input.accountId, kind: 'ready', dayKey: localNotificationDayKey(now), route: input.route,
  };
}
