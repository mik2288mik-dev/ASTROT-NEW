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

  it('keeps Card of the Day and Rune of the Day reading text frameless with verdict pill under card/rune and localized advicePrefix', () => {
    const fs = require('node:fs');
    const path = require('node:path');
    const tpl = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'lib', 'canvasApp', 'template.json'), 'utf8'));
    const findByClass = (node: unknown, cls: string): unknown => {
      if (!Array.isArray(node)) return null;
      const attrs = node[1];
      if (attrs && typeof attrs === 'object' && typeof (attrs as Record<string, unknown>).class === 'string' && ((attrs as Record<string, unknown>).class as string).split(/\s+/).includes(cls)) {
        return node;
      }
      if (Array.isArray(node[2])) {
        for (const child of node[2]) {
          const found = findByClass(child, cls);
          if (found) return found;
        }
      }
      return null;
    };
    const tarotReading = JSON.stringify(findByClass(tpl[0], 'nb-day-card-reading-inner'));
    const runeReading = JSON.stringify(findByClass(tpl[0], 'nb-day-rune-center'));
    const redealBtn = JSON.stringify(findByClass(tpl[0], 'nb-day-redeal'));
    // Description must stay frameless (no themeCardBorder box around the reading)
    expect(tarotReading).not.toContain('themeCardBorder');
    expect(runeReading).not.toContain('themeCardBorder');
    // Verdict pills sit right below the card and rune stone
    expect(tarotReading).toContain('{{ card.themeLabel }}');
    expect(runeReading).toContain('{{ runeCard.themeLabel }}');
    expect(tarotReading).toContain('{{ card.advicePrefix }}');
    expect(runeReading).toContain('{{ runeCard.advicePrefix }}');
    expect(tarotReading).not.toContain('Совет:');
    expect(runeReading).not.toContain('Совет:');
    // Redraw 3 other cards control is present on Card of the Day fan
    expect(redealBtn).toContain('{{ card.redeal }}');
    expect(redealBtn).toContain('{{ card.redealLabel }}');
  });
});
