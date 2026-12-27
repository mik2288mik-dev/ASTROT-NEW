import { TAROT_CARDS } from '../lib/tarot';
import { RUNES } from '../lib/runes';
import { getRuneDayTheme, getTarotDayTheme, RUNE_THEME, TAROT_CARD_THEME } from '../lib/oracleThemes';

const CYR = /[А-Яа-яЁё]/;

describe('Oracle color themes for Card of the Day and Rune of the Day', () => {
  it('explicitly maps all 78 Tarot cards with localized RU/EN/ES labels and colors', () => {
    expect(TAROT_CARDS).toHaveLength(78);
    expect(Object.keys(TAROT_CARD_THEME)).toHaveLength(78);
    for (const card of TAROT_CARDS) {
      expect(TAROT_CARD_THEME[card.slug]).toBeDefined();
      const ru = getTarotDayTheme(card.slug, 'ru');
      const en = getTarotDayTheme(card.slug, 'en');
      const es = getTarotDayTheme(card.slug, 'es');
      expect(ru.label).toBeTruthy();
      expect(en.label).toBeTruthy();
      expect(es.label).toBeTruthy();
      expect(CYR.test(en.label)).toBe(false);
      expect(CYR.test(es.label)).toBe(false);
      expect(ru.bg).toContain('rgba(');
      expect(ru.dot).toMatch(/^#/);
    }
    expect(getTarotDayTheme('lovers', 'ru').label).toBe('Карта любви');
    expect(getTarotDayTheme('sun', 'ru').label).toBe('Карта удачи');
    expect(getTarotDayTheme('tower', 'ru').label).toBe('Карта осторожности');
    expect(getTarotDayTheme('pentacles-ace', 'ru').label).toBe('Карта денег');
  });

  it('explicitly maps all 24 Elder Futhark runes with localized RU/EN/ES labels and colors', () => {
    expect(RUNES).toHaveLength(24);
    expect(Object.keys(RUNE_THEME)).toHaveLength(24);
    for (const rune of RUNES) {
      expect(RUNE_THEME[rune.slug]).toBeDefined();
      const ru = getRuneDayTheme(rune.slug, 'ru');
      const en = getRuneDayTheme(rune.slug, 'en');
      const es = getRuneDayTheme(rune.slug, 'es');
      expect(ru.label).toBeTruthy();
      expect(en.label).toBeTruthy();
      expect(es.label).toBeTruthy();
      expect(CYR.test(en.label)).toBe(false);
      expect(CYR.test(es.label)).toBe(false);
    }
    expect(getRuneDayTheme('fehu', 'ru').label).toBe('Руна достатка');
    expect(getRuneDayTheme('sowilo', 'ru').label).toBe('Руна удачи');
    expect(getRuneDayTheme('gebo', 'ru').label).toBe('Руна любви');
    expect(getRuneDayTheme('thurisaz', 'ru').label).toBe('Руна осторожности');
  });
});
