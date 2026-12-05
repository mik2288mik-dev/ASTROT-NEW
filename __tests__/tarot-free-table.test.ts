import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { TAROT_CARDS } from '../lib/tarot';
import {
  TAROT_BACK_THEMES,
  TAROT_CLOTH_THEMES,
  TAROT_GUIDE_CHAPTERS,
  TAROT_TABLE_TEMPLATES,
  analyzeTableCards,
  cutSealedDeck,
  dealFullTarotDeck,
  getBottomOfDeck,
  getCardMeta,
  getCutDeckOrder,
  type TableCardItem,
} from '../lib/tarotFreeTable';

describe('Free 78-card Tarot Table engine', () => {
  test('seals all 78 unique Waite-Smith cards with exact Node crypto SHA-256 and supports fair deck cut & bottom card', () => {
    const sealed = dealFullTarotDeck(true, '2026-12-05');
    expect(sealed.entries).toHaveLength(78);
    expect(new Set(sealed.entries.map((e) => e.card.slug)).size).toBe(78);

    const expectedHash = crypto.createHash('sha256').update(sealed.payload, 'utf8').digest('hex');
    expect(sealed.hash).toBe(expectedHash);
    expect(sealed.shortHash).toBe(`#${expectedHash.slice(0, 10)}`);

    // Cutting the deck rotates play order without altering the original SHA-256 commitment
    const cut = cutSealedDeck(sealed, 25);
    expect(cut.hash).toBe(sealed.hash);
    expect(cut.payload).toBe(sealed.payload);
    const ordered = getCutDeckOrder(cut);
    expect(ordered).toHaveLength(78);
    expect(ordered[0].card.slug).toBe(sealed.entries[25].card.slug);
    expect(ordered[77].card.slug).toBe(sealed.entries[24].card.slug);

    // Bottom of the deck returns the last undrawn card in current cut order
    const bottom1 = getBottomOfDeck(cut, new Set());
    expect(bottom1?.card.slug).toBe(ordered[77].card.slug);
    const bottom2 = getBottomOfDeck(cut, new Set([ordered[77].index]));
    expect(bottom2?.card.slug).toBe(ordered[76].card.slug);

    // Upright-only mode guarantees zero reversed cards
    const upright = dealFullTarotDeck(false, '2026-12-05');
    expect(upright.entries.every((e) => !e.reversed)).toBe(true);
  });

  test('computes Tarot Quintessence, suit balance, and pro-reader diagnostics locally (0 AI tokens)', () => {
    const magician = TAROT_CARDS.find((c) => c.slug === 'magician')!; // 1
    const hermit = TAROT_CARDS.find((c) => c.slug === 'hermit')!; // 9
    const swordsThree = TAROT_CARDS.find((c) => c.slug === 'swords-three')!; // 3
    const swordsFive = TAROT_CARDS.find((c) => c.slug === 'swords-five')!; // 5

    expect(getCardMeta(swordsThree).suit).toBe('swords');
    expect(getCardMeta(magician).arcana).toBe('major');

    const table: TableCardItem[] = [magician, hermit, swordsThree, swordsFive].map((card, idx) => ({
      uid: `c-${idx}`,
      deckOrder: idx,
      sealedIndex: idx + 1,
      card,
      reversed: false,
      xPct: 20 + idx * 20,
      yPct: 50,
      rotDeg: 0,
      faceUp: true,
      zIndex: idx + 1,
    }));

    const analysis = analyzeTableCards(table);
    expect(analysis.openedCount).toBe(4);
    expect(analysis.suits.major).toBe(2);
    expect(analysis.suits.swords).toBe(2);
    // 1 + 9 + 3 + 5 = 18 -> XVIII Moon
    expect(analysis.quintSum).toBe(18);
    expect(analysis.quint?.n).toBe(18);
    expect(analysis.insights.length).toBeGreaterThan(0);
  });

  test('provides 8 responsive templates (Celtic Cross with 90deg crossing card, 12-slot Wheel of Year), 5 guide chapters, themes, and zero em-dashes', () => {
    expect(TAROT_TABLE_TEMPLATES).toHaveLength(8);
    const celtic = TAROT_TABLE_TEMPLATES.find((t) => t.id === 'celtic')!;
    expect(celtic.slots).toHaveLength(10);
    expect(celtic.slots[1].rotDeg).toBe(90);

    const year = TAROT_TABLE_TEMPLATES.find((t) => t.id === 'year')!;
    expect(year.slots).toHaveLength(12);

    expect(TAROT_GUIDE_CHAPTERS).toHaveLength(5);
    expect(TAROT_CLOTH_THEMES).toHaveLength(4);
    expect(TAROT_BACK_THEMES).toHaveLength(3);

    // Entry button wired into template.json
    const tplRaw = fs.readFileSync(path.join(process.cwd(), 'lib', 'canvasApp', 'template.json'), 'utf8');
    expect(tplRaw).toContain('tarotHub.openFreeTable');
    expect(tplRaw).toContain('Свободная колода');

    // Strict zero em-dash check across all new & touched files
    for (const rel of [
      'lib/tarotFreeTable.ts',
      'lib/tarotSensory.ts',
      'components/canvasApp/TarotFreeTable.tsx',
      'lib/canvasApp/template.json',
      'lib/canvasApp/canvasLogic.js',
    ]) {
      expect(fs.readFileSync(path.join(process.cwd(), rel), 'utf8')).not.toContain('\u2014');
    }
  });
});
