import { getNeboCoreVoice, withCoreVoiceVersion } from './voice/core';
import { withoutLongDash } from './voice/punctuation';
import { hasCoreVoiceViolation } from './voice/validators';
import { getPersonalForecastToneViolationCodes } from './personalForecastTone';
import type { MonthCalendarDay } from './canvasApp/monthCalendar';
import { monthDaySignature } from './canvasApp/monthCalendar';

export const MONTH_COPY_VERSION = withCoreVoiceVersion('calendar-month-v8');
export const MONTH_CALCULATION_VERSION = 'close-aspects-msk-v2';

export function buildMonthCopyRequest(days: MonthCalendarDay[], language: 'ru' | 'en' = 'ru') {
  return {
    instructions: [
      language === 'en'
        ? 'Write in lively, warm, plain English.'
        : 'Ты живой, добрый и наблюдательный личный астролог NEBO. Пользователь открыл свой календарь месяца и нажал на дату, чтобы прочитать понятный, тёплый и содержательный разбор, почему этот день зелёный, красный, жёлтый или белый.',
      'Пиши живо, тепло и по-человечески - как человек другу, БЕЗ сухой ИИшности, канцелярщины и обрывков из одной строчки! Объём для каждой даты: 3-4 полноценных живых предложения (38-68 слов). Покажи, как этот день ощущается на деле (в настроении, общении, делах или отношениях), чтобы текст читался с интересом и реально объяснял цвет дня. Без предсказаний конкретных событий и без сухих советов-инструкций «для каких дел подходит день».',
      'Пользователь уже видит цвет дня сверху, а планеты и аспекты - внизу под стрелочкой. Поэтому в самом тексте НИКОГДА не называй планеты, Луну, аспекты или астрологию - переводи их сразу в понятную человеческую жизнь.',
      'Не используй казённые и роботские слова: «препятствия», «решимость», «напор», «первый контакт», «симпатии расходятся», «собственный выбор», «задевают», «умерять», «заострять», «провоцируют», «требует сдержанности», «поддержка», «напряжение», «энергия», «фон», «ресурс», «баланс», «опора», «ритм», «настроишь», «прислушайся». Длинное тире «—» строго запрещено (только короткий дефис -, запятая, двоеточие или точка). Слова «может / возможно / вероятно / скорее» - не больше одного на карточку.',
      'Ориентиры по цвету (бери живую человеческую интонацию и глубину, НЕ копируй фразы между днями):\n- good (зелёный): объясни живо, почему день реально удачный и лёгкий - где люди идут навстречу, почему легко договариваться, откуда приходят ясность и хорошее настроение.\n- hard (красный): спокойно и без пугалок покажи, где сегодня тонкое место - почему слова звучат острее, откуда берётся спешка, усталость или нетерпение, и как это чувствуется в общении и делах.\n- mixed (жёлтый): обязательно раскрой ОБЕ стороны живо - что сегодня реально получается и радует, а какая мелочь или спешка рядом может слегка подпортить ход.\n- neutral (белый): спокойно и по-человечески опиши ровный день без перекосов, но РАЗНЫМИ живыми формулировками для разных белых дат (не под копирку!).',
      'Соседние даты и дни одного цвета ОБЯЗАТЕЛЬНО должны звучать по-разному - каждый раз ищи свежий ракурс, другой заход и свои живые образы под конкретные аспекты дня.',
      'Для каждой даты верни только её aspectIds из входных aspects, без изменения регистра. Для good и hard обязательно включи ведущую сторону, для mixed обе стороны, для neutral пустой массив. Верни все даты ровно по одному разу, в исходном порядке.',
    ].join('\n\n'),
    input: JSON.stringify({
      days: days.map(day => ({
        date: day.key,
        rating: day.rating,
        aspects: day.aspects.map(({ id, planet, point, angle, tone }) => ({ id, planet, point, angle, tone })),
      })),
    }),
    schemaName: 'nebo_month_calendar',
    schema: {
      type: 'object' as const, additionalProperties: false as const, required: ['days'],
      properties: { days: { type: 'array', items: { type: 'object', additionalProperties: false,
        required: ['date', 'text', 'aspectIds'], properties: {
          date: { type: 'string', enum: days.map(day => day.key) }, text: { type: 'string' }, aspectIds: { type: 'array', items: { type: 'string' } },
        } } } },
    },
    maxOutputTokens: 13000,
    reasoningEffort: 'medium' as const,
    verbosity: 'medium' as const,
    store: false,
  };
}

const hedges = /(?:^|[^\p{L}])(?:может(?: быть)?|возможно|вероятно|скорее всего|might|may|perhaps|probably)(?![\p{L}])/giu;
const reportLead = /^(?:в этот день[, ]+)?(?:по карте|по расч[её]ту|расч[её]т показал|карта показывает|важно отметить|нет оснований|следует отметить|можно отметить)(?![\p{L}])/iu;
const rejectedCopy = /напряж[её]нн\p{L}*\s+связ|внутренн\p{L}*\s+опор|энерги\p{L}*\s+дня|препятстви\p{L}*\s+(?:задева|меша|сталкив|провоцир)|сталкива\p{L}*\s+с\s+препятстви|перв\p{L}*\s+контакт|собственн\p{L}*\s+выбор|симпати\p{L}*\s+расход|умеря\p{L}*\s+напор|лишн\p{L}*\s+напор|[<>]/iu;

export function validateMonthCopy(raw: unknown, days: MonthCalendarDay[]) {
  const values = (raw as { days?: unknown })?.days;
  if (!Array.isArray(values) || values.length !== days.length) throw new Error('MONTH_COPY_DATES_INCOMPLETE');
  const expected = new Map(days.map(day => [day.key, day]));
  const output: Record<string, { text: string; signature: string }> = {};
  const phrases = new Map<string, string>();
  for (const row of values) {
    const day = expected.get(row?.date);
    if (!day || output[day.key]) throw new Error('MONTH_COPY_DATE_INVALID');
    const text = typeof row.text === 'string' ? withoutLongDash(row.text).replace(/–/g, '-').trim() : '';
    const allowedHardToneCodes = new Set(['IRRITATION', 'CONFLICT', 'DIFFICULT_CONVERSATION', 'OVERLOAD', 'WARNING_LED']);
    const isHardOrMixed = day.rating === 'hard' || day.rating === 'mixed';
    const badTone = getPersonalForecastToneViolationCodes(text).filter(
      (code) => !(isHardOrMixed && allowedHardToneCodes.has(code)),
    );
    if (text.length < 24 || text.length > 600 || /[\r\n]/u.test(text) || /(?<![\p{L}])(?:меркури|юпитер|венер[аыу]|сатурн|марс[ауе]?\s|солнц[ае]|лун[аеуы](?![\p{L}])|трин(?![\p{L}])|секстил|квадратур|оппозиц|орбис)/iu.test(text) || rejectedCopy.test(text) || reportLead.test(text)
      || (text.match(hedges)?.length ?? 0) > 2 || hasCoreVoiceViolation(text) || badTone.length > 0) throw new Error('MONTH_COPY_TEXT_INVALID');
    const ids = row.aspectIds;
    if (!Array.isArray(ids) || new Set(ids).size !== ids.length || ids.some(id => !day.aspects.some(aspect => aspect.id === id))) throw new Error('MONTH_COPY_EVIDENCE_INVALID');
    const tones = new Set(day.aspects.filter(aspect => ids.includes(aspect.id)).map(aspect => aspect.tone));
    if ((day.rating === 'neutral' && ids.length) || (day.rating === 'mixed' && tones.size !== 2)
      || (day.rating !== 'neutral' && day.rating !== 'mixed' && !tones.has(day.rating))) throw new Error('MONTH_COPY_EVIDENCE_INVALID');
    const signature = monthDaySignature(day);
    const phrase = text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    if (phrases.has(phrase)) throw new Error('MONTH_COPY_REPEATED_TEXT');
    phrases.set(phrase, signature);
    output[day.key] = { text, signature };
  }
  return output;
}
