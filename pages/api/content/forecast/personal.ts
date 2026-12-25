import type { NextApiRequest, NextApiResponse } from 'next';
import { getPremiumEntitlementState } from '../../../../lib/contentArchitecture';
import {
  CONTENT_GENERATION_RETRY_AFTER_MS,
  generationInProgressPayload,
} from '../../../../lib/contentGenerationLock';
import {
  ensurePersonalForecast,
  getCompatibleStalePersonalForecast,
  getCachedPersonalForecast,
} from '../../../../lib/personalForecastCache';
import {
  createUnavailablePersonalForecast,
  getPersonalForecastPeriodKey,
  getPersonalForecastPeriodAccess,
  normalizeForecastTimezone,
  slicePersonalForecastForAccess,
  type PersonalForecastAccessPayload,
  type PersonalForecastPeriod,
} from '../../../../lib/personalForecastContract';
import { getPersonalForecastGenerationDiagnosticCode } from '../../../../lib/personalForecastGeneration';
import {
  projectPersonalForecastForWire,
  resolvePersonalForecastWireVersion,
  resolvePersonalForecastWirePromptVersion,
} from '../../../../lib/personalForecastWireCompatibility';
import {
  buildPersonalForecastPrewarmProfile,
} from '../../../../lib/personalForecastPrewarm';
import { requireAppUser } from '../../../../lib/auth/appAuth';
import { birthProfileRepository } from '../../../../lib/birthProfileRepository';
import { db } from '../../../../lib/db';
import { diagnosticErrorCode } from '../../../../lib/diagnosticTrace';
import { startServerOperationalDiagnostic } from '../../../../lib/serverOperationalDiagnostics';
import { AdminAuthError, handleAdminError } from '../../../../lib/adminAuth';
import { rememberNativeSignReader } from '../../../../lib/horoscope/signClientCompatibility';
import { hasWeekGift } from '../../../../lib/forecastGifts';
import { resolveRequestLanguage } from '../../../../lib/requestLanguage';

export const config = { maxDuration: 180 };

// Android aborts ordinary API requests after 30 seconds. Give a cold writer
// time to finish, then let the existing 202/GET polling path take over.
const FOREGROUND_GENERATION_WAIT_MS = 20_000;

function readSingleQueryValue(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (Array.isArray(value)) {
    for (const candidate of value) {
      if (typeof candidate === 'string') {
        const normalized = candidate.trim();
        if (normalized.length > 0) return normalized;
      }
    }
  }
  return '';
}

function readPeriod(req: NextApiRequest): PersonalForecastPeriod | null {
  const normalized = (req.method === 'GET'
    ? readSingleQueryValue(req.query.period)
    : String(req.body?.period || '').trim()).toLowerCase();
  if (normalized === 'today') return 'day';
  return (['day', 'week', 'month'] as const).includes(normalized as PersonalForecastPeriod)
    ? normalized as PersonalForecastPeriod
    : null;
}

function readPeriodKey(req: NextApiRequest): string {
  return req.method === 'GET'
    ? readSingleQueryValue(req.query.periodKey)
    : String(req.body?.periodKey || '').trim();
}

function readRegenerate(req: NextApiRequest): boolean {
  return req.method === 'POST' && req.body?.regenerate === true;
}

function readRegenerationAfter(req: NextApiRequest): string | null {
  if (req.method !== 'POST' || typeof req.body?.regenerationAfter !== 'string') {
    return null;
  }
  const timestamp = new Date(req.body.regenerationAfter).getTime();
  return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : null;
}

function responsePayload(
  forecast: Parameters<typeof slicePersonalForecastForAccess>[0],
  isPremium: boolean,
  source: PersonalForecastAccessPayload['source'],
  wireVersion: string,
  promptVersion: string,
) {
  const sliced = slicePersonalForecastForAccess(forecast, isPremium);
  return projectPersonalForecastForWire({
    forecast: sliced.forecast,
    accessTier: isPremium ? 'premium' : 'free',
    lockedSectionIds: sliced.lockedSectionIds,
    periodLocked: sliced.periodLocked,
    source,
  }, wireVersion, promptVersion);
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const diagnostic = startServerOperationalDiagnostic(req, res, 'personal_forecast');
  if (req.method !== 'GET' && req.method !== 'POST') {
    diagnostic.log('request', 'error', { httpStatus: 405, errorCode: 'METHOD_NOT_ALLOWED' });
    return res.status(405).json({ error: 'Method not allowed', code: 'METHOD_NOT_ALLOWED' });
  }
  try {
  const auth = await requireAppUser(req, { allowGuest: true });
  const contractVersionInput = req.method === 'GET'
    ? req.query.contractVersion
    : (req.body?.contractVersion ?? req.query.contractVersion);
  const wireVersion = resolvePersonalForecastWireVersion(
    req.method === 'GET' ? (contractVersionInput === undefined ? undefined : readSingleQueryValue(contractVersionInput)) : contractVersionInput,
  );
  const promptVersionInput = req.method === 'GET'
    ? req.query.promptVersion
    : (req.body?.promptVersion ?? req.query.promptVersion);
  const wirePromptVersion = wireVersion
    ? resolvePersonalForecastWirePromptVersion(wireVersion, promptVersionInput)
    : null;
  if (!wireVersion || !wirePromptVersion) {
    diagnostic.log('validation', 'error', { httpStatus: 400, errorCode: 'PERSONAL_FORECAST_CONTRACT_UNSUPPORTED' });
    return res.status(400).json({
      error: 'Unsupported personal forecast format. Update the application.',
      message: 'Обнови приложение, чтобы открыть личный прогноз.',
      code: 'PERSONAL_FORECAST_CONTRACT_UNSUPPORTED',
    });
  }
  const userId = String(auth.userId);
  diagnostic.setUser(userId);
  await rememberNativeSignReader(req, auth, wireVersion);
  const [user, birthSettings] = await Promise.all([
    db.users.get(userId, { hydratePrimaryChart: false }),
    birthProfileRepository.get(userId),
  ]);
  const baseProfile = buildPersonalForecastPrewarmProfile(userId, user, birthSettings);
  if (!baseProfile) {
    diagnostic.log('profile', 'error', { httpStatus: 409, errorCode: 'PERSONAL_FORECAST_PROFILE_REQUIRED' });
    return res.status(409).json({ error: 'Birth profile required', code: 'PERSONAL_FORECAST_PROFILE_REQUIRED' });
  }
  const requestLanguage = resolveRequestLanguage(req, undefined, baseProfile.language);
  const profile = { ...baseProfile, language: requestLanguage };
  const period = readPeriod(req);
  if (!period) {
    diagnostic.log('validation', 'error', { httpStatus: 400, errorCode: 'PERSONAL_FORECAST_PERIOD_INVALID' });
    return res.status(400).json({
      error: 'Bad request',
      code: 'PERSONAL_FORECAST_PERIOD_INVALID',
    });
  }
  const timezone = normalizeForecastTimezone(profile.birthTimezone);
  const requestedPeriodKey = readPeriodKey(req);
  const periodKey = requestedPeriodKey
    || getPersonalForecastPeriodKey(period, new Date(), timezone);
  const entitlement = await getPremiumEntitlementState(userId);
  // A gifted week (seven days in a row, a year with NEBO) opens the current week reading as for NEBO Premium.
  const weekGift = !entitlement.isPremium && period === 'week'
    && getPersonalForecastPeriodAccess({ accessTier: 'premium', period, periodKey, timezone }) === 'allowed'
    && await hasWeekGift(userId, periodKey).catch(() => false);
  const premiumAccess = entitlement.isPremium || weekGift;
  const accessTier = premiumAccess ? 'premium' as const : 'free' as const;
  const periodAccess = getPersonalForecastPeriodAccess({ accessTier, period, periodKey, timezone });
  if (periodAccess === 'outside_horizon') {
    diagnostic.log('validation', 'error', { period, httpStatus: 400, errorCode: 'PERSONAL_FORECAST_PERIOD_KEY_INVALID' });
    return res.status(400).json({
      error: 'Personal forecast date is outside the available range',
      code: 'PERSONAL_FORECAST_PERIOD_KEY_INVALID',
    });
  }
  const regenerate = readRegenerate(req);
  const regenerationAfter = readRegenerationAfter(req);
  const cacheInput = { userId, profile, accessTier, period, periodKey };
  if (periodAccess === 'premium_required') {
    diagnostic.log('access', 'error', { period, httpStatus: 403, errorCode: 'PERSONAL_FORECAST_PREMIUM_REQUIRED' });
    return res.status(403).json({
      error: 'Premium required',
      code: 'PERSONAL_FORECAST_PREMIUM_REQUIRED',
    });
  }
  try {
    if (!regenerate) {
      const cached = await getCachedPersonalForecast(cacheInput).catch((error) => {
        if (req.method === 'GET') throw error;
        diagnostic.error('cache_read', error, 'PERSONAL_FORECAST_CACHE_READ_FAILED', { period });
        return null;
      });
      if (cached) {
        const generatedAt = new Date(cached.forecast.meta.generatedAt).getTime();
        const minimumGeneratedAt = regenerationAfter
          ? new Date(regenerationAfter).getTime()
          : Number.NaN;
        if (
          !Number.isFinite(minimumGeneratedAt)
          || generatedAt > minimumGeneratedAt
        ) {
          diagnostic.log('cache_read', 'cache_hit', { period, source: 'cache', httpStatus: 200 });
          return res.status(200).json(
            responsePayload(cached.forecast, premiumAccess, 'cache', wireVersion, wirePromptVersion),
          );
        }
      }
      const stale = regenerationAfter
        ? null
        : await getCompatibleStalePersonalForecast(cacheInput).catch((error) => {
          diagnostic.error('stale_read', error, 'PERSONAL_FORECAST_STALE_READ_FAILED', { period });
          return null;
        });
      if (stale) {
        void ensurePersonalForecast(cacheInput).catch((error) => {
          diagnostic.error('lazy_refresh', error, 'PERSONAL_FORECAST_LAZY_REFRESH_FAILED', { period });
        });
        diagnostic.log('stale_read', 'cache_hit', { period, source: 'stale', httpStatus: 200 });
        return res.status(200).json(responsePayload(
          stale.forecast,
          premiumAccess,
          'stale',
          wireVersion,
          wirePromptVersion,
        ));
      }
    }
    if (req.method === 'GET') {
      // A JSON cache-miss response remains consumable by older Android APKs
      // whose native Response adapter cannot represent an empty HTTP 204.
      diagnostic.log('cache_read', 'cache_miss', { period, source: 'cache', httpStatus: 404 });
      return res.status(404).json({
        error: 'Personal forecast not ready',
        code: 'PERSONAL_FORECAST_NOT_READY',
      });
    }

    const foregroundStartedAt = Date.now();
    const minimumGeneratedAt = regenerationAfter
      || (regenerate ? new Date(foregroundStartedAt).toISOString() : null);
    const pendingGeneration = (async () => {
      const generated = await ensurePersonalForecast(cacheInput, {
        forceRegenerate: regenerate,
        minimumGeneratedAt,
      });
      if (generated.status === 'ready') return generated;

      // App-open prewarming may already own this generation. Keep the POST
      // waiting within its existing budget instead of sending older APKs into
      // increasingly slow client retries. Cache-only GETs remain immediate.
      diagnostic.log('generation_wait', 'in_progress', { period });
      while (Date.now() - foregroundStartedAt < FOREGROUND_GENERATION_WAIT_MS) {
        const remainingMs = FOREGROUND_GENERATION_WAIT_MS - (Date.now() - foregroundStartedAt);
        await new Promise((resolve) => setTimeout(resolve, Math.min(CONTENT_GENERATION_RETRY_AFTER_MS, remainingMs)));
        if (Date.now() - foregroundStartedAt >= FOREGROUND_GENERATION_WAIT_MS) break;
        const cached = await getCachedPersonalForecast(cacheInput);
        if (
          cached
          && (!minimumGeneratedAt || Date.parse(cached.forecast.meta.generatedAt) > Date.parse(minimumGeneratedAt))
        ) {
          return { status: 'ready' as const, value: cached.forecast, fromCache: true };
        }
      }
      return generated;
    })();
    let foregroundTimer: ReturnType<typeof setTimeout> | undefined;
    const generated = await Promise.race([
      pendingGeneration,
      new Promise<{ status: 'in_progress'; retryAfterMs: number }>((resolve) => {
        foregroundTimer = setTimeout(() => resolve({
          status: 'in_progress',
          retryAfterMs: CONTENT_GENERATION_RETRY_AFTER_MS,
        }), FOREGROUND_GENERATION_WAIT_MS);
      }),
    ]).finally(() => {
      if (foregroundTimer) clearTimeout(foregroundTimer);
    });
    if (generated.status === 'in_progress') {
      // The request may have timed out of its foreground budget while the
      // provider is still writing. Record a later failure without leaving an
      // unhandled rejection after the HTTP response has been sent.
      void pendingGeneration.catch((error) => {
        const code = getPersonalForecastGenerationDiagnosticCode(error);
        diagnostic.error('generation', error, code, {
          period,
          errorCode: code,
        });
      });
      diagnostic.log('generation', 'in_progress', { period, httpStatus: 202 });
      return res.status(202).json({
        ...generationInProgressPayload(generated.retryAfterMs),
        forecast: createUnavailablePersonalForecast(
          period,
          periodKey,
          timezone,
          profile.language,
          'generating',
          'PERSONAL_FORECAST_GENERATING',
        ),
      });
    }
    diagnostic.log('generation', 'ok', {
      period,
      source: generated.fromCache ? 'cache' : 'generated',
      httpStatus: 200,
    });
    return res.status(200).json(responsePayload(
      generated.value,
      premiumAccess,
      generated.fromCache ? 'cache' : 'generated',
      wireVersion,
      wirePromptVersion,
    ));
  } catch (error) {
    const diagnosticCode = getPersonalForecastGenerationDiagnosticCode(error);
    diagnostic.error('generation', error, diagnosticCode, {
      period,
      errorCode: diagnosticCode,
      httpStatus: 503,
    });
    const staleFallback = await getCompatibleStalePersonalForecast(cacheInput).catch(() => null);
    if (staleFallback) {
      diagnostic.log('stale_read', 'cache_hit', { period, source: 'stale', httpStatus: 200 });
      return res.status(200).json(responsePayload(
        staleFallback.forecast,
        premiumAccess,
        'stale',
        wireVersion,
        wirePromptVersion,
      ));
    }

    return res.status(503).json({
      error: 'Personal forecast generating',
      code: diagnosticCode,
      forecast: createUnavailablePersonalForecast(
        period,
        periodKey,
        timezone,
        profile.language,
        'generating',
        diagnosticCode,
      ),
    });
  }
  } catch (error) {
    if (error instanceof AdminAuthError) {
      diagnostic.error('request', error, error.code, {
        httpStatus: error.status,
        errorCode: error.code,
      });
      return handleAdminError(res, error);
    }
    diagnostic.error('request', error, diagnosticErrorCode(error, 'PERSONAL_FORECAST_REQUEST_FAILED'), {
      httpStatus: 503,
    });
    return res.status(503).json({
      error: 'Personal forecast unavailable',
      code: diagnosticErrorCode(error, 'PERSONAL_FORECAST_REQUEST_FAILED'),
    });
  }
}
