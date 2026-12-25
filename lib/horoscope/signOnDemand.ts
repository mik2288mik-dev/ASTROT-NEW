import type { SignHoroscopePeriod, SignHoroscopeReadingV2 } from '../../types';
import type { RequestLanguage } from '../requestLanguage';
import type { ZodiacKey } from '../zodiacKeys';
import { logForecastDeliveryMetric } from '../forecastDeliveryMetrics';
import { getCachedSignHoroscope, storeSignHoroscope } from './signCache';
import type { SignHoroscopeBatchGenerationResult } from './signGeneration';
import { buildSignSkyBatchDigest, type SignSkyBatchDigest } from './signSkyDigest';

export type OnDemandSignHoroscopeResult = {
  reading: SignHoroscopeReadingV2;
  source: 'cache' | 'generated';
  stale: false;
};

export interface SignOnDemandRuntime {
  readCached: (
    period: SignHoroscopePeriod,
    sign: ZodiacKey,
    periodKey: string,
    language: RequestLanguage,
  ) => Promise<SignHoroscopeReadingV2 | null>;
  buildDigest: (period: SignHoroscopePeriod, periodKey: string) => SignSkyBatchDigest;
  generate: (
    digest: SignSkyBatchDigest,
    signs: readonly ZodiacKey[],
    language: RequestLanguage,
  ) => Promise<SignHoroscopeBatchGenerationResult>;
  store: (
    period: SignHoroscopePeriod,
    periodKey: string,
    language: RequestLanguage,
    reading: SignHoroscopeReadingV2,
  ) => Promise<void>;
}

const digestCache = new Map<string, SignSkyBatchDigest>();
const inFlight = new Map<string, Promise<OnDemandSignHoroscopeResult | null>>();

function readOrBuildDigest(period: SignHoroscopePeriod, periodKey: string): SignSkyBatchDigest {
  const key = `${period}:${periodKey}`;
  const cached = digestCache.get(key);
  if (cached) return cached;
  const digest = buildSignSkyBatchDigest(period, periodKey);
  digestCache.set(key, digest);
  while (digestCache.size > 16) {
    const oldest = digestCache.keys().next().value as string | undefined;
    if (!oldest) break;
    digestCache.delete(oldest);
  }
  return digest;
}

const DEFAULT_RUNTIME: SignOnDemandRuntime = {
  readCached: getCachedSignHoroscope,
  buildDigest: readOrBuildDigest,
  generate: async (digest, signs, language) => {
    const { generateSignHoroscopeBatch } = await import('./signGeneration');
    return generateSignHoroscopeBatch(digest, signs, language);
  },
  store: storeSignHoroscope,
};

/** Only non-Russian sign horoscopes generate on demand; RU stays on the monthly prewarm scheduler. */
export function isOnDemandSignLanguage(language: RequestLanguage): language is 'en' | 'es' {
  return language === 'en' || language === 'es';
}

export async function ensureOnDemandSignHoroscope(
  period: SignHoroscopePeriod,
  sign: ZodiacKey,
  periodKey: string,
  language: RequestLanguage,
  runtime: SignOnDemandRuntime = DEFAULT_RUNTIME,
): Promise<OnDemandSignHoroscopeResult | null> {
  const existing = await runtime.readCached(period, sign, periodKey, language);
  if (existing) {
    return { reading: existing, source: 'cache', stale: false };
  }

  // Russian horoscopes are served exclusively from the background scheduler cache.
  if (!isOnDemandSignLanguage(language)) {
    return null;
  }

  const dedupeKey = `${period}:${periodKey}:${sign}:${language}`;
  const pending = inFlight.get(dedupeKey);
  if (pending) {
    return pending;
  }

  const task = (async (): Promise<OnDemandSignHoroscopeResult | null> => {
    const rechecked = await runtime.readCached(period, sign, periodKey, language);
    if (rechecked) {
      return { reading: rechecked, source: 'cache', stale: false };
    }

    const digest = runtime.buildDigest(period, periodKey);
    const batch = await runtime.generate(digest, [sign], language);
    const reading = batch.readings.find((item) => item.sign === sign);
    if (!reading) {
      return null;
    }

    await runtime.store(period, periodKey, language, reading);
    logForecastDeliveryMetric({
      domain: 'sign',
      outcome: 'generated',
      period,
      periodKey,
      language: language === 'en' ? 'en' : 'ru',
      signBatchGenerationCount: 1,
    });
    return { reading, source: 'generated', stale: false };
  })().finally(() => {
    if (inFlight.get(dedupeKey) === task) {
      inFlight.delete(dedupeKey);
    }
  });

  inFlight.set(dedupeKey, task);
  return task;
}

export function clearOnDemandSignInFlightForTests(): void {
  inFlight.clear();
}
