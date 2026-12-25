import type { SignHoroscopeReadingV2 } from '../../types';
import type { RequestLanguage } from '../requestLanguage';
import type { ZodiacKey } from '../zodiacKeys';
import {
  getCachedSignHoroscope,
  getSignHoroscopeCacheSnapshot,
  type SignHoroscopeCacheSnapshot,
} from './signCache';

export async function getCachedSignWeeklyHoroscope(
  sign: ZodiacKey,
  periodKey: string,
  language: RequestLanguage,
): Promise<SignHoroscopeReadingV2 | null> {
  return getCachedSignHoroscope('week', sign, periodKey, language);
}

export async function getSignWeeklyHoroscopeSnapshot(
  sign: ZodiacKey,
  periodKey: string,
  language: RequestLanguage,
): Promise<SignHoroscopeCacheSnapshot | null> {
  return getSignHoroscopeCacheSnapshot('week', sign, periodKey, language);
}
