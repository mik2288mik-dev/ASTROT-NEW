import * as engine from 'astronomy-engine';
import type { UserProfile } from '../types';
import { createLunaStructuredResponse, type StrictJsonSchema } from './openaiResponses';
import { buildFutureMonth, natalPointsFromChart } from './futureCalendar';
import { withoutLongDash } from './voice/punctuation';
import { normalizeRequestLanguage, type RequestLanguage } from './requestLanguage';

export const YEAR_AHEAD_PROMPT_VERSION = 'year-ahead-oneshot-v2';

const MONTH_NOM_BY_LANG: Record<RequestLanguage, readonly string[]> = {
  ru: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  es: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
};
const MONTH_GEN_BY_LANG: Record<RequestLanguage, readonly string[]> = {
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  es: ['de enero', 'de febrero', 'de marzo', 'de abril', 'de mayo', 'de junio', 'de julio', 'de agosto', 'de septiembre', 'de octubre', 'de noviembre', 'de diciembre'],
};
const PLANET_BY_LANG: Record<RequestLanguage, Record<string, string>> = {
  ru: {
    Sun: 'Солнце', Moon: 'Луна', Mercury: 'Меркурий', Venus: 'Венера', Mars: 'Марс',
    Jupiter: 'Юпитер', Saturn: 'Сатурн', Uranus: 'Уран', Neptune: 'Нептун', Pluto: 'Плутон',
  },
  en: {
    Sun: 'Sun', Moon: 'Moon', Mercury: 'Mercury', Venus: 'Venus', Mars: 'Mars',
    Jupiter: 'Jupiter', Saturn: 'Saturn', Uranus: 'Uranus', Neptune: 'Neptune', Pluto: 'Pluto',
  },
  es: {
    Sun: 'Sol', Moon: 'Luna', Mercury: 'Mercurio', Venus: 'Venus', Mars: 'Marte',
    Jupiter: 'Júpiter', Saturn: 'Saturno', Uranus: 'Urano', Neptune: 'Neptuno', Pluto: 'Plutón',
  },
};
const POINT_BY_LANG: Record<RequestLanguage, Record<string, string>> = {
  ru: {
    sun: 'твоё Солнце', moon: 'твоя Луна', mercury: 'твой Меркурий', venus: 'твоя Венера',
    mars: 'твой Марс', ascendant: 'твой Асцендент', mc: 'вершина карты',
  },
  en: {
    sun: 'your Sun', moon: 'your Moon', mercury: 'your Mercury', venus: 'your Venus',
    mars: 'your Mars', ascendant: 'your Ascendant', mc: 'your Midheaven',
  },
  es: {
    sun: 'tu Sol', moon: 'tu Luna', mercury: 'tu Mercurio', venus: 'tu Venus',
    mars: 'tu Marte', ascendant: 'tu Ascendente', mc: 'tu Medio Cielo',
  },
};
const ASPECT_BY_LANG: Record<RequestLanguage, Record<string, string>> = {
  ru: {
    '0': 'соединение', '60': 'секстиль (удачный шанс)', '90': 'квадрат (проверка и рывок)',
    '120': 'трин (лёгкая поддержка)', '180': 'оппозиция (нужен баланс)',
    conjunction: 'соединение', trine: 'трин (лёгкая поддержка)', sextile: 'секстиль (удачный шанс)',
    square: 'квадрат (проверка и рывок)', opposition: 'оппозиция (нужен баланс)',
  },
  en: {
    '0': 'conjunction', '60': 'sextile (helpful opening)', '90': 'square (push and test)',
    '120': 'trine (easy support)', '180': 'opposition (needs balance)',
    conjunction: 'conjunction', trine: 'trine (easy support)', sextile: 'sextile (helpful opening)',
    square: 'square (push and test)', opposition: 'opposition (needs balance)',
  },
  es: {
    '0': 'conjunción', '60': 'sextil (buena apertura)', '90': 'cuadratura (empuje y prueba)',
    '120': 'trígono (apoyo fluido)', '180': 'oposición (pide equilibrio)',
    conjunction: 'conjunción', trine: 'trígono (apoyo fluido)', sextile: 'sextil (buena apertura)',
    square: 'cuadratura (empuje y prueba)', opposition: 'oposición (pide equilibrio)',
  },
};

export type YearAheadMonthCalc = {
  month: number;
  label: string;
  monthGen: string;
  tone: 'good' | 'hard' | 'mix' | 'calm';
  goodDays: number;
  hardDays: number;
  loveCount: number;
  workCount: number;
  moneyCount: number;
  keyDates: string[];
  transits: string[];
  skyEvents: string[];
};

export type YearAheadAiMonth = {
  month: number;
  title: string;
  summary: string;
  why: string;
  action: string;
};

export type YearAheadGeneratedPayload = {
  year: number;
  language?: RequestLanguage;
  version: string;
  generatedAt: string;
  rows: Array<[string, string, string, string]>;
  best: Array<[string, string]>;
};

export function buildYearAheadCacheKey(year: number, language: RequestLanguage = 'ru'): string {
  const lang = normalizeRequestLanguage(language) ?? 'ru';
  return lang === 'ru'
    ? `year_ahead:${year}:${YEAR_AHEAD_PROMPT_VERSION}`
    : `year_ahead:${year}:${lang}:${YEAR_AHEAD_PROMPT_VERSION}`;
}

function formatDayMonth(dayNum: number, monthGen: string, language: RequestLanguage): string {
  if (language === 'en') return `${monthGen} ${dayNum}`;
  return `${dayNum} ${monthGen}`;
}

export function calculateYearAheadTransits(
  chart: unknown,
  calYear: number,
  timezone = 'Europe/Moscow',
  language: RequestLanguage = 'ru',
): YearAheadMonthCalc[] {
  const lang = normalizeRequestLanguage(language) ?? 'ru';
  const monthNom = MONTH_NOM_BY_LANG[lang];
  const monthGenList = MONTH_GEN_BY_LANG[lang];
  const planets = PLANET_BY_LANG[lang];
  const points = POINT_BY_LANG[lang];
  const aspects = ASPECT_BY_LANG[lang];
  const natal = natalPointsFromChart(chart);
  const out: YearAheadMonthCalc[] = [];
  for (let month = 1; month <= 12; month += 1) {
    const monthGen = monthGenList[month - 1];
    const days = buildFutureMonth(engine, calYear, month, natal, timezone).days;
    const personal = days.flatMap((d) => d.personal);
    const sky = days.flatMap((d) => d.sky);
    const good = days.filter((d) => d.tone === 'good').length;
    const hard = days.filter((d) => d.tone === 'hard').length;
    const tone: YearAheadMonthCalc['tone'] = good > hard + 2 ? 'good' : hard > good + 2 ? 'hard' : good + hard === 0 ? 'calm' : 'mix';

    // Deduplicate top personal transits by planet+point
    const seen = new Set<string>();
    const transits: string[] = [];
    for (const ev of personal) {
      const k = `${ev.planet}:${ev.point}:${ev.aspect}`;
      if (seen.has(k)) continue;
      seen.add(k);
      const dayNum = Number(ev.dayKey.slice(8, 10));
      const pName = planets[ev.planet] || ev.planet;
      const ptName = points[ev.point] || ev.point;
      const aspName = aspects[String(ev.aspect)] || String(ev.aspect);
      const formattedDate = formatDayMonth(dayNum, monthGen, lang);
      if (lang === 'en') {
        transits.push(`around ${formattedDate}: ${pName} forms a ${aspName} to ${ptName} (${ev.tone === 'good' ? 'supportive' : 'watchful'})`);
      } else if (lang === 'es') {
        transits.push(`alrededor del ${formattedDate}: ${pName} hace ${aspName} con ${ptName} (${ev.tone === 'good' ? 'a favor' : 'atención'})`);
      } else {
        transits.push(`около ${formattedDate}: ${pName} делает ${aspName} к ${ptName} (${ev.tone === 'good' ? 'плюс' : 'внимание'})`);
      }
      if (transits.length >= 3) break;
    }

    const skyEvents: string[] = [];
    for (const sk of sky) {
      if (sk.kind === 'moon') continue;
      const dayNum = Number(sk.dayKey.slice(8, 10));
      skyEvents.push(`${formatDayMonth(dayNum, monthGen, lang)}: ${sk.headline}`);
      if (skyEvents.length >= 2) break;
    }

    const keyNums = Array.from(new Set([
      ...days.filter((d) => d.personal.some((e) => e.tone === 'good')).slice(0, 3).map((d) => Number(d.dayKey.slice(8, 10))),
      ...days.filter((d) => d.eclipse).slice(0, 1).map((d) => Number(d.dayKey.slice(8, 10))),
    ])).sort((a, b) => a - b).slice(0, 4);

    out.push({
      month,
      label: `${monthNom[month - 1]} ${calYear}`,
      monthGen,
      tone,
      goodDays: good,
      hardDays: hard,
      loveCount: personal.filter((e) => e.planet === 'Venus' && e.tone === 'good').length,
      workCount: personal.filter((e) => e.planet === 'Mars' && e.tone === 'good').length,
      moneyCount: personal.filter((e) => e.planet === 'Jupiter' && e.tone === 'good').length,
      keyDates: keyNums.map((n) => formatDayMonth(n, monthGen, lang)),
      transits,
      skyEvents,
    });
  }
  return out;
}

const YEAR_SCHEMA: StrictJsonSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['months'],
  properties: {
    months: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['month', 'title', 'summary', 'why', 'action'],
        properties: {
          month: { type: 'integer' },
          title: { type: 'string' },
          summary: { type: 'string' },
          why: { type: 'string' },
          action: { type: 'string' },
        },
      },
    },
  },
};

function yearAheadInstructions(year: number, language: RequestLanguage): string {
  if (language === 'en') {
    return `You are NEBO, a warm, perceptive, human personal astrologer. You are given the real astronomical calculation for all 12 months of ${year} for one specific person's birth chart.
Write one cohesive, warm, genuinely engaging 12-month overview - one block per month (month: 1..12).

HOW NEBO WRITES:
- Natural, warm, direct everyday English addressing the reader as "you" - enjoyable to read from January to December.
- Normal sentence case. No ALL CAPS.
- Because you write the whole year in one pass, never repeat titles, openings, or advice between months. Each month has its own fresh angle.
- No corporate filler, no mystical fog, no coaching cliches ("energy of the month", "hold focus", "close loose ends", "resource", "mindfulness", "unlock your potential"), and no scary predictions.
- Em-dashes are strictly forbidden - use only a short hyphen -, comma, colon, or period.

STRICT FIELD RULES FOR EACH MONTH (1..12):
- title: warm, lively, human month title (2-4 ordinary words), unique per month.
- summary: overall cohesive picture of the month (3-4 lively sentences) covering mood, work, conversations, and relationships. STRICTLY NO SPECIFIC DATES OR DAY NUMBERS and no astrology terminology.
- action: one warm, plain-language tip for living this month well (1-2 natural sentences), also WITHOUT specific dates or coaching cliches.
- why: short, clear explanation (1-2 sentences) shown when the reader expands "Why this forecast": name the real planets and approximate dates from months_calculation and immediately explain in plain words why they shape that tone.`;
  }
  if (language === 'es') {
    return `Eres NEBO, un astrólogo personal cercano, cálido y observador. Recibes el cálculo astronómico real de los 12 meses de ${year} para la carta natal de una persona concreta.
Escribe un recorrido coherente, humano y agradable de todo el año - un bloque por cada uno de los 12 meses (month: 1..12).

CÓMO ESCRIBE NEBO:
- Español natural, cercano y directo tuteando al lector, para que dé gusto leer su año de enero a diciembre.
- Mayúsculas normales al inicio de frase. Nada de TODO MAYÚSCULAS.
- Escribes los 12 meses de una vez: nunca repitas títulos, arranques ni consejos entre meses. Cada mes tiene su propio pulso.
- Ten en cuenta gender para concordar bien el género en español.
- Nada de lenguaje robótico, niebla mística ni clichés de coaching ("energía del mes", "mantener el foco", "cerrar ciclos", "recurso interior", "consciencia", "potencial") ni predicciones alarmistas.
- La raya larga está estrictamente prohibida - usa solo guion corto -, coma, dos puntos o punto.

REGLAS ESTRICTAS POR CAMPO PARA CADA MES (1..12):
- title: título vivo, cálido y humano del mes (2-4 palabras cotidianas), único para cada mes.
- summary: relato general del mes en conjunto (3-4 frases vivas) sobre el ánimo, las tareas, las charlas y los vínculos. ESTRICTAMENTE SIN FECHAS CONCRETAS NI NÚMEROS DE DÍA y sin jerga astrológica.
- action: consejo cercano y claro para vivir mejor ese mes (1-2 frases naturales), también SIN fechas concretas ni clichés de coaching.
- why: explicación breve y clara (1-2 frases) que el usuario puede desplegar en "Por qué este pronóstico": nombra los planetas reales y las fechas aproximadas de months_calculation y explica enseguida con palabras simples por qué marcan ese clima.`;
  }
  return `Ты живой, добрый, чуткий астролог NEBO. Тебе дан реальный астрономический расчёт всех 12 месяцев ${year} года по натальной карте конкретного человека.
Напиши единый, цельный и по-человечески тёплый разбор на весь год - по одному блоку на каждый из 12 месяцев (month: 1..12).

КАК ПИШЕТ ЖИВОЙ АСТРОЛОГ NEBO (а не сухой робот):
- Пиши простым, добрым, разговорным русским языком на «ты» - так, чтобы человеку было по-настоящему интересно и приятно читать про свой год от января до декабря.
- Обычный регистр предложений (первая буква заглавная, остальные строчные). Никакого КАПСА.
- Ты пишешь весь год сразу одним запросом: не повторяй заголовки, заходы и советы между месяцами. Каждый месяц звучит живо и по-своему.
- Учитывай пол человека (gender) для правильного рода.
- Никакого канцелярита, воды («энергия месяца», «ровный фон», «на первый план выходят важные вещи»), роботского коучинга («на что опереться», «закрыть хвосты», «держать фокус», «ресурс», «осознанность», «сбить с курса», «показать свои сильные стороны») и пугающих пророчеств.
- Длинное тире строго запрещено - только короткий дефис -, запятая, двоеточие или точка.

СТРОГИЕ ПРАВИЛА ПО ПОЛЯМ ДЛЯ КАЖДОГО МЕСЯЦА (1..12):
- title: тёплое, живое, человеческое название месяца (2-4 обычных слова), уникальное для каждого месяца.
- summary: ОБЩИЙ цельный рассказ о том, каким будет этот месяц в целом (3-4 живых, добрых предложения). Опиши общее настроение месяца, как пойдут дела, общение и отношения. СТРОГО БЕЗ КОНКРЕТНЫХ ЧИСЕЛ И ДАТ (никаких «4 января», «6 января», «10 числа»!) и без астрологических терминов - это живой рассказ про месяц целиком!
- action: добрый, понятный совет на этот месяц (1-2 простых человеческих предложения) - тоже БЕЗ конкретных дат и без фраз в духе «на что опереться» или «запланируй на 6 число». Просто по-человечески, как лучше прожить этот месяц.
- why: короткое и понятное объяснение (1-2 предложения), которое пользователь при желании раскроет внизу под стрелочкой «Почему такой прогноз»: назови реальные планеты и примерные даты из months_calculation и сразу простыми словами поясни, почему они задают такой фон.`;
}

export async function generateYearAheadOneShot(input: {
  profile: Pick<UserProfile, 'name' | 'gender' | 'birthDate' | 'birthTimezone'>;
  chart: unknown;
  year: number;
  language?: RequestLanguage;
}): Promise<YearAheadGeneratedPayload> {
  const language: RequestLanguage = normalizeRequestLanguage(input.language) ?? 'ru';
  const calcs = calculateYearAheadTransits(input.chart, input.year, input.profile.birthTimezone || 'Europe/Moscow', language);
  const instructions = yearAheadInstructions(input.year, language);
  const fallbackReader = language === 'en' ? 'Reader' : language === 'es' ? 'Lector' : 'Читатель';

  const chartAny = input.chart as any;
  const response = await createLunaStructuredResponse({
    instructions,
    input: JSON.stringify({
      language,
      reader: {
        name: input.profile.name || fallbackReader,
        gender: input.profile.gender || 'unspecified',
        sun: chartAny?.positions?.sun?.sign || chartAny?.sun?.sign,
        moon: chartAny?.positions?.moon?.sign || chartAny?.moon?.sign,
        ascendant: chartAny?.angles?.ascendant?.sign || chartAny?.rising?.sign,
      },
      year: input.year,
      months_calculation: calcs.map((m) => ({
        month: m.month,
        name: m.label,
        tone: m.tone,
        transits: m.transits,
        sky_events: m.skyEvents,
        important_days: m.keyDates,
      })),
    }),
    maxOutputTokens: 4800,
    reasoningEffort: 'low',
    verbosity: 'low',
    store: false,
    schemaName: 'nebo_year_ahead_12m',
    schema: YEAR_SCHEMA,
  });

  const parsed = JSON.parse(response.content) as { months?: YearAheadAiMonth[] };
  const aiList = Array.isArray(parsed?.months) ? parsed.months : [];
  const byMonth = new Map<number, YearAheadAiMonth>();
  for (const item of aiList) {
    if (item && Number.isInteger(item.month) && item.month >= 1 && item.month <= 12) {
      byMonth.set(item.month, item);
    }
  }
  if (byMonth.size < 12) {
    throw new Error(`YEAR_AHEAD_INCOMPLETE:${byMonth.size}`);
  }

  const cap = (s: string) => {
    const clean = withoutLongDash(String(s || '')).trim();
    return clean ? clean.charAt(0).toUpperCase() + clean.slice(1) : '';
  };

  const labels = language === 'en'
    ? {
        why: 'What is behind it:',
        action: 'Best approach:',
        dates: 'Key days this month:',
        and: 'and',
        steady: 'a steady year',
        bestLove: 'Love and connection',
        bestWork: 'Work and projects',
        bestMoney: 'Money and luck',
        bestSlow: 'Best to take it slow',
      }
    : language === 'es'
      ? {
          why: 'Qué influye y por qué:',
          action: 'Qué conviene hacer:',
          dates: 'Días clave del mes:',
          and: 'y',
          steady: 'un año estable',
          bestLove: 'Amor y encuentros',
          bestWork: 'Trabajo y proyectos',
          bestMoney: 'Dinero y suerte',
          bestSlow: 'Mejor sin prisa',
        }
      : {
          why: 'Что влияет и почему:',
          action: 'Что лучше делать:',
          dates: 'Важные дни месяца:',
          and: 'и',
          steady: 'ровный год',
          bestLove: 'Любовь и встречи',
          bestWork: 'Работа и дела',
          bestMoney: 'Деньги и удача',
          bestSlow: 'Лучше не спешить',
        };

  const rows: Array<[string, string, string, string]> = calcs.map((c) => {
    const ai = byMonth.get(c.month)!;
    const summary = cap(ai.summary);
    const why = cap(ai.why);
    const action = cap(ai.action);
    const datesLine = c.keyDates.length ? `${labels.dates} ${c.keyDates.join(', ')}.` : '';
    const fullBody = [
      summary,
      why ? `${labels.why} ${why}` : '',
      action ? `${labels.action} ${action}` : '',
      datesLine,
    ].filter(Boolean).join('\n\n');
    return [c.label, cap(ai.title), fullBody, c.tone];
  });

  const monthNom = MONTH_NOM_BY_LANG[language];
  const bestOf = (key: 'loveCount' | 'workCount' | 'moneyCount' | 'hardDays') => {
    const picked = calcs
      .filter((m) => m[key] > 0)
      .sort((a, b) => b[key] - a[key])
      .slice(0, 2)
      .sort((a, b) => a.month - b.month)
      .map((m) => (language === 'en' ? monthNom[m.month - 1] : monthNom[m.month - 1].toLowerCase()));
    if (!picked.length) return labels.steady;
    return picked.length === 2 ? `${picked[0]} ${labels.and} ${picked[1]}` : picked[0];
  };

  return {
    year: input.year,
    language,
    version: YEAR_AHEAD_PROMPT_VERSION,
    generatedAt: new Date().toISOString(),
    rows,
    best: [
      [labels.bestLove, bestOf('loveCount')],
      [labels.bestWork, bestOf('workCount')],
      [labels.bestMoney, bestOf('moneyCount')],
      [labels.bestSlow, bestOf('hardDays')],
    ],
  };
}
