import { TAROT_CARDS } from '../lib/tarot';
import { RUNES } from '../lib/runes';
import { buildTranslate } from '../lib/i18n/domTranslator';
import { EN_FROM_RU, ES_FROM_EN, ES_FROM_RU } from '../lib/i18n/strings';
import { CANVAS_EN_FROM_RU, CANVAS_ES_FROM_RU } from '../lib/i18n/canvasStrings';
import { CANVAS_DEEP_EN_FROM_RU, CANVAS_DEEP_ES_FROM_RU } from '../lib/i18n/canvasStringsDeep';
import { CANVAS_TESTS_EN_FROM_RU, CANVAS_TESTS_ES_FROM_RU } from '../lib/i18n/canvasStringsTests';
import { CANVAS_REST_HORO_EN_FROM_RU, CANVAS_REST_HORO_ES_FROM_RU } from '../lib/i18n/canvasStringsRestAndHoro';
import { CANVAS_COMPONENTS_EN_FROM_RU, CANVAS_COMPONENTS_ES_FROM_RU } from '../lib/i18n/canvasStringsComponents';
import { CANVAS_ASTRO1_EN_FROM_RU, CANVAS_ASTRO1_ES_FROM_RU } from '../lib/i18n/canvasStringsAstroData1';
import { CANVAS_ASTRO2_EN_FROM_RU, CANVAS_ASTRO2_ES_FROM_RU } from '../lib/i18n/canvasStringsAstroData2';
import { buildClientLocalizedNeboFeed } from '../lib/neboFeedClientFallback';

const CYR_RE = /[А-Яа-яЁё]/;

const trEn = buildTranslate({
  ...EN_FROM_RU,
  ...CANVAS_DEEP_EN_FROM_RU,
  ...CANVAS_EN_FROM_RU,
  ...CANVAS_TESTS_EN_FROM_RU,
  ...CANVAS_REST_HORO_EN_FROM_RU,
  ...CANVAS_COMPONENTS_EN_FROM_RU,
  ...CANVAS_ASTRO1_EN_FROM_RU,
  ...CANVAS_ASTRO2_EN_FROM_RU,
});

const trEs = buildTranslate({
  ...ES_FROM_EN,
  ...ES_FROM_RU,
  ...CANVAS_DEEP_ES_FROM_RU,
  ...CANVAS_ES_FROM_RU,
  ...CANVAS_TESTS_ES_FROM_RU,
  ...CANVAS_REST_HORO_ES_FROM_RU,
  ...CANVAS_COMPONENTS_ES_FROM_RU,
  ...CANVAS_ASTRO1_ES_FROM_RU,
  ...CANVAS_ASTRO2_ES_FROM_RU,
});

describe('Full Tarot, Runes, Lunar & Client Feed EN/ES integrity', () => {
  test('all 78 Tarot cards translate name, keyword, day, advice cleanly in EN and ES', () => {
    const missingEn: string[] = [];
    const missingEs: string[] = [];
    for (const card of TAROT_CARDS) {
      for (const [field, val] of [['name', card.name], ['keyword', card.keyword], ['day', card.day], ['advice', card.advice]] as const) {
        if (!val) continue;
        const en = trEn(val);
        const es = trEs(val);
        if (!en || CYR_RE.test(en)) missingEn.push(`${card.slug}.${field}: ${val} -> ${en}`);
        if (!es || CYR_RE.test(es)) missingEs.push(`${card.slug}.${field}: ${val} -> ${es}`);
      }
    }
    expect(missingEn).toEqual([]);
    expect(missingEs).toEqual([]);
  });

  test('all 24 Runes translate name, keyword, day, advice cleanly in EN and ES', () => {
    const missingEn: string[] = [];
    const missingEs: string[] = [];
    for (const rune of RUNES) {
      for (const [field, val] of [['name', rune.name], ['keyword', rune.keyword], ['day', rune.day], ['advice', rune.advice]] as const) {
        if (!val) continue;
        const en = trEn(val);
        const es = trEs(val);
        if (!en || CYR_RE.test(en)) missingEn.push(`${rune.slug}.${field}: ${val} -> ${en}`);
        if (!es || CYR_RE.test(es)) missingEs.push(`${rune.slug}.${field}: ${val} -> ${es}`);
      }
    }
    expect(missingEn).toEqual([]);
    expect(missingEs).toEqual([]);
  });

  test('client localized NEBO feed returns non-empty pure EN and ES posts with zero Cyrillic', async () => {
    const now = new Date('2026-12-28T12:00:00Z');
    const enPosts = await buildClientLocalizedNeboFeed('en', 14, now);
    const esPosts = await buildClientLocalizedNeboFeed('es', 14, now);
    expect(enPosts.length).toBeGreaterThan(5);
    expect(esPosts.length).toBeGreaterThan(5);
    for (const post of enPosts) {
      expect(CYR_RE.test(`${post.category} ${post.title} ${post.body}`)).toBe(false);
    }
    for (const post of esPosts) {
      expect(CYR_RE.test(`${post.category} ${post.title} ${post.body}`)).toBe(false);
    }
  });
});
