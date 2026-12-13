import { getNeboCoreVoice, withCoreVoiceVersion } from './voice/core';
import { hasCoreVoiceViolation } from './voice/validators';
import { getPersonalForecastToneViolationCodes } from './personalForecastTone';
import type { MonthCalendarDay } from './canvasApp/monthCalendar';
import { monthDaySignature } from './canvasApp/monthCalendar';

export const MONTH_COPY_VERSION = withCoreVoiceVersion('calendar-month-v5');
export const MONTH_CALCULATION_VERSION = 'close-aspects-msk-v1';

export function buildMonthCopyRequest(days: MonthCalendarDay[], language: 'ru' | 'en' = 'ru') {
  return {
    instructions: [
      getNeboCoreVoice(language),
      language === 'en' ? 'Write in plain English.' : 'Пиши по-русски на «ты». Человек нажал на число в календаре и хочет понять, почему у него такой цвет дня.',
      'Для каждой даты напиши маленькое личное наблюдение. Что сегодня получается у тебя легче, что труднее и почему? Одно или два предложения, 12-32 слова. Говори как хороший знакомый в переписке. Сразу покажи одну узнаваемую ситуацию, в которой человек замечает разницу. Оставь место для выбора. Не предсказывай событий и не придумывай подробности жизни, отношения или работу.',
      'Читатель видит дату и цвет над текстом, а названия планет, аспекты и точность под стрелкой. Не повторяй их. Смысл аспекта покажи через то, что человек делает, говорит, замечает или чувствует. Например, вместо «инициатива сталкивается с препятствиями» скажи «Когда тебе отвечают „позже“, хочется ещё раз объяснить, почему для тебя это срочно». Не копируй пример.',
      'Без абстракций и намёков. «Решимость», «напор», «препятствия», «первый контакт», «симпатии», «поддержка», «напряжение», «энергия», «фон», «ресурс», «баланс», «опора», «ритм» оставь за кадром. Без советов, заголовков, списков, вводных слов, гороскопа, тире. Слова «может», «скорее», «вероятно», «возможно» не более одного на карточку.',
      'Цвет уже вычислен. good: скажи, что идёт легко. hard: в чём подвох, спокойно и без приговора. mixed: обязательно покажи и что получится проще, и что может помешать, на одном живом примере. neutral: прямо объясни, что сегодня ничего заметно не меняет привычный ход дел, без выдуманного настроения.',
      'При интерпретации учитывай, какая планета движется и чего касается в натальной карте. Чем меньше orb и больше weight, тем точнее аспект. Долгие аспекты могут повторяться. Каждый день ищи другую сторону или ситуацию. Выдели, что изменилось по сравнению с соседними днями. Карточка должна быть понятна сама по себе. Проверь, что разные даты не звучат одинаково.',
      'Для каждой даты верни только её aspectIds из входных aspects, без изменения регистра. Для good и hard обязательно включи ведущую сторону, для mixed обе стороны, для neutral пустой массив. Верни все даты ровно по одному разу, в исходном порядке.',
    ].join('\n\n'),
    input: JSON.stringify({ days: days.map(day => ({ date: day.key, rating: day.rating, aspects: day.aspects })) }),
    schemaName: 'nebo_month_calendar',
    schema: {
      type: 'object' as const, additionalProperties: false as const, required: ['days'],
      properties: { days: { type: 'array', items: { type: 'object', additionalProperties: false,
        required: ['date', 'text', 'aspectIds'], properties: {
          date: { type: 'string', enum: days.map(day => day.key) }, text: { type: 'string' }, aspectIds: { type: 'array', items: { type: 'string' } },
        } } } },
    },
    maxOutputTokens: 9000,
    reasoningEffort: 'medium' as const,
    verbosity: 'medium' as const,
    store: false,
  };
}

const hedges = /(?:^|[^\p{L}])(?:может(?: быть)?|возможно|вероятно|скорее всего|might|may|perhaps|probably)(?![\p{L}])/giu;
const reportLead = /^(?:в этот день[, ]+)?(?:по карте|по расч[её]ту|расч[её]т показал|карта показывает|важно отметить|нет оснований|следует отметить|можно отметить)(?![\p{L}])/iu;
const rejectedCopy = /выдохн|больше тепла|напряж[её]нн\p{L}*\s+связ|внутренн\p{L}*\s+опор|энерги\p{L}*\s+дня|[—–]|[<>]/iu;

export function validateMonthCopy(raw: unknown, days: MonthCalendarDay[]) {
  const values = (raw as { days?: unknown })?.days;
  if (!Array.isArray(values) || values.length !== days.length) throw new Error('MONTH_COPY_DATES_INCOMPLETE');
  const expected = new Map(days.map(day => [day.key, day]));
  const output: Record<string, { text: string; signature: string }> = {};
  const phrases = new Map<string, string>();
  for (const row of values) {
    const day = expected.get(row?.date);
    if (!day || output[day.key]) throw new Error('MONTH_COPY_DATE_INVALID');
    const text = typeof row.text === 'string' ? row.text.trim() : '';
    if (text.length < 24 || text.length > 260 || /[\r\n]/u.test(text) || /(?<![\p{L}])(?:меркури|юпитер|венер[аыу]|сатурн|марс[ауе]?\s|солнц[ае]|лун[аеуы](?![\p{L}])|трин(?![\p{L}])|секстил|квадратур|оппозиц|орбис)/iu.test(text) || rejectedCopy.test(text) || reportLead.test(text)
      || (text.match(hedges)?.length ?? 0) > 1 || hasCoreVoiceViolation(text) || getPersonalForecastToneViolationCodes(text).some(code =>
        code !== 'IRRITATION' || (day.rating !== 'hard' && day.rating !== 'mixed'))) throw new Error('MONTH_COPY_TEXT_INVALID');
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
