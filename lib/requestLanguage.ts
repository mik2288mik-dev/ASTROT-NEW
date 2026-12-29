import type { IncomingMessage } from 'http';

export type RequestLanguage = 'ru' | 'en' | 'es';

export const SUPPORTED_REQUEST_LANGUAGES: readonly RequestLanguage[] = ['ru', 'en', 'es'];
export const NEBO_LANG_HEADER = 'x-nebo-lang';

type LanguageRequestLike = {
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
  headers?: IncomingMessage['headers'] | Record<string, string | string[] | undefined>;
} | null | undefined;

function firstString(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (Array.isArray(value)) {
    for (const item of value) {
      if (typeof item === 'string' && item.trim()) return item.trim();
    }
  }
  return '';
}

export function isRequestLanguage(value: unknown): value is RequestLanguage {
  return value === 'ru' || value === 'en' || value === 'es';
}

export function normalizeRequestLanguage(value: unknown): RequestLanguage | null {
  const raw = firstString(value).toLowerCase();
  if (!raw) return null;
  if (raw === 'ru' || raw.startsWith('ru-') || raw.startsWith('ru_')) return 'ru';
  if (raw === 'en' || raw.startsWith('en-') || raw.startsWith('en_')) return 'en';
  if (raw === 'es' || raw.startsWith('es-') || raw.startsWith('es_')) return 'es';
  return null;
}

function readHeader(
  headers: NonNullable<LanguageRequestLike>['headers'],
  name: string,
): unknown {
  if (!headers || typeof headers !== 'object') return undefined;
  const target = name.toLowerCase();
  const direct = (headers as Record<string, unknown>)[target];
  if (direct !== undefined) return direct;
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() === target) return value;
  }
  return undefined;
}

function readBodyLanguage(body: unknown): unknown {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return undefined;
  const record = body as Record<string, unknown>;
  return record.lang ?? record.language ?? record.locale;
}

/**
 * Resolves the active content language ('ru' | 'en' | 'es') for an API request.
 * Priority:
 *   1. Explicit bodyLang argument
 *   2. Explicit query param (lang / language / locale)
 *   3. Explicit body field (lang / language / locale)
 *   4. X-NEBO-Lang request header
 *   5. User profile language
 *   6. Default 'ru'
 */
export function resolveRequestLanguage(
  req?: LanguageRequestLike,
  bodyLang?: unknown,
  profileLang?: unknown,
): RequestLanguage {
  const fromExplicit = normalizeRequestLanguage(bodyLang);
  if (fromExplicit) return fromExplicit;

  const query = req?.query;
  const fromQuery = normalizeRequestLanguage(query?.lang ?? query?.language ?? query?.locale);
  if (fromQuery) return fromQuery;

  const fromBody = normalizeRequestLanguage(readBodyLanguage(req?.body));
  if (fromBody) return fromBody;

  const fromHeader = normalizeRequestLanguage(readHeader(req?.headers, NEBO_LANG_HEADER));
  if (fromHeader) return fromHeader;

  const fromProfile = normalizeRequestLanguage(profileLang);
  if (fromProfile) return fromProfile;

  return 'ru';
}
