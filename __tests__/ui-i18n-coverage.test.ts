import fs from 'node:fs';
import path from 'node:path';

jest.mock('../components/nebo/PeriodViews', () => ({
  dayEase: () => 0,
  dayFace: () => ({ icon: '', title: '' }),
}));
import {
  UI_LANGUAGE_KEY,
  adoptAccountLanguage,
  detectDeviceUiLanguage,
  getUiLanguage,
  initUiLanguage,
  resetUiLanguageForTests,
  setUiLanguage,
} from '../lib/i18n';
import { buildTranslate } from '../lib/i18n/domTranslator';
import { EN_FROM_RU, ES_FROM_EN, ES_FROM_RU } from '../lib/i18n/strings';
import { CANVAS_EN_FROM_RU, CANVAS_ES_FROM_RU } from '../lib/i18n/canvasStrings';
import { CANVAS_DEEP_EN_FROM_RU, CANVAS_DEEP_ES_FROM_RU } from '../lib/i18n/canvasStringsDeep';
import { CANVAS_TESTS_EN_FROM_RU, CANVAS_TESTS_ES_FROM_RU } from '../lib/i18n/canvasStringsTests';
import { CANVAS_REST_HORO_EN_FROM_RU, CANVAS_REST_HORO_ES_FROM_RU } from '../lib/i18n/canvasStringsRestAndHoro';
import { CANVAS_COMPONENTS_EN_FROM_RU, CANVAS_COMPONENTS_ES_FROM_RU } from '../lib/i18n/canvasStringsComponents';
import { CANVAS_ASTRO1_EN_FROM_RU, CANVAS_ASTRO1_ES_FROM_RU } from '../lib/i18n/canvasStringsAstroData1';
import { CANVAS_ASTRO2_EN_FROM_RU, CANVAS_ASTRO2_ES_FROM_RU } from '../lib/i18n/canvasStringsAstroData2';
import {
  ONE_TIME_PRODUCTS,
  getLocalizedOneTimeProduct,
  type OneTimeProductId,
} from '../lib/oneTimeProducts';
import { canvasDateLine, localizedMonthLabel, localizedSignName } from '../lib/canvasApp/realData';

const CYRILLIC_RE = /[а-яА-ЯёЁ]/;
const EM_DASH = '\u2014';

const decodeEntities = (value: string) =>
  value
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&mdash;/g, EM_DASH)
    .replace(/&ndash;/g, '–')
    .replace(/&laquo;/g, '«')
    .replace(/&raquo;/g, '»')
    .replace(/&hellip;/g, '…')
    .replace(/\s+/g, ' ')
    .trim();

function extractTemplateStaticRussian(): string[] {
  const tplPath = path.join(__dirname, '..', 'lib', 'canvasApp', 'template.json');
  const tpl = JSON.parse(fs.readFileSync(tplPath, 'utf8')) as unknown;
  const set = new Set<string>();
  const walk = (value: unknown) => {
    if (typeof value === 'string') {
      if (value.includes('<')) {
        const cleaned = value
          .replace(/<style[\s\S]*?<\/style>/gi, '')
          .replace(/<script[\s\S]*?<\/script>/gi, '');
        for (const chunk of cleaned.split(/<[^>]+>/)) {
          const text = decodeEntities(chunk);
          if (text && CYRILLIC_RE.test(text) && !text.includes('{{')) set.add(text);
        }
        const attrRe = /(?:placeholder|aria-label|title|alt)=["']([^"']+)["']/gi;
        let match: RegExpExecArray | null;
        while ((match = attrRe.exec(cleaned))) {
          const text = decodeEntities(match[1]);
          if (text && CYRILLIC_RE.test(text) && !text.includes('{{')) set.add(text);
        }
      } else {
        const text = decodeEntities(value);
        if (text && CYRILLIC_RE.test(text) && !text.includes('{{')) set.add(text);
      }
    } else if (Array.isArray(value)) {
      value.forEach(walk);
    } else if (value && typeof value === 'object') {
      Object.values(value).forEach(walk);
    }
  };
  walk(tpl);
  return [...set];
}

function installBrowserStub(locales: string[]) {
  const store = new Map<string, string>();
  const listeners = new Set<() => void>();
  const docEl = { lang: 'ru' };
  const fakeWindow = {
    localStorage: {
      getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
      setItem: (key: string, value: string) => { store.set(key, String(value)); },
      removeItem: (key: string) => { store.delete(key); },
      clear: () => { store.clear(); },
    },
    addEventListener: (_event: string, fn: () => void) => { listeners.add(fn); },
    removeEventListener: (_event: string, fn: () => void) => { listeners.delete(fn); },
    dispatchEvent: () => { listeners.forEach((fn) => fn()); return true; },
  };
  Object.defineProperty(globalThis, 'window', { value: fakeWindow, configurable: true, writable: true });
  Object.defineProperty(globalThis, 'document', { value: { documentElement: docEl }, configurable: true, writable: true });
  Object.defineProperty(globalThis, 'navigator', {
    value: { languages: locales, language: locales[0] ?? '' },
    configurable: true,
    writable: true,
  });
  return { fakeWindow, docEl };
}

describe('device UI language auto-detection and manual override', () => {
  const origWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const origDocument = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const origNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator');

  afterEach(() => {
    resetUiLanguageForTests();
    if (origWindow) Object.defineProperty(globalThis, 'window', origWindow);
    else delete (globalThis as Record<string, unknown>).window;
    if (origDocument) Object.defineProperty(globalThis, 'document', origDocument);
    else delete (globalThis as Record<string, unknown>).document;
    if (origNavigator) Object.defineProperty(globalThis, 'navigator', origNavigator);
    else delete (globalThis as Record<string, unknown>).navigator;
  });

  test('maps Russian, Spanish, and other device locales accurately', () => {
    expect(detectDeviceUiLanguage({ languages: ['ru-RU'], language: 'ru-RU' })).toBe('ru');
    expect(detectDeviceUiLanguage({ languages: ['ru'], language: 'ru' })).toBe('ru');
    expect(detectDeviceUiLanguage({ languages: ['es-MX'], language: 'es-MX' })).toBe('es');
    expect(detectDeviceUiLanguage({ languages: ['es-ES', 'en-US'], language: 'es-ES' })).toBe('es');
    expect(detectDeviceUiLanguage({ languages: ['en-US'], language: 'en-US' })).toBe('en');
    expect(detectDeviceUiLanguage({ languages: ['de-DE'], language: 'de-DE' })).toBe('en');
    expect(detectDeviceUiLanguage({ languages: ['fr-FR'], language: 'fr-FR' })).toBe('en');
    expect(detectDeviceUiLanguage({ languages: ['pt-BR'], language: 'pt-BR' })).toBe('en');
    expect(detectDeviceUiLanguage(null)).toBe('ru');
    expect(detectDeviceUiLanguage({ languages: [], language: '' })).toBe('ru');
  });

  test('initUiLanguage auto-detects device locale when no manual choice is saved', () => {
    const { docEl } = installBrowserStub(['es-MX']);
    resetUiLanguageForTests();
    initUiLanguage();
    expect(getUiLanguage()).toBe('es');
    expect(docEl.lang).toBe('es');
  });

  test('manual user selection in localStorage overrides device detection', () => {
    const { fakeWindow, docEl } = installBrowserStub(['en-US']);
    resetUiLanguageForTests();
    fakeWindow.localStorage.setItem(UI_LANGUAGE_KEY, 'ru');
    initUiLanguage();
    expect(getUiLanguage()).toBe('ru');
    expect(docEl.lang).toBe('ru');

    setUiLanguage('es');
    expect(getUiLanguage()).toBe('es');
    expect(fakeWindow.localStorage.getItem(UI_LANGUAGE_KEY)).toBe('es');
  });

  test('adoptAccountLanguage works for ru, en, es without overriding manual selection', () => {
    installBrowserStub(['en-US']);
    resetUiLanguageForTests();
    initUiLanguage();
    expect(getUiLanguage()).toBe('en');

    adoptAccountLanguage('es');
    expect(getUiLanguage()).toBe('es');

    // Manual preference is now stored; another account language must not override it.
    adoptAccountLanguage('ru');
    expect(getUiLanguage()).toBe('es');
  });
});

describe('ONE_TIME_PRODUCTS localization', () => {
  const ids = Object.keys(ONE_TIME_PRODUCTS) as OneTimeProductId[];

  test('all 20 products have complete, Cyrillic-free, em-dash-free EN and ES copy', () => {
    expect(ids).toHaveLength(20);
    for (const id of ids) {
      const product = ONE_TIME_PRODUCTS[id];
      expect(product.en?.title.trim().length).toBeGreaterThan(0);
      expect(product.en?.text.trim().length).toBeGreaterThan(0);
      expect(product.es?.title.trim().length).toBeGreaterThan(0);
      expect(product.es?.text.trim().length).toBeGreaterThan(0);

      for (const value of [product.en!.title, product.en!.text, product.es!.title, product.es!.text]) {
        expect(CYRILLIC_RE.test(value)).toBe(false);
        expect(value.includes(EM_DASH)).toBe(false);
      }

      expect(getLocalizedOneTimeProduct(id, 'ru')).toEqual({ title: product.title, text: product.text });
      expect(getLocalizedOneTimeProduct(id, 'en')).toEqual(product.en);
      expect(getLocalizedOneTimeProduct(id, 'es')).toEqual(product.es);
    }
  });
});

describe('realData localization helpers', () => {
  test('canvasDateLine localizes RU, EN, and ES while preserving RU default', () => {
    const sampleDate = new Date('2026-10-21T12:00:00Z');
    const ruDefault = canvasDateLine(sampleDate);
    const ruExplicit = canvasDateLine(sampleDate, 'ru');
    const en = canvasDateLine(sampleDate, 'en');
    const es = canvasDateLine(sampleDate, 'es');

    expect(ruDefault).toBe(ruExplicit);
    expect(CYRILLIC_RE.test(ruDefault)).toBe(true);
    expect(CYRILLIC_RE.test(en)).toBe(false);
    expect(CYRILLIC_RE.test(es)).toBe(false);
    expect(en).toMatch(/October/i);
    expect(es).toMatch(/octubre/i);
    expect(canvasDateLine('en')).not.toMatch(CYRILLIC_RE);
    expect(canvasDateLine('es')).not.toMatch(CYRILLIC_RE);
  });

  test('sign and month helpers localize cleanly across RU, EN, ES', () => {
    expect(localizedSignName('Pisces', 'ru')).toBe('Рыбы');
    expect(localizedSignName('Pisces', 'en')).toBe('Pisces');
    expect(localizedSignName('Pisces', 'es')).toBe('Piscis');
    expect(localizedMonthLabel(4, 2027, 'ru')).toBe('Апрель 2027');
    expect(localizedMonthLabel(4, 2027, 'en')).toBe('April 2027');
    expect(localizedMonthLabel(4, 2027, 'es')).toBe('Abril 2027');
  });
});

describe('CanvasApp EN and ES dictionary coverage and hygiene', () => {
  const enTable = {
    ...EN_FROM_RU,
    ...CANVAS_DEEP_EN_FROM_RU,
    ...CANVAS_EN_FROM_RU,
    ...CANVAS_TESTS_EN_FROM_RU,
    ...CANVAS_REST_HORO_EN_FROM_RU,
    ...CANVAS_COMPONENTS_EN_FROM_RU,
    ...CANVAS_ASTRO1_EN_FROM_RU,
    ...CANVAS_ASTRO2_EN_FROM_RU,
  };
  const esTable = {
    ...ES_FROM_EN,
    ...ES_FROM_RU,
    ...CANVAS_DEEP_ES_FROM_RU,
    ...CANVAS_ES_FROM_RU,
    ...CANVAS_TESTS_ES_FROM_RU,
    ...CANVAS_REST_HORO_ES_FROM_RU,
    ...CANVAS_COMPONENTS_ES_FROM_RU,
    ...CANVAS_ASTRO1_ES_FROM_RU,
    ...CANVAS_ASTRO2_ES_FROM_RU,
  };
  const translateEn = buildTranslate(enTable);
  const translateEs = buildTranslate(esTable);

  test('zero em-dashes and zero Cyrillic in EN/ES canvas dictionary target values', () => {
    for (const [key, value] of [
      ...Object.entries(CANVAS_EN_FROM_RU),
      ...Object.entries(CANVAS_ES_FROM_RU),
      ...Object.entries(CANVAS_DEEP_EN_FROM_RU),
      ...Object.entries(CANVAS_DEEP_ES_FROM_RU),
      ...Object.entries(CANVAS_TESTS_EN_FROM_RU),
      ...Object.entries(CANVAS_TESTS_ES_FROM_RU),
      ...Object.entries(CANVAS_REST_HORO_EN_FROM_RU),
      ...Object.entries(CANVAS_REST_HORO_ES_FROM_RU),
      ...Object.entries(CANVAS_COMPONENTS_EN_FROM_RU),
      ...Object.entries(CANVAS_COMPONENTS_ES_FROM_RU),
      ...Object.entries(CANVAS_ASTRO1_EN_FROM_RU),
      ...Object.entries(CANVAS_ASTRO1_ES_FROM_RU),
      ...Object.entries(CANVAS_ASTRO2_EN_FROM_RU),
      ...Object.entries(CANVAS_ASTRO2_ES_FROM_RU),
    ]) {
      expect({ key, hasEmDash: value.includes(EM_DASH) }).toEqual({ key, hasEmDash: false });
      expect({ key, hasCyrillic: CYRILLIC_RE.test(value) }).toEqual({ key, hasCyrillic: false });
    }
    for (const value of [...Object.values(EN_FROM_RU), ...Object.values(ES_FROM_RU), ...Object.values(ES_FROM_EN)]) {
      expect(value.includes(EM_DASH)).toBe(false);
    }
  });

  test('covers >=98% of static Russian UI strings in template.json for both EN and ES', () => {
    const staticStrings = extractTemplateStaticRussian();
    expect(staticStrings.length).toBeGreaterThan(800);

    const missingEn = staticStrings.filter((s) => translateEn(s) === null);
    const missingEs = staticStrings.filter((s) => translateEs(s) === null);

    const enCoverage = (staticStrings.length - missingEn.length) / staticStrings.length;
    const esCoverage = (staticStrings.length - missingEs.length) / staticStrings.length;

    expect(enCoverage).toBeGreaterThanOrEqual(0.98);
    expect(esCoverage).toBeGreaterThanOrEqual(0.98);
    expect(missingEn).toEqual([]);
    expect(missingEs).toEqual([]);
  });

  test('covers key canvasLogic.js screens, astro terms, tarot, runes, compatibility, astrologer, shop, and settings', () => {
    const keyScreenPhrases = [
      // Zodiac, planets, houses, aspects
      'Овен', 'Рыбы', 'в Овне', 'во Льве', 'Солнце', 'Луна', 'Венера', '1 дом', '12 дом',
      'Ты и как тебя видят', 'соединение', 'квадрат', 'трин', 'оппозиция',
      // Runes & Tarot
      'Феху', 'Ансуз', 'Райдо', 'Отал', 'Колода Таро · 78 карт', 'Свободная колода',
      'Расклад Таро на вопрос', 'Проверка честности · SHA-256', 'Книга Таро',
      // Matrix & Numerology
      'Матрица судьбы · навсегда', 'Число дня', 'Личный год 7', 'Шаг 1 · День', 'Месяц начал', 'Лидер',
      // Moon, Good Dates, Year 2027, Chinese zodiac
      'Сад и огород', 'Стрижка и красота', 'Здоровье и питание', 'Подбор даты',
      'Январь 2027', 'Апрель 2027', 'Лошадь', 'Огненная',
      // Compatibility
      'Насколько вам хорошо вместе?', 'Из-за чего вы ссоритесь?', 'Сравнить знаки',
      // Astrologer NEBO & Chat
      'Чат с Астрологом NEBO', 'Астролог · Таролог · онлайн 24/7', 'Сделать расклад Да / Нет',
      // Shop, Premium, Settings, Auth
      'Магазин и подарки', 'Безлимитный чат · 30 дней', 'Управлять подпиской',
      'Восстановить покупки', 'Условия использования', 'Политика конфиденциальности',
      // Interpolated patterns (including >40 char payloads)
      'Личный гороскоп · 21 октября 2026 года',
      'Освещена на 75%',
      'Совместимость Рыб с другими знаками',
      'Готово: NEBO Premium включён на 30 дн.',
      'Считаем по дате 6 марта 1989',
    ];

    for (const phrase of keyScreenPhrases) {
      const en = translateEn(phrase);
      const es = translateEs(phrase);
      expect({ phrase, en }).not.toEqual({ phrase, en: null });
      expect({ phrase, es }).not.toEqual({ phrase, es: null });
      expect(en!.includes(EM_DASH)).toBe(false);
      expect(es!.includes(EM_DASH)).toBe(false);
    }
  });
});
