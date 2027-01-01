import type { UserProfile } from '../types';
import { apiFetch } from './apiClient';
import { resolveClientLanguage } from './clientLanguage';
import { getMobileBuildIdentity } from './mobileBuildIdentity';
import { getOrCalculateChart } from './chartService';
import { getProfile, saveProfile, startGuestAccount } from './storageService';
import { clearNatalUnifiedReadingCache } from './natalUnifiedReadingService';
import { writeLocalNatalChart } from '../lib/localNatalChartCache';
import { t } from '../lib/i18n';

/**
 * What the first form of the new interface needs from the server: consents,
 * the birth city and the first chart. Same steps and same order as the old form.
 */

const REQUIRED_DOCUMENTS = ['terms', 'personal_data'] as const;

export type BirthCity = { label: string; name: string; lat: number; lon: number; timezone: string | null };

export async function searchBirthCities(query: string, signal?: AbortSignal): Promise<BirthCity[]> {
  const text = query.trim();
  if (text.length < 2) return [];
  const lang = resolveClientLanguage();
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(text)}&count=5&language=${lang}&format=json`;
  const response = await fetch(url, { signal });
  const data = await response.json() as { results?: Array<{ name: string; admin1?: string; country?: string; latitude: number; longitude: number; timezone?: string }> };
  return (data.results ?? []).filter((city) =>
    city.name?.trim() && Number.isFinite(city.latitude) && Math.abs(city.latitude) <= 90
    && Number.isFinite(city.longitude) && Math.abs(city.longitude) <= 180,
  ).map((city) => ({
    label: [city.name, city.admin1, city.country].filter(Boolean).join(', '),
    name: city.name,
    lat: city.latitude,
    lon: city.longitude,
    timezone: city.timezone ?? null,
  }));
}

/** A new keystroke invalidates the previous result even while the next search is debouncing. */
export function createBirthCitySearch() {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let active: AbortController | undefined;
  const cancel = () => {
    clearTimeout(timer);
    active?.abort();
    active = undefined;
  };
  const search = (text: string, show: (cities: BirthCity[]) => void) => {
    cancel();
    if (text.trim().length < 2) return;
    const controller = new AbortController();
    active = controller;
    timer = setTimeout(async () => {
      const cities = await searchBirthCities(text, controller.signal).catch(() => []);
      if (!controller.signal.aborted) show(cities);
    }, 300);
  };
  return { search, cancel };
}

export async function acceptRequiredDocuments(language: string): Promise<void> {
  // Server and Postgres CHECK constraint accept 'ru' | 'en'; normalize 'es' (or other non-RU locales) to 'en'
  // so Spanish onboarding never fails with HTTP 400 on either live or newly deployed backends.
  const serverLanguage: 'ru' | 'en' = language === 'ru' ? 'ru' : 'en';
  const read = await apiFetch('/api/users/legal-acknowledgements', { method: 'GET', credentials: 'include', cache: 'no-store', headers: { Accept: 'application/json' } });
  const summary = await read.json().catch(() => null) as { documents?: Array<{ documentType: string; accepted: boolean }> } | null;
  if (!read.ok || !Array.isArray(summary?.documents)) throw new Error(t('Не удалось сохранить согласие. Проверь интернет и попробуй ещё раз.'));
  const identity = await getMobileBuildIdentity();
  const metadata = {
    source: 'onboarding_legal',
    language: serverLanguage,
    ...(identity.appVersion ? { appVersionName: identity.appVersion } : {}),
    ...(identity.versionCode ? { appVersionCode: identity.versionCode } : {}),
    ...(identity.distributionChannel ? { distributionChannel: identity.distributionChannel } : {}),
  };
  for (const documentType of REQUIRED_DOCUMENTS) {
    if (summary?.documents?.some((document) => document.documentType === documentType && document.accepted)) continue;
    const response = await apiFetch('/api/users/legal-acknowledgements', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ documentType, action: 'accepted', ...metadata }),
    });
    if (!response.ok) {
      const payload = await response.json().catch(() => null) as { message?: string } | null;
      throw new Error(payload?.message || t('Не удалось сохранить согласие. Попробуй ещё раз.'));
    }
  }
}

export type EntryDraft = {
  name: string;
  gender: 'male' | 'female' | null;
  birthDate: string;
  birthTime: string;
  birthPlace: string;
  city: BirthCity | null;
};

function isUserIdMismatchError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error || '');
  return /USER_ID_MISMATCH|403/i.test(message);
}

/** Saves the birth data, calculates the chart, and marks the account as set up. */
export async function completeEntry(profile: UserProfile, draft: EntryDraft): Promise<void> {
  // Always align with the server's active authenticated session for guests so
  // a freshly minted native/web guest token never collides with a stale profile.id.
  let activeProfile: UserProfile = profile;
  if (profile.isGuest) {
    const serverProfile = await getProfile({ maxAttempts: 1 }).catch(() => null);
    if (serverProfile && serverProfile.id) {
      activeProfile = serverProfile;
    }
  }
  await acceptRequiredDocuments(resolveClientLanguage(activeProfile.language));
  const birthPlace = draft.birthPlace.trim();
  const city = draft.city?.label.trim() === birthPlace ? draft.city : null;
  const buildPending = (base: UserProfile): UserProfile => ({
    ...base,
    name: draft.name || base.name,
    gender: draft.gender ?? base.gender,
    birthDate: draft.birthDate,
    birthTime: draft.birthTime,
    birthTimeMode: draft.birthTime ? 'exact' : 'unknown',
    birthTimeUncertaintyMinutes: null,
    birthTimeRangeStart: null,
    birthTimeRangeEnd: null,
    birthPlace,
    birthLatitude: city?.lat ?? null,
    birthLongitude: city?.lon ?? null,
    birthTimezone: city?.timezone ?? null,
    isSetup: false,
  });
  let pending = buildPending(activeProfile);
  try {
    await saveProfile(pending);
  } catch (error) {
    if (!isUserIdMismatchError(error)) throw error;
    const recovered = await getProfile({ maxAttempts: 1 }).catch(() => null)
      ?? await startGuestAccount();
    await acceptRequiredDocuments(resolveClientLanguage(recovered.language));
    pending = buildPending(recovered);
    await saveProfile(pending);
  }
  const chart = await getOrCalculateChart(pending);
  const birth = chart.birth;
  const latitude = birth?.latitude ?? chart.latitude;
  const longitude = birth?.longitude ?? chart.longitude;
  const finished: UserProfile = {
    ...pending,
    isSetup: true,
    birthTime: birth?.time?.localTime ?? pending.birthTime,
    birthTimeMode: birth?.time?.mode ?? pending.birthTimeMode,
    birthTimezone: city?.timezone || birth?.timezone || chart.timezone || null,
    birthLatitude: city?.lat ?? (Number.isFinite(latitude) ? latitude : null),
    birthLongitude: city?.lon ?? (Number.isFinite(longitude) ? longitude : null),
  };
  clearNatalUnifiedReadingCache(String(finished.id));
  await saveProfile(finished);
  writeLocalNatalChart(finished, chart);
}

export function readableEntryError(error: unknown): string {
  const message = error instanceof Error ? error.message : '';
  const lower = message.toLowerCase();
  if (lower.includes('location') || lower.includes('coordinates') || lower.includes('not found') || lower.includes('geocod')) return t('Не получилось найти этот город. Выбери его из списка под полем.');
  if (lower.includes('network') || lower.includes('fetch') || lower.includes('timeout')) return t('Нет связи с сервером. Проверь интернет и попробуй ещё раз.');
  if (/[а-яё]/iu.test(message)) return t(message);
  return t('Не получилось посчитать карту. Попробуй ещё раз.');
}
