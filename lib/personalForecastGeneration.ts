import type { UserProfile } from '../types';
import { normalizeRequestLanguage, type RequestLanguage } from './requestLanguage';
import { createLunaStructuredResponse } from './openaiResponses';
import { withoutLongDash } from './voice/punctuation';
import { getPersonalForecastVoiceViolationCodes } from './appVoice';
import { getPersonalForecastToneViolationCodes } from './personalForecastTone';
import type { NatalChartDataV2 } from './natalChartV2Types';
import { buildPersonalForecastDateContext } from './personalForecastDateContext';
import { buildPersonalDayBrief } from './personalDayBrief';
import { FORECAST_DAY_THEMES, type ForecastDayNotes } from './personalForecastContract';
import {
  buildForecastLockedPreview, createUnavailablePersonalForecast,
  getPersonalForecastRawProfile, getPersonalForecastPackageValidationError, stableHash,
  resolvePersonalForecastWindow,
  type PersonalForecastPackage, type PersonalForecastPeriod, type PersonalForecastWindow,
  type PersonalForecastSemanticSignature,
} from './personalForecastContract';

// Only the current reader's own recent texts are passed to the writer and reviewer.
export const PERSONAL_FORECAST_CROSS_USER_REPEAT_FRAGMENT_LIMIT = 256;
export type PersonalForecastRepeatFragment = {
  kind?: 'title' | 'forecast' | 'closing' | 'headline' | 'fragment';
  text: string; mainIdeaKey?: string; lifePlotKey?: string; adviceKey?: string;
  comparisonKey?: string; semanticFingerprint?: string | null;
};
export type PersonalForecastRecentReading = {
  period?: PersonalForecastPeriod; periodKey: string;
  fragments: (PersonalForecastRepeatFragment & { semanticFingerprint: string | null })[];
  semanticSignature?: PersonalForecastSemanticSignature; briefSignature?: string;
};

import { getPersonalForecastSystemPrompt, getPersonalPeriodForecastSystemPrompt } from './voice/contracts/personalForecast';
export { getPersonalForecastSystemPrompt };

export function getDirectHoroscopeVoiceViolationCodes(text: string): string[] {
  // Ordinary words such as 'offer' and 'final answer' are not writing failures.
  // Keep the specific jargon, mysticism and cliche guards, without the former brief's vocabulary bans.
  const legacyVocabularyCodes = new Set(['REPORT_ABSTRACT_NOUN', 'REPORT_BOOKISH_WORD', 'REPORT_MACHINE_LANGUAGE', 'REPORT_VAGUE_PLACEHOLDER']);
  return getPersonalForecastVoiceViolationCodes(text).filter(code => !legacyVocabularyCodes.has(code));
}

export interface PersonalForecastGenerationInput {
  natal: NatalChartDataV2;
  userId?: string;
  profile: Omit<UserProfile, 'language'> & { language?: RequestLanguage };
  model: string;
  period: PersonalForecastPeriod;
  window: PersonalForecastWindow;
  history?: PersonalForecastRecentReading[];
  retryReason?: string;
  toneRewriteAttempted?: boolean;
}

function recentPeriodReadings(input: PersonalForecastGenerationInput) {
  const targetDate = Date.parse(input.window.periodStart);
  const readingDate = (periodKey: string) => {
    try { return Date.parse(resolvePersonalForecastWindow(input.period, periodKey, input.window.timezone).periodStart); }
    catch { return Number.NaN; }
  };
  return (input.history || [])
    .filter((item) => item.period === input.period)
    .sort((left, right) => Math.abs(readingDate(left.periodKey) - targetDate)
      - Math.abs(readingDate(right.periodKey) - targetDate))
    .slice(0, 8)
    .map((item) => ({
      date: item.periodKey,
      title: item.fragments.find((fragment) => fragment.kind === 'title')?.text.slice(0, 120) || '',
      body: item.fragments.filter((fragment) => fragment.kind === 'forecast')
        .map((fragment) => fragment.text).join(' ').slice(0, 900),
      closing: item.fragments.find((fragment) => fragment.kind === 'closing')?.text.slice(0, 220) || '',
      notes: item.fragments.filter((fragment) => fragment.kind === 'fragment')
        .map((fragment) => fragment.text).filter(Boolean).slice(0, 5),
    }));
}

type JsonStringToken =
  | { status: 'complete'; value: string; next: number }
  | { status: 'incomplete' }
  | { status: 'invalid' };

function hasReadableWriterText(fields: Record<string, unknown>): boolean {
  return ['body', 'closing', 'action_text'].some((key) => typeof fields[key] === 'string' && Boolean((fields[key] as string).trim()));
}

function readJsonStringToken(source: string, start: number): JsonStringToken {
  if (source[start] !== '"') return { status: 'invalid' };
  for (let index = start + 1; index < source.length; index += 1) {
    const character = source[index];
    if (character === '\\') {
      index += 1;
      if (index >= source.length) return { status: 'incomplete' };
    } else if (character === '"') {
      try {
        const value: unknown = JSON.parse(source.slice(start, index + 1));
        return typeof value === 'string'
          ? { status: 'complete', value, next: index + 1 }
          : { status: 'invalid' };
      } catch {
        return { status: 'invalid' };
      }
    } else if (character.charCodeAt(0) < 32) {
      return { status: 'invalid' };
    }
  }
  return { status: 'incomplete' };
}

/** Read only finished top-level JSON strings from an output-token-limited response. */
function readIncompleteDayFields(source: string): Record<string, string> | null {
  const skipSpace = (at: number) => {
    let index = at;
    while (index < source.length && /[\x20\t\r\n]/u.test(source[index])) index += 1;
    return index;
  };
  let index = skipSpace(0);
  if (source[index] !== '{') return null;
  index += 1;
  const fields: Record<string, string> = {};
  let afterComma = false;
  while (true) {
    index = skipSpace(index);
    if (index >= source.length) return fields;
    if (source[index] === '}') return !afterComma && skipSpace(index + 1) === source.length ? fields : (hasReadableWriterText(fields) ? fields : null);
    const key = readJsonStringToken(source, index);
    if (key.status === 'incomplete') return fields;
    if (key.status === 'invalid') return hasReadableWriterText(fields) ? fields : null;
    if (!['title', 'alternate_title', 'body', 'closing', 'action_type', 'action_text'].includes(key.value) || key.value in fields) return hasReadableWriterText(fields) ? fields : null;
    afterComma = false;
    index = skipSpace(key.next);
    if (index >= source.length) return fields;
    if (source[index] !== ':') return hasReadableWriterText(fields) ? fields : null;
    index = skipSpace(index + 1);
    if (index >= source.length) return fields;
    const value = readJsonStringToken(source, index);
    if (value.status === 'incomplete') {
      if (key.value === 'body' && source[index] === '"') {
        try { fields.body = JSON.parse(`${source.slice(index)}"`) as string; } catch { /* No readable partial body. */ }
      }
      return fields;
    }
    if (value.status === 'invalid') return hasReadableWriterText(fields) ? fields : null;
    fields[key.value] = value.value;
    index = skipSpace(value.next);
    if (index >= source.length) return fields;
    if (source[index] === '}') return skipSpace(index + 1) === source.length ? fields : (hasReadableWriterText(fields) ? fields : null);
    if (source[index] !== ',') return hasReadableWriterText(fields) ? fields : null;
    index += 1;
    afterComma = true;
  }
}

function readWriterFields(source: string): { fields: Record<string, unknown>; recovered: boolean } {
  const trimmed = source.trim();
  const fenced = /^```(?:json)?\s*([\s\S]*?)\s*```$/iu.exec(trimmed);
  const content = fenced ? fenced[1].trim() : trimmed;
  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    parsed = content.startsWith('{')
      ? readIncompleteDayFields(content)
      : /^[\[`]/u.test(content) ? null : { body: content };
    if (!parsed || typeof parsed !== 'object' || !hasReadableWriterText(parsed as Record<string, unknown>)) {
      throw new Error('PERSONAL_FORECAST_GENERATION_INVALID:INVALID_JSON');
    }
    return { fields: parsed as Record<string, unknown>, recovered: true };
  }
  if (typeof parsed === 'string') return { fields: { body: parsed }, recovered: true };
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('PERSONAL_FORECAST_GENERATION_INVALID:INVALID_JSON');
  }
  return { fields: parsed as Record<string, unknown>, recovered: Boolean(fenced) };
}

function dayRetryFeedback(reason: string | undefined, language: RequestLanguage): string | undefined {
  if (!reason?.startsWith('PERSONAL_FORECAST_GENERATION_INVALID:')) return undefined;
  if (language === 'es') {
    if (reason.includes(':VOICE:')) {
      return 'El borrador anterior uso cliches prohibidos, tono de informe, coaching o misticismo. Escribe una lectura nueva en espanol natural y cotidiano.';
    }
    if (reason.endsWith(':REPEATED_READING')) {
      return 'El borrador anterior repitio una lectura reciente. Elige otro enfoque respaldado por el calculo y escribe una historia y un titulo nuevos.';
    }
    if (reason.includes(':TONE:ASTROLOGY_JARGON')) {
      return 'El borrador anterior mostro terminos astrologicos. Reescribelo con palabras cotidianas sin nombrar planetas, aspectos, transitos ni carta natal.';
    }
    if (reason.includes(':TONE:COACHING_OR_FILLER')) {
      return 'El borrador anterior uso relleno vacio o cliches de productividad. Escribe una lectura calida, viva y concreta en lenguaje diario.';
    }
    if (reason.includes(':TONE:')) {
      return 'La lectura anterior resulto tensa o repetitiva. Escribe un pronostico sereno y agradable sobre otro tema respaldado por el calculo.';
    }
    return 'El borrador anterior no paso la validacion. Escribe una lectura nueva, coherente y fiel al calculo entregado.';
  }
  if (reason.includes(':VOICE:')) {
    return language === 'ru'
      ? 'Предыдущий текст отклонён из-за запрещённого штампа, канцелярита, коучинга или мистики. Напиши новый текст обычным разговорным языком.'
      : 'The previous draft used banned cliches, report language, coaching, or mysticism. Write a new reading in ordinary language.';
  }
  if (reason.endsWith(':CHECKLIST_DO_DONT')) {
    return language === 'ru'
      ? 'Поля do и dont написаны как сухой чек-лист в инфинитиве («Принять...», «Показать...», «Не отвечать...»). Перепиши каждый пункт как живое полное обращение от доброго астролога на «ты», например: «Если тебя сегодня пригласят на встречу, соглашайся смело - она пройдёт по-настоящему душевно» или «Сегодня отличный день, чтобы показать свою симпатию без лишних намёков».'
      : 'The do and dont items read like dry checklist infinitives. Rewrite them as warm, complete conversational advice from an astrologer.';
  }
  if (reason.endsWith(':REPEATED_READING')) {
    return language === 'ru'
      ? 'Предыдущий текст повторил недавний прогноз (похожий заголовок, первое слово, тему «важного дела» или формулировки). Выбери совершенно другой сюжет дня (живое общение, азарт, удачная покупка, прогулка, свежие впечатления, чувство юмора, неожиданная встреча), начни с нового слова, НЕ начинай с «Сегодня день, в котором...» и НЕ используй слова «мягкий/мягко», «прилив», «уют», «выдох», «важное дело» или расписание «утром/после обеда/ближе к вечеру».'
      : 'The previous draft repeated a recent reading. Find another supported observation in the calculation and write a new story and title.';
  }
  if (reason.includes(':TONE:ASTROLOGY_JARGON')) {
    return language === 'ru'
      ? 'Предыдущий текст показал астрологические термины. Напиши приятный прогноз обычными словами, не называя планеты, аспекты, транзиты или натальную карту.'
      : 'The previous reading exposed astrology terminology. Rewrite it in ordinary language without planets, aspects, transits or birth charts.';
  }
  if (reason.includes(':TONE:TIME_OF_DAY_TEMPLATE')) {
    return language === 'ru'
      ? 'Предыдущий текст разбил день по расписанию («с утра», «утром», «днём», «после обеда», «к середине дня», «ближе к вечеру», «к вечеру», «вечером»). Перепиши как цельный личный гороскоп про весь день целиком - БЕЗ упоминаний утра, обеда, половин дня и вечера!'
      : 'The previous draft split the reading into time-of-day blocks (morning, afternoon, evening). Rewrite as one cohesive whole-day horoscope without time-of-day splits.';
  }
  if (reason.includes(':TONE:SOFT_SYRUP')) {
    return language === 'ru'
      ? 'Предыдущий текст получился слишком сиропным и «мягким» (слова «мягкий/мягкая/мягко», «прилив», «уют/уютный», «выдох», «нежный», «плавный», «своя волна» строго запрещены!). Перепиши как настоящий живой и чёткий личный гороскоп с характером - без единого сиропного слова и без расписания по времени суток.'
      : 'The previous draft sounded overly soft or syrupy. Rewrite as a crisp, vivid, genuine personal horoscope with character.';
  }
  if (reason.includes(':TONE:SUGARY_CLICHE')) {
    return language === 'ru'
      ? 'Предыдущий текст получился слишком шаблонным и сиропным («мягкий свет», «много света и тепла», «из простых вещей», «интуиция работает точно» или «Сегодня день, в котором...»). Перепиши живо, конкретно и свежо - с характером, другим заголовком и без слова «мягкий/мягкая/мягко».'
      : 'The previous draft relied on generic sugary cliches. Rewrite with concrete, vivid, varied everyday imagery and a fresh title.';
  }
  if (reason.includes(':TONE:COACHING_OR_FILLER')) {
    return language === 'ru'
      ? 'Предыдущий текст содержал пустую воду или коучинговые штампы про продуктивность. Напиши тёплый, живой и конкретный прогноз обычными словами, без общих фраз и советов про зависшие дела, хвосты, таймеры или шаги.'
      : 'The previous draft used empty filler or productivity coaching cliches. Write a warm, vivid, concrete reading in everyday language without productivity tasks or generic filler.';
  }
  if (reason.includes(':TONE:')) {
    return language === 'ru'
      ? 'Предыдущий текст получился тревожным, проблемным или повторил недавний сюжет. Напиши новый приятный и спокойный прогноз на другую подходящую тему, без предупреждений и обязательных советов.'
      : 'The previous reading was negative or repeated a recent story. Write a pleasant, calm reading on a different supported theme, without warnings or obligatory advice.';
  }
  return language === 'ru'
    ? 'Предыдущий текст не прошёл проверку. Напиши новый цельный прогноз и короткий финал по переданному расчёту.'
    : 'The previous draft failed validation. Write a new coherent reading and short closing grounded in the calculation.';
}

function hasChecklistInfinitiveDoDont(forecast: PersonalForecastPackage): boolean {
  const notes = forecast.overview.dayNotes;
  if (!notes) return false;
  const items = [...(notes.do || []), ...(notes.dont || [])];
  const nonInfinitive = /^(?:пусть|хоть|чуть|есть|часть|радость|новость|ночь|речь|вещь|путь|почти|пять|шесть|девять|десять|двадцать|тридцать|мать|кровать|тетрадь|печать|смелость|лёгкость|легкость|тишь)$/iu;
  return items.some((raw) => {
    const text = String(raw || '').trim();
    if (!text) return false;
    const match = text.match(/^(?:(?:не|заранее|самому|самой|спокойно|просто|лучше)\s+)?([а-яё]+(?:ать|ять|ить|еть|уть|оть|ыть|ться|тись|чься|нуть|сти|зти|йти))(?![\p{L}])/iu);
    if (!match) return false;
    return !nonInfinitive.test(match[1]);
  });
}

const RU_TITLE_STOPWORDS = new Set([
  'день', 'дня', 'днем', 'утро', 'вечер', 'время', 'себя', 'себе', 'свой', 'своя', 'свое', 'свои',
  'твой', 'твоя', 'твое', 'твои', 'очень', 'просто', 'когда', 'после', 'через', 'перед', 'около',
]);

function ruSignificantStem(word: string): string {
  const normalized = String(word || '').toLowerCase().replace(/ё/g, 'е');
  if (normalized.length < 4 || RU_TITLE_STOPWORDS.has(normalized)) return '';
  const stripped = normalized.replace(
    /(?:ыми|ими|ого|его|ому|ему|ость|ый|ий|ой|ая|яя|ое|ее|ые|ие|ым|им|ом|ем|ую|юю|ых|их|ов|ев|ей|ам|ям|ах|ях|а|я|у|ю|е|ы|и|о)$/u,
    '',
  );
  return (stripped.length >= 3 ? stripped : normalized).slice(0, 5);
}

function titleStemsOf(title: string): string[] {
  const words = String(title || '').toLowerCase().match(/[а-яёa-z0-9]+/giu) || [];
  return words.map(ruSignificantStem).filter(Boolean);
}

function detectDayRepetitionIssue(
  forecast: PersonalForecastPackage,
  recent: Array<{ date: string; title: string; body: string; notes: string[] }>,
): string | null {
  if (!recent.length) return null;
  const wordsOf = (s: string) => (String(s || '').toLowerCase().match(/[а-яёa-z0-9]+/giu) || []);
  const firstWord = (s: string) => wordsOf(s)[0] || '';
  const curBody = String(forecast.overview.text || '');
  const curTitle = String(forecast.overview.title || '');
  const curFirst = firstWord(curBody);
  const recentOpenings = recent.slice(0, 2).map((r) => firstWord(r.body)).filter(Boolean);
  if (curFirst && recentOpenings.includes(curFirst)) {
    return `SAME_OPENING_WORD:${curFirst}`;
  }
  if (curFirst === 'сегодня' && recent.slice(0, 3).some((r) => firstWord(r.body) === 'сегодня')) {
    return 'SAME_OPENING_WORD:сегодня';
  }

  // Catch repeating title root words across the last 5 days (e.g. "Мягкая проверка" -> "Мягкий свет")
  const recentTitleStems = new Set<string>();
  for (const r of recent.slice(0, 5)) {
    for (const stem of titleStemsOf(r.title)) {
      recentTitleStems.add(stem);
    }
  }
  const repeatedTitleStem = titleStemsOf(curTitle).find((stem) => recentTitleStems.has(stem));
  if (repeatedTitleStem) {
    return `REPEATED_TITLE_STEM:${repeatedTitleStem}`;
  }

  const prevTrigrams = new Set<string>();
  const prevNoteSets: Set<string>[] = [];
  for (const r of recent.slice(0, 4)) {
    const rw = wordsOf(r.body);
    for (let i = 0; i <= rw.length - 3; i += 1) {
      prevTrigrams.add(`${rw[i]} ${rw[i + 1]} ${rw[i + 2]}`);
    }
    for (const n of r.notes || []) {
      const nw = wordsOf(n).filter((w) => w.length > 3).map((w) => w.slice(0, 5));
      if (nw.length >= 2) prevNoteSets.push(new Set(nw));
    }
  }
  const cw = wordsOf(curBody);
  let repeatedTrigrams = 0;
  for (let i = 0; i <= cw.length - 3; i += 1) {
    if (prevTrigrams.has(`${cw[i]} ${cw[i + 1]} ${cw[i + 2]}`)) repeatedTrigrams += 1;
  }
  if (repeatedTrigrams >= 2) return 'REPEATED_BODY_PHRASES';

  const curAll = `${curTitle}\n${curBody}\n${(forecast.overview.dayNotes?.do || []).join('\n')}\n${(forecast.overview.dayNotes?.dont || []).join('\n')}`;
  const softWordRe = /(?:^|[^\p{L}])мягк\p{L}*(?![\p{L}])/iu;
  if (softWordRe.test(curAll) && recent.slice(0, 5).some((r) => softWordRe.test(`${r.title}\n${r.body}`))) {
    return 'REPEATED_SOFT_CLICHE';
  }
  const deloCliche = /(?:продвин\p{L}*\s+(?:важн\p{L}*\s+)?дел|двин\p{L}*\s+важн\p{L}*\s+дел|шаг\s+в\s+важн\p{L}*\s+дел|дел\p{L}*,?\s+котор\p{L}*\s+(?:давно\s+)?(?:откладыва|требовал)|взяться\s+за\s+важн\p{L}*\s+дел)/iu;
  if (deloCliche.test(curAll)) return 'DELO_CLICHE';
  const hasDeloFocus = (s: string) => /(?:^|[^\p{L}])(?:дело|дела|делах|деле|задач\p{L}*)(?![\p{L}])/iu.test(s);
  if (hasDeloFocus(curAll) && recent[0] && hasDeloFocus(`${recent[0].body}\n${(recent[0].notes || []).join('\n')}`)) {
    return 'CONSECUTIVE_DELO_THEME';
  }
  const curNotes = [...(forecast.overview.dayNotes?.do || []), ...(forecast.overview.dayNotes?.dont || [])];
  for (const cn of curNotes) {
    const nw = wordsOf(cn).filter((w) => w.length > 3).map((w) => w.slice(0, 5));
    if (nw.length < 2) continue;
    for (const ps of prevNoteSets) {
      const overlap = nw.filter((w) => ps.has(w)).length;
      if (overlap >= 3 && overlap / Math.min(nw.length, ps.size) >= 0.45) {
        return 'REPEATED_DO_DONT';
      }
    }
  }
  return null;
}

function dayVisibleToneCodes(forecast: PersonalForecastPackage): string[] {
  const notes = forecast.overview.dayNotes;
  const visible = [forecast.overview.title, forecast.overview.text,
    ...(notes?.do || []), ...(notes?.dont || []),
    ...(notes?.why || []).flatMap(({ fact, meaning }) => [fact, meaning])];
  return getPersonalForecastToneViolationCodes(visible.join('\n'));
}

const SIGN_TRAIT_RU: Record<string, string> = {
  Aries: 'рубит с плеча, любит драйв и быть первым',
  Taurus: 'любит кайф, качество, комфорт и терпеть не может, когда торопят',
  Gemini: 'быстрый ум, любит подколоть, всё схватывает на лету и не терпит скуки',
  Cancer: 'сразу чует фальшь, помнит всё и всех, бережёт своих',
  Leo: 'любит масштаб, признание, яркую подачу и внимание',
  Virgo: 'видит любую мелочь, любит когда всё чётко и без хаоса',
  Libra: 'ценит стиль, обаяние, вкус и умеет разрулить словами',
  Scorpio: 'копает глубоко, держит покерфейс, внутри азарт и стальной характер',
  Sagittarius: 'тянет на приключения, размах, прямоту и чувство свободы',
  Capricorn: 'держит марку, любит реальный результат и умеет просчитывать ходы',
  Aquarius: 'думает поперёк толпы, обожает свободу и нестандартные ходы',
  Pisces: 'чуткий, с дикой интуицией, богатым воображением и своим скрытым миром',
};

const SIGN_NAME_RU: Record<string, string> = {
  Aries: 'Овен', Taurus: 'Телец', Gemini: 'Близнецы', Cancer: 'Рак',
  Leo: 'Лев', Virgo: 'Дева', Libra: 'Весы', Scorpio: 'Скорпион',
  Sagittarius: 'Стрелец', Capricorn: 'Козерог', Aquarius: 'Водолей', Pisces: 'Рыбы',
};

function signOfLon(lon?: number): string {
  if (!Number.isFinite(lon)) return '';
  const keys = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  return keys[Math.floor((((Number(lon) % 360) + 360) % 360) / 30)] || '';
}

const SIGN_NAME_ES: Record<string, string> = {
  Aries: 'Aries', Taurus: 'Tauro', Gemini: 'Géminis', Cancer: 'Cáncer',
  Leo: 'Leo', Virgo: 'Virgo', Libra: 'Libra', Scorpio: 'Escorpio',
  Sagittarius: 'Sagitario', Capricorn: 'Capricornio', Aquarius: 'Acuario', Pisces: 'Piscis',
};

function signLabelFor(sign: string, language: RequestLanguage): string {
  if (!sign) return '';
  if (language === 'ru') return SIGN_NAME_RU[sign] || sign;
  if (language === 'es') return SIGN_NAME_ES[sign] || sign;
  return sign;
}

function conciseSphereTag(areaRaw: string | undefined, language: RequestLanguage): string {
  const s = String(areaRaw || '').toLowerCase();
  if (!s) return '';
  const pick = (ru: string, en: string, es: string) => (language === 'en' ? en : language === 'es' ? es : ru);
  if (s.includes('ты сам')) return pick('личная подача и настрой', 'personal presence and mood', 'presencia personal y ánimo');
  if (s.includes('чем владеешь')) return pick('деньги и покупки', 'money and purchases', 'dinero y compras');
  if (s.includes('общение, короткие')) return pick('переписки, новости и короткие поездки', 'texts, news, and quick trips', 'mensajes, noticias y trayectos cortos');
  if (s.includes('близкие люди')) return pick('дом и близкие', 'home and close circle', 'hogar y gente cercana');
  if (s.includes('свидания') || s.includes('удовольствия')) return pick('романтика, флирт и азарт', 'romance, flirting, and fun', 'coqueteo, citas y diversión');
  if (s.includes('домашние дела') || s.includes('режим')) return pick('дела, быт и тонус', 'daily rhythm and routine', 'rutina diaria y energía');
  if (s.includes('один на один')) return pick('отношения и договорённости один на один', 'one-on-one relationships and agreements', 'relaciones y tratos uno a uno');
  if (s.includes('общие ресурсы')) return pick('риск, доверие и сильные эмоции', 'bold risks and deep chemistry', 'riesgos, confianza y emociones intensas');
  if (s.includes('дальние поездки')) return pick('приключения и масштабные планы', 'adventures and big plans', 'aventuras y planes grandes');
  if (s.includes('твои цели')) return pick('амбиции, статус и работа', 'ambitions, status, and career', 'ambiciones, estatus y trabajo');
  if (s.includes('друзья')) return pick('друзья, компании и общие затеи', 'friends, groups, and shared plans', 'amigos, grupos y planes en común');
  if (s.includes('уединение') || s.includes('сны')) return pick('перезагрузка и скрытые мысли', 'recharge and inner thoughts', 'recarga y pensamientos privados');
  return areaRaw || '';
}

function dayPartFromClock(clock: string | undefined, language: RequestLanguage): string {
  const m = String(clock || '').match(/^(\d{1,2})/);
  if (!m) return '';
  const hour = Number(m[1]);
  if (language === 'en') return hour <= 11 ? 'in the morning' : hour <= 17 ? 'around midday' : 'toward evening';
  if (language === 'es') return hour <= 11 ? 'por la mañana' : hour <= 17 ? 'a media tarde' : 'al caer la tarde';
  return hour <= 11 ? 'в первой половине дня' : hour <= 17 ? 'днём' : 'к вечеру';
}

function buildCalendarMood(isoDate: string, language: RequestLanguage): string {
  const d = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return '';
  const dow = d.getUTCDay();
  const mon = d.getUTCMonth() + 1;
  const day = d.getUTCDate();
  const isNyEve = mon === 12 && day === 31;
  const isPreNy = mon === 12 && day >= 25 && day <= 30;
  const isNyHolidays = mon === 1 && day <= 7;
  if (language === 'en') {
    if (isNyEve) return 'New Year Eve, final day of the year';
    if (isPreNy) return 'final week of December, pre-holiday buzz';
    if (isNyHolidays) return 'early January holiday vibe';
    return dow === 0 || dow === 6 ? 'weekend pace' : dow === 5 ? 'Friday mood' : dow === 1 ? 'Monday kickoff' : 'midweek rhythm';
  }
  if (language === 'es') {
    if (isNyEve) return 'Nochevieja, último día del año';
    if (isPreNy) return 'última semana de diciembre, ambiente pre-fiestas';
    if (isNyHolidays) return 'primeros días de enero';
    return dow === 0 || dow === 6 ? 'ritmo de fin de semana' : dow === 5 ? 'ambiente de viernes' : dow === 1 ? 'arranque de lunes' : 'mitad de semana';
  }
  if (isNyEve) return 'канун Нового года';
  if (isPreNy) return `до Нового года ${31 - day} ${31 - day === 1 ? 'день' : 'дн.'}`;
  if (isNyHolidays) return 'новогодние каникулы';
  return dow === 0 || dow === 6 ? 'выходной день' : dow === 5 ? 'пятничный настрой' : dow === 1 ? 'начало рабочей недели' : 'разгар будней';
}

function extractRecentMotifs(
  recent: Array<{ title: string; body: string; notes: string[] }>,
  language: RequestLanguage,
): string[] {
  const blob = recent.slice(0, 4).map((r) => `${r.title} ${r.body} ${r.notes.join(' ')}`).join(' ').toLowerCase();
  if (!blob.trim()) return [];
  const watched: ReadonlyArray<[string, string]> = language === 'en'
    ? [
      ['charism', 'charisma'], ['chat', 'group chat'], ['duel', 'verbal duel'],
      ['shopping', 'impulse shopping'], ['cart', 'online cart'], ['flirt', 'flirting'],
      ['coffee', 'coffee'], ['poker', 'poker face'], ['lawyer', 'lawyer joke'], ['firework', 'fireworks'],
    ]
    : language === 'es'
      ? [
        ['carism', 'carisma'], ['chat', 'chat grupal'], ['duel', 'duelo verbal'],
        ['compra', 'compras impulsivas'], ['tarjeta', 'tarjeta/gastos'], ['coquet', 'coqueteo'],
        ['café', 'café'], ['póker', 'cara de póker'], ['abogad', 'broma del abogado'], ['fuegos', 'fuegos artificiales'],
      ]
      : [
        ['харизм', 'харизма'], ['чат', 'чат/переписка'], ['дуэл', 'словесная дуэль'],
        ['спецэффект', 'спецэффекты'], ['покуп', 'спонтанные покупки'], ['маркетплейс', 'маркетплейс'],
        ['переговор', 'переговоры'], ['флирт', 'флирт'], ['кофе', 'кофе'],
        ['адвокат', 'адвокат'], ['расследован', 'расследование'], ['покерфейс', 'покерфейс'],
        ['фейерверк', 'фейерверк'], ['бюджет', 'бюджет'], ['тост', 'тост'], ['сценари', 'сценарий'],
      ];
  return watched.filter(([stem]) => blob.includes(stem)).map(([, label]) => label);
}

function pickStoryVibeHint(seed: string, language: RequestLanguage): string {
  const pool = language === 'en'
    ? [
      'main-character confidence and cheeky momentum',
      'sharp self-irony about impulses and bold moves',
      'witty people-reading and unexpected turns in conversation',
      'playful charm, luck, and breaking routine',
      'cool-headed humor when others overreact',
      'direct candor with a surprise upside',
    ]
    : language === 'es'
      ? [
        'confianza de protagonista y empuje con gracia',
        'autoironía fina sobre impulsos y jugadas atrevidas',
        'observación aguda sobre la gente y giros inesperados',
        'encanto travieso, buena racha y romper la rutina',
        'humor frío cuando otros dramatizan de más',
        'franqueza directa con sorpresa a favor',
      ]
      : [
        'драйв главного героя и смелая подача без скромности',
        'тонкая самоирония про импульсы и неожиданный ход',
        'острая наблюдательность про людей и живые диалоги',
        'лёгкий азарт, обаяние и слом скучной рутины',
        'хладнокровный юмор там, где остальные суетятся',
        'прямота с характером и приятный поворот к финалу',
      ];
  return pool[Math.abs(stableHash(seed)) % pool.length];
}

function sanitizeForecastString(text: string, language: RequestLanguage): string {
  let out = withoutLongDash(text).trim();
  if (language === 'ru') {
    // Strip stray trailing ASCII token artifact after Russian punctuation (e.g. "удачей.ton")
    out = out.replace(/([.!?…])([a-z]{2,6})$/iu, '$1').trim();
  }
  return out;
}

function buildCompactReader(natal: NatalChartDataV2, profile: PersonalForecastGenerationInput['profile'], language: RequestLanguage) {
  const raw = getPersonalForecastRawProfile(profile);
  const pos = natal?.positions || {};
  const sunSign = pos.sun?.sign || signOfLon(pos.sun?.longitude);
  const moonSign = natal?.chartQuality?.birthTimeMode !== 'unknown'
    ? (pos.moon?.sign || signOfLon(pos.moon?.longitude))
    : '';
  const venusSign = pos.venus?.sign || signOfLon(pos.venus?.longitude);
  const marsSign = pos.mars?.sign || signOfLon(pos.mars?.longitude);
  const ascSign = natal?.chartQuality?.ascendantReliable && natal?.angles?.ascendant
    ? (natal.angles.ascendant.sign || signOfLon(natal.angles.ascendant.longitude))
    : '';
  const birthYearMatch = String(raw.birth_date || '').match(/^(\d{4})/);
  const age = birthYearMatch ? Math.max(16, Math.min(95, new Date().getUTCFullYear() - Number(birthYearMatch[1]))) : null;
  const ageContext = age
    ? (language === 'en'
      ? `adult around ${Math.floor(age / 5) * 5}-${Math.floor(age / 5) * 5 + 4} (write peer-to-peer, natural modern life)`
      : language === 'es'
        ? `adulto de unos ${Math.floor(age / 5) * 5}-${Math.floor(age / 5) * 5 + 4} años (trato de tú a tú, vida real)`
        : `возраст около ${Math.floor(age / 5) * 5}-${Math.floor(age / 5) * 5 + 4} лет (пиши на равных, живой современный контекст)`)
    : '';
  const fmtSign = (sign: string) => {
    if (!sign) return '';
    const lbl = signLabelFor(sign, language);
    return language === 'ru' && SIGN_TRAIT_RU[sign] ? `${lbl} (${SIGN_TRAIT_RU[sign]})` : lbl;
  };
  const cleanName = String(raw.name || '').trim();
  const safeName = cleanName && !/^(?:гость|guest|invitado|test)$/i.test(cleanName) ? cleanName : '';
  return {
    ...(safeName ? { name: safeName } : {}),
    gender: raw.gender,
    ...(ageContext ? { age_context: ageContext } : {}),
    ...(sunSign ? { sun: fmtSign(sunSign) } : {}),
    ...(moonSign ? { moon: fmtSign(moonSign) } : {}),
    ...(venusSign ? { venus: fmtSign(venusSign) } : {}),
    ...(marsSign ? { mars: fmtSign(marsSign) } : {}),
    ...(ascSign ? { ascendant: fmtSign(ascSign) } : {}),
  };
}

/** One provider request using the saved chart and the selected date calculation. */
export async function generatePersonalForecastPackage(
  input: PersonalForecastGenerationInput,
): Promise<PersonalForecastPackage> {
  const language: RequestLanguage = normalizeRequestLanguage(input.profile.language) ?? 'ru';
  let systemPrompt: string;
  let writerInput: any;
  let schema: any;
  const recentReadings = recentPeriodReadings(input);

  if (input.period === 'day') {
    const formattedDate = input.window.periodStart.substring(0, 10);
    systemPrompt = getPersonalForecastSystemPrompt(language, 'today');

    const rawBrief = buildPersonalDayBrief(input.natal, input.window);
    const allEvents = Array.isArray(rawBrief?.main_events) ? rawBrief.main_events : [];
    const feelLabel = (tone: string | undefined) => {
      if (language === 'en') {
        return tone === 'гармоничный аспект' ? 'green light and luck' : tone === 'соединение' ? 'bold spotlight' : 'provocation / patience test';
      }
      if (language === 'es') {
        return tone === 'гармоничный аспект' ? 'luz verde y buena racha' : tone === 'соединение' ? 'foco intenso' : 'provocación / prueba de nervios';
      }
      return tone === 'гармоничный аспект' ? 'зелёный свет и везение' : tone === 'соединение' ? 'яркий акцент' : 'провокация / проверка нервов';
    };
    const formatEv = (ev: any, isBackground: boolean) => {
      const sphere = conciseSphereTag(ev.area_of_life, language);
      const timing = dayPartFromClock(ev.strongest_around, language);
      return {
        aspect: ev.what,
        feel: feelLabel(ev.tone),
        ...(sphere ? { sphere } : {}),
        ...(ev.planet_is_about && ev.it_touches_in_you ? { meaning: `${ev.planet_is_about} -> ${ev.it_touches_in_you}` } : {}),
        ...(timing ? { timing } : {}),
        ...(isBackground ? { scope: 'фон нескольких дней (не повторяй, если вчера уже было про это)' } : { scope: 'только сегодня' }),
      };
    };
    const dailyFirst = allEvents.filter((ev: any) => ev?.lasts === 'только сегодня' || Number(ev?.exactness_degrees) <= 0.45);
    const otherEv = allEvents.filter((ev: any) => !dailyFirst.includes(ev));
    const leanInfluences = [
      ...dailyFirst.slice(0, 2).map((ev: any) => formatEv(ev, false)),
      ...otherEv.slice(0, 1).map((ev: any) => formatEv(ev, true)),
    ];
    const moodSphere = conciseSphereTag(rawBrief?.moon?.area_of_life_today, language);
    const nextMoodSphere = conciseSphereTag(rawBrief?.moon?.next_area_of_life, language);
    const moodShift = dayPartFromClock(rawBrief?.moon?.area_changes_around, language);
    const daySignals = {
      ...(rawBrief?.moon?.sign ? { moon_sign: rawBrief.moon.sign } : {}),
      ...(rawBrief?.moon?.phase ? { moon_phase: rawBrief.moon.phase } : {}),
      ...(moodSphere ? { day_mood_sphere: moodSphere } : {}),
      ...(nextMoodSphere && moodShift ? { mood_shift: `${moodShift} -> ${nextMoodSphere}` } : {}),
      ...(rawBrief?.moon?.next_sign ? { moon_next_sign: rawBrief.moon.next_sign } : {}),
      key_influences: leanInfluences,
      ...(Array.isArray(rawBrief?.retrograde) && rawBrief.retrograde.length ? { retrograde: rawBrief.retrograde } : {}),
    };
    const retryFeedback = dayRetryFeedback(input.retryReason, language);
    const firstWordOf = (s: string) => (String(s || '').trim().match(/^[^\s.,!?:;—-]+/u) || [''])[0];
    const compactHistory = recentReadings.slice(0, 4).map((r) => ({
      date: r.date,
      title: r.title,
      forbidden_first_word: firstWordOf(r.body),
      body: String(r.body || '').slice(0, 600),
      ...(r.notes.length ? { used_do_dont: r.notes } : {}),
    }));
    const forbiddenMotifs = extractRecentMotifs(recentReadings, language);
    const calendarMood = buildCalendarMood(formattedDate, language);
    const reader = buildCompactReader(input.natal, input.profile, language);
    writerInput = {
      reader,
      ...(calendarMood ? { calendar_mood: calendarMood } : {}),
      day_signals: daySignals,
      story_vibe_hint: pickStoryVibeHint(`${input.userId || ''}:${formattedDate}`, language),
      selected_date: { start: formattedDate, timezone: input.window.timezone },
      recent_history: compactHistory,
      ...(forbiddenMotifs.length ? { forbidden_motifs: forbiddenMotifs } : {}),
      ...(retryFeedback ? { retry_feedback: retryFeedback } : {}),
    };

    schema = {
      type: 'object',
      additionalProperties: false,
      required: ['title', 'body', 'closing', 'do', 'dont', 'why', 'theme', 'alternate_title'],
      properties: {
        title: { type: 'string' },
        body: { type: 'string' },
        closing: { type: 'string' },
        alternate_title: { type: 'string' },
        do: { type: 'array', items: { type: 'string' } },
        dont: { type: 'array', items: { type: 'string' } },
        why: {
          type: 'array',
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['fact', 'meaning'],
            properties: { fact: { type: 'string' }, meaning: { type: 'string' } },
          },
        },
        theme: { type: 'string', enum: [...FORECAST_DAY_THEMES] },
      }
    };
  } else {
    systemPrompt = getPersonalPeriodForecastSystemPrompt(language, input.period);

    const dateCalculation = buildPersonalForecastDateContext(input.natal, input.window);
    const retryFeedback = dayRetryFeedback(input.retryReason, language);
    writerInput = {
      birth: getPersonalForecastRawProfile(input.profile),
      saved_natal_calculation: { positions: input.natal.positions, houses: input.natal.houses, aspects: input.natal.aspects, quality: input.natal.chartQuality },
      selected_date_calculation: dateCalculation,
      selected_date: { period: input.period, start: input.window.periodStart, end: input.window.periodEnd, timezone: input.window.timezone },
      recent_history: recentReadings,
      ...(retryFeedback ? { retry_feedback: retryFeedback } : {}),
    };

    schema = {
      type: 'object',
      additionalProperties: false,
      required: ['title', 'body', 'action_type', 'action_text'],
      properties: {
        title: { type: 'string' },
        body: { type: 'string' },
        action_type: { type: 'string', enum: ['buy', 'talk', 'move', 'stop'] },
        action_text: { type: 'string' }
      }
    };
  }

  let content: string;
  let incompleteOutput = false;
  try {
    const response = await createLunaStructuredResponse({
      instructions: systemPrompt,
      input: JSON.stringify(writerInput),
      maxOutputTokens: 2400,
      reasoningEffort: 'medium',
      verbosity: 'low',
      store: false,
      schemaName: 'nebo_direct_horoscope',
      schema,
      allowIncompleteOutput: true,
    });
    content = response.content;
    incompleteOutput = response.incompleteReason === 'max_output_tokens';
  } catch (error) {
    throw new Error(`PERSONAL_FORECAST_WRITER_REQUEST_FAILED:${error instanceof Error ? error.message : 'UNKNOWN'}`);
  }

  const parsed = readWriterFields(content);
  const raw = parsed.fields;
  const body = typeof raw.body === 'string' ? sanitizeForecastString(raw.body, language) : '';
  const secondary = input.period === 'day' ? raw.closing : raw.action_text;
  const secondaryText = typeof secondary === 'string' ? sanitizeForecastString(secondary, language) : '';
  if (!body && !secondaryText) {
    throw new Error('PERSONAL_FORECAST_GENERATION_INVALID:EMPTY_READING');
  }

  const text = body || secondaryText;
  const fallbackTitles = language === 'ru'
    ? { day: 'Личный прогноз', week: 'На этой неделе', month: 'В этом месяце' }
    : language === 'es'
      ? { day: 'Pronóstico personal', week: 'Esta semana', month: 'Este mes' }
      : { day: 'Personal forecast', week: 'This week', month: 'This month' };
  const primaryTitle = typeof raw.title === 'string' ? sanitizeForecastString(raw.title, language) : '';
  let title = primaryTitle || fallbackTitles[input.period];
  if (input.period === 'day') {
    const candidates = [primaryTitle, raw.alternate_title]
      .filter((value): value is string => typeof value === 'string')
      .map((value) => sanitizeForecastString(value, language))
      .filter((value) => /\p{L}/u.test(value) && value.split(/\s+/u).length <= 4
        && !/[.!?…\r\n]/u.test(value) && !/^(?:а я бы|хочется чего-нибудь|куда я)\s|\sс характером$/iu.test(value));
    const normalizeTitle = (value: string) => value.toLowerCase().replace(/ё/g, 'е').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    const recentTitles = new Set(recentReadings.map((reading) => normalizeTitle(reading.title)));
    const recentTitleStemSet = new Set(recentReadings.slice(0, 5).flatMap((reading) => titleStemsOf(reading.title)));
    const freshExact = candidates.filter((value) => !recentTitles.has(normalizeTitle(value)));
    const freshByStem = freshExact.filter((value) => !titleStemsOf(value).some((stem) => recentTitleStemSet.has(stem)));
    const fresh = freshByStem.length ? freshByStem : freshExact;
    // A concrete second title is already in this response. No extra generation.
    const genericWarmth = /(?:^| )(?:мягк\p{L}*|ровн\p{L}*|прилив\p{L}*|плавн\p{L}*|нежн\p{L}*|волн\p{L}*|тепл\p{L}*|уютн\p{L}*|уют\p{L}*|свет(?:а|у|ом|е|л\p{L}*)?|тих(?:ий|ая|ое|ие|ого|ому|им|ом|ой|ую)|спокойн\p{L}*|выдох|мелочей|steady|gentle|luz\s+suave)(?: |$)/u;
    title = fresh.find((value) => !genericWarmth.test(normalizeTitle(value)))
      ?? fresh[0]
      ?? candidates[0] ?? fallbackTitles.day;
  }
  const closing = body ? secondaryText : '';
  const closingText = closing || 'none';
  const partiallyRecovered = incompleteOutput || parsed.recovered;
  const actionType = null;
  const actionText = null;

  const result = createUnavailablePersonalForecast(input.period, input.window.periodKey,
    input.window.timezone, language, 'generating', 'DIRECT_GENERATION');
  const fingerprint = `direct:${Math.abs(stableHash(text)).toString(36)}`;
  const teaser = language === 'ru'
    ? 'Разблокировать прогноз'
    : language === 'es'
      ? 'Ver tu pronóstico'
      : 'Read your horoscope';
  
  const visibleText = closing ? `${text}\n\n${closing}` : text;
  
  const contentBlocks: any[] = [{ id: 'overview:reading', role: 'detail', text: visibleText, semanticFactId: 'birth-profile', atomId: 'forecast_body' }];

  const stringList = (value: unknown, limit: number): string[] => (Array.isArray(value) ? value : [])
    .filter((item): item is string => typeof item === 'string' && !!item.trim())
    .map((item) => sanitizeForecastString(item, language).replace(/[.!]+$/u, ''))
    .slice(0, limit);
  const dayNotes: ForecastDayNotes | undefined = input.period === 'day' ? {
    theme: FORECAST_DAY_THEMES.find((theme) => theme === raw.theme) ?? null,
    do: stringList(raw.do, 3),
    dont: stringList(raw.dont, 2),
    why: (Array.isArray(raw.why) ? raw.why : [])
      .filter((item): item is { fact: string; meaning: string } => !!item && typeof item.fact === 'string' && typeof item.meaning === 'string' && !!item.fact.trim() && !!item.meaning.trim())
      .slice(0, 3)
      .map((item) => ({ fact: withoutLongDash(item.fact).trim(), meaning: withoutLongDash(item.meaning).trim() })),
  } : undefined;

  result.overview = { ...result.overview, status: 'ready', diagnosticCode: null, ...(dayNotes ? { dayNotes } : {}),
    title, text: visibleText, actionType: actionType as 'buy' | 'talk' | 'move' | 'stop' | null, actionText, importance: 100, visualTag: 'personal-story',
    semanticFactIds: ['birth-profile'], semanticFingerprint: fingerprint,
    contentBlocks: contentBlocks as any,
    explanationAnchors: [], premiumTeaser: teaser, lockedPreview: buildForecastLockedPreview(visibleText, teaser) };
  result.visual.sectionAssetIds = { overview: null };
  result.meta = { ...result.meta, model: input.model, generationAttempts: input.retryReason ? 2 : 1,
    validationStatus: 'valid', status: 'ready',
    diagnosticCode: partiallyRecovered ? 'PERSONAL_FORECAST_PARTIAL_RECOVERY' : null,
    astrologerBrief: { tone: 'mixed', observations: [], briefSignature: 'direct-v1' },
    semanticSignature: { situation: fingerprint, turn: fingerprint, outcome: fingerprint,
      title, forecast: text, closing: closingText } };
  const error = getPersonalForecastPackageValidationError(result);
  if (error) throw new Error(`PERSONAL_FORECAST_GENERATION_INVALID:${error}`);
  // Improve an explicitly problem-led, astro-jargon, coaching/filler, checklist do/dont, or repeated day once, without losing a readable forecast.
  const toneCodes = input.period === 'day' && !input.toneRewriteAttempted ? dayVisibleToneCodes(result) : [];
  const checklistTips = input.period === 'day' && language === 'ru' && !input.toneRewriteAttempted && !toneCodes.length
    ? hasChecklistInfinitiveDoDont(result)
    : false;
  const repetitionIssue = input.period === 'day' && !input.toneRewriteAttempted && !toneCodes.length && !checklistTips
    ? detectDayRepetitionIssue(result, recentReadings)
    : null;
  if (toneCodes.length || checklistTips || repetitionIssue) {
    const retryReason = checklistTips
      ? 'PERSONAL_FORECAST_GENERATION_INVALID:CHECKLIST_DO_DONT'
      : repetitionIssue
        ? 'PERSONAL_FORECAST_GENERATION_INVALID:REPEATED_READING'
        : toneCodes.some((code) => code === 'ASTROLOGY_JARGON' || code === 'ASTROLOGY_TERMS')
          ? 'PERSONAL_FORECAST_GENERATION_INVALID:TONE:ASTROLOGY_JARGON'
          : toneCodes.some((code) => code === 'MORBID_OR_ACCOUNTING')
            ? 'PERSONAL_FORECAST_GENERATION_INVALID:TONE:ACCOUNTING_OR_MORBID'
            : toneCodes.some((code) => code === 'TIME_OF_DAY_TEMPLATE')
              ? 'PERSONAL_FORECAST_GENERATION_INVALID:TONE:TIME_OF_DAY_TEMPLATE'
              : toneCodes.some((code) => code === 'SOFT_SYRUP')
                ? 'PERSONAL_FORECAST_GENERATION_INVALID:TONE:SOFT_SYRUP'
                : toneCodes.some((code) => code === 'SUGARY_CLICHE')
                  ? 'PERSONAL_FORECAST_GENERATION_INVALID:TONE:SUGARY_CLICHE'
                  : toneCodes.some((code) => code === 'COACHING_CLICHE' || code === 'FILLER_WATER' || code === 'ROBOTIC_ESSAY')
                    ? 'PERSONAL_FORECAST_GENERATION_INVALID:TONE:COACHING_OR_FILLER'
                    : 'PERSONAL_FORECAST_GENERATION_INVALID:TONE:NEGATIVE';
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const rewritten = await Promise.race([
        generatePersonalForecastPackage({
          ...input,
          retryReason,
          toneRewriteAttempted: true,
        }),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error('PERSONAL_FORECAST_TONE_REWRITE_TIMEOUT')), 25_000);
        }),
      ]);
      if (!dayVisibleToneCodes(rewritten).length && (!repetitionIssue || !detectDayRepetitionIssue(rewritten, recentReadings))) {
        return rewritten;
      }
    } catch {
      // Keep the usable original if the improvement request fails.
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
  return result;
}

export type PersonalForecastGenerationDiagnosticCode =
  | 'PERSONAL_FORECAST_CACHE_WRITE_FAILED'
  | 'PERSONAL_FORECAST_EVIDENCE_EMPTY'
  | 'PERSONAL_FORECAST_WRITER_VALIDATION_FAILED'
  | 'PERSONAL_FORECAST_WRITER_OUTPUT_LIMIT'
  | 'PERSONAL_FORECAST_WRITER_INCOMPLETE'
  | 'PERSONAL_FORECAST_WRITER_REFUSED'
  | 'PERSONAL_FORECAST_WRITER_UNAVAILABLE'
  | 'PERSONAL_FORECAST_GENERATION_FAILED';

/** Do not expose provider errors to clients; map them to stable UI states. */
export function getPersonalForecastGenerationDiagnosticCode(
  error: unknown,
): PersonalForecastGenerationDiagnosticCode {
  const message = error instanceof Error ? error.message : String(error);
  if (message.startsWith('PERSONAL_FORECAST_CACHE_WRITE_FAILED')) {
    return 'PERSONAL_FORECAST_CACHE_WRITE_FAILED';
  }
  if (message.startsWith('PERSONAL_FORECAST_EVIDENCE_EMPTY')) {
    return 'PERSONAL_FORECAST_EVIDENCE_EMPTY';
  }
  if (message.startsWith('PERSONAL_FORECAST_GENERATION_INVALID')) {
    return 'PERSONAL_FORECAST_WRITER_VALIDATION_FAILED';
  }
  if (message.startsWith('PERSONAL_FORECAST_WRITER_REQUEST_FAILED')) {
    if (message.includes('OPENAI_RESPONSE_REFUSAL')) {
      return 'PERSONAL_FORECAST_WRITER_REFUSED';
    }
    if (message.includes('OPENAI_RESPONSE_INCOMPLETE:max_output_tokens')) {
      return 'PERSONAL_FORECAST_WRITER_OUTPUT_LIMIT';
    }
    return message.includes('OPENAI_RESPONSE_INCOMPLETE')
      ? 'PERSONAL_FORECAST_WRITER_INCOMPLETE'
      : 'PERSONAL_FORECAST_WRITER_UNAVAILABLE';
  }
  return 'PERSONAL_FORECAST_GENERATION_FAILED';
}
