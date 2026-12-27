import { buildTranslate } from '../lib/i18n/domTranslator';
import { EN_FROM_RU, ES_FROM_EN, ES_FROM_RU } from '../lib/i18n/strings';
import { CANVAS_EN_FROM_RU, CANVAS_ES_FROM_RU } from '../lib/i18n/canvasStrings';
import { CANVAS_DEEP_EN_FROM_RU, CANVAS_DEEP_ES_FROM_RU } from '../lib/i18n/canvasStringsDeep';
import { CANVAS_TESTS_EN_FROM_RU, CANVAS_TESTS_ES_FROM_RU } from '../lib/i18n/canvasStringsTests';
import { CANVAS_REST_HORO_EN_FROM_RU, CANVAS_REST_HORO_ES_FROM_RU } from '../lib/i18n/canvasStringsRestAndHoro';
import { CANVAS_COMPONENTS_EN_FROM_RU, CANVAS_COMPONENTS_ES_FROM_RU } from '../lib/i18n/canvasStringsComponents';
import { CANVAS_ASTRO1_EN_FROM_RU, CANVAS_ASTRO1_ES_FROM_RU } from '../lib/i18n/canvasStringsAstroData1';
import { CANVAS_ASTRO2_EN_FROM_RU, CANVAS_ASTRO2_ES_FROM_RU } from '../lib/i18n/canvasStringsAstroData2';

const CYR = /[А-Яа-яЁё]/;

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

describe('Full EN / ES i18n completeness and quality checks', () => {
  it('has zero Cyrillic, zero em-dashes, and zero RUB/RuStore leaks in all new canvas dictionaries', () => {
    const newMaps = [
      CANVAS_TESTS_EN_FROM_RU,
      CANVAS_TESTS_ES_FROM_RU,
      CANVAS_REST_HORO_EN_FROM_RU,
      CANVAS_REST_HORO_ES_FROM_RU,
      CANVAS_COMPONENTS_EN_FROM_RU,
      CANVAS_COMPONENTS_ES_FROM_RU,
      CANVAS_ASTRO1_EN_FROM_RU,
      CANVAS_ASTRO1_ES_FROM_RU,
      CANVAS_ASTRO2_EN_FROM_RU,
      CANVAS_ASTRO2_ES_FROM_RU,
    ];
    for (const dict of newMaps) {
      for (const [key, val] of Object.entries(dict)) {
        expect(val.trim().length).toBeGreaterThan(0);
        expect(CYR.test(val)).toBe(false);
        expect(val).not.toContain('—');
        expect(val).not.toMatch(/\bRUB\b|₽/i);
        expect(key.length).toBeGreaterThan(0);
      }
    }
  });

  it('translates every audited UI phrase cleanly in both EN and ES with zero partial-match corruption', () => {
    const trEn = buildTranslate(enTable);
    const trEs = buildTranslate(esTable);

    const phrases = [
      'Натальная карта целиком, 12 глав',
      'Матрица судьбы и «Год вперёд»',
      '15 раскладов Таро и рун в месяц',
      'Разборы близких и «Сегодня у вас»',
      'Неделя, даты и все лунные календари',
      'Гороскоп по зодиаку',
      'Китайский гороскоп',
      'Безлимитный чат · 7 дней',
      'Безлимитный чат · 30 дней',
      '3 или 10 личных вопросов по карте, не сгорают',
      'Отношения',
      'Ты сам',
      'Силы',
      'Работа и деньги',
      'Как тебе привычнее чувствовать любовь · 8 вопросов',
      'Пройден: Сова',
      'Твоя аватарка',
      'Предметы',
      'Природа',
      'Зимнее настроение',
      'Вкл',
      'Выкл',
      'буква',
      'О приложении',
      'Дождь по стеклу',
      'Птицы на рассвете',
      'Лесной ручей',
      'Тихий переулок',
      'Детектив · 3 серии',
      'Соседи по лестнице',
      'Серия 1. Конверт без подписи',
      'Все 12 глав, расклады и вопросы открыты',
      'Твоя натальная карта и близкие',
      'Сохранённые карты дня и расклады',
      'Подарок другу на 1, 3 или 12 месяцев',
      'История покупок и чеки',
      'Выбери разбор и продолжи читать. У каждого указано, о ком он.',
      'Навсегда',
      'Она',
      'Он',
      'Без темы',
      'Нравится человек',
      'Бывшие',
      'Дружба',
      'Родня',
      'Руководитель',
      'Бизнес-партнёр',
      'Друзья',
      'онлайн',
      'Полное лунное затмение',
      'Начинается ретроградный Меркурий',
      'Выбери свою карту',
      'Карта добавлена',
      'Карта удалена',
      'Лопнуто 12 из 30',
    ];

    for (const p of phrases) {
      const en = trEn(p);
      const es = trEs(p);
      expect(en).toBeTruthy();
      expect(es).toBeTruthy();
      expect(CYR.test(en!)).toBe(false);
      expect(CYR.test(es!)).toBe(false);
      expect(en!).not.toMatch(/\bfor\s+for\b/i);
      expect(es!).not.toMatch(/\bpara\s+para\b/i);
    }
  });

  it('guards domTranslator against mangling unknown Russian sentences with wildcards', () => {
    const trEn = buildTranslate(enTable);
    const unknown = trEn('Выбери неизвестную длинную русскую фразу для проверки защиты');
    expect(unknown).toBeNull();
  });
});
