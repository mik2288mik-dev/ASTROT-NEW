import type { SignHoroscopeReadingV2 } from '../../types';
import type { RequestLanguage } from '../requestLanguage';
import {
  ZODIAC_KEYS,
  normalizeZodiacKey,
  type ZodiacKey,
} from '../zodiacKeys';
import {
  getCachedSignHoroscope,
  getSignHoroscopeCacheSnapshot,
  type SignHoroscopeCacheSnapshot,
} from './signCache';
export { normalizeEngagementKey } from './signEngagement';

export { ZODIAC_KEYS, normalizeZodiacKey };
export type { ZodiacKey };

export async function getCachedSignDailyHoroscope(
  sign: ZodiacKey,
  date: string,
  language: RequestLanguage,
): Promise<SignHoroscopeReadingV2 | null> {
  return getCachedSignHoroscope('day', sign, date, language);
}

export async function getSignDailyHoroscopeSnapshot(
  sign: ZodiacKey,
  date: string,
  language: RequestLanguage,
): Promise<SignHoroscopeCacheSnapshot | null> {
  return getSignHoroscopeCacheSnapshot('day', sign, date, language);
}
