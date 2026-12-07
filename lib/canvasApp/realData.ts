import type { ChartListItem } from '../../services/storageService';
import { dayEase, dayFace } from '../../components/nebo/PeriodViews';
import { getMoscowTodayKey } from '../date-utils';
import { buildFutureMonth, natalPointsFromChart, type CalendarDay } from '../futureCalendar';
import { buildWeekTeaser } from '../futurePeriodTeaser';
import { buildLunarDays } from '../lunarCalendar';
import { sunSignFromDate } from '../synastry/compatScore';
import type { NativeNotificationSettings } from '../nativeNotificationPolicy';
import type { PurchasesSnapshot } from '../oneTimeProducts';
import type { NatalChartData, UserProfile } from '../../types';
import type { NatalChartDataV2 } from '../natalChartV2Types';
import { formatDisplayDate } from '../date-utils';
import { isCanonicalNatalChart } from '../natalCalculationProof';
import { getArcana } from '../matrixArcana';
import { computeMatrix, reduceToArcana } from '../matrixOfDestiny';
import { buildNatalInterpretation } from '../natalInterpretation';
import { buildDayRuneProof, dayRuneTrio, drawRunes, runeOfTheDay } from '../runes';
import { buildDayCardProof, cardImage, dayCardTrio, drawSpread, tarotCardLabel, weekKeyOf } from '../tarot';
import { LIFE_PATH, lifePathNumber, parseBirthDate, PERSONAL_YEAR, personalDayNumber, personalYearNumber, pythagorasSquare, SQUARE_CELLS, squareSummary } from '../numerology';
import { buildBigThree, buildChartMoments, SIGN_NOMINATIVE_RU } from '../natalMoments';
import type { NatalUnifiedReading } from '../natalReading/unifiedReading';
import type { PersonalForecastPackage } from '../personalForecastContract';
import { forecastCoverObjectPosition, pickForecastCover } from '../forecastCovers';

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
  year?: { rows: string[][]; best: string[][] };
  yearAhead?: boolean;
  natalFull?: boolean;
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

const BODIES: ReadonlyArray<[string, string]> = [
  ['sun', 'Солнце'], ['moon', 'Луна'], ['mercury', 'Меркурий'], ['venus', 'Венера'], ['mars', 'Марс'],
  ['jupiter', 'Юпитер'], ['saturn', 'Сатурн'], ['uranus', 'Уран'], ['neptune', 'Нептун'], ['pluto', 'Плутон'],
];

function degreeLabel(value: number): string {
  const inSign = ((value % 30) + 30) % 30;
  const whole = Math.floor(inSign);
  return `${whole}°${String(Math.floor((inSign - whole) * 60)).padStart(2, '0')}′`;
}

const signRu = (sign: string): string => SIGN_NOMINATIVE_RU[sign] ?? sign;

function chartFields(chart: NatalChartDataV2): Record<string, unknown> {
  const nat = BODIES.flatMap(([key, label]) => {
    const position = chart.positions[key as keyof typeof chart.positions];
    if (!position) return [];
    return [[key, position.longitude, label, signRu(position.sign), degreeLabel(position.degree), position.house ? `${position.house} дом` : '']];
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
    const house = key === 'ascendant' ? null : chart.positions[key as 'sun' | 'moon']?.house;
    const detail = key === 'ascendant' ? (ascendant ? degreeLabel(ascendant.degree) : '') : house ? `${house} дом` : '';
    return [tile.signLabel, detail];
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

export function buildCanvasRealData(profile: UserProfile, chart: NatalChartData | null): CanvasRealData {
  const canonical = chart && isCanonicalNatalChart(chart) ? (chart as unknown as NatalChartDataV2) : null;
  const name = profile.name?.trim() || 'Ты';
  const birth = [
    profile.birthDate ? formatDisplayDate(profile.birthDate, 'ru').replace(/(\d{4}) г\./, '$1') : '',
    profile.birthTime,
    profile.birthPlace,
  ].filter(Boolean).join(' · ');
  const sunSign = canonical?.positions.sun ? signRu(canonical.positions.sun.sign) : '';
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
    dayShort: new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', timeZone: 'Europe/Moscow' }),
    plusUntil: profile.premiumUntil ? new Date(profile.premiumUntil).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }) : undefined,
    birthParts: (() => { const parts = parseBirthDate(profile.birthDate); return parts ? [parts.day, parts.month, parts.year] as [number, number, number] : undefined; })(),
    birthShort: profile.birthDate ? profile.birthDate.split('-').reverse().join('.') : undefined,
    birthFull: [profile.birthDate ? profile.birthDate.split('-').reverse().join('.') : '', profile.birthTime, profile.birthPlace].filter(Boolean).join(', '),
    me: {
      name,
      sex: profile.gender === 'female' ? 'f' : 'm',
      buyLabel: 'Открыть всю карту',
      price: '99 ₽',
      sub: birth,
      over: [name, sunSign].filter(Boolean).join(' · '),
      // Without a chart nothing from the examples may stay on screen.
      ...(canonical ? chartFields(canonical) : { nat: [], big3: [['', ''], ['', ''], ['', '']], highlights: [], chartMissing: true }),
      ...(profile.birthDate ? dateFields(profile.birthDate) : {}),
    },
  };
}

type CanvasChapter = { title: string; sub: string; locked: boolean; paras: string[] };

const readingTimeLabel = (paras: string[]): string => {
  const words = paras.join(' ').trim().split(/\s+/u).filter(Boolean).length;
  const mins = Math.max(1, Math.round(words / 135));
  return `${mins} мин`;
};

const STORY_CHAPTER_TITLES = [
  'Главное о тебе',
  'Твой характер и ритм',
  'Чувства и близость',
  'Как ты общаешься',
  'Дела, работа и деньги',
  'Куда ты растёшь',
];

/** The story list of the natal screen from the saved reading; closed topics stay visible with a lock. */
export function buildCanvasChapters(chart: NatalChartData | null, reading: NatalUnifiedReading | null, isPremium: boolean): { story: CanvasChapter[]; topics: CanvasChapter[] } | null {
  const canonical = chart && isCanonicalNatalChart(chart) ? (chart as unknown as NatalChartDataV2) : null;
  if (!canonical) return null;
  const locked: CanvasChapter[] = buildNatalInterpretation(canonical, 'ru')?.topics.map((topic) => ({ title: topic.title, sub: '', locked: true, paras: [] })) ?? [];
  const storyChapters: CanvasChapter[] = (() => {
    const blocks = reading?.story ?? [];
    if (!blocks.length) {
      return [{ title: 'Главное о тебе', sub: 'Скоро будет готово', locked: false, paras: ['Твой личный разбор ещё пишется. Загляни сюда чуть позже.'] }];
    }
    if (blocks.length <= 2) {
      const paras = blocks.map((b) => b.text).filter(Boolean);
      return [{ title: 'Главное о тебе', sub: readingTimeLabel(paras), locked: false, paras }];
    }
    const perChapter = Math.max(1, Math.ceil(blocks.length / Math.min(6, blocks.length)));
    const out: CanvasChapter[] = [];
    for (let i = 0; i < blocks.length; i += perChapter) {
      const chunk = blocks.slice(i, i + perChapter);
      const paras = chunk.map((b) => b.text).filter(Boolean);
      const idx = out.length;
      const firstBlock = chunk[0] as { title?: string } | undefined;
      const title = (firstBlock?.title && firstBlock.title.trim()) || STORY_CHAPTER_TITLES[idx] || `Глава ${idx + 1}`;
      out.push({ title, sub: readingTimeLabel(paras), locked: !isPremium && idx >= 1, paras });
    }
    return out;
  })();
  const topics: CanvasChapter[] = isPremium && reading?.topics.length
    ? reading.topics.map((topic) => {
        const paras = topic.blocks.map((block) => block.text).filter(Boolean);
        return { title: topic.title, sub: readingTimeLabel(paras), locked: false, paras };
      })
    : locked;
  return { story: isPremium ? storyChapters : [storyChapters[0], ...locked], topics };
}

const firstSentence = (text: string): string => text.split(/(?<=[.!?])\s/)[0]?.replace(/[.!]$/, '').trim() ?? '';

/** «Сегодня» from the day's personal forecast: its title, text, what to do and what to avoid. */
export function canvasDateLine(now = new Date()): string {
  const date = now.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Moscow' });
  return date.charAt(0).toUpperCase() + date.slice(1);
}

const FALLBACK_YES: ReadonlyArray<readonly [string, string]> = [
  ['Позвонить или написать человеку, по которому скучаешь', 'Порадовать себя вкусным ужином или приятной покупкой'],
  ['Пройтись на свежем воздухе по любимому маршруту', 'Договориться о тёплой встрече на ближайшие дни'],
  ['Выбрать то, что поднимает настроение, а не просто «надо»', 'Поделиться хорошей новостью с близкими'],
  ['Прислушаться к первому желанию в маленьком выборе', 'Устроить уютный вечер без спешки'],
  ['Попробовать что-то новое для удовольствия', 'Спокойно обсудить общие планы с родными'],
  ['Сменить обстановку хотя бы на полчаса', 'Заглянуть туда, где давно хотелось побывать'],
  ['Сказать тёплое слово тому, кто тебя выручает', 'Оставить вечер свободным для отдыха и радости'],
];

const FALLBACK_NO: ReadonlyArray<readonly [string, string]> = [
  ['Спорить на эмоциях в переписке', 'Давать лишние обещания впопыхах'],
  ['Торопиться с крупными тратами на эмоциях', 'Портить себе вечер чужим плохим настроением'],
  ['Принимать важные решения на усталую голову', 'Сравнивать свою жизнь с чужой картинкой'],
  ['Отвечать резко, не выдохнув секунду', 'Переживать из-за чужих домыслов'],
  ['Искать подвох там, где всё складывается хорошо', 'Накручивать себя перед сном'],
  ['Отказывать себе в отдыхе, когда силы на нуле', 'Делать выводы по одному короткому сообщению'],
  ['Вспоминать старые обиды в разговоре', 'Взваливать на себя чужие переживания'],
];

export function fallbackDayDosDonts(dateKey: string): { yes: string[]; no: string[] } {
  const hash = dateKey.split('').reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, 7);
  return {
    yes: [...FALLBACK_YES[hash % FALLBACK_YES.length]],
    no: [...FALLBACK_NO[hash % FALLBACK_NO.length]],
  };
}

export function buildCanvasToday(forecast: PersonalForecastPackage): Record<string, unknown> {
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
  const fallback = fallbackDayDosDonts(dateKey);
  return {
    dateLine: canvasDateLine(),
    dayTitle: forecast.overview.title?.trim() || (forecast.overview.text.trim() ? 'Личный гороскоп' : ''),
    condition: '',
    horoText: paragraphs.length > 1 ? paragraphs.slice(0, -1).join('\n\n') : forecast.overview.text,
    closing: paragraphs.length > 1 ? paragraphs[paragraphs.length - 1] : '',
    theme: notes?.theme ?? null,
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
    yes: derivedYes.length ? derivedYes : fallback.yes,
    no: derivedNo.length ? derivedNo : fallback.no,
  };
}

const cap = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);
const digitsOf = (value: number | string): number[] => String(value).split('').map(Number);
const sumLine = (values: number[]): string => values.join(' + ');

/** Matrix and numbers: both come from the birth date alone. */
function dateFields(birthDate: string, now = new Date()): Record<string, unknown> {
  const matrix = computeMatrix(birthDate, 'ru');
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
  const dateText = formatDisplayDate(birthDate, 'ru').replace(/\s*\d{4}.*$/, '');
  const age = now.getFullYear() - birth.year - (now.getMonth() + 1 < birth.month || (now.getMonth() + 1 === birth.month && now.getDate() < birth.day) ? 1 : 0);

  const lifePath = lifePathNumber(birth);
  const lifeMeaning = LIFE_PATH[lifePath] ?? LIFE_PATH[reduceToArcana(lifePath)];
  const allDigits = [...digitsOf(birth.day), ...digitsOf(birth.month), ...digitsOf(birth.year)].filter((digit) => digit > 0);
  const digitSum = allDigits.reduce((sum, digit) => sum + digit, 0);
  const square = pythagorasSquare(birth);
  const thisYear = now.getFullYear();
  const personalYear = personalYearNumber(birth, thisYear);
  return {
    mxV: [day, month, year, base, center, personal, talents, social, past, habit, purpose, money, love],
    steps: [
      [`Считаем по дате ${dateText} ${birth.year}`, 'Начинаем с дня рождения'],
      ['Шаг 1 · День', `Точка слева: ${day}`],
      ['Шаг 2 · Месяц', `Точка сверху: ${month}`],
      ['Шаг 3 · Год', `${sumLine(digitsOf(birth.year))} → ${year}`],
      ['Шаг 4 · Сумма', `${sumLine([day, month, year])} → ${base}`],
      ['Шаг 5 · Центр', `${sumLine([day, month, year, base])} → ${center}`],
      ['Готово · классическая методика', 'Нажми на любой раздел, чтобы прочитать'],
    ],
    mxs: [
      [String(center), 'Характер', 'Кто ты, когда никто не смотрит', false, arcanaText(center)],
      [`${personal}·${social}·${purpose}`, 'Предназначение', 'Цели: для себя, для людей и общая', false, arcanaText(personal, social, purpose)],
      [`${month}·${talents}`, 'Таланты', 'Что даётся легче, чем другим', true, arcanaText(month, talents)],
      [String(money), 'Деньги', 'Через что приходят и что мешает', true, arcanaText(money)],
      [String(love), 'Любовь', 'Каким должен быть твой человек', true, arcanaText(love)],
      [`${past}·${habit}`, 'Что тянется из прошлого', 'Привычки, которые повторяются', true, arcanaText(past, habit)],
      [`${year}·${base}`, 'Род', 'Что передалось по роду', true, arcanaText(year, base)],
      ['0-80', 'Годы жизни', `Что для тебя главное сейчас, в ${age} лет`, true, arcanaText(reduceToArcana(age))],
    ],
    mxCenter: { over: `Центр · ${center} · аркан ${arcana.name}`, title: cap(arcana.keyword), text: cap(arcana.essence) },
    num: {
      lp: String(lifePath),
      lpTitle: lifeMeaning?.title ?? '',
      calc1: `${sumLine(allDigits)} = ${digitSum}`,
      calc2: digitSum > 9 ? `${sumLine(digitsOf(digitSum))} = ${lifePath}` : '',
      lpText: lifeMeaning?.text ?? '',
      pyNums: square.working.join(' · '),
      pySummary: squareSummary(square),
      year: String(personalYear),
      yearOver: `Твой ${thisYear} · личный год`,
      yearTitle: `Личный год ${personalYear}`,
      yearText: PERSONAL_YEAR[personalYear] ?? '',
    },
    py: square.cells.map((cell) => [cell.count ? cell.digits : 'нет', SQUARE_CELLS[cell.n]?.title ?? '', cell.count]),
  };
}

const SIGN_KEYS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
export const canvasSignKey = (index: number): string => SIGN_KEYS[index] ?? 'Aries';

function signIndexOf(sign: string): number {
  return SIGN_KEYS.findIndex((key) => key.toLowerCase() === sign.toLowerCase());
}

/** People from «Мои карты», in the shape the canvas keeps for a chart. */
export function buildCanvasPeople(charts: readonly ChartListItem[]): NonNullable<CanvasRealData['people']> {
  return charts
    .filter((chart) => (chart.subject_type === 'saved_person' || !chart.is_primary) && !chart.archived_at)
    .map((chart) => {
      const canonical = isCanonicalNatalChart(chart.chart_data) ? (chart.chart_data as unknown as NatalChartDataV2) : null;
      const sunSign = canonical?.positions.sun?.sign ?? '';
      const name = chart.name?.trim() || 'Человек';
      const birth = [chart.birth_date ? formatDisplayDate(chart.birth_date, 'ru').replace(/(\d{4}) г\./, '$1') : '', chart.birth_time, chart.birth_place].filter(Boolean).join(' · ');
      return {
        key: `chart${chart.id}`,
        birth: (() => { const parts = parseBirthDate(chart.birth_date); return parts ? [parts.day, parts.month, parts.year] as [number, number, number] : undefined; })(),
        signIdx: sunSign ? signIndexOf(sunSign) : -1,
        who: {
          other: true, name, gen: name, acc: name, about: `про: ${name}`, sub: birth,
          over: [name, sunSign ? signRu(sunSign) : ''].filter(Boolean).join(' · '),
          title: `Карта: ${name}`, storyTitle: `Рассказ: ${name}`, buyLabel: 'Открыть с NEBO Premium', price: '', note: '',
          chReal: { story: [{ title: 'Весь рассказ', sub: '', locked: true, paras: [] }], topics: [] },
          ...(canonical ? chartFields(canonical) : { nat: [], big3: [['', ''], ['', ''], ['', '']], highlights: [] }),
          ...(chart.birth_date ? dateFields(chart.birth_date) : {}),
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
export function buildCanvasPurchases(profile: UserProfile, snapshot: PurchasesSnapshot): string[][] {
  const dayText = (value: string) => new Date(value).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
  const rows: string[][] = [];
  if (profile.isPremium) rows.push(['plus', 'NEBO Premium', 'подписка', profile.premiumUntil ? `до ${dayText(profile.premiumUntil)}` : '']);
  if (snapshot.esoUntil && Date.parse(snapshot.esoUntil) > Date.now()) rows.push(['tarot', 'Таро, руны и числа на год', 'эзотерика', `до ${dayText(snapshot.esoUntil)}`]);
  if (snapshot.natalFull) rows.push(['natal', 'Натальная карта целиком', 'навсегда', 'открыта']);
  if (snapshot.yearAhead) rows.push(['calendar', 'Год вперёд', 'навсегда', 'открыт']);
  if (snapshot.questionCredits) rows.push(['chats', 'Вопросы о карте', 'не сгорают', `осталось: ${snapshot.questionCredits}`]);
  if (snapshot.personCredits) rows.push(['people', 'Разбор пары', 'не сгорает', `осталось: ${snapshot.personCredits}`]);
  if (snapshot.posterCredits) rows.push(['poster', 'Постер', 'можно сделать', `осталось: ${snapshot.posterCredits}`]);
  if (snapshot.spreadCredits > 0) rows.push(['tarot', 'Расклады таро и рун', 'не сгорают', `осталось: ${snapshot.spreadCredits}`]);
  snapshot.giftCodes.forEach((gift) => rows.push(['gift', `Подарок Premium · ${gift.months} мес.`, gift.code, gift.redeemed ? 'использован' : 'не использован']));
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

const WEEK_DOWS = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];
const MONTH_SHORT = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const MONTH_NOM = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const dayKeyLocal = (date: Date): string => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const longDate = (key: string): string => new Date(`${key}T12:00:00`).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });

/** Week and month from the same calendar as the old screens: transits to this person's chart and the real sky. */
export function buildCanvasPeriod(engine: typeof import('astronomy-engine'), profile: UserProfile, chart: NatalChartData | null): CanvasPeriod | null {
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
  const teaser = buildWeekTeaser({ days: weekDays, fromKey: todayKey, toKey: weekDays[6].dayKey, hasNatal: Boolean(natal), language: 'ru' });
  const monthOf = (key: string) => Number(key.slice(5, 7)) - 1;
  const firstMonth = monthOf(days[0].dayKey);
  const lastMonth = monthOf(days[34].dayKey);
  const shortLabel = (key: string, withMonth: boolean) => `${Number(key.slice(8, 10))}${withMonth ? ` ${MONTH_SHORT[monthOf(key)]}` : ''}`;
  const dayMap: CanvasPeriod['days'] = {};
  days.forEach((day, index) => {
    const face = dayFace(day, lunar[index]);
    const details = [...day.sky, ...day.personal].map((event) => event.body).filter(Boolean);
    const moonLoc = day.moonSignIn ? (day.moonSignIn === 'Льве' ? 'во Льве' : `в ${day.moonSignIn}`) : '';
    dayMap[day.dayKey] = {
      date: longDate(day.dayKey),
      title: face.title,
      text: details.join(' ') || `Луна ${moonLoc} задаёт спокойный, мягкий тон: день хорошо подходит для душевного общения, уюта и планов в своём комфортном ритме.`,
    };
  });
  const events: string[][] = [];
  for (const day of days) {
    if (day.dayKey < todayKey) continue;
    for (const event of [...day.sky, ...day.personal]) events.push([String(Number(day.dayKey.slice(8, 10))), MONTH_SHORT[monthOf(day.dayKey)], event.headline, event.body]);
  }
  return {
    todayIndex,
    mood: eased,
    ticks: [0, 7, 14, 21, 28].map((index) => [index, shortLabel(days[index].dayKey, index === 0 || monthOf(days[index].dayKey) !== monthOf(days[index - 7].dayKey))]),
    week: weekDays.map((day, index) => {
      const face = dayFace(day, lunar[index]);
      return { dow: WEEK_DOWS[index], num: Number(day.dayKey.slice(8, 10)), icon: face.icon, text: face.title, state: day.dayKey < todayKey ? 'past' : day.dayKey === todayKey ? 'today' : 'future' };
    }),
    cells: days.map((day) => ({ key: day.dayKey, d: Number(day.dayKey.slice(8, 10)), good: day.tone === 'good', rx: day.mercuryRetrograde, quarter: day.moonQuarter ?? null, today: day.dayKey === todayKey })),
    events: events.slice(0, 12),
    days: dayMap,
    text: {
      weekRange: `${longDate(weekDays[0].dayKey).split(' ')[0]} - ${longDate(weekDays[6].dayKey)}`,
      weekTitle: teaser[0] ?? 'Твоя неделя',
      weekText: teaser.slice(1).join(' '),
      monthTitle: firstMonth === lastMonth ? MONTH_NOM[firstMonth] : `${MONTH_NOM[firstMonth]} - ${MONTH_NOM[lastMonth].toLowerCase()}`,
      weekLock: 'дальше в Premium',
      remind: `Напомнить ${longDate(todayKey)}`,
      weekMood: 'Настроение посчитано по транзитам к твоей карте и Луне.',
      monthMood: 'Видно, какие дни легче, а какие труднее.',
    },
  };
}

const MONTH_LABEL = (month: number, year: number): string => `${MONTH_NOM[month - 1]} ${year}`;

const MONTH_GEN_RU = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];

const YEAR_MONTH_DEEP: Record<string, { good: Array<{ title: string; body: string; advice: string }>; hard: Array<{ title: string; body: string; advice: string }> }> = {
  Sun: {
    good: [
      {
        title: 'Месяц ясности и сильных решений',
        body: 'Солнце поддерживает твою карту: проще заявить о себе, получить ясный ответ и сдвинуть важное с места. Люди слышат тебя быстрее обычного, особенно в личных встречах.',
        advice: 'Совет: не откладывай главный разговор или шаг, который давно крутится в голове - сейчас на твоей стороне уверенность и темп.',
      },
      {
        title: 'Время выйти из тени и сдвинуть планы',
        body: 'Хороший, собранный месяц, когда усилия быстро превращаются в понятный результат. В делах и деньгах проще договориться на выгодных условиях, а в отношениях больше тепла и прямоты.',
        advice: 'Совет: покажи то, над чем работал, и не скромничай, когда речь зайдёт о твоих условиях.',
      },
    ],
    hard: [
      {
        title: 'Проверка на выдержку и приоритеты',
        body: 'В этом месяце свои желания придётся аккуратно стыковать с обстоятельствами и чужим графиком. Если пытаться продавить всё силой, уйдёт много нервов, а спокойная гибкость принесёт больше пользы.',
        advice: 'Совет: выбери 1-2 главных дела на месяц, остальное без чувства вины перенеси.',
      },
      {
        title: 'Не распыляйся на чужую суету',
        body: 'Месяц может подкинуть лишние обязательства и просьбы, которые сбивают с собственного курса. Зато это отличный момент честно понять, куда уходит твоё время и что давно пора упростить.',
        advice: 'Совет: береги личные границы и оставляй в неделе хотя бы один свободный вечер только для себя.',
      },
    ],
  },
  Venus: {
    good: [
      {
        title: 'Тёплый месяц для любви, встреч и радости',
        body: 'Венера делает твой фон мягче и притягательнее: легче знакомиться, мириться, договариваться и радовать себя приятными покупками. В паре проще услышать друг друга без обид и недомолвок.',
        advice: 'Совет: чаще выбирайся к людям, планируй свидания и не экономь на том, что правда поднимает настроение.',
      },
      {
        title: 'Гармония в отношениях и удачные траты',
        body: 'Удачный период для близких связей, эстетики, обновления гардероба или уюта дома. Деньги приходят мягче через приятные контакты и сотрудничество, где обе стороны выигрывают.',
        advice: 'Совет: говори близким о своих чувствах прямо - сейчас тебя понимают с полуслова.',
      },
    ],
    hard: [
      {
        title: 'Без спешки в чувствах и тратах',
        body: 'В этом месяце эмоции и ожидания в паре могут обостряться на ровном месте, а спонтанные покупки рискуют быстро разочаровать. Хорошее время спокойно проверить, чего ты на самом деле хочешь.',
        advice: 'Совет: перед крупной тратой или острым разговором бери паузу на сутки - сразу станет яснее.',
      },
      {
        title: 'Честный разговор о личных границах',
        body: 'Отношения и финансы просят честности без попыток всем угодить. Если где-то накопилось раздражение, лучше обсудить его спокойно, а не ждать, пока прорвёт.',
        advice: 'Совет: не покупай чужое одобрение и сначала позаботься о собственном комфорте.',
      },
    ],
  },
  Mars: {
    good: [
      {
        title: 'Сильный разгон в делах и проектах',
        body: 'Энергии и решимости заметно больше обычного: отлично идут смелые рабочие шаги, спорт, переезд, ремонт и любые дела, где нужен напор. То, что стояло на месте, сдвигается с первой попытки.',
        advice: 'Совет: бери самую трудную цель на первую половину месяца, пока запал на пике.',
      },
      {
        title: 'Время действовать, а не сомневаться',
        body: 'Смелость сейчас окупается быстрее долгих раздумий. В работе тебя замечают за инициативу, а в личной жизни появляется живой драйв и желание обновлять привычный уклад.',
        advice: 'Совет: направляй энергию в конкретные дела и движение, а не в пустые споры.',
      },
    ],
    hard: [
      {
        title: 'Высокий темп: береги нервы и силы',
        body: 'Месяц заряженный и немного вспыльчивый: легко завестись с полоборота, переутомиться или наломать дров в спешке. Побеждает не тот, кто быстрее, а тот, кто держит холодную голову.',
        advice: 'Совет: сбрасывай напряжение через спорт и прогулки и не отправляй резких сообщений на эмоциях.',
      },
      {
        title: 'Ровный шаг вместо рывков',
        body: 'Планы могут буксовать из-за чужих задержек или несостыковок. Не пытайся пробить стену лбом - спокойный обходной путь сэкономит и время, и здоровье.',
        advice: 'Совет: проверяй сроки с запасом и вовремя выключай рабочий режим вечером.',
      },
    ],
  },
  Jupiter: {
    good: [
      {
        title: 'Удачный месяц для роста и денег',
        body: 'Юпитер открывает редкое окно возможностей: проще договариваться о повышении, запускать новый проект, учиться и выходить на более крупный масштаб. Полезные люди и предложения приходят вовремя.',
        advice: 'Совет: проси большего, смело откликайся на новые предложения и расширяй круг контактов.',
      },
      {
        title: 'Попутный ветер в карьере и планах',
        body: 'Один из самых сильных месяцев года для амбициозных целей, поездок и финансовых шагов. Если давно хотел шагнуть на ступеньку выше - сейчас идеальный момент.',
        advice: 'Совет: зафиксируй главную цель месяца в цифрах и сделай по ней конкретный шаг уже в первые дни.',
      },
    ],
    hard: [
      {
        title: 'Проверяй масштаб и обещания цифрами',
        body: 'Хочется охватить сразу всё, но легко переоценить силы или повестись на слишком красивые обещания. Деньги и проекты сейчас любят трезвый расчёт вместо азарта.',
        advice: 'Совет: читай условия до конца и не бери на себя лишних обязательств на эмоциях.',
      },
      {
        title: 'Качество важнее громких планов',
        body: 'Желание ускориться может привести к лишним расходам или разбросу внимания. Укрепи то, что уже приносит доход и радость, прежде чем открывать три новых фронта.',
        advice: 'Совет: перед новым вложением проверь реальный срок окупаемости и запас прочности.',
      },
    ],
  },
  Saturn: {
    good: [
      {
        title: 'Надёжный фундамент надолго',
        body: 'Спокойный, взрослый месяц для системной работы, порядка в финансах, документов и долгосрочных договорённостей. Всё, что выстроишь сейчас без спешки, прослужит тебе годы.',
        advice: 'Совет: наведи порядок в расходах, договорах и планах - ясность сразу прибавит уверенности.',
      },
      {
        title: 'Результат за терпение и системность',
        body: 'Твои прошлые усилия начинают приносить осязаемую отдачу. В делах и отношениях ценится надёжность, верность слову и спокойный зрелый подход.',
        advice: 'Совет: закрепи достигнутое и переведи удачные привычки в постоянный ритм.',
      },
    ],
    hard: [
      {
        title: 'Медленный темп - время доделывать',
        body: 'Часть дел может тянуться дольше обычного, а требования со стороны работы или близких вырастут. Не воспринимай паузы как провал: сейчас важно довести начатое до качества.',
        advice: 'Совет: двигайся шаг за шагом, спокойно завершай начатое и не кори себя за неспешный ритм.',
      },
      {
        title: 'Проверка на прочность и дисциплину',
        body: 'Месяц подсвечивает слабые места в графике, здоровье или бюджете, чтобы ты спокойно их починил. Если не сдаваться на полпути, к концу месяца почувствуешь крепкую опору.',
        advice: 'Совет: держи простой режим сна и дел и не откладывай обязательные вопросы на последний день.',
      },
    ],
  },
};

const CALM_MONTH_FALLBACKS: ReadonlyArray<{ title: string; body: string; advice: string }> = [
  {
    title: 'Спокойный месяц для себя и своих дел',
    body: 'Без резких встрясок и чужого давления: можно спокойно выдохнуть, подтянуть здоровье, побыть с близкими и в своём темпе разобрать то, на что раньше не хватало рук.',
    advice: 'Совет: используй это тихое окно, чтобы восстановить силы и подготовить почву к следующим активным месяцам.',
  },
  {
    title: 'Спокойный ритм без лишней суеты',
    body: 'Внешний фон мягкий и предсказуемый - отлично для уюта дома, отдыха, новых знаний и душевного общения. Хорошее время навести порядок в мыслях и планах.',
    advice: 'Совет: не придумывай себе искусственную гонку, просто делай то, что приносит спокойное удовольствие.',
  },
];

/** «Год вперёд»: twelve months from the same calendar of transits to this person's chart. */
export function buildCanvasYear(engine: typeof import('astronomy-engine'), profile: UserProfile, chart: NatalChartData | null): NonNullable<CanvasRealData['year']> {
  const natal = natalPointsFromChart(chart);
  const now = new Date();
  const rows: string[][] = [];
  const score: Record<string, Array<[string, number]>> = { love: [], work: [], money: [], hard: [] };
  for (let index = 0; index < 12; index += 1) {
    const at = new Date(now.getFullYear(), now.getMonth() + index, 1);
    const month = at.getMonth() + 1;
    const days = buildFutureMonth(engine, at.getFullYear(), month, natal, profile.birthTimezone || 'Europe/Moscow').days;
    const personal = days.flatMap((day) => day.personal);
    const sky = days.flatMap((day) => day.sky);
    const good = days.filter((day) => day.tone === 'good').length;
    const hard = days.filter((day) => day.tone === 'hard').length;
    const lead = personal.find((event) => event.tone === (good >= hard ? 'good' : 'hard')) ?? personal[0];
    const skyLead = sky.find((event) => event.kind === 'eclipse' || event.kind === 'mercury-start' || event.kind === 'mercury-end') ?? sky.find((event) => event.kind !== 'moon');
    const variants = lead ? YEAR_MONTH_DEEP[lead.planet]?.[lead.tone] : undefined;
    const deep = variants?.length ? variants[index % variants.length] : CALM_MONTH_FALLBACKS[index % CALM_MONTH_FALLBACKS.length];
    const keyNums = Array.from(new Set([
      ...days.filter((d) => d.personal.some((e) => e.tone === 'good')).slice(0, 3).map((d) => Number(d.dayKey.slice(8, 10))),
      ...days.filter((d) => d.eclipse).slice(0, 1).map((d) => Number(d.dayKey.slice(8, 10))),
    ])).sort((a, b) => a - b).slice(0, 3);
    const keyDatesLine = keyNums.length
      ? `Опорные дни месяца: ${keyNums.join(', ')} ${MONTH_GEN_RU[month - 1]}.`
      : '';
    const skyNote = skyLead
      ? `${Number(skyLead.dayKey.slice(8, 10))} ${MONTH_GEN_RU[month - 1]}: ${skyLead.headline.toLowerCase()} - ${skyLead.body.charAt(0).toLowerCase()}${skyLead.body.slice(1).replace(/\.$/, '')}.`
      : '';
    const fullBody = [deep.body, skyNote, keyDatesLine, deep.advice].filter(Boolean).join(' ');
    const tone = good > hard + 2 ? 'good' : hard > good + 2 ? 'hard' : good + hard === 0 ? 'calm' : 'mix';
    rows.push([MONTH_LABEL(month, at.getFullYear()), deep.title, fullBody, tone]);
    const label = MONTH_NOM[month - 1].toLowerCase();
    score.love.push([label, personal.filter((event) => event.planet === 'Venus' && event.tone === 'good').length]);
    score.work.push([label, personal.filter((event) => event.planet === 'Mars' && event.tone === 'good').length]);
    score.money.push([label, personal.filter((event) => event.planet === 'Jupiter' && event.tone === 'good').length]);
    score.hard.push([label, hard]);
  }
  const best = (list: Array<[string, number]>): string => {
    const top = list.filter(([, value]) => value > 0).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([label]) => label);
    return top.join(', ') || 'нет ярких месяцев';
  };
  return { rows, best: [['Любовь', best(score.love)], ['Дела', best(score.work)], ['Деньги', best(score.money)], ['Осторожно', best(score.hard)]] };
}

const MOOD_ASPECTS: ReadonlyArray<[number, number]> = [[0, 0.6], [60, 0.8], [90, -1], [120, 1], [180, -0.8]];
const MOOD_WEIGHTS: Record<string, number> = { sun: 1, moon: 1.3, mercury: 0.6, venus: 0.9, mars: 1.1, jupiter: 0.7, saturn: 1 };

/** The mood of the day: the Moon hour by hour against this person's own planets. */
export function buildCanvasMood(engine: typeof import('astronomy-engine'), chart: NatalChartData | null): NonNullable<CanvasRealData['mood']> | null {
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
  const word = (value: number) => (value >= 62 ? 'легко' : value >= 44 ? 'ровно' : 'напряжённее');
  const parts: Array<[string, number]> = [['Утро', mean(0, 5)], ['День', mean(5, 11)], ['Вечер', mean(11, 15)], ['Ночь', mean(15, 18)]];
  const hour = now.getHours();
  return {
    hours,
    faces: parts.map(([label, value]) => [label, word(value), level(value)]),
    nowFace: hour < 12 ? 0 : hour < 18 ? 1 : hour < 22 ? 2 : 3,
    text: word(parts[0][1]) === word(parts[1][1]) && word(parts[1][1]) === word(parts[2][1])
      ? `Весь день ${word(parts[0][1])}, без резких перепадов`
      : `Утром ${word(parts[0][1])}, днём ${word(parts[1][1])}, вечером ${word(parts[2][1])}`,
  };
}
