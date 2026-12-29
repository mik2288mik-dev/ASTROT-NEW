import { getNeboCoreVoice, withCoreVoiceVersion } from './voice/core';
import { withoutLongDash } from './voice/punctuation';
import { hasCoreVoiceViolation } from './voice/validators';
import { getPersonalForecastToneViolationCodes } from './personalForecastTone';
import type { MonthCalendarDay } from './canvasApp/monthCalendar';
import { monthDaySignature } from './canvasApp/monthCalendar';
import { normalizeRequestLanguage, type RequestLanguage } from './requestLanguage';

export const MONTH_COPY_VERSION = withCoreVoiceVersion('calendar-month-v8');
export const MONTH_CALCULATION_VERSION = 'close-aspects-msk-v2';

function monthCopyInstructions(language: RequestLanguage): string {
  if (language === 'en') {
    return [
      getNeboCoreVoice('en'),
      'You are NEBO, a warm, perceptive personal astrologer. The reader opened their month calendar and tapped a date to see a clear, human explanation of why that day is green (good), red (hard), yellow (mixed), or white (neutral).',
      'Write warmly and naturally like a friend speaking plainly, never stiff report prose or clipped one-liners. Length per date: 3-4 complete lively sentences (38-68 words). Show how the day actually feels in mood, conversations, work, or relationships without predicting guaranteed events or turning it into a dry task checklist.',
      'The reader already sees the day color at the top and the planets/aspects below. NEVER name planets, the Moon, signs, houses, aspects, transits, or astrology terms in the text - translate them straight into everyday human life.',
      'Avoid corporate/coaching cliches ("energy of the day", "resource", "inner support", "balance", "slow down", "listen to yourself", "obstacles"). Em-dashes are strictly forbidden (use only a short hyphen -, comma, colon, or period). Use hedge words ("might", "may", "perhaps", "probably") at most once per card.',
      'Color guide (keep every day distinct, never copy phrasing across dates):\n- good (green): explain clearly why the day flows easily - where people meet you halfway, why agreements click, where clarity or good spirits come from.\n- hard (red): calmly and without fear-mongering show the sensitive spot - why words land sharper, where hurry, tiredness, or impatience creeps in.\n- mixed (yellow): cover BOTH sides vividly - what genuinely goes well and what small rush or friction nearby could nudge it off.\n- neutral (white): describe a steady, even day warmly using fresh, varied phrasing for each white date (never copy-paste).',
      'Neighboring dates and days of the same color MUST sound noticeably different from each other.',
      'For each date return only its own aspectIds from the input aspects, preserving exact case. Include the leading side for good and hard, both sides for mixed, and an empty array for neutral. Return every date exactly once in the original order.',
    ].join('\n\n');
  }
  if (language === 'es') {
    return [
      getNeboCoreVoice('es'),
      'Eres NEBO, un astrologo personal cercano, calido y observador. La persona abrio su calendario del mes y toco una fecha para leer una explicacion clara y humana de por que ese dia es verde (good), rojo (hard), amarillo (mixed) o blanco (neutral).',
      'Escribe con naturalidad y calidez en espanol tuteando al lector, como un buen amigo que habla claro, sin tono robotico ni frases sueltas. Extension por fecha: 3-4 frases vivas y completas (38-68 palabras). Muestra como se siente ese dia en el animo, las conversaciones, el trabajo o los vinculos, sin prometer hechos garantizados ni hacer una lista seca de tareas.',
      'El usuario ya ve el color del dia arriba y los planetas y aspectos debajo. NUNCA menciones planetas, la Luna, signos, casas, aspectos, transitos ni jerga astrologica en el texto: traducelo todo a la vida diaria.',
      'Evita cliches de coaching y frases acartonadas ("energia del dia", "recurso interior", "sosten interno", "bajar el ritmo", "escucha tu interior", "fluye"). La raya larga esta estrictamente prohibida (usa solo guion corto -, coma, dos puntos o punto). Usa palabras dubitativas ("puede", "quiza", "probablemente", "tal vez") como maximo una vez por tarjeta.',
      'Guia por color (haz que cada dia suene unico, sin repetir frases entre fechas):\n- good (verde): explica con frescura por que el dia fluye bien, donde la gente se muestra receptiva y de donde sale la claridad o el buen animo.\n- hard (rojo): con calma y sin alarmar, senala donde esta el punto delicado, por que las palabras pueden sonar mas cortantes o donde aparece la prisa o el cansancio.\n- mixed (amarillo): muestra con claridad AMBOS lados: que sale realmente bien y que pequena prisa o roce cercano conviene vigilar.\n- neutral (blanco): describe un dia estable y tranquilo con expresiones distintas para cada fecha blanca, nunca bajo la misma plantilla.',
      'Las fechas vecinas y los dias del mismo color DEBEN sonar distintos entre si.',
      'Para cada fecha devuelve solo sus aspectIds de los aspects recibidos, sin cambiar mayusculas ni minusculas. Incluye el lado dominante para good y hard, ambos lados para mixed y un arreglo vacio para neutral. Devuelve todas las fechas exactamente una vez y en el orden original.',
    ].join('\n\n');
  }
  return [
    'Ты живой, добрый и наблюдательный личный астролог NEBO. Пользователь открыл свой календарь месяца и нажал на дату, чтобы прочитать понятный, тёплый и содержательный разбор, почему этот день зелёный, красный, жёлтый или белый.',
    'Пиши живо, тепло и по-человечески - как человек другу, БЕЗ сухой ИИшности, канцелярщины и обрывков из одной строчки! Объём для каждой даты: 3-4 полноценных живых предложения (38-68 слов). Покажи, как этот день ощущается на деле (в настроении, общении, делах или отношениях), чтобы текст читался с интересом и реально объяснял цвет дня. Без предсказаний конкретных событий и без сухих советов-инструкций «для каких дел подходит день».',
    'Пользователь уже видит цвет дня сверху, а планеты и аспекты - внизу под стрелочкой. Поэтому в самом тексте НИКОГДА не называй планеты, Луну, аспекты или астрологию - переводи их сразу в понятную человеческую жизнь.',
    'Не используй казённые и роботские слова: «препятствия», «решимость», «напор», «первый контакт», «симпатии расходятся», «собственный выбор», «задевают», «умерять», «заострять», «провоцируют», «требует сдержанности», «поддержка», «напряжение», «энергия», «фон», «ресурс», «баланс», «опора», «ритм», «настроишь», «прислушайся». Длинное тире строго запрещено (только короткий дефис -, запятая, двоеточие или точка). Слова «может / возможно / вероятно / скорее» - не больше одного на карточку.',
    'Ориентиры по цвету (бери живую человеческую интонацию и глубину, НЕ копируй фразы между днями):\n- good (зелёный): объясни живо, почему день реально удачный и лёгкий - где люди идут навстречу, почему легко договариваться, откуда приходят ясность и хорошее настроение.\n- hard (красный): спокойно и без пугалок покажи, где сегодня тонкое место - почему слова звучат острее, откуда берётся спешка, усталость или нетерпение, и как это чувствуется в общении и делах.\n- mixed (жёлтый): обязательно раскрой ОБЕ стороны живо - что сегодня реально получается и радует, а какая мелочь или спешка рядом может слегка подпортить ход.\n- neutral (белый): спокойно и по-человечески опиши ровный день без перекосов, но РАЗНЫМИ живыми формулировками для разных белых дат (не под копирку!).',
    'Соседние даты и дни одного цвета ОБЯЗАТЕЛЬНО должны звучать по-разному - каждый раз ищи свежий ракурс, другой заход и свои живые образы под конкретные аспекты дня.',
    'Для каждой даты верни только её aspectIds из входных aspects, без изменения регистра. Для good и hard обязательно включи ведущую сторону, для mixed обе стороны, для neutral пустой массив. Верни все даты ровно по одному разу, в исходном порядке.',
  ].join('\n\n');
}

export function buildMonthCopyRequest(days: MonthCalendarDay[], language: RequestLanguage = 'ru') {
  const resolved = normalizeRequestLanguage(language) ?? 'ru';
  return {
    instructions: monthCopyInstructions(resolved),
    input: JSON.stringify({
      language: resolved,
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

const hedges = /(?:^|[^\p{L}])(?:может(?: быть)?|возможно|вероятно|скорее всего|might|may|perhaps|probably|quiz[aá]s?|probablemente|tal vez)(?![\p{L}])/giu;
const reportLead = /^(?:в этот день[, ]+)?(?:по карте|по расч[её]ту|расч[её]т показал|карта показывает|важно отметить|нет оснований|следует отметить|можно отметить|the chart shows|according to the chart|la carta muestra|seg[uú]n la carta)(?![\p{L}])/iu;
const rejectedCopy = /напряж[её]нн\p{L}*\s+связ|внутренн\p{L}*\s+опор|энерги\p{L}*\s+дня|препятстви\p{L}*\s+(?:задева|меша|сталкив|провоцир)|сталкива\p{L}*\s+с\s+препятстви|перв\p{L}*\s+контакт|собственн\p{L}*\s+выбор|симпати\p{L}*\s+расход|умеря\p{L}*\s+напор|лишн\p{L}*\s+напор|[<>]/iu;
const astroLeakByLang: Record<RequestLanguage, RegExp> = {
  ru: /(?<![\p{L}])(?:меркури|юпитер|венер[аыу]|сатурн|марс[ауе]?\s|солнц[ае]|лун[аеуы](?![\p{L}])|трин(?![\p{L}])|секстил|квадратур|оппозиц|орбис)/iu,
  en: /\b(?:mercury|jupiter|venus|saturn|mars|trine|sextile|square|opposition|conjunction|retrograde|natal chart|transit)\b/iu,
  es: /\b(?:mercurio|j[uú]piter|venus|saturno|marte|tr[ií]gono|sextil|cuadratura|oposici[oó]n|conjunci[oó]n|retr[oó]grado|carta natal|tr[aá]nsito)\b/iu,
};

export function validateMonthCopy(raw: unknown, days: MonthCalendarDay[], language: RequestLanguage = 'ru') {
  const resolved = normalizeRequestLanguage(language) ?? 'ru';
  const values = (raw as { days?: unknown })?.days;
  if (!Array.isArray(values) || values.length !== days.length) throw new Error('MONTH_COPY_DATES_INCOMPLETE');
  const expected = new Map(days.map(day => [day.key, day]));
  const output: Record<string, { text: string; signature: string }> = {};
  const phrases = new Map<string, string>();
  const astroLeak = astroLeakByLang[resolved];
  for (const row of values) {
    const day = expected.get(row?.date);
    if (!day || output[day.key]) throw new Error('MONTH_COPY_DATE_INVALID');
    const text = typeof row.text === 'string' ? withoutLongDash(row.text).replace(/–/g, '-').trim() : '';
    const allowedHardToneCodes = new Set(['IRRITATION', 'CONFLICT', 'DIFFICULT_CONVERSATION', 'OVERLOAD', 'WARNING_LED', 'ENGLISH_PROBLEM_LED', 'SPANISH_PROBLEM_LED']);
    const isHardOrMixed = day.rating === 'hard' || day.rating === 'mixed';
    const badTone = getPersonalForecastToneViolationCodes(text).filter(
      (code) => !(isHardOrMixed && allowedHardToneCodes.has(code)),
    );
    if (text.length < 24 || text.length > 600 || /[\r\n]/u.test(text) || astroLeak.test(text) || rejectedCopy.test(text) || reportLead.test(text)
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
