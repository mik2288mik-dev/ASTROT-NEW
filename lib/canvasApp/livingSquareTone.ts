import type { PersonalForecastPackage } from '../personalForecastContract';

export type LivingSquareTone = 'favorable' | 'demanding' | null;

/** A city is never an extra forecast. Only an explicit, ready daily tone may alter its appearance. */
export function livingSquareTone(forecast: PersonalForecastPackage): LivingSquareTone {
  if (forecast.period !== 'day' || forecast.overview.status !== 'ready') return null;
  const brief = forecast.meta?.astrologerBrief;
  if (!brief || !brief.observations?.length || brief.briefSignature === 'direct-v1' || brief.briefSignature === 'direct-prose-wire-adapter') return null;
  return brief.tone === 'favorable' || brief.tone === 'demanding' ? brief.tone : null;
}
