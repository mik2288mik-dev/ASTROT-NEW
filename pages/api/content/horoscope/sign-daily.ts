import type { NextApiRequest, NextApiResponse } from 'next';
import { getMoscowTodayKey } from '../../../../lib/date-utils';
import { AdminAuthError, handleAdminError } from '../../../../lib/adminAuth';
import { requireAppUser, type AppUserContext } from '../../../../lib/auth/appAuth';
import { getPremiumEntitlementState } from '../../../../lib/contentArchitecture';
import {
  getCachedSignDailyHoroscope,
  getSignDailyHoroscopeSnapshot,
  normalizeZodiacKey,
} from '../../../../lib/horoscope/signDaily';
import {
  ensureOnDemandSignHoroscope,
  isOnDemandSignLanguage,
} from '../../../../lib/horoscope/signOnDemand';
import { projectSignHoroscopeForWire } from '../../../../lib/horoscope/signWireCompatibility';
import { resolveSignHoroscopeRequestVersion } from '../../../../lib/horoscope/signClientCompatibility';
import { withRequestTelemetry } from '../../../../lib/requestTelemetry';
import { resolveRequestLanguage } from '../../../../lib/requestLanguage';

export const config = { maxDuration: 90 };

function readDate(req: NextApiRequest): string {
  const raw = String((req.method === 'GET' ? req.query.date : req.body?.date) || '').trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : getMoscowTodayKey();
}

function readLanguage(req: NextApiRequest) {
  const explicit = req.method === 'GET' ? (req.query.language ?? req.query.lang) : (req.body?.language ?? req.body?.lang);
  return resolveRequestLanguage(req, explicit);
}

function nextMoscowDayKey(todayKey: string): string {
  return new Date(Date.parse(`${todayKey}T12:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
}

async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const sign = normalizeZodiacKey(String((req.method === 'GET' ? req.query.sign : req.body?.sign) || ''));
  const date = readDate(req);
  const language = readLanguage(req);
  const userAgent = String(req.headers?.['user-agent'] || '');
  const today = getMoscowTodayKey();
  const tomorrow = nextMoscowDayKey(today);
  const isTomorrow = date === tomorrow;

  // Today is public Free content; tomorrow is Premium-only from the same
  // prewarmed monthly cache. Any other date is rejected.
  if (date !== today && !isTomorrow) {
    return res.status(400).json({ error: 'PERIOD_NOT_CURRENT', code: 'PERIOD_NOT_CURRENT' });
  }

  let auth: AppUserContext | undefined;
  if (isTomorrow) {
    try {
      auth = await requireAppUser(req, { allowGuest: true });
    } catch (error) {
      if (error instanceof AdminAuthError) return handleAdminError(res, error);
      throw error;
    }
    const entitlement = await getPremiumEntitlementState(auth.userId);
    if (!entitlement.isPremium) {
      return res.status(403).json({
        error: 'Premium required',
        code: 'PREMIUM_REQUIRED',
        premiumRequired: true,
      });
    }
  }

  const schemaVersion = await resolveSignHoroscopeRequestVersion(
    req, req.method === 'GET' ? req.query.schemaVersion : req.body?.schemaVersion, auth,
  );
  if (!schemaVersion) return res.status(400).json({ code: 'SIGN_HOROSCOPE_FORMAT_UNSUPPORTED' });

  if (!sign) {
    return res.status(400).json({
      error: 'BAD_REQUEST',
      message: 'sign must be one of the zodiac keys',
    });
  }

  if (isTomorrow) {
    if (isOnDemandSignLanguage(language)) {
      const onDemand = await ensureOnDemandSignHoroscope('day', sign, date, language).catch((err) => {
        console.warn('[sign-daily] on-demand tomorrow generation failed:', err instanceof Error ? err.message : err);
        return null;
      });
      if (onDemand) {
        res.setHeader('Cache-Control', 'private, no-store');
        return res.status(200).json({
          reading: projectSignHoroscopeForWire(onDemand.reading, userAgent, schemaVersion),
          source: onDemand.source,
          stale: false,
        });
      }
      return res.status(404).json({ error: 'NOT_FOUND', code: 'SIGN_HOROSCOPE_NOT_READY' });
    }
    const reading = await getCachedSignDailyHoroscope(sign, date, language);
    if (!reading) {
      return res.status(404).json({ error: 'NOT_FOUND', code: 'SIGN_HOROSCOPE_NOT_READY' });
    }
    res.setHeader('Cache-Control', 'private, no-store');
    return res.status(200).json({
      reading: projectSignHoroscopeForWire(reading, userAgent, schemaVersion),
      source: 'cache',
      stale: false,
    });
  }

  if (isOnDemandSignLanguage(language)) {
    const onDemand = await ensureOnDemandSignHoroscope('day', sign, date, language).catch((err) => {
      console.warn('[sign-daily] on-demand generation failed:', err instanceof Error ? err.message : err);
      return null;
    });
    if (onDemand) {
      return res.status(200).json({
        reading: projectSignHoroscopeForWire(onDemand.reading, userAgent, schemaVersion),
        source: onDemand.source,
        stale: false,
      });
    }
  }

  const snapshot = await getSignDailyHoroscopeSnapshot(sign, date, language);
  if (!snapshot) {
    return res.status(404).json({ error: 'NOT_FOUND', code: 'SIGN_HOROSCOPE_NOT_READY' });
  }
  return res.status(200).json({
    reading: projectSignHoroscopeForWire(snapshot.reading, userAgent, schemaVersion),
    source: snapshot.stale ? 'stale' : 'cache',
    stale: snapshot.stale,
  });
}

export default withRequestTelemetry('/api/content/horoscope/sign-daily', handler);
