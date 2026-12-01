import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TAROT_CARDS, TAROT_EXAMPLE, cardOfTheDay, drawSpread, weekKeyOf, cardImage, tarotCardLabel } from '../lib/tarot';
import { RUNES, runeOfTheDay, drawRunes } from '../lib/runes';

describe('tarot', () => {
  it('has the 22 major arcana with every text filled', () => {
    const majorCards = TAROT_CARDS.filter((card) => card.roman);
    expect(majorCards).toHaveLength(22);
    for (const card of majorCards) {
      expect(card.name.length).toBeGreaterThan(2);
      expect(card.keyword.length).toBeGreaterThan(2);
      for (const field of ['day', 'past', 'now', 'next', 'advice'] as const) expect(card[field].length).toBeGreaterThan(8);
    }
  });

  it('has distinct editorial readings for all 78 cards', () => {
    const cards = TAROT_CARDS;
    expect(cards).toHaveLength(78);
    expect(new Set(cards.map((card) => card.n)).size).toBe(78);
    expect(new Set(cards.map((card) => card.slug)).size).toBe(78);
    for (const suit of ['wands', 'cups', 'swords', 'pentacles']) {
      expect(cards.filter((card) => card.slug.startsWith(`${suit}-`))).toHaveLength(14);
    }
    for (const field of ['day', 'past', 'now', 'next', 'advice'] as const) {
      expect(new Set(cards.map((card) => card[field])).size).toBe(78);
      expect(cards.every((card) => card[field].trim().length >= 35)).toBe(true);
    }
    expect(TAROT_EXAMPLE.keys.every((slug) => TAROT_CARDS.some((card) => card.slug === slug))).toBe(true);
  });

  it('keeps the card of the day for a person and a day, and changes it over days', () => {
    expect(cardOfTheDay('u1', '2026-10-28')).toBe(cardOfTheDay('u1', '2026-10-28'));
    const names = new Set(Array.from({ length: 20 }, (_, day) => cardOfTheDay('u1', `2026-10-${String(day + 1).padStart(2, '0')}`).name));
    expect(names.size).toBeGreaterThan(5);
  });

  it('draws three different cards', () => {
    for (let attempt = 0; attempt < 30; attempt += 1) {
      const [a, b, c] = drawSpread();
      expect(new Set([a.n, b.n, c.n]).size).toBe(3);
    }
  });

  it('can draw every face in both the daily card and the spread', () => {
    const dailySlugs = new Set<string>();
    const spreadSlugs = new Set<string>();
    let seed = 7;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 2 ** 32;
    };
    for (let index = 0; index < 366; index += 1) {
      const date = new Date(Date.UTC(2026, 0, index + 1)).toISOString().slice(0, 10);
      for (let account = 0; account < 4; account += 1) {
        dailySlugs.add(cardOfTheDay(String(account), date).slug);
      }
      for (const card of drawSpread(random)) spreadSlugs.add(card.slug);
    }
    const expected = new Set(TAROT_CARDS.map((card) => card.slug));
    expect(dailySlugs).toEqual(expected);
    expect(spreadSlugs).toEqual(expected);
  });

  it('keys the week by its Monday and gives every card its painted face', () => {
    expect(weekKeyOf(new Date(2026, 9, 28))).toBe('2026-10-26');
    expect(weekKeyOf(new Date(2026, 9, 25))).toBe('2026-10-19');
    expect(cardImage(TAROT_CARDS.find((card) => card.slug === 'sun')!)).toBe('/assets/tarot/sun.webp');
    expect(cardImage(TAROT_CARDS[0])).toBe('/assets/tarot/fool.webp');
    expect(tarotCardLabel(TAROT_CARDS[0])).toBe('0 · Шут');
    const aceOfCups = TAROT_CARDS.find((card) => card.slug === 'cups-ace')!;
    expect(tarotCardLabel(aceOfCups)).toBe('Туз кубков');
    for (const card of TAROT_CARDS) {
      const format = readFileSync(join(process.cwd(), 'public', cardImage(card)!)).subarray(8, 12).toString('ascii');
      expect(format).toBe('WEBP');
    }
  });

});

describe('runes', () => {
  it('has the 24 runes of the Elder Futhark with every text filled', () => {
    expect(RUNES).toHaveLength(24);
    expect(new Set(RUNES.map((rune) => rune.glyph)).size).toBe(24);
    for (const rune of RUNES) {
      expect(rune.name.length).toBeGreaterThan(2);
      expect(rune.keyword.length).toBeGreaterThan(2);
      for (const field of ['day', 'past', 'now', 'next', 'advice'] as const) expect(rune[field].length).toBeGreaterThan(8);
    }
  });

  it('keeps the rune of the day and draws three different runes', () => {
    expect(runeOfTheDay('u1', '2026-10-28')).toBe(runeOfTheDay('u1', '2026-10-28'));
    const [a, b, c] = drawRunes();
    expect(new Set([a.n, b.n, c.n]).size).toBe(3);
  });
});
