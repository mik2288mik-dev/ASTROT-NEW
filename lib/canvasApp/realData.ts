import type { ChartListItem } from '../../services/storageService';
import { dayEase, dayFace } from '../../components/nebo/PeriodViews';
import { getMoscowTodayKey } from '../date-utils';
import { buildFutureMonth, natalPointsFromChart, type CalendarDay } from '../futureCalendar';
import { buildWeekTeaser } from '../futurePeriodTeaser';
import { buildLunarDays } from '../lunarCalendar';
import { sunSignFromDate } from '../synastry/compatScore';
import type { NativeNotificationSettings } from '../nativeNotificationPolicy';
import { hasSeasonAheadAccess, type PurchasesSnapshot } from '../oneTimeProducts';
import type { NatalChartData, UserProfile } from '../../types';
import type { NatalChartDataV2 } from '../natalChartV2Types';
import { formatDisplayDate } from '../date-utils';
import { isCanonicalNatalChart } from '../natalCalculationProof';
import { getArcana } from '../matrixArcana';
import { computeMatrix, reduceToArcana } from '../matrixOfDestiny';
import { buildDayRuneProof, dayRuneTrio, drawRunes, runeOfTheDay } from '../runes';
import { buildDayCardProof, cardImage, dayCardTrio, drawSpread, tarotCardLabel, weekKeyOf } from '../tarot';
import { LIFE_PATH, lifePathNumber, parseBirthDate, PERSONAL_YEAR, personalDayNumber, personalYearNumber, pythagorasSquare, SQUARE_CELLS, squareSummary } from '../numerology';
import { buildBigThree, buildChartMoments, SIGN_NOMINATIVE_RU } from '../natalMoments';
import type { PersonalForecastPackage } from '../personalForecastContract';
import { forecastCoverObjectPosition, pickForecastCover } from '../forecastCovers';
import { livingSquareTone } from './livingSquareTone';
import { getUiLanguage, t, type UiLanguage } from '../i18n';

type CanvasYearView = { rows: string[][]; best: string[][] };

/** The account's own data in the shape the canvas keeps for «me». */
export type CanvasRealData = {
  account: 'free' | 'plus';
  me: Record<string, unknown>;
  today?: Record<string, unknown>;
  signIdx: number;
  personalDay?: number;
  birthParts?: [number, number, number];
  runeSlug?: string;
  dayRune?: {
    slug: string;
    choices: Array<{ slug: string; name: string; keyword: string; text: string; advice: string }>;
    proof: { payload: string; hash: string; shortHash: string; salt: string };
  };
  dayCard?: {
    name: string;
    short: string;
    keyword: string;
    meaning: string;
    advice?: string;
    img: string | null;
    choices?: Array<{ name: string; short: string; keyword: string; meaning: string; advice?: string; img: string | null }>;
    proof?: { payload: string; hash: string; shortHash: string; salt: string };
  };
  mood?: { hours: number[]; faces: Array<[string, string, string]>; nowFace: number; text: string };
  dayShort?: string;
  retro?: { active: boolean; from?: string; to?: string };
  moonDays?: unknown[][];
  period?: CanvasPeriod;
  year?: CanvasYearView & { forCalendarYear?: (year: number) => CanvasYearView };
  yearAhead?: boolean;
  seasonAheadUntil?: string | null;
  astroUntil?: string | null;
  natalFull?: boolean;
  spreadCredits?: number;
  pendingSpreadKind?: 'tarot' | 'runes';
  questionCredits?: number;
  personCredits?: number;
  posterCredits?: number;
  posterPreview?: string;
  posterPreviews?: Record<'light' | 'night' | 'gold' | 'graphite', string>;
  notif?: (NativeNotificationSettings & { permission: string }) | null;
  purchases?: string[][];
  friendCode?: string;
  friendLink?: string;
  friends?: Array<{ id: string; name: string; sign: string; last: string; match: string; unread: number }>;
  plusUntil?: string;
  birthShort?: string;
  birthFull?: string;
  people?: Array<{ key: string; signIdx: number; birth?: [number, number, number]; who: Record<string, unknown> }>;
};

const LOCALE_BY_LANG: Record<UiLanguage, string> = {
  ru: 'ru-RU',
  en: 'en-US',
  es: 'es-ES',
};

const SIGN_NOMINATIVE_EN: Record<string, string> = {
  Aries: 'Aries', Taurus: 'Taurus', Gemini: 'Gemini', Cancer: 'Cancer',
  Leo: 'Leo', Virgo: 'Virgo', Libra: 'Libra', Scorpio: 'Scorpio',
  Sagittarius: 'Sagittarius', Capricorn: 'Capricorn', Aquarius: 'Aquarius', Pisces: 'Pisces',
};

const SIGN_NOMINATIVE_ES: Record<string, string> = {
  Aries: 'Aries', Taurus: 'Tauro', Gemini: 'Géminis', Cancer: 'Cáncer',
  Leo: 'Leo', Virgo: 'Virgo', Libra: 'Libra', Scorpio: 'Escorpio',
  Sagittarius: 'Sagitario', Capricorn: 'Capricornio', Aquarius: 'Acuario', Pisces: 'Piscis',
};

export function localizedSignName(sign: string, lang: UiLanguage = 'ru'): string {
  if (lang === 'en') return SIGN_NOMINATIVE_EN[sign] ?? sign;
  if (lang === 'es') return SIGN_NOMINATIVE_ES[sign] ?? sign;
  return SIGN_NOMINATIVE_RU[sign] ?? sign;
}

const BODIES_BY_LANG: Record<UiLanguage, ReadonlyArray<[string, string]>> = {
  ru: [
    ['sun', 'Солнце'], ['moon', 'Луна'], ['mercury', 'Меркурий'], ['venus', 'Венера'], ['mars', 'Марс'],
    ['jupiter', 'Юпитер'], ['saturn', 'Сатурн'], ['uranus', 'Уран'], ['neptune', 'Нептун'], ['pluto', 'Плутон'],
  ],
  en: [
    ['sun', 'Sun'], ['moon', 'Moon'], ['mercury', 'Mercury'], ['venus', 'Venus'], ['mars', 'Mars'],
    ['jupiter', 'Jupiter'], ['saturn', 'Saturn'], ['uranus', 'Uranus'], ['neptune', 'Neptune'], ['pluto', 'Pluto'],
  ],
  es: [
    ['sun', 'Sol'], ['moon', 'Luna'], ['mercury', 'Mercurio'], ['venus', 'Venus'], ['mars', 'Marte'],
    ['jupiter', 'Júpiter'], ['saturn', 'Saturno'], ['uranus', 'Urano'], ['neptune', 'Neptuno'], ['pluto', 'Plutón'],
  ],
};

function houseLabel(house: number, lang: UiLanguage = 'ru'): string {
  if (lang === 'en') return `House ${house}`;
  if (lang === 'es') return `Casa ${house}`;
  return `${house} дом`;
}

function degreeLabel(value: number): string {
  const inSign = ((value % 30) + 30) % 30;
  const whole = Math.floor(inSign);
  return `${whole}°${String(Math.floor((inSign - whole) * 60)).padStart(2, '0')}′`;
}

const signRu = (sign: string): string => SIGN_NOMINATIVE_RU[sign] ?? sign;

/** Locked cards and incomplete cached records may contain only a chart header. */
export function isCanvasChart(value: unknown): value is NatalChartDataV2 {
  return isCanonicalNatalChart(value) && !!value.angles && Array.isArray(value.houses)
    && typeof value.positions.sun?.sign === 'string' && typeof value.positions.moon?.sign === 'string'
    && Number.isFinite(value.positions.sun.longitude) && Number.isFinite(value.positions.moon.longitude);
}

function chartFields(chart: NatalChartDataV2, lang: UiLanguage = 'ru'): Record<string, unknown> {
  const nat = BODIES_BY_LANG[lang].flatMap(([key, label]) => {
    const position = chart.positions[key as keyof typeof chart.positions];
    if (!position) return [];
    return [[key, position.longitude, label, localizedSignName(position.sign, lang), degreeLabel(position.degree), position.house ? houseLabel(position.house, lang) : '']];
  });
  const ascendant = chart.angles.ascendant;
  const houses = [...(chart.houses ?? [])].sort((a, b) => a.house - b.house).map((house) => house.longitude);
  const sun = chart.positions.sun;
  // Without a birth time there are no real houses: the wheel starts from the Sun's sign.
  const start = ascendant?.longitude ?? (sun ? Math.floor(sun.longitude / 30) * 30 : 0);
  const cusps = houses.length === 12 ? houses : Array.from({ length: 12 }, (_, index) => (start + index * 30) % 360);
  const tiles = buildBigThree(chart);
  const big3 = ['sun', 'moon', 'ascendant'].map((key) => {
    const tile = tiles.find((item) => item.key === key);
    if (!tile) return ['', ''];
    const signKey = key === 'ascendant' ? ascendant?.sign : chart.positions[key as 'sun' | 'moon']?.sign;
    const signLabel = lang === 'ru' ? tile.signLabel : (signKey ? localizedSignName(signKey, lang) : tile.signLabel);
    const house = key === 'ascendant' ? null : chart.positions[key as 'sun' | 'moon']?.house;
    const detail = key === 'ascendant' ? (ascendant ? degreeLabel(ascendant.degree) : '') : house ? houseLabel(house, lang) : '';
    return [signLabel, detail];
  });
  return {
    nat,
    cusps,
    asc: start,
    ascIdx: Math.floor(start / 30) % 12,
    big3,
    highlights: buildChartMoments(chart).slice(0, 3).map((moment) => [moment.headline, moment.body]),
  };
}

export function buildCanvasDayCard(accountId: string) {
  const dayKey = getMoscowTodayKey();
  const choices = dayCardTrio(accountId, dayKey).map((card) => ({
    name: tarotCardLabel(card),
    short: card.name,
    keyword: card.keyword,
    meaning: card.day,
    advice: card.advice,
    img: cardImage(card),
  }));
  const proof = buildDayCardProof(choices, dayKey, accountId || 'guest');
  return { ...choices[1], choices, proof };
}

export function buildCanvasDayRune(accountId: string) {
  const dayKey = getMoscowTodayKey();
  const choices = dayRuneTrio(accountId, dayKey).map((rune) => ({
    slug: rune.slug,
    name: rune.name,
    keyword: rune.keyword,
    text: rune.day,
    advice: rune.advice,
  }));
  const proof = buildDayRuneProof(choices, dayKey, accountId || 'guest');
  return { slug: choices[1].slug, choices, proof };
}

export function buildCanvasRealData(profile: UserProfile, chart: NatalChartData | null, lang: UiLanguage = 'ru'): CanvasRealData {
  const canonical = isCanvasChart(chart) ? chart : null;
  const fallbackSelf = lang === 'en' ? 'You' : lang === 'es' ? 'Tú' : 'Ты';
  const name = profile.name?.trim() || fallbackSelf;
  const locale = LOCALE_BY_LANG[lang];
  const birthDateFormatted = profile.birthDate
    ? (lang === 'ru'
      ? formatDisplayDate(profile.birthDate, 'ru').replace(/(\d{4}) г\./, '$1')
      : new Date(`${profile.birthDate}T12:00:00Z`).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }))
    : '';
  const birth = [
    birthDateFormatted,
    profile.birthTime,
    profile.birthPlace,
  ].filter(Boolean).join(' · ');
  const sunSign = canonical?.positions.sun ? localizedSignName(canonical.positions.sun.sign, lang) : '';
  const buyLabel = lang === 'en' ? 'Unlock full chart' : lang === 'es' ? 'Abrir toda la carta' : 'Открыть всю карту';
  return {
    account: profile.isPremium ? 'plus' : 'free',
    signIdx: canonical?.positions.sun ? signIndexOf(canonical.positions.sun.sign) : -1,
    personalDay: (() => {
      const parts = parseBirthDate(profile.birthDate);
      const now = new Date();
      return parts ? personalDayNumber(parts, now.getFullYear(), now.getMonth() + 1, now.getDate()) : undefined;
    })(),
    dayCard: buildCanvasDayCard(String(profile.id ?? '')),
    dayRune: buildCanvasDayRune(String(profile.id ?? '')),
    runeSlug: runeOfTheDay(String(profile.id ?? ''), getMoscowTodayKey()).slug,
    dayShort: new Date().toLocaleDateString(locale, { day: 'numeric', month: 'long', timeZone: 'Europe/Moscow' }),
    plusUntil: profile.premiumUntil ? new Date(profile.premiumUntil).toLocaleDateString(locale, { day: 'numeric', month: 'long' }) : undefined,
    birthParts: (() => { const parts = parseBirthDate(profile.birthDate); return parts ? [parts.day, parts.month, parts.year] as [number, number, number] : undefined; })(),
    birthShort: profile.birthDate ? profile.birthDate.split('-').reverse().join('.') : undefined,
    birthFull: [profile.birthDate ? profile.birthDate.split('-').reverse().join('.') : '', profile.birthTime, profile.birthPlace].filter(Boolean).join(', '),
    me: {
      name,
      sex: profile.gender === 'female' ? 'f' : 'm',
      buyLabel,
      price: '99 ₽',
      sub: birth,
      over: [name, sunSign].filter(Boolean).join(' · '),
      // Without a chart nothing from the examples may stay on screen.
      ...(canonical ? chartFields(canonical, lang) : { nat: [], big3: [['', ''], ['', ''], ['', '']], highlights: [], chartMissing: true }),
      ...(profile.birthDate ? dateFields(profile.birthDate, new Date(), lang) : {}),
    },
  };
}

export { buildCanvasChapters, type CanvasChapter } from './natalChapters';

const firstSentence = (text: string): string => text.split(/(?<=[.!?])\s/)[0]?.replace(/[.!]$/, '').trim() ?? '';

/** «Сегодня» from the day's personal forecast: its title, text, what to do and what to avoid. */
export function canvasDateLine(nowOrLang?: Date | UiLanguage, lang?: UiLanguage): string {
  const now = nowOrLang instanceof Date ? nowOrLang : new Date();
  const resolvedLang: UiLanguage = typeof nowOrLang === 'string' ? nowOrLang : (lang ?? 'ru');
  const locale = LOCALE_BY_LANG[resolvedLang];
  const date = now.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Moscow' });
  return date.charAt(0).toUpperCase() + date.slice(1);
}

export function buildCanvasToday(forecast: PersonalForecastPackage, lang: UiLanguage = 'ru'): Record<string, unknown> {
  const blocks = [forecast.overview, ...forecast.sections].filter((section) => section.status === 'ready').flatMap((section) => section.contentBlocks ?? []);
  const pick = (role: string) => [...new Set(blocks.filter((block) => block.role === role).map((block) => firstSentence(block.text)))].filter((text) => text.length > 0 && text.length <= 90).slice(0, 4);
  const actions = [forecast.overview, ...forecast.sections].filter((section) => section.status === 'ready' && section.actionText);
  const notes = forecast.overview.dayNotes;
  const paragraphs = forecast.overview.text.split(/\n\s*\n/u).map((part) => part.trim()).filter(Boolean);
  const noted = (list: string[] | undefined, other: string[]) => (list?.length ? list : other);
  const moodSection = forecast.sections.find((section) => section.fixedKey === 'mood');
  const moodHint = [notes?.theme, forecast.overview.title, moodSection?.title].filter(Boolean).join(' ');
  const dateKey = forecast.periodKey || getMoscowTodayKey();
  const cover = pickForecastCover(dateKey, moodHint);
  const coverObjectPosition = forecastCoverObjectPosition(cover);
  const derivedYes = noted(notes?.do, [...new Set([...actions.filter((section) => section.actionType !== 'stop').map((section) => firstSentence(String(section.actionText))), ...pick('action')])].slice(0, 4));
  const derivedNo = noted(notes?.dont, [...new Set([...actions.filter((section) => section.actionType === 'stop').map((section) => firstSentence(String(section.actionText))), ...pick('risk')])].slice(0, 4));
  const defaultTitle = lang === 'en' ? 'Personal horoscope' : lang === 'es' ? 'Horóscopo personal' : 'Личный гороскоп';
  return {
    dateLine: canvasDateLine(new Date(), lang),
    dayTitle: forecast.overview.title?.trim() || (forecast.overview.text.trim() ? defaultTitle : ''),
    condition: '',
    horoText: paragraphs.length > 1 ? paragraphs.slice(0, -1).join('\n\n') : forecast.overview.text,
    closing: paragraphs.length > 1 ? paragraphs[paragraphs.length - 1] : '',
    theme: notes?.theme ?? null,
    cityTone: livingSquareTone(forecast),
    cityDayKey: forecast.periodKey || null,
    cover: {
      id: cover.id,
      url: cover.url,
      altRu: cover.altRu,
      focus: cover.focus,
      objectPosition: coverObjectPosition,
      moods: cover.moods,
    },
    coverUrl: cover.url,
    coverAlt: cover.altRu,
    coverObjectPosition,
    why: notes?.why.length ? notes.why.map((item) => [item.fact, item.meaning]) : (forecast.overview.explanationAnchors ?? []).slice(0, 3).map((anchor) => [anchor.conclusion, anchor.explanation]),
    yes: derivedYes,
    no: derivedNo,
  };
}

const cap = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);
const digitsOf = (value: number | string): number[] => String(value).split('').map(Number);
const sumLine = (values: number[]): string => values.join(' + ');

/** Matrix and numbers: both come from the birth date alone. */
function dateFields(birthDate: string, now = new Date(), lang: UiLanguage = 'ru'): Record<string, unknown> {
  const matrix = computeMatrix(birthDate, lang === 'ru' ? 'ru' : 'en');
  const birth = parseBirthDate(birthDate);
  if (!matrix || !birth) return {};
  const position = (key: string) => matrix.positions.find((item) => item.key === key)?.arcana ?? 0;
  const area = (key: string) => matrix.lifeAreas.find((item) => item.key === key)?.arcana ?? 0;
  const day = position('portrait'); const month = position('talents'); const year = position('karma');
  const base = position('comfort'); const center = position('self'); const personal = position('personalPurpose'); const social = position('socialPurpose');
  const talents = reduceToArcana(month + year);
  const past = reduceToArcana(base + day);
  const habit = reduceToArcana(base + center);
  const purpose = reduceToArcana(habit + reduceToArcana(year + center));
  const money = area('money'); const love = area('love');
  const arcana = getArcana(center);
  const arcanaText = (...values: number[]) => [...new Set(values)].map((value) => { const item = getArcana(value); return `${value}, ${item.name}. ${cap(item.essence)}`; }).join('\n\n');
  const dateText = lang === 'ru'
    ? formatDisplayDate(birthDate, 'ru').replace(/\s*\d{4}.*$/, '')
    : new Date(`${birthDate}T12:00:00Z`).toLocaleDateString(LOCALE_BY_LANG[lang], { day: 'numeric', month: 'long', timeZone: 'UTC' });
  const age = now.getFullYear() - birth.year - (now.getMonth() + 1 < birth.month || (now.getMonth() + 1 === birth.month && now.getDate() < birth.day) ? 1 : 0);

  const lifePath = lifePathNumber(birth);
  const lifeMeaning = LIFE_PATH[lifePath] ?? LIFE_PATH[reduceToArcana(lifePath)];
  const allDigits = [...digitsOf(birth.day), ...digitsOf(birth.month), ...digitsOf(birth.year)].filter((digit) => digit > 0);
  const digitSum = allDigits.reduce((sum, digit) => sum + digit, 0);
  const square = pythagorasSquare(birth);
  const thisYear = now.getFullYear();
  const personalYear = personalYearNumber(birth, thisYear);

  const steps = lang === 'en' ? [
    [`Calculated from ${dateText} ${birth.year}`, 'Starting with your birthday'],
    ['Step 1 · Day', `Left point: ${day}`],
    ['Step 2 · Month', `Top point: ${month}`],
    ['Step 3 · Year', `${sumLine(digitsOf(birth.year))} → ${year}`],
    ['Step 4 · Sum', `${sumLine([day, month, year])} → ${base}`],
    ['Step 5 · Center', `${sumLine([day, month, year, base])} → ${center}`],
    ['Done · classic method', 'Tap any section to read'],
  ] : lang === 'es' ? [
    [`Calculado para ${dateText} de ${birth.year}`, 'Empezamos con tu día de nacimiento'],
    ['Paso 1 · Día', `Punto izquierdo: ${day}`],
    ['Paso 2 · Mes', `Punto superior: ${month}`],
    ['Paso 3 · Año', `${sumLine(digitsOf(birth.year))} → ${year}`],
    ['Paso 4 · Suma', `${sumLine([day, month, year])} → ${base}`],
    ['Paso 5 · Centro', `${sumLine([day, month, year, base])} → ${center}`],
    ['Listo · método clásico', 'Toca cualquier sección para leerla'],
  ] : [
    [`Считаем по дате ${dateText} ${birth.year}`, 'Начинаем с дня рождения'],
    ['Шаг 1 · День', `Точка слева: ${day}`],
    ['Шаг 2 · Месяц', `Точка сверху: ${month}`],
    ['Шаг 3 · Год', `${sumLine(digitsOf(birth.year))} → ${year}`],
    ['Шаг 4 · Сумма', `${sumLine([day, month, year])} → ${base}`],
    ['Шаг 5 · Центр', `${sumLine([day, month, year, base])} → ${center}`],
    ['Готово · классическая методика', 'Нажми на любой раздел, чтобы прочитать'],
  ];

  const mxs = lang === 'en' ? [
    [String(center), 'Character', 'Who you are when nobody is watching', false, arcanaText(center)],
    [`${personal}·${social}·${purpose}`, 'Purpose', 'Goals for yourself, for others, and overall', false, arcanaText(personal, social, purpose)],
    [`${month}·${talents}`, 'Talents', 'What comes easier to you than to others', true, arcanaText(month, talents)],
    [String(money), 'Money', 'How it comes in and what gets in the way', true, arcanaText(money)],
    [String(love), 'Love', 'What your partner is like', true, arcanaText(love)],
    [`${past}·${habit}`, 'Carried from the past', 'Habits that keep repeating', true, arcanaText(past, habit)],
    [`${year}·${base}`, 'Family line', 'What was passed down through your family', true, arcanaText(year, base)],
    ['0-80', 'Years of life', `What matters most for you now, at age ${age}`, true, arcanaText(reduceToArcana(age))],
  ] : lang === 'es' ? [
    [String(center), 'Carácter', 'Quién eres cuando nadie te mira', false, arcanaText(center)],
    [`${personal}·${social}·${purpose}`, 'Propósito', 'Metas para ti, para los demás y en conjunto', false, arcanaText(personal, social, purpose)],
    [`${month}·${talents}`, 'Talentos', 'Lo que se te da mejor que a otros', true, arcanaText(month, talents)],
    [String(money), 'Dinero', 'Por dónde llega y qué lo frena', true, arcanaText(money)],
    [String(love), 'Amor', 'Cómo encaja tu persona ideal', true, arcanaText(love)],
    [`${past}·${habit}`, 'Lo que viene del pasado', 'Hábitos que se repiten', true, arcanaText(past, habit)],
    [`${year}·${base}`, 'Linaje', 'Lo que heredaste de tu familia', true, arcanaText(year, base)],
    ['0-80', 'Años de vida', `Qué es lo principal para ti ahora, a los ${age} años`, true, arcanaText(reduceToArcana(age))],
  ] : [
    [String(center), 'Характер', 'Кто ты, когда никто не смотрит', false, arcanaText(center)],
    [`${personal}·${social}·${purpose}`, 'Предназначение', 'Цели: для себя, для людей и общая', false, arcanaText(personal, social, purpose)],
    [`${month}·${talents}`, 'Таланты', 'Что даётся легче, чем другим', true, arcanaText(month, talents)],
    [String(money), 'Деньги', 'Через что приходят и что мешает', true, arcanaText(money)],
    [String(love), 'Любовь', 'Каким должен быть твой человек', true, arcanaText(love)],
    [`${past}·${habit}`, 'Что тянется из прошлого', 'Привычки, которые повторяются', true, arcanaText(past, habit)],
    [`${year}·${base}`, 'Род', 'Что передалось по роду', true, arcanaText(year, base)],
    ['0-80', 'Годы жизни', `Что для тебя главное сейчас, в ${age} лет`, true, arcanaText(reduceToArcana(age))],
  ];

  const centerOver = lang === 'en'
    ? `Center · ${center} · arcana ${arcana.name}`
    : lang === 'es'
      ? `Centro · ${center} · arcano ${arcana.name}`
      : `Центр · ${center} · аркан ${arcana.name}`;
  const yearOver = lang === 'en'
    ? `Your ${thisYear} · personal year`
    : lang === 'es'
      ? `Tu ${thisYear} · año personal`
      : `Твой ${thisYear} · личный год`;
  const yearTitle = lang === 'en'
    ? `Personal year ${personalYear}`
    : lang === 'es'
      ? `Año personal ${personalYear}`
      : `Личный год ${personalYear}`;
  const emptyCell = lang === 'en' ? 'none' : lang === 'es' ? 'no' : 'нет';

  return {
    mxV: [day, month, year, base, center, personal, talents, social, past, habit, purpose, money, love],
    steps,
    mxs,
    mxCenter: { over: centerOver, title: cap(arcana.keyword), text: cap(arcana.essence) },
    num: {
      lp: String(lifePath),
      lpTitle: lifeMeaning?.title ?? '',
      calc1: `${sumLine(allDigits)} = ${digitSum}`,
      calc2: digitSum > 9 ? `${sumLine(digitsOf(digitSum))} = ${lifePath}` : '',
      lpText: lifeMeaning?.text ?? '',
      pyNums: square.working.join(' · '),
      pySummary: squareSummary(square),
      year: String(personalYear),
      yearOver,
      yearTitle,
      yearText: PERSONAL_YEAR[personalYear] ?? '',
    },
    py: square.cells.map((cell) => [cell.count ? cell.digits : emptyCell, SQUARE_CELLS[cell.n]?.title ?? '', cell.count]),
  };
}

const SIGN_KEYS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
export const canvasSignKey = (index: number): string => SIGN_KEYS[index] ?? 'Aries';

function signIndexOf(sign: string): number {
  return SIGN_KEYS.findIndex((key) => key.toLowerCase() === sign.toLowerCase());
}

/** People from «Мои карты», in the shape the canvas keeps for a chart. */
export function buildCanvasPeople(charts: readonly ChartListItem[], lang: UiLanguage = getUiLanguage()): NonNullable<CanvasRealData['people']> {
  const locale = LOCALE_BY_LANG[lang];
  return charts
    .filter((chart) => (chart.subject_type ? chart.subject_type === 'saved_person' : !chart.is_primary) && !chart.archived_at)
    .map((chart) => {
      const canonical = isCanvasChart(chart.chart_data) ? chart.chart_data : null;
      const sunSign = canonical?.positions.sun?.sign ?? '';
      const fallbackPerson = lang === 'en' ? 'Person' : lang === 'es' ? 'Persona' : 'Человек';
      const name = (typeof chart.name === 'string' && chart.name.trim()) || fallbackPerson;
      const birthDateFormatted = chart.birth_date
        ? (lang === 'ru'
          ? formatDisplayDate(chart.birth_date, 'ru').replace(/(\d{4}) г\./, '$1')
          : new Date(`${chart.birth_date}T12:00:00Z`).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }))
        : '';
      const birth = [birthDateFormatted, chart.birth_time, chart.birth_place].filter(Boolean).join(' · ');
      const about = lang === 'en' ? `about: ${name}` : lang === 'es' ? `sobre: ${name}` : `про: ${name}`;
      const title = lang === 'en' ? `Chart: ${name}` : lang === 'es' ? `Carta: ${name}` : `Карта: ${name}`;
      const storyTitle = lang === 'en' ? `Story: ${name}` : lang === 'es' ? `Historia: ${name}` : `Рассказ: ${name}`;
      const buyLabel = lang === 'en' ? 'Unlock with NEBO Premium' : lang === 'es' ? 'Abrir con NEBO Premium' : 'Открыть с NEBO Premium';
      const fullStoryLabel = lang === 'en' ? 'Full story' : lang === 'es' ? 'Historia completa' : 'Весь рассказ';
      return {
        key: `chart${chart.id}`,
        birth: (() => { const parts = parseBirthDate(chart.birth_date); return parts ? [parts.day, parts.month, parts.year] as [number, number, number] : undefined; })(),
        signIdx: sunSign ? signIndexOf(sunSign) : -1,
        who: {
          other: true, name, gen: name, acc: name, about, sub: birth,
          over: [name, sunSign ? localizedSignName(sunSign, lang) : ''].filter(Boolean).join(' · '),
          title, storyTitle, buyLabel, price: '', note: '',
          chReal: { story: [{ title: fullStoryLabel, sub: '', locked: true, paras: [] }], topics: [] },
          ...(canonical ? chartFields(canonical, lang) : { nat: [], big3: [['', ''], ['', ''], ['', '']], chartMissing: true }),
          ...(chart.birth_date ? dateFields(chart.birth_date, new Date(), lang) : {}),
          // The highlights speak to «ты»: they belong to the person's own chart.
          highlights: [],
        },
      };
    });
}

const WEEK_KEYS = { tarot: 'nebo.tarot.week.v1', runes: 'nebo.runes.week.v1' } as const;
const PREMIUM_ORACLE_MONTH_KEY = 'nebo.oracle.premium.month.v1';
export const PREMIUM_MONTHLY_SPREAD_LIMIT = 15;

function moscowMonthKey(): string {
  const msk = new Date(Date.now() + 3 * 3600_000);
  return `${msk.getUTCFullYear()}-${String(msk.getUTCMonth() + 1).padStart(2, '0')}`;
}

function premiumMonthUse(): number {
  try {
    const stored = JSON.parse(window.localStorage.getItem(PREMIUM_ORACLE_MONTH_KEY) || 'null') as { month?: string; used?: number } | null;
    return stored?.month === moscowMonthKey() && Number.isFinite(stored?.used) ? Number(stored?.used) : 0;
  } catch {
    return 0;
  }
}

function markPremiumMonthUse(): void {
  try {
    window.localStorage.setItem(PREMIUM_ORACLE_MONTH_KEY, JSON.stringify({ month: moscowMonthKey(), used: premiumMonthUse() + 1 }));
  } catch { /* counted until the app closes */ }
}

function weekUse(kind: keyof typeof WEEK_KEYS): number {
  try {
    const stored = JSON.parse(window.localStorage.getItem(WEEK_KEYS[kind]) || 'null') as { week?: string; used?: number } | null;
    return stored?.week === weekKeyOf(new Date()) && Number.isFinite(stored?.used) ? Number(stored?.used) : 0;
  } catch {
    return 0;
  }
}

function markWeekUse(kind: keyof typeof WEEK_KEYS): void {
  try { window.localStorage.setItem(WEEK_KEYS[kind], JSON.stringify({ week: weekKeyOf(new Date()), used: weekUse(kind) + 1 })); } catch { /* counted until the app closes */ }
}

/** Tarot and runes: shared 15/month pool in Premium, 1 free/week on Free, extra packs 3 for 49 RUB. */
export function buildCanvasOracle(openAccess: () => boolean) {
  return {
    premiumLimit: PREMIUM_MONTHLY_SPREAD_LIMIT,
    premiumUsed: (): number => premiumMonthUse(),
    premiumRemaining: (): number => Math.max(0, PREMIUM_MONTHLY_SPREAD_LIMIT - premiumMonthUse()),
    needsPayment: (kind: keyof typeof WEEK_KEYS): boolean => (
      openAccess() ? premiumMonthUse() >= PREMIUM_MONTHLY_SPREAD_LIMIT : weekUse(kind) >= 1
    ),
    markUse: (kind: keyof typeof WEEK_KEYS): void => {
      if (openAccess()) markPremiumMonthUse();
      else markWeekUse(kind);
    },
    tarot: () => {
      markWeekUse('tarot');
      const [past, now, next] = drawSpread();
      return {
        reading: [['Прошлое', tarotCardLabel(past), past.past], ['Сейчас', tarotCardLabel(now), now.now], ['Дальше', tarotCardLabel(next), next.next]],
        meaning: now.day,
        advice: next.advice,
        cards: [past, now, next].map((card) => ({ name: card.name, img: cardImage(card) })),
      };
    },
    runes: () => {
      markWeekUse('runes');
      const [past, now, next] = drawRunes();
      return {
        cast: [['Что было', past.slug, past.past], ['Что сейчас', now.slug, now.now], ['Что дальше', next.slug, next.next]],
        meaning: now.day,
        advice: next.advice,
      };
    },
  };
}

/** «Покупки»: what this person really owns. */
export function buildCanvasPurchases(profile: UserProfile, snapshot: PurchasesSnapshot, lang: UiLanguage = getUiLanguage()): string[][] {
  const dayText = (value: string) => new Date(value).toLocaleDateString(LOCALE_BY_LANG[lang], { day: 'numeric', month: 'long' });
  const until = (value: string) => lang === 'en' ? `until ${dayText(value)}` : lang === 'es' ? `hasta ${dayText(value)}` : `до ${dayText(value)}`;
  const left = (count: number) => lang === 'en' ? `left: ${count}` : lang === 'es' ? `quedan: ${count}` : `осталось: ${count}`;
  const giftTitle = (months: number) => lang === 'en' ? `Premium Gift · ${months} mo.` : lang === 'es' ? `Regalo Premium · ${months} meses` : `Подарок Premium · ${months} мес.`;
  const rows: string[][] = [];
  if (profile.isPremium) rows.push(['plus', 'NEBO Premium', 'подписка', profile.premiumUntil ? until(profile.premiumUntil) : '']);
  if (snapshot.esoUntil && Date.parse(snapshot.esoUntil) > Date.now()) rows.push(['tarot', 'Таро, руны и числа на год', 'эзотерика', until(snapshot.esoUntil)]);
  if (snapshot.astroUntil && Date.parse(snapshot.astroUntil) > Date.now()) rows.push(['chats', 'Безлимит Астролога NEBO', 'чат без ограничений', until(snapshot.astroUntil)]);
  if (snapshot.natalFull) rows.push(['natal', 'Натальная карта целиком', 'навсегда', 'открыта']);
  if (snapshot.yearAhead) rows.push(['calendar', 'Год вперёд', 'навсегда', 'открыт']);
  if (snapshot.seasonAheadUntil && hasSeasonAheadAccess(snapshot)) {
    rows.push(['calendar', lang === 'en' ? 'Season ahead' : lang === 'es' ? 'Temporada por delante' : 'Сезон вперёд',
      lang === 'en' ? '3 months' : lang === 'es' ? '3 meses' : '3 месяца', until(snapshot.seasonAheadUntil)]);
  }
  if (snapshot.questionCredits) rows.push(['chats', 'Вопросы о карте', 'не сгорают', left(snapshot.questionCredits)]);
  if (snapshot.personCredits) rows.push(['people', 'Разбор пары', 'не сгорает', left(snapshot.personCredits)]);
  if (snapshot.posterCredits) rows.push(['poster', 'Постер', 'можно сделать', left(snapshot.posterCredits)]);
  if (snapshot.spreadCredits > 0) rows.push(['tarot', 'Расклады таро и рун', 'не сгорают', left(snapshot.spreadCredits)]);
  snapshot.giftCodes.forEach((gift) => rows.push(['gift', giftTitle(gift.months), gift.code, gift.redeemed ? 'использован' : 'не использован']));
  return rows;
}

export type CanvasPeriod = {
  todayIndex: number;
  mood: number[];
  ticks: Array<[number, string]>;
  week: Array<{ dow: string; num: number; icon: string; text: string; state: 'past' | 'today' | 'future' }>;
  cells: Array<{ key: string; d: number; good: boolean; rx: boolean; quarter: string | null; today: boolean }>;
  events: string[][];
  days: Record<string, { date: string; title: string; text: string }>;
  text: Record<string, string>;
};

const WEEK_DOWS_BY_LANG: Record<UiLanguage, readonly string[]> = {
  ru: ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'],
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  es: ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'],
};
const MONTH_SHORT_BY_LANG: Record<UiLanguage, readonly string[]> = {
  ru: ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
};
const MONTH_NOM_BY_LANG: Record<UiLanguage, readonly string[]> = {
  ru: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  es: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
};
const WEEK_DOWS = WEEK_DOWS_BY_LANG.ru;
const MONTH_SHORT = MONTH_SHORT_BY_LANG.ru;
const MONTH_NOM = MONTH_NOM_BY_LANG.ru;
const dayKeyLocal = (date: Date): string => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const longDate = (key: string, lang: UiLanguage = 'ru'): string => new Date(`${key}T12:00:00`).toLocaleDateString(LOCALE_BY_LANG[lang], { day: 'numeric', month: 'long' });

export function localizedMonthLabel(month: number, year: number, lang: UiLanguage = 'ru'): string {
  return `${MONTH_NOM_BY_LANG[lang][month - 1]} ${year}`;
}

/** Week and month from the same calendar as the old screens: transits to this person's chart and the real sky. */
export function buildCanvasPeriod(engine: typeof import('astronomy-engine'), profile: UserProfile, chart: NatalChartData | null, lang: UiLanguage = 'ru'): CanvasPeriod | null {
  const now = new Date();
  const todayKey = dayKeyLocal(now);
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  const startKey = dayKeyLocal(monday);
  const end = new Date(monday.getTime() + 34 * 86400000);
  const natal = natalPointsFromChart(chart);
  const all: CalendarDay[] = [];
  for (let y = monday.getFullYear(), m = monday.getMonth() + 1, guard = 0; guard < 3; guard += 1) {
    all.push(...buildFutureMonth(engine, y, m, natal, profile.birthTimezone || 'Europe/Moscow').days);
    m += 1;
    if (m > 12) { m = 1; y += 1; }
  }
  const days = all.filter((day) => day.dayKey >= startKey && day.dayKey <= dayKeyLocal(end));
  if (days.length < 35) return null;
  const lunar = buildLunarDays(engine, new Date(`${startKey}T12:00:00Z`), 35);
  const sun = sunSignFromDate(profile.birthDate);
  const sunIndex = sun ? SIGN_KEYS.findIndex((key) => key.toLowerCase() === sun.toLowerCase()) : -1;
  const todayIndex = days.findIndex((day) => day.dayKey === todayKey);
  const eased = days.map((day, index) => Math.round(((dayEase(day, lunar[index], sunIndex >= 0 ? sunIndex : null) + 1.5) / 3) * 100));
  const weekDays = days.slice(0, 7);
  const teaser = buildWeekTeaser({ days: weekDays, fromKey: todayKey, toKey: weekDays[6].dayKey, hasNatal: Boolean(natal), language: lang === 'ru' ? 'ru' : 'en' });
  const monthOf = (key: string) => Number(key.slice(5, 7)) - 1;
  const firstMonth = monthOf(days[0].dayKey);
  const lastMonth = monthOf(days[34].dayKey);
  const monthShort = MONTH_SHORT_BY_LANG[lang];
  const monthNom = MONTH_NOM_BY_LANG[lang];
  const weekDows = WEEK_DOWS_BY_LANG[lang];
  const shortLabel = (key: string, withMonth: boolean) => `${Number(key.slice(8, 10))}${withMonth ? ` ${monthShort[monthOf(key)]}` : ''}`;
  const dayMap: CanvasPeriod['days'] = {};
  days.forEach((day, index) => {
    const face = dayFace(day, lunar[index]);
    const details = [...day.sky, ...day.personal].map((event) => event.body).filter(Boolean);
    const moonLoc = day.moonSignIn ? (day.moonSignIn === 'Льве' ? 'во Льве' : `в ${day.moonSignIn}`) : '';
    const calmFallback = lang === 'en'
      ? 'The Moon sets a calm, gentle tone: a good day for warm talks, comfort, and moving at your own pace.'
      : lang === 'es'
        ? 'La Luna marca un tono tranquilo y suave: buen día para charlas cercanas, calma y planes a tu ritmo.'
        : `Луна ${moonLoc} задаёт спокойный, мягкий тон: день хорошо подходит для душевного общения, уюта и планов в своём комфортном ритме.`;
    dayMap[day.dayKey] = {
      date: longDate(day.dayKey, lang),
      title: face.title,
      text: details.join(' ') || calmFallback,
    };
  });
  const events: string[][] = [];
  for (const day of days) {
    if (day.dayKey < todayKey) continue;
    for (const event of [...day.sky, ...day.personal]) events.push([String(Number(day.dayKey.slice(8, 10))), monthShort[monthOf(day.dayKey)], event.headline, event.body]);
  }
  const periodCopy = lang === 'en' ? {
    weekTitle: teaser[0] ?? 'Your week',
    weekLock: 'more in Premium',
    remind: `Remind on ${longDate(todayKey, lang)}`,
    weekMood: 'Mood is calculated from transits to your chart and the Moon.',
    monthMood: 'See which days are easier and which are heavier.',
  } : lang === 'es' ? {
    weekTitle: teaser[0] ?? 'Tu semana',
    weekLock: 'más en Premium',
    remind: `Recordar el ${longDate(todayKey, lang)}`,
    weekMood: 'El ánimo se calcula según los tránsitos a tu carta y la Luna.',
    monthMood: 'Mira qué días son más ligeros y cuáles más intensos.',
  } : {
    weekTitle: teaser[0] ?? 'Твоя неделя',
    weekLock: 'дальше в Premium',
    remind: `Напомнить ${longDate(todayKey, 'ru')}`,
    weekMood: 'Настроение посчитано по транзитам к твоей карте и Луне.',
    monthMood: 'Видно, какие дни легче, а какие труднее.',
  };
  return {
    todayIndex,
    mood: eased,
    ticks: [0, 7, 14, 21, 28].map((index) => [index, shortLabel(days[index].dayKey, index === 0 || monthOf(days[index].dayKey) !== monthOf(days[index - 7].dayKey))]),
    week: weekDays.map((day, index) => {
      const face = dayFace(day, lunar[index]);
      return { dow: weekDows[index], num: Number(day.dayKey.slice(8, 10)), icon: face.icon, text: face.title, state: day.dayKey < todayKey ? 'past' : day.dayKey === todayKey ? 'today' : 'future' };
    }),
    cells: days.map((day) => ({ key: day.dayKey, d: Number(day.dayKey.slice(8, 10)), good: day.tone === 'good', rx: day.mercuryRetrograde, quarter: day.moonQuarter ?? null, today: day.dayKey === todayKey })),
    events: events.slice(0, 12),
    days: dayMap,
    text: {
      weekRange: `${longDate(weekDays[0].dayKey, lang).split(' ')[0]} - ${longDate(weekDays[6].dayKey, lang)}`,
      weekTitle: periodCopy.weekTitle,
      weekText: teaser.slice(1).join(' '),
      monthTitle: firstMonth === lastMonth ? monthNom[firstMonth] : `${monthNom[firstMonth]} - ${monthNom[lastMonth].toLowerCase()}`,
      weekLock: periodCopy.weekLock,
      remind: periodCopy.remind,
      weekMood: periodCopy.weekMood,
      monthMood: periodCopy.monthMood,
    },
  };
}

const MONTH_LABEL = (month: number, year: number, lang: UiLanguage = 'ru'): string => `${MONTH_NOM_BY_LANG[lang][month - 1]} ${year}`;

const MONTH_GEN_RU = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];

type YearMonthTemplate = { title: string; body: string; actions: string };

const YEAR_PLANET_RU: Record<string, string> = {
  Sun: 'Солнце',
  Venus: 'Венера',
  Mars: 'Марс',
  Jupiter: 'Юпитер',
  Saturn: 'Сатурн',
};

const YEAR_POINT_GEN: Record<string, string> = {
  sun: 'твоего Солнца (уверенность и личные цели)',
  moon: 'твоей Луны (настроение, дом и близкие)',
  venus: 'твоей Венеры (любовь, вкус и деньги)',
  mars: 'твоего Марса (энергия, смелость и дела)',
  ascendant: 'твоего Асцендента (то, как тебя видят люди)',
};

const YEAR_ASPECT_WHY: Record<number, { good: string; hard: string }> = {
  0: {
    good: 'входит в точное соединение, ярко включая эту сферу в жизни',
    hard: 'входит в плотное соединение, поэтому событий и эмоций здесь заметно больше обычного',
  },
  60: {
    good: 'открывает удачный коридор возможностей - достаточно сделать первый шаг, и обстоятельства сами подхватывают',
    hard: 'подталкивает к переменам, которые сначала кажутся хлопотными, но быстро окупаются',
  },
  120: {
    good: 'идёт в сильной поддержке, поэтому многое складывается легко и без лишней борьбы',
    hard: 'усиливает текущий фон и просит не пускать важные дела на самотёк',
  },
  90: {
    good: 'добавляет здорового азарта и помогает сдвинуть то, что давно откладывалось',
    hard: 'ставит проверку на терпение - старые способы здесь буксуют, зато спокойная перестройка даёт рост',
  },
  180: {
    good: 'подсвечивает важные решения через других людей и партнёров',
    hard: 'проверяет баланс между твоими желаниями и ожиданиями окружающих, так что спешить и давить не стоит',
  },
};

const YEAR_POINT_ORDER: Record<string, number> = { sun: 0, moon: 1, venus: 2, mars: 3, ascendant: 4 };

const YEAR_MONTH_DEEP: Record<string, { good: readonly YearMonthTemplate[]; hard: readonly YearMonthTemplate[] }> = {
  Sun: {
    good: [
      {
        title: 'Месяц ясности и сильных решений',
        body: 'Ты чувствуешь себя на своём месте: голова ясная, уверенности хватает, а люди быстрее идут навстречу. Хорошее время заявить о себе, закрыть важный вопрос и увидеть живой результат своих усилий.',
        actions: 'Что лучше делать: выходи в люди, назначай главные встречи на первую половину месяца и не стесняйся предлагать свои условия.',
      },
      {
        title: 'Время выйти из тени и забрать своё',
        body: 'То, над чем ты работал раньше, наконец замечают и оценивают по достоинству. В делах и деньгах проще договориться по-честному и в плюс, а в личной жизни меньше догадок и больше живого тепла.',
        actions: 'Что лучше делать: покажи результат своей работы, обнови главную цель на ближайшие месяцы и смело бери инициативу в свои руки.',
      },
      {
        title: 'Светлый подъём и уверенный ход',
        body: 'Настроение заметно бодрее обычного, появляется желание обновить планы, сменить обстановку и взяться за интересный проект. Вокруг оказывается больше союзников, чем ты ожидал.',
        actions: 'Что лучше делать: не откладывай идею, которая давно крутится в голове - сделай по ней первый понятный шаг уже в начале месяца.',
      },
      {
        title: 'Месяц, когда тебя слышат с полуслова',
        body: 'Разговоры, переговоры и личные встречи складываются на редкость гладко. Легко объяснить свою позицию без споров и получить поддержку там, где раньше приходилось долго убеждать.',
        actions: 'Что лучше делать: запланируй важные разговоры, знакомства и обсуждение новых условий - сейчас твой голос звучит особенно убедительно.',
      },
      {
        title: 'Яркий поворот в личных планах',
        body: 'Появляется чувство свежего старта: хочется больше движения, впечатлений и заметных перемен к лучшему. Даже привычные задачи решаются быстрее и без привычной тяжести.',
        actions: 'Что лучше делать: используй этот подъём для смелых шагов, поездок и дел, от которых действительно загораются глаза.',
      },
    ],
    hard: [
      {
        title: 'Месяц на выдержку без лишней гонки',
        body: 'Свои планы в этом месяце придётся аккуратно подстраивать под чужой график и внешние обстоятельства. Если давить силой, уйдёт много нервов, а спокойная гибкость принесёт гораздо больше пользы.',
        actions: 'Что лучше делать: выбери 1-2 главных дела на месяц, остальное спокойно перенеси и не втягивайся в споры ради принципа.',
      },
      {
        title: 'Не тащи на себе чужую суету',
        body: 'Окружающие могут чаще обычного просить помощи, срочных ответов и уступок. Месяц честно показывает, куда утекает твоё время и от каких лишних обязательств давно пора отказаться.',
        actions: 'Что лучше делать: спокойно отказывай в том, что тебе не по силам, и оставляй в неделе хотя бы один свободный вечер для себя.',
      },
      {
        title: 'Проверка планов на прочность',
        body: 'Часть задумок потребует доработки: где-то сдвинутся сроки, где-то придётся перепроверить детали. Зато к концу месяца останется только то, что реально работает и приносит пользу.',
        actions: 'Что лучше делать: закладывай запас по времени, проверяй договорённости письменно и не руби с плеча в усталом состоянии.',
      },
      {
        title: 'Спокойный шаг вместо громких рывков',
        body: 'Темп вокруг чуть нервный, но тебе совсем не обязательно под него подстраиваться. Выигрывает не тот, кто бежит быстрее всех, а тот, кто держит холодную голову и вовремя отдыхает.',
        actions: 'Что лучше делать: береги режим сна, не принимай резких решений сгоряча и решай вопросы по очереди.',
      },
    ],
  },
  Venus: {
    good: [
      {
        title: 'Удачное время для любви и тёплых встреч',
        body: 'Вокруг становится заметно больше симпатии, лёгкости и приятных поводов для встреч. В паре проще услышать друг друга без обид, а свободным легче познакомиться с человеком по душе.',
        actions: 'Что лучше делать: чаще выбирайся к людям, зови близких на свидания и не прячь свои чувства за сухой перепиской.',
      },
      {
        title: 'Месяц обаяния, вкуса и приятных денег',
        body: 'Деньги и хорошие предложения приходят мягче обычного - через личные контакты, доверие и удачное сотрудничество. Отличное время обновить гардероб, дом или позволить себе то, о чём давно мечтал.',
        actions: 'Что лучше делать: смело обсуждай оплату и условия, налаживай полезные связи и радуй себя вещами, которые реально поднимают настроение.',
      },
      {
        title: 'Месяц согласия и живого притяжения',
        body: 'Острые углы в общении сами сглаживаются: легче помириться, восстановить тёплую связь и собрать вокруг себя своих людей. Ты сейчас производишь особенно приятное впечатление.',
        actions: 'Что лучше делать: напиши тем, по кому скучаешь, организуй душевную встречу и используй этот мягкий период для важных договорённостей.',
      },
      {
        title: 'Лёгкость в сердце и удачные знакомства',
        body: 'Появляется вкус к жизни, желание красиво проводить вечера, путешествовать и открывать новые места. Случайный разговор или приглашение в этом месяце может обернуться очень тёплой историей.',
        actions: 'Что лучше делать: соглашайся на интересные приглашения, пробуй новые маршруты и больше времени проводи с людьми, рядом с которыми хорошо.',
      },
      {
        title: 'Праздник в мелочах и крепкие союзы',
        body: 'Хороший, щедрый на эмоции месяц: рядом оказываются надёжные и доброжелательные люди, а совместные планы с любимыми или партнёрами складываются удивительно складно.',
        actions: 'Что лучше делать: вкладывай время в близких, обсуждай общие мечты и закрепляй удачные партнёрские договорённости.',
      },
    ],
    hard: [
      {
        title: 'Без спешки в чувствах и тратах',
        body: 'В этом месяце ожидания в отношениях могут обостряться на ровном месте, а покупки на эмоциях рискуют быстро разочаровать. Зато легко честно понять, что тебе правда дорого, а что навязано.',
        actions: 'Что лучше делать: перед крупной покупкой или острым разговором бери паузу на сутки - наутро всё видится намного трезвее.',
      },
      {
        title: 'Честный разговор вместо догадок',
        body: 'Если в отношениях или финансовых делах накопилась недосказанность, в этом месяце она попросится наружу. Не копи обиду внутри - спокойный разговор без упрёков снимет половину напряжения.',
        actions: 'Что лучше делать: говори прямо о том, что тебе важно, не пытайся купить чужое одобрение и перепроверяй условия всех сделок.',
      },
      {
        title: 'Береги кошелёк и душевный покой',
        body: 'Соблазн порадовать себя лишней тратой или поддаться минутному капризу сейчас выше обычного. В любви тоже полезно чуть притормозить и не требовать от близких идеальных реакций.',
        actions: 'Что лучше делать: отложи необязательные расходы на следующий месяц, а в отношениях выбирай мягкий тон и простые знаки внимания.',
      },
      {
        title: 'Время навести ясность в близких связях',
        body: 'Месяц проверяет, где у тебя настоящий отклик, а где ты тянешь общение по привычке. Немного прохлады в середине месяца быстро сменяется ясностью и облегчением.',
        actions: 'Что лучше делать: не обещай лишнего ради вежливости и сначала позаботься о собственном комфорте и спокойствии.',
      },
    ],
  },
  Mars: {
    good: [
      {
        title: 'Сильный разгон в делах и проектах',
        body: 'Бодрости и смелости заметно больше обычного: то, что месяцами стояло на месте, сдвигается с первой попытки. Отлично идут рабочие рывки, спорт, переезд, ремонт и любые задачи, где нужен характер.',
        actions: 'Что лучше делать: бери самую сложную и важную цель на первую половину месяца, пока запал и энергия на максимуме.',
      },
      {
        title: 'Время действовать, а не сомневаться',
        body: 'Смелость сейчас окупается быстрее долгих раздумий. На работе и в бизнесе тебя замечают за решительность, а в личной жизни появляется живой драйв и желание встряхнуть привычный уклад.',
        actions: 'Что лучше делать: запускай задуманное без лишних колебаний, выходи на прямые переговоры и чаще двигайся физически.',
      },
      {
        title: 'Энергичный месяц больших побед',
        body: 'Ты легко выдерживаешь высокий темп и успеваешь больше, чем планировал. Хорошее время для конкуренции, защиты своих интересов и перехода на новый уровень в работе или доходе.',
        actions: 'Что лучше делать: направляй энергию в конкретные результаты и спорт, а на мелкие споры даже не трать время.',
      },
      {
        title: 'Живой азарт и быстрый результат',
        body: 'За дела берёшься с огоньком, а первые удачи подстёгивают двигаться дальше. Прекрасный период для смены подхода, новых навыков и активных поездок.',
        actions: 'Что лучше делать: фиксируй каждую маленькую победу и не тормози себя сомнениями, когда видишь открытую дверь.',
      },
    ],
    hard: [
      {
        title: 'Высокий накал: береги нервы и силы',
        body: 'Месяц заряженный и немного вспыльчивый: легко завестись с пол-оборота, переутомиться или наломать дров в спешке. Побеждает не самый резкий, а тот, кто умеет вовремя выдохнуть.',
        actions: 'Что лучше делать: сбрасывай пар через спорт и прогулки, не пиши резких сообщений на эмоциях и закладывай запас на дорогу.',
      },
      {
        title: 'Обходной путь сработает лучше напора',
        body: 'Часть планов может тормозить из-за чужих задержек или технических мелочей. Если ломиться напролом, потратишь вдвое больше сил - спокойный манёвр выведет к цели быстрее.',
        actions: 'Что лучше делать: проверяй детали заранее, не перегружай себя сверхурочными и обязательно выключай работу вечером.',
      },
      {
        title: 'Спокойная сила вместо лишних споров',
        body: 'Вокруг может быть больше раздражительных людей и спешки, чем обычно. Твоя задача - не цепляться за чужое настроение и спокойно делать то, что зависит лично от тебя.',
        actions: 'Что лучше делать: держи ровный ритм, береги спину и сон и переноси острые выяснения на более спокойные дни.',
      },
      {
        title: 'Не загоняй себя в чужой темп',
        body: 'Хочется закрыть всё сразу, но тело быстро подскажет, если переборщишь с нагрузкой. Умеренный, расчётливый шаг принесёт в этом месяце гораздо лучший итог, чем аврал.',
        actions: 'Что лучше делать: дели большие задачи на понятные этапы и оставляй выходные для полноценной перезагрузки.',
      },
    ],
  },
  Jupiter: {
    good: [
      {
        title: 'Удачный месяц для роста и денег',
        body: 'Редкое окно больших возможностей: проще выйти на новый доход, договориться о повышении, запустить масштабный проект или удачно поучиться. Нужные люди и предложения появляются удивительно вовремя.',
        actions: 'Что лучше делать: не скромничай в запросах, смело откликайся на крупные предложения и расширяй круг полезных знакомств.',
      },
      {
        title: 'Попутный ветер в карьере и планах',
        body: 'Один из самых сильных месяцев года для амбициозных целей, дальних поездок и серьёзных шагов вперёд. Если давно хотел подняться на ступеньку выше - именно сейчас обстоятельства помогают тебе.',
        actions: 'Что лучше делать: поставь одну большую понятную цель в цифрах и сделай по ней конкретный шаг уже в первую неделю месяца.',
      },
      {
        title: 'Широкие горизонты и счастливые шансы',
        body: 'В жизни становится больше простора: приходят свежие идеи, интересные приглашения, удачные поездки и выгодные знакомства. Смотреть шире привычного круга сейчас особенно выгодно.',
        actions: 'Что лучше делать: пробуй новые рынки, форматы и города, делись своими идеями вслух и лови удачные совпадения.',
      },
      {
        title: 'Щедрый месяц на удачу и признание',
        body: 'Твой опыт и репутация начинают работать на тебя в полную силу. Хороший период для крупных сделок, инвестиций в знания, путешествий и радостных семейных событий.',
        actions: 'Что лучше делать: закрепляй важные договорённости и не откладывай шаги, которые открывают перспективу на годы вперёд.',
      },
    ],
    hard: [
      {
        title: 'Проверяй громкие обещания цифрами',
        body: 'Хочется охватить сразу всё, но легко переоценить свои силы или поверить слишком красивой картинке. Деньги и проекты сейчас любят трезвый расчёт вместо азарта.',
        actions: 'Что лучше делать: читай условия до последней строчки, считай реальную выгоду и не бери лишних обязательств на эмоциях.',
      },
      {
        title: 'Качество важнее размаха',
        body: 'Желание ускориться может привести к лишним расходам или распылению сразу на пять дел. Гораздо выгоднее укрепить то, что уже приносит доход и удовольствие.',
        actions: 'Что лучше делать: перед любым новым вложением проверь запас прочности и откажись от авантюрных предложений.',
      },
      {
        title: 'Трезвый взгляд сбережёт и время, и деньги',
        body: 'Месяц учит отличать настоящую возможность от пустого шума. Спокойная осмотрительность сейчас убережёт от невыгодных сделок и освободит место для действительно стоящего дела.',
        actions: 'Что лучше делать: сверяй планы с реальными сроками и не подписывай серьёзные бумаги в спешке.',
      },
      {
        title: 'Без лишних обещаний и перегруза',
        body: 'Оптимизма много, но в сутках всё те же 24 часа. Если трезво оценишь свой график и бюджет, пройдёшь месяц спокойно и даже выйдешь в хороший плюс.',
        actions: 'Что лучше делать: оставь в фокусе 1-2 самых прибыльных или важных направления, а остальное поставь на паузу.',
      },
    ],
  },
  Saturn: {
    good: [
      {
        title: 'Надёжный фундамент на долгие годы',
        body: 'Спокойный, взрослый месяц для системной работы, порядка в деньгах, документов и серьёзных договорённостей. Всё, что выстроишь сейчас без суеты, станет твоей крепкой опорой надолго.',
        actions: 'Что лучше делать: приводи в порядок финансы, договоры и рабочие процессы - чёткая система сразу даст уверенность и рост.',
      },
      {
        title: 'Заслуженный результат за терпение',
        body: 'Твои прошлые усилия наконец приносят твёрдую, ощутимую отдачу. В работе и отношениях сейчас особенно ценят надёжность, верность слову и спокойный зрелый взгляд.',
        actions: 'Что лучше делать: закрепляй достигнутое, переводи удачные привычки в постоянный режим и договаривайся о долгосрочных условиях.',
      },
      {
        title: 'Ясный порядок и уверенный рост',
        body: 'Лишний шум уходит, и становится отлично видно, куда двигаться дальше. Удачное время для крупных обдуманных покупок, недвижимости, обучения профессии и укрепления статуса.',
        actions: 'Что лучше делать: планируй на полгода-год вперёд и спокойно доводи начатые проекты до высокого качества.',
      },
      {
        title: 'Крепкая почва в делах и деньгах',
        body: 'Месяц без резких скачков, зато с очень приятным чувством контроля над своей жизнью. Легко выстроить понятный график, закрыть старые обязательства и выйти на стабильный плюс.',
        actions: 'Что лучше делать: держи данное слово, проверяй цифры и укрепляй связи с проверенными людьми.',
      },
    ],
    hard: [
      {
        title: 'Неспешный темп - время доводить до ума',
        body: 'Часть дел может тянуться дольше обычного, а требования на работе или в семье чуть вырастут. Не воспринимай паузы как провал: сейчас важно доделать начатое качественно, без халтуры.',
        actions: 'Что лучше делать: иди шаг за шагом, спокойно закрывай обязательные задачи и не кори себя за невысокую скорость.',
      },
      {
        title: 'Наводим порядок в слабых местах',
        body: 'Месяц аккуратно подсвечивает, где просел график, сон или бюджет, чтобы ты спокойно это починил. Если не сдаваться на полпути, к концу месяца почувствуешь заметное облегчение.',
        actions: 'Что лучше делать: соблюдай простой режим отдыха, не откладывай бумаги и платежи на последний день и убери лишнюю нагрузку.',
      },
      {
        title: 'Терпение окупится сильнее спешки',
        body: 'Быстрых побед сейчас меньше, зато любые вдумчивые шаги работают на будущее. Спокойная выдержка поможет обойти задержки без нервов и лишних потерь.',
        actions: 'Что лучше делать: не ломай старое сгоряча, опирайся на проверенные факты и давай проектам достаточно времени созреть.',
      },
      {
        title: 'Убираем лишнее, оставляем главное',
        body: 'Внешние ограничения заставляют быть разборчивее и не тратить силы на пустое. Отличный момент разгрузить расписание и сосредоточиться только на самом важном.',
        actions: 'Что лучше делать: сократи список обязательных дел, следи за здоровьем и не бери на себя чужую ответственность.',
      },
    ],
  },
};

const CALM_MONTH_FALLBACKS: ReadonlyArray<YearMonthTemplate> = [
  {
    title: 'Спокойный месяц для себя и близких',
    body: 'Без резких встрясок и чужого давления: можно спокойно выдохнуть, подтянуть здоровье, побыть со своими и в комфортном темпе разобрать то, на что раньше не хватало времени.',
    actions: 'Что лучше делать: восстанови силы, проведи больше времени с близкими и спокойно подготовь почву для следующих активных месяцев.',
  },
  {
    title: 'Ровный месяц, где всё в твоих руках',
    body: 'Внешний фон мягкий и предсказуемый - ничего со стороны не мешает и не торопит. Отличное время для отдыха, учёбы, приятных поездок и жизни в собственном темпе.',
    actions: 'Что лучше делать: не придумывай себе искусственную гонку - выбирай дела и людей, с которыми тебе действительно хорошо.',
  },
  {
    title: 'Тихая передышка и ясная голова',
    body: 'Месяц даёт редкую паузу между насыщенными этапами: легко спокойно обдумать планы, навести уют вокруг себя и набраться свежего вдохновения.',
    actions: 'Что лучше делать: займись здоровьем, режимом сна и тем хобби или обучением, которое давно откладывал.',
  },
  {
    title: 'Свободный ритм без лишних преград',
    body: 'События идут плавно и без неожиданных перекосов, поэтому настроение и результат месяца напрямую зависят от твоих собственных решений.',
    actions: 'Что лучше делать: строй планы так, как удобно именно тебе, и используй спокойное время для вдумчивой подготовки важных шагов.',
  },
];

const YEAR_PLANET_BY_LANG: Record<UiLanguage, Record<string, string>> = {
  ru: YEAR_PLANET_RU,
  en: { Sun: 'Sun', Venus: 'Venus', Mars: 'Mars', Jupiter: 'Jupiter', Saturn: 'Saturn' },
  es: { Sun: 'el Sol', Venus: 'Venus', Mars: 'Marte', Jupiter: 'Júpiter', Saturn: 'Saturno' },
};

const YEAR_POINT_BY_LANG: Record<UiLanguage, Record<string, string>> = {
  ru: YEAR_POINT_GEN,
  en: {
    sun: 'your Sun (confidence and personal goals)',
    moon: 'your Moon (mood, home, and loved ones)',
    venus: 'your Venus (love, taste, and money)',
    mars: 'your Mars (energy, drive, and action)',
    ascendant: 'your Ascendant (how others see you)',
  },
  es: {
    sun: 'tu Sol (confianza y metas personales)',
    moon: 'tu Luna (ánimo, hogar y seres queridos)',
    venus: 'tu Venus (amor, gusto y dinero)',
    mars: 'tu Marte (energía, empuje y acción)',
    ascendant: 'tu Ascendente (cómo te ven los demás)',
  },
};

const YEAR_ASPECT_WHY_BY_LANG: Record<UiLanguage, Record<number, { good: string; hard: string }>> = {
  ru: YEAR_ASPECT_WHY,
  en: {
    0: {
      good: 'forms an exact conjunction, lighting up this area of your life',
      hard: 'forms a tight conjunction, bringing noticeably more events and emotions here than usual',
    },
    60: {
      good: 'opens a favorable window of opportunity: take the first step and events will carry you forward',
      hard: 'nudges you toward changes that feel bothersome at first but pay off quickly',
    },
    120: {
      good: 'offers strong support, so things fall into place easily without extra struggle',
      hard: 'amplifies the current backdrop and asks you not to leave key matters to chance',
    },
    90: {
      good: 'adds healthy drive and helps move forward what has long been postponed',
      hard: 'tests your patience: old habits stall here, while a calm adjustment brings real growth',
    },
    180: {
      good: 'highlights important choices through other people and partners',
      hard: 'tests the balance between your wishes and others expectations, so rushing or pushing will not help',
    },
  },
  es: {
    0: {
      good: 'forma una conjunción exacta, activando con fuerza esta área de tu vida',
      hard: 'forma una conjunción estrecha, trayendo más sucesos y emociones de lo habitual',
    },
    60: {
      good: 'abre una ventana favorable de oportunidades: da el primer paso y las circunstancias te impulsarán',
      hard: 'te empuja hacia cambios que al principio parecen molestos, pero compensan pronto',
    },
    120: {
      good: 'brinda un apoyo sólido, así que todo fluye con facilidad y sin esfuerzo extra',
      hard: 'intensifica el ambiente actual y pide no dejar los asuntos importantes al azar',
    },
    90: {
      good: 'aporta impulso sano y ayuda a destrabar lo que llevabas tiempo posponiendo',
      hard: 'pone a prueba tu paciencia: los viejos métodos se atascan, pero un ajuste sereno trae crecimiento',
    },
    180: {
      good: 'pone el foco en decisiones clave a través de otras personas y socios',
      hard: 'pone a prueba el equilibrio entre tus deseos y las expectativas ajenas, así que no conviene apresurarse ni presionar',
    },
  },
};

const SKY_EVENT_LOCALIZED: Record<string, { en: [string, string]; es: [string, string] }> = {
  'Полное лунное затмение': {
    en: ['total lunar eclipse', 'strong emotions and unexpected outcomes, avoid rushed decisions'],
    es: ['eclipse lunar total', 'emociones intensas y resultados inesperados, evita decisiones bruscas'],
  },
  'Частичное лунное затмение': {
    en: ['partial lunar eclipse', 'strong emotions and unexpected outcomes, avoid rushed decisions'],
    es: ['eclipse lunar parcial', 'emociones intensas y resultados inesperados, evita decisiones bruscas'],
  },
  'Полное солнечное затмение': {
    en: ['total solar eclipse', 'a good time to close an old chapter and start fresh'],
    es: ['eclipse solar total', 'buen momento para cerrar lo viejo y empezar desde cero'],
  },
  'Кольцеобразное солнечное затмение': {
    en: ['annular solar eclipse', 'a good time to close an old chapter and start fresh'],
    es: ['eclipse solar anular', 'buen momento para cerrar lo viejo y empezar desde cero'],
  },
  'Частичное солнечное затмение': {
    en: ['partial solar eclipse', 'a good time to close an old chapter and start fresh'],
    es: ['eclipse solar parcial', 'buen momento para cerrar lo viejo y empezar desde cero'],
  },
  'Начинается ретроградный Меркурий': {
    en: ['Mercury retrograde begins', 'double-check agreements, tickets, and messages before sending'],
    es: ['comienza Mercurio retrógrado', 'revisa bien acuerdos, billetes y mensajes antes de enviarlos'],
  },
  'Меркурий снова идёт прямо': {
    en: ['Mercury turns direct again', 'a good moment to return to major agreements and big purchases'],
    es: ['Mercurio vuelve a ir directo', 'buen momento para retomar contratos importantes y compras grandes'],
  },
};

function formatLocalizedDayMonth(dayNum: number, month: number, lang: UiLanguage): string {
  if (lang === 'en') return `${MONTH_NOM_BY_LANG.en[month - 1]} ${dayNum}`;
  if (lang === 'es') return `${dayNum} de ${MONTH_NOM_BY_LANG.es[month - 1].toLowerCase()}`;
  return `${dayNum} ${MONTH_GEN_RU[month - 1]}`;
}

function describeYearCause(
  lead: CalendarDay['personal'][number] | undefined,
  secondary: CalendarDay['personal'][number] | undefined,
  month: number,
  lang: UiLanguage,
): string {
  // Structural prefix "Что влияет и почему: " is parsed and stripped by canvasLogic.js parseYearText.
  if (!lead) {
    if (lang === 'en') return 'Что влияет и почему: There are no sharp or tense transits to your birth chart this month, so nothing from outside throws off your natural rhythm.';
    if (lang === 'es') return 'Что влияет и почему: Este mes no hay tránsitos bruscos ni tensos hacia tu carta natal, así que nada externo altera tu propio ritmo.';
    return 'Что влияет и почему: В этом месяце к твоей натальной карте нет резких или напряжённых транзитов, поэтому ничего со стороны не сбивает твой собственный ритм.';
  }
  const dayNum = Number(lead.dayKey.slice(8, 10));
  const planetName = YEAR_PLANET_BY_LANG[lang][lead.planet] || lead.planet;
  const pointText = YEAR_POINT_BY_LANG[lang][lead.point] || (lang === 'en' ? 'your chart' : lang === 'es' ? 'tu carta' : 'твоей карты');
  const whyText = YEAR_ASPECT_WHY_BY_LANG[lang][lead.aspect]?.[lead.tone]
    || (lang === 'en' ? 'noticeably shapes the tone of the month' : lang === 'es' ? 'influye de forma notable en el tono del mes' : 'заметно влияет на фон месяца');
  const dateLabel = formatLocalizedDayMonth(dayNum, month, lang);
  let line = lang === 'en'
    ? `Что влияет и почему: Around ${dateLabel}, ${planetName} touches ${pointText} and ${whyText}.`
    : lang === 'es'
      ? `Что влияет и почему: Alrededor del ${dateLabel}, ${planetName} activa ${pointText} y ${whyText}.`
      : `Что влияет и почему: Около ${dateLabel} ${planetName} касается ${pointText} и ${whyText}.`;
  if (secondary && secondary.planet !== lead.planet) {
    const secDay = Number(secondary.dayKey.slice(8, 10));
    const secDate = formatLocalizedDayMonth(secDay, month, lang);
    const secPlanet = YEAR_PLANET_BY_LANG[lang][secondary.planet] || secondary.planet;
    if (lang === 'en') {
      const secMood = secondary.tone === 'good' ? 'gives your plans an extra boost' : 'asks for a bit more care with the details';
      line += ` Around ${secDate}, ${secPlanet} also steps in and ${secMood}.`;
    } else if (lang === 'es') {
      const secMood = secondary.tone === 'good' ? 'da un apoyo adicional a tus planes' : 'pide un poco más de atención a los detalles';
      line += ` Hacia el ${secDate}, ${secPlanet} también se suma y ${secMood}.`;
    } else {
      const secMood = secondary.tone === 'good'
        ? 'дополнительно поддерживает твои планы'
        : 'просит чуть больше внимательности в мелочах';
      line += ` А около ${secDate} подключается ${secPlanet} и ${secMood}.`;
    }
  }
  return line;
}

/** «Год вперёд»: twelve months from the same calendar of transits to this person's chart. */
export function buildCanvasYear(engine: typeof import('astronomy-engine'), profile: Pick<UserProfile, 'birthTimezone'>, chart: NatalChartData | null, now = new Date(), lang: UiLanguage = getUiLanguage()) {
  const natal = natalPointsFromChart(chart);
  // Pre-build each calendar year cleanly in Jan..Dec order so rolling and calendar-year views share the exact same month objects with zero repeated titles!
  type MonthEntry = { row: string[]; label: string; love: number; work: number; money: number; hard: number };
  const byYearMonth = new Map<string, MonthEntry>();
  const ensureCalendarYear = (calYear: number) => {
    const firstKey = `${calYear}-01`;
    if (byYearMonth.has(firstKey)) return;
    const usedTitles = new Set<string>();
    for (let month = 1; month <= 12; month += 1) {
      const monthGen = MONTH_GEN_RU[month - 1];
      const days = buildFutureMonth(engine, calYear, month, natal, profile.birthTimezone || 'Europe/Moscow').days;
      const personal = days.flatMap((day) => day.personal);
      const sky = days.flatMap((day) => day.sky);
      const good = days.filter((day) => day.tone === 'good').length;
      const hard = days.filter((day) => day.tone === 'hard').length;
      const lead = personal.find((event) => event.tone === (good >= hard ? 'good' : 'hard')) ?? personal[0];
      const secondary = lead ? personal.find((event) => event.planet !== lead.planet) : undefined;
      const skyLead = sky.find((event) => event.kind === 'eclipse' || event.kind === 'mercury-start' || event.kind === 'mercury-end') ?? sky.find((event) => event.kind !== 'moon');
      const primaryPool = lead ? (YEAR_MONTH_DEEP[lead.planet]?.[lead.tone] ?? []) : CALM_MONTH_FALLBACKS;
      const secondaryPool = secondary ? (YEAR_MONTH_DEEP[secondary.planet]?.[secondary.tone] ?? []) : [];
      const combinedPool = [...primaryPool, ...secondaryPool, ...CALM_MONTH_FALLBACKS];
      const slot = (month - 1) + (lead ? (YEAR_POINT_ORDER[lead.point] ?? 0) : 0);
      let deep = combinedPool[slot % combinedPool.length];
      if (usedTitles.has(deep.title)) {
        const fresh = combinedPool.find((item) => !usedTitles.has(item.title));
        if (fresh) deep = fresh;
      }
      usedTitles.add(deep.title);
      const causeLine = describeYearCause(lead, secondary, month, lang);
      const keyNums = Array.from(new Set([
        ...days.filter((d) => d.personal.some((e) => e.tone === 'good')).slice(0, 3).map((d) => Number(d.dayKey.slice(8, 10))),
        ...days.filter((d) => d.eclipse).slice(0, 1).map((d) => Number(d.dayKey.slice(8, 10))),
      ])).sort((a, b) => a - b).slice(0, 3);
      const keyDatesLine = keyNums.length
        ? (lang === 'en'
          ? `Важные дни месяца: ${keyNums.join(', ')} ${MONTH_NOM_BY_LANG.en[month - 1]}.`
          : lang === 'es'
            ? `Важные дни месяца: ${keyNums.join(', ')} de ${MONTH_NOM_BY_LANG.es[month - 1].toLowerCase()}.`
            : `Важные дни месяца: ${keyNums.join(', ')} ${monthGen}.`)
        : '';
      const skyHeadline = skyLead
        ? skyLead.headline.replace(/^([А-ЯЁ])/u, (ch) =>
            /^(Меркурий|Венера|Марс|Юпитер|Сатурн|Уран|Нептун|Плутон|Солнце|Луна)/u.test(skyLead.headline) ? ch : ch.toLowerCase(),
          )
        : '';
      let skyNote = '';
      if (skyLead) {
        const skyDay = Number(skyLead.dayKey.slice(8, 10));
        const localizedSky = lang === 'ru' ? null : SKY_EVENT_LOCALIZED[skyLead.headline]?.[lang];
        if (localizedSky) {
          const [locHead, locBody] = localizedSky;
          skyNote = lang === 'en'
            ? `In the wider sky on ${formatLocalizedDayMonth(skyDay, month, 'en')}: ${locHead} - ${locBody}.`
            : `En el cielo general el ${formatLocalizedDayMonth(skyDay, month, 'es')}: ${locHead} - ${locBody}.`;
        } else {
          skyNote = `На общем небе ${skyDay} ${monthGen}: ${skyHeadline} - ${skyLead.body.charAt(0).toLowerCase()}${skyLead.body.slice(1).replace(/\.$/, '')}.`;
        }
      }
      const bodyText = lang === 'ru' ? deep.body : t(deep.body);
      const fullBody = [bodyText, causeLine, deep.actions, skyNote, keyDatesLine].filter(Boolean).join('\n\n');
      const tone = good > hard + 2 ? 'good' : hard > good + 2 ? 'hard' : good + hard === 0 ? 'calm' : 'mix';
      byYearMonth.set(`${calYear}-${String(month).padStart(2, '0')}`, {
        row: [MONTH_LABEL(month, calYear), deep.title, fullBody, tone],
        label: lang === 'en' ? MONTH_NOM_BY_LANG.en[month - 1] : MONTH_NOM_BY_LANG[lang][month - 1].toLowerCase(),
        love: personal.filter(event => event.planet === 'Venus' && event.tone === 'good').length,
        work: personal.filter(event => event.planet === 'Mars' && event.tone === 'good').length,
        money: personal.filter(event => event.planet === 'Jupiter' && event.tone === 'good').length,
        hard,
      });
    }
  };
  const readMonth = (offset: number): MonthEntry => {
    const at = new Date(now.getFullYear(), now.getMonth() + offset, 1);
    const calYear = at.getFullYear();
    ensureCalendarYear(calYear);
    return byYearMonth.get(`${calYear}-${String(at.getMonth() + 1).padStart(2, '0')}`)!;
  };
  const months = new Map<number, ReturnType<typeof readMonth>>();
  const ranges = new Map<number, CanvasYearView>();
  const range = (start: number): CanvasYearView => {
    const cached = ranges.get(start);
    if (cached) return cached;
    const entries = Array.from({ length: 12 }, (_, i) => {
      const offset = start + i;
      if (!months.has(offset)) months.set(offset, readMonth(offset));
      return months.get(offset)!;
    });
    const best = (key: 'love' | 'work' | 'money' | 'hard') => {
      const picked = entries
        .map((m, idx) => ({ m, idx }))
        .filter((x) => x.m[key] > 0)
        .sort((a, b) => b.m[key] - a.m[key])
        .slice(0, 2)
        .sort((a, b) => a.idx - b.idx)
        .map((x) => x.m.label);
      if (!picked.length) return lang === 'en' ? 'steady year' : lang === 'es' ? 'año parejo' : 'ровный год';
      const joiner = lang === 'en' ? ' and ' : lang === 'es' ? ' y ' : ' и ';
      return picked.length === 2 ? `${picked[0]}${joiner}${picked[1]}` : picked[0];
    };
    const result = {
      rows: entries.map(m => m.row),
      best: [
        ['Любовь и встречи', best('love')],
        ['Работа и дела', best('work')],
        ['Деньги и удача', best('money')],
        ['Лучше не спешить', best('hard')],
      ],
    };
    ranges.set(start, result);
    return result;
  };
  return { ...range(0), forCalendarYear: (year: number) => range((year - now.getFullYear()) * 12 - now.getMonth()) };
}

const MOOD_ASPECTS: ReadonlyArray<[number, number]> = [[0, 0.6], [60, 0.8], [90, -1], [120, 1], [180, -0.8]];
const MOOD_WEIGHTS: Record<string, number> = { sun: 1, moon: 1.3, mercury: 0.6, venus: 0.9, mars: 1.1, jupiter: 0.7, saturn: 1 };

/** The mood of the day: the Moon hour by hour against this person's own planets. */
export function buildCanvasMood(engine: typeof import('astronomy-engine'), chart: NatalChartData | null, lang: UiLanguage = getUiLanguage()): NonNullable<CanvasRealData['mood']> | null {
  if (!chart || !isCanonicalNatalChart(chart)) return null;
  const canonical = chart as unknown as NatalChartDataV2;
  const now = new Date();
  const hours = Array.from({ length: 18 }, (_, index) => {
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 7 + index);
    const moon = engine.EclipticGeoMoon(at).lon;
    let score = 0;
    for (const [key, weight] of Object.entries(MOOD_WEIGHTS)) {
      const position = canonical.positions[key as keyof typeof canonical.positions];
      if (!position) continue;
      let gap = Math.abs(moon - position.longitude) % 360;
      if (gap > 180) gap = 360 - gap;
      for (const [angle, tone] of MOOD_ASPECTS) {
        const distance = Math.abs(gap - angle);
        if (distance < 8) score += ((key === 'mars' || key === 'saturn') && angle === 0 ? -0.8 : tone) * weight * (1 - distance / 8);
      }
    }
    return Math.max(8, Math.min(92, Math.round(55 + score * 22)));
  });
  const mean = (from: number, to: number) => hours.slice(from, to).reduce((sum, value) => sum + value, 0) / (to - from);
  const level = (value: number) => (value >= 62 ? 'hi' : value >= 44 ? 'mid' : 'low');
  const word = (value: number) => {
    if (lang === 'en') return value >= 62 ? 'easy' : value >= 44 ? 'steady' : 'tenser';
    if (lang === 'es') return value >= 62 ? 'ligero' : value >= 44 ? 'estable' : 'más tenso';
    return value >= 62 ? 'легко' : value >= 44 ? 'ровно' : 'напряжённее';
  };
  const labels = lang === 'en'
    ? ['Morning', 'Day', 'Evening', 'Night']
    : lang === 'es'
      ? ['Mañana', 'Día', 'Tarde', 'Noche']
      : ['Утро', 'День', 'Вечер', 'Ночь'];
  const parts: Array<[string, number]> = [[labels[0], mean(0, 5)], [labels[1], mean(5, 11)], [labels[2], mean(11, 15)], [labels[3], mean(15, 18)]];
  const hour = now.getHours();
  const w0 = word(parts[0][1]);
  const w1 = word(parts[1][1]);
  const w2 = word(parts[2][1]);
  const sameAllDay = w0 === w1 && w1 === w2;
  const text = lang === 'en'
    ? (sameAllDay ? `All day feels ${w0}, with no sharp swings` : `Morning: ${w0}, afternoon: ${w1}, evening: ${w2}`)
    : lang === 'es'
      ? (sameAllDay ? `Todo el día se siente ${w0}, sin cambios bruscos` : `Mañana: ${w0}, tarde: ${w1}, noche: ${w2}`)
      : (sameAllDay ? `Весь день ${w0}, без резких перепадов` : `Утром ${w0}, днём ${w1}, вечером ${w2}`);
  return {
    hours,
    faces: parts.map(([label, value]) => [label, word(value), level(value)]),
    nowFace: hour < 12 ? 0 : hour < 18 ? 1 : hour < 22 ? 2 : 3,
    text,
  };
}
