import { LUNAR_CATEGORIES, type LunarDay } from '../lib/lunarCalendar';
import { buildTranslate } from '../lib/i18n/domTranslator';
import { EN_FROM_RU, ES_FROM_EN, ES_FROM_RU } from '../lib/i18n/strings';
import { CANVAS_EN_FROM_RU, CANVAS_ES_FROM_RU } from '../lib/i18n/canvasStrings';
import { CANVAS_DEEP_EN_FROM_RU, CANVAS_DEEP_ES_FROM_RU } from '../lib/i18n/canvasStringsDeep';
import { CANVAS_TESTS_EN_FROM_RU, CANVAS_TESTS_ES_FROM_RU } from '../lib/i18n/canvasStringsTests';
import { CANVAS_REST_HORO_EN_FROM_RU, CANVAS_REST_HORO_ES_FROM_RU } from '../lib/i18n/canvasStringsRestAndHoro';
import { CANVAS_COMPONENTS_EN_FROM_RU, CANVAS_COMPONENTS_ES_FROM_RU } from '../lib/i18n/canvasStringsComponents';
import { CANVAS_ASTRO1_EN_FROM_RU, CANVAS_ASTRO1_ES_FROM_RU } from '../lib/i18n/canvasStringsAstroData1';
import { CANVAS_ASTRO2_EN_FROM_RU, CANVAS_ASTRO2_ES_FROM_RU } from '../lib/i18n/canvasStringsAstroData2';

const CYR_RE = /[А-Яа-яЁё]/;
const trEn = buildTranslate({
  ...EN_FROM_RU, ...CANVAS_DEEP_EN_FROM_RU, ...CANVAS_EN_FROM_RU,
  ...CANVAS_TESTS_EN_FROM_RU, ...CANVAS_REST_HORO_EN_FROM_RU,
  ...CANVAS_COMPONENTS_EN_FROM_RU, ...CANVAS_ASTRO1_EN_FROM_RU, ...CANVAS_ASTRO2_EN_FROM_RU,
});
const trEs = buildTranslate({
  ...ES_FROM_EN, ...ES_FROM_RU, ...CANVAS_DEEP_ES_FROM_RU, ...CANVAS_ES_FROM_RU,
  ...CANVAS_TESTS_ES_FROM_RU, ...CANVAS_REST_HORO_ES_FROM_RU,
  ...CANVAS_COMPONENTS_ES_FROM_RU, ...CANVAS_ASTRO1_ES_FROM_RU, ...CANVAS_ASTRO2_ES_FROM_RU,
});

// Also audit all strings generated in canvasLogic.js's inline GARDEN/HEALTH/FACE/DEALS/HOME/HAIR!
const sampleDays: LunarDay[] = [];
for (let sign = 0; sign < 12; sign++) {
  for (const waxing of [true, false]) {
    sampleDays.push({
      dayKey: '2026-12-28', day: 28, month: 12, weekday: 0, sign,
      phase: waxing ? 90 : 240, waxing, exact: null, eclipse: false, mercuryRetrograde: false, venusRetrograde: false,
    });
  }
}
sampleDays.push(
  { dayKey: '2026-12-09', day: 9, month: 12, weekday: 2, sign: 8, phase: 1, waxing: true, exact: { q: 0 }, eclipse: false, mercuryRetrograde: false, venusRetrograde: false },
  { dayKey: '2026-12-24', day: 24, month: 12, weekday: 3, sign: 2, phase: 180, waxing: false, exact: { q: 2 }, eclipse: false, mercuryRetrograde: false, venusRetrograde: false },
  { dayKey: '2026-12-15', day: 15, month: 12, weekday: 1, sign: 10, phase: 120, waxing: true, exact: null, eclipse: true, mercuryRetrograde: true, venusRetrograde: false },
);

describe('Lunar Calendar exhaustive verdict audit', () => {
  test('check all lunar operation names, hints, and verdict reasons across 12 signs x phases', () => {
    const missEn = new Set<string>();
    const missEs = new Set<string>();
    for (const cat of LUNAR_CATEGORIES) {
      for (const op of cat.operations) {
        for (const s of [op.name, op.hint]) {
          if (!s) continue;
          const en = trEn(s); const es = trEs(s);
          if (!en || CYR_RE.test(en)) missEn.add(s);
          if (!es || CYR_RE.test(es)) missEs.add(s);
        }
        for (const day of sampleDays) {
          const [, why] = op.evaluate(day);
          const en = trEn(why); const es = trEs(why);
          if (!en || CYR_RE.test(en)) missEn.add(why);
          if (!es || CYR_RE.test(es)) missEs.add(why);
        }
      }
    }
    if (missEn.size || missEs.size) {
      console.log('MISSING LUNAR EN (' + missEn.size + '):\n' + [...missEn].join('\n'));
      console.log('MISSING LUNAR ES (' + missEs.size + '):\n' + [...missEs].join('\n'));
    }
    expect([...missEn]).toEqual([]);
    expect([...missEs]).toEqual([]);
  });
});
