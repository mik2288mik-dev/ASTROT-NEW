import { existsSync } from 'node:fs';
import { FORECAST_COVERS, pickForecastCover } from '../lib/forecastCovers';

it('ships the full set of winter covers with distinct local assets', () => {
  const added = FORECAST_COVERS.filter(c => c.id.startsWith('fc-winter-'));
  expect(added).toHaveLength(50);
  expect(new Set(added.map(c => c.url)).size).toBe(50);
  for (const c of added) {
    expect(existsSync('public' + c.url)).toBe(true);
    expect(c.seasons).toEqual(['winter']);
  }
});

it('keeps a date stable and avoids a repeat for 15 days even if the topic repeats', () => {
  const history: string[] = [];
  for (let d = 0; d < 90; d++) {
    const date = new Date(Date.UTC(2026, 11, 1 + d)).toISOString().slice(0, 10);
    const hint = d % 3 ? 'Тёплый день' : 'дом';
    const chosen = pickForecastCover(date, hint);
    expect(chosen.seasons).toContain('winter');
    expect(history.slice(-15)).not.toContain(chosen.id);
    expect(pickForecastCover(date, hint).id).toBe(chosen.id);
    history.push(chosen.id);
  }
  expect(pickForecastCover('2027-07-12', 'каток').seasons).not.toContain('winter');
});
