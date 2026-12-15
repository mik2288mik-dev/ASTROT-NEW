import type * as Astronomy from 'astronomy-engine';
import { natalPointsFromChart, formatDayRu, type NatalPoints } from '../futureCalendar';
import { ASPECT_DEFS } from '../transitAspects';
import { getPersonalForecastPeriodKey, resolvePersonalForecastWindow } from '../personalForecastContract';

export const planets = { Sun: 'Солнце', Mercury: 'Меркурий', Venus: 'Венера', Mars: 'Марс', Jupiter: 'Юпитер', Saturn: 'Сатурн' };
const points = { sun: 'Солнцу', moon: 'Луне', venus: 'Венере', mars: 'Марсу', ascendant: 'Асценденту', mercury: 'Меркурию' };
const links: Record<number, string> = { 0: 'в соединении', 60: 'в секстиле', 90: 'в квадратуре', 120: 'в трине', 180: 'в оппозиции' };
export type MonthRating = 'good' | 'hard' | 'mixed' | 'neutral';
export type PersonalPoints = NatalPoints & { mercury?: number };
export function personalPoints(chart: unknown): PersonalPoints | null {
  const natal = natalPointsFromChart(chart);
  if (!natal) return null;
  const mercury = (chart as { positions?: { mercury?: { longitude?: number } } }).positions?.mercury?.longitude;
  return Number.isFinite(mercury) ? { ...natal, mercury } : natal;
}
export const shiftCalendarDay = (day: string, count: number) =>
  new Date(Date.parse(day + 'T12:00:00Z') + count * 86400000).toISOString().slice(0, 10);

export function periodDates(now = new Date()) {
  const today = getPersonalForecastPeriodKey('day', now);
  const week = resolvePersonalForecastWindow('week', getPersonalForecastPeriodKey('week', now)).periodStart;
  const weekday = (new Date(today + 'T12:00Z').getUTCDay() || 7);
  return { today, week, next: shiftCalendarDay(week, 7), month: today.slice(0, 7), early: weekday >= 4, weekend: weekday >= 6 };
}

export type Factor = {
  id: string; planet: keyof typeof planets; point: keyof PersonalPoints; angle: number;
  tone: 'good' | 'hard'; orb: number; weight: number;
};
export function factorLabel(f: Factor) {
  const target = f.angle === 0
    ? ({ sun: 'Солнцем', moon: 'Луной', venus: 'Венерой', mars: 'Марсом', mercury: 'Меркурием', ascendant: 'Асцендентом' })[f.point]
    : points[f.point];
  return `${planets[f.planet]} ${links[f.angle]} ${f.angle === 0 ? 'с' : 'к'} ${target} в твоей карте`;
}

// Sample the same instant for both views, at Moscow noon. Only the close part
// of each aspect counts towards the day. The longer tails inform the week.
export function aspectsAt(engine: typeof Astronomy, natal: PersonalPoints, key: string): Factor[] {
  const time = new Date(key + 'T09:00:00Z');
  const factors: Factor[] = [];
  for (const planet of Object.keys(planets) as (keyof typeof planets)[]) {
    const lon = engine.Ecliptic(engine.GeoVector(engine.Body[planet], time, true)).elon;
    for (const point of Object.keys(natal) as (keyof PersonalPoints)[]) {
      const distance = Math.abs(((lon - natal[point]! + 540) % 360) - 180);
      for (const { angle, tone, orb: max } of ASPECT_DEFS) {
        const orb = Math.abs(distance - angle);
        const isSlow = planet === 'Saturn' || planet === 'Jupiter';
        // Keep slow background planets (Jupiter/Saturn) tightly focused on their exact peak days (~0.18° for weight >= 0.8),
        // while fast personal planets (Sun/Mercury/Venus/Mars) shape the day-to-day calendar (~0.72° for weight >= 0.8).
        const limit = Math.min(max, isSlow ? 0.9 : 3.6);
        if (orb >= limit) continue;
        const hard = tone === 'pressure' || (tone === 'accent' && (planet === 'Mars' || planet === 'Saturn'));
        factors.push({ id: [planet, point, angle].join(':'), planet, point, angle,
          tone: hard ? 'hard' : 'good', orb: +orb.toFixed(2), weight: +(1 - orb / limit).toFixed(3) });
      }
    }
  }
  return factors.sort((a, b) => b.weight - a.weight);
}

export function rateMonthDay(factors: Factor[]) {
  // Daily highlights use the closest fifth of the weekly window (0.4° or 0.6°).
  const aspects = factors.filter(f => f.weight >= 0.8);
  const sum = (tone: Factor['tone']) => aspects.reduce((n, f) => n + (f.tone === tone ? f.weight : 0), 0);
  const good = sum('good'), hard = sum('hard');
  const rating: MonthRating = !aspects.length ? 'neutral' : good > hard * 1.25 ? 'good' : hard > good * 1.25 ? 'hard' : 'mixed';
  return { rating, aspects };
}

export function buildCanvasMonthCalendar(engine: typeof Astronomy, natal: PersonalPoints, month: string) {
  const { periodStart, periodEnd } = resolvePersonalForecastWindow('month', month);
  return Array.from({ length: Number(periodEnd.slice(8)) }, (_, i) => {
    const key = shiftCalendarDay(periodStart, i);
    return { key, date: formatDayRu(key), ...rateMonthDay(aspectsAt(engine, natal, key)) };
  });
}
export type MonthCalendarDay = ReturnType<typeof buildCanvasMonthCalendar>[number];
export const monthDaySignature = (day: MonthCalendarDay) => JSON.stringify([day.rating, day.aspects.map(f => [f.id, f.tone, f.orb])]);
export type MonthCalendarCopy = Record<string, { text: string; signature: string }>;
