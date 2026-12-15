import * as engine from 'astronomy-engine';
import type { NatalChartData, UserProfile } from '../types';
import { createLunaStructuredResponse, type StrictJsonSchema } from './openaiResponses';
import { buildFutureMonth, natalPointsFromChart } from './futureCalendar';
import { withoutLongDash } from './voice/punctuation';

export const YEAR_AHEAD_PROMPT_VERSION = 'year-ahead-oneshot-v2';

const MONTH_NOM = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const MONTH_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const PLANET_RU: Record<string, string> = {
  Sun: 'Солнце', Moon: 'Луна', Mercury: 'Меркурий', Venus: 'Венера', Mars: 'Марс',
  Jupiter: 'Юпитер', Saturn: 'Сатурн', Uranus: 'Уран', Neptune: 'Нептун', Pluto: 'Плутон',
};
const POINT_RU: Record<string, string> = {
  sun: 'твоё Солнце', moon: 'твоя Луна', mercury: 'твой Меркурий', venus: 'твоя Венера',
  mars: 'твой Марс', ascendant: 'твой Асцендент', mc: 'вершина карты',
};
const ASPECT_RU: Record<string, string> = {
  '0': 'соединение', '60': 'секстиль (удачный шанс)', '90': 'квадрат (проверка и рывок)',
  '120': 'трин (лёгкая поддержка)', '180': 'оппозиция (нужен баланс)',
  conjunction: 'соединение', trine: 'трин (лёгкая поддержка)', sextile: 'секстиль (удачный шанс)',
  square: 'квадрат (проверка и рывок)', opposition: 'оппозиция (нужен баланс)',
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
  version: string;
  generatedAt: string;
  rows: Array<[string, string, string, string]>;
  best: Array<[string, string]>;
};

export function calculateYearAheadTransits(
  chart: unknown,
  calYear: number,
  timezone = 'Europe/Moscow',
): YearAheadMonthCalc[] {
  const natal = natalPointsFromChart(chart);
  const out: YearAheadMonthCalc[] = [];
  for (let month = 1; month <= 12; month += 1) {
    const monthGen = MONTH_GEN[month - 1];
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
      const pName = PLANET_RU[ev.planet] || ev.planet;
      const ptName = POINT_RU[ev.point] || ev.point;
      const aspName = ASPECT_RU[String(ev.aspect)] || String(ev.aspect);
      transits.push(`около ${dayNum} ${monthGen}: ${pName} делает ${aspName} к ${ptName} (${ev.tone === 'good' ? 'плюс' : 'внимание'})`);
      if (transits.length >= 3) break;
    }

    const skyEvents: string[] = [];
    for (const sk of sky) {
      if (sk.kind === 'moon') continue;
      const dayNum = Number(sk.dayKey.slice(8, 10));
      skyEvents.push(`${dayNum} ${monthGen}: ${sk.headline}`);
      if (skyEvents.length >= 2) break;
    }

    const keyNums = Array.from(new Set([
      ...days.filter((d) => d.personal.some((e) => e.tone === 'good')).slice(0, 3).map((d) => Number(d.dayKey.slice(8, 10))),
      ...days.filter((d) => d.eclipse).slice(0, 1).map((d) => Number(d.dayKey.slice(8, 10))),
    ])).sort((a, b) => a - b).slice(0, 4);

    out.push({
      month,
      label: `${MONTH_NOM[month - 1]} ${calYear}`,
      monthGen,
      tone,
      goodDays: good,
      hardDays: hard,
      loveCount: personal.filter((e) => e.planet === 'Venus' && e.tone === 'good').length,
      workCount: personal.filter((e) => e.planet === 'Mars' && e.tone === 'good').length,
      moneyCount: personal.filter((e) => e.planet === 'Jupiter' && e.tone === 'good').length,
      keyDates: keyNums.map((n) => `${n} ${monthGen}`),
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

export async function generateYearAheadOneShot(input: {
  profile: Pick<UserProfile, 'name' | 'gender' | 'birthDate' | 'birthTimezone'>;
  chart: unknown;
  year: number;
}): Promise<YearAheadGeneratedPayload> {
  const calcs = calculateYearAheadTransits(input.chart, input.year, input.profile.birthTimezone || 'Europe/Moscow');

  const instructions = `Ты живой, добрый, чуткий астролог NEBO. Тебе дан реальный астрономический расчёт всех 12 месяцев ${input.year} года по натальной карте конкретного человека.
Напиши единый, цельный и по-человечески тёплый разбор на весь год - по одному блоку на каждый из 12 месяцев (month: 1..12).

КАК ПИШЕТ ЖИВОЙ АСТРОЛОГ NEBO (а не сухой робот):
- Пиши простым, добрым, разговорным русским языком на «ты» - так, чтобы человеку было по-настоящему интересно и приятно читать про свой год от января до декабря.
- Обычный регистр предложений (первая буква заглавная, остальные строчные). Никакого КАПСА.
- Ты пишешь весь год сразу одним запросом: не повторяй заголовки, заходы и советы между месяцами. Каждый месяц звучит живо и по-своему.
- Учитывай пол человека (gender) для правильного рода.
- Никакого канцелярита, воды («энергия месяца», «ровный фон», «на первый план выходят важные вещи»), роботского коучинга («на что опереться», «закрыть хвосты», «держать фокус», «ресурс», «осознанность», «сбить с курса», «показать свои сильные стороны») и пугающих пророчеств.
- Длинное тире «—» строго запрещено - только короткий дефис -, запятая, двоеточие или точка.

СТРОГИЕ ПРАВИЛА ПО ПОЛЯМ ДЛЯ КАЖДОГО МЕСЯЦА (1..12):
- title: тёплое, живое, человеческое название месяца (2-4 обычных слова), уникальное для каждого месяца.
- summary: ОБЩИЙ цельный рассказ о том, каким будет этот месяц в целом (3-4 живых, добрых предложения). Опиши общее настроение месяца, как пойдут дела, общение и отношения. СТРОГО БЕЗ КОНКРЕТНЫХ ЧИСЕЛ И ДАТ (никаких «4 января», «6 января», «10 числа»!) и без астрологических терминов - это живой рассказ про месяц целиком!
- action: добрый, понятный совет на этот месяц (1-2 простых человеческих предложения) - тоже БЕЗ конкретных дат и без фраз в духе «на что опереться» или «запланируй на 6 число». Просто по-человечески, как лучше прожить этот месяц.
- why: короткое и понятное объяснение (1-2 предложения), которое пользователь при желании раскроет внизу под стрелочкой «Почему такой прогноз»: назови реальные планеты и примерные даты из months_calculation и сразу простыми словами поясни, почему они задают такой фон.`;

  const chartAny = input.chart as any;
  const response = await createLunaStructuredResponse({
    instructions,
    input: JSON.stringify({
      reader: {
        name: input.profile.name || 'Читатель',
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

  const rows: Array<[string, string, string, string]> = calcs.map((c) => {
    const ai = byMonth.get(c.month)!;
    const summary = cap(ai.summary);
    const why = cap(ai.why);
    const action = cap(ai.action);
    const datesLine = c.keyDates.length ? `Важные дни месяца: ${c.keyDates.join(', ')}.` : '';
    const fullBody = [
      summary,
      why ? `Что влияет и почему: ${why}` : '',
      action ? `Что лучше делать: ${action}` : '',
      datesLine,
    ].filter(Boolean).join('\n\n');
    return [c.label, cap(ai.title), fullBody, c.tone];
  });

  const bestOf = (key: 'loveCount' | 'workCount' | 'moneyCount' | 'hardDays') => {
    const picked = calcs
      .filter((m) => m[key] > 0)
      .sort((a, b) => b[key] - a[key])
      .slice(0, 2)
      .sort((a, b) => a.month - b.month)
      .map((m) => MONTH_NOM[m.month - 1].toLowerCase());
    if (!picked.length) return 'ровный год';
    return picked.length === 2 ? `${picked[0]} и ${picked[1]}` : picked[0];
  };

  return {
    year: input.year,
    version: YEAR_AHEAD_PROMPT_VERSION,
    generatedAt: new Date().toISOString(),
    rows,
    best: [
      ['Любовь и встречи', bestOf('loveCount')],
      ['Работа и дела', bestOf('workCount')],
      ['Деньги и удача', bestOf('moneyCount')],
      ['Лучше не спешить', bestOf('hardDays')],
    ],
  };
}
