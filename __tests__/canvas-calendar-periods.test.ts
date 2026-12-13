import * as engine from 'astronomy-engine';
import { buildCanvasMonthCalendar, periodDates, rateMonthDay, type Factor } from '../lib/canvasApp/monthCalendar';
import { buildCanvasYear } from '../lib/canvasApp/realData';
import { buildWeekOverview } from '../lib/canvasApp/weekOverview';
import { validateMonthCopy } from '../lib/monthCalendarCopy';
import { monthCalendar, prepareWeekOverview } from '../lib/periodPreparation';
import { prewarmPersonalForecastIncrement, type PersonalForecastIncrementRuntime } from '../lib/personalForecastPrewarm';

jest.mock('../components/nebo/PeriodViews', () => ({}));
const mockCache = new Map<string, unknown>();
const mockWrite = jest.fn(async (_user, row) => {
  mockCache.set(row.cacheKey, row.content);
  return row;
});
const mockModel = jest.fn();
const mockPoints = { sun: 42, moon: 131, mars: 264, venus: 122, mercury: 40 };
let mockHash = 'initial';
jest.mock('../lib/database-url', () => ({ hasDatabaseUrl: () => false }));
jest.mock('../lib/db', () => ({ db: { content_interpretations: {
  getByUser: async (...args: string[]) => ({ content: mockCache.get(args[4]) }),
  upsertByUser: (...args: [string, unknown]) => mockWrite(...args),
} } }));
jest.mock('../lib/natalChartCanonical', () => ({ isCanonicalNatalChartDataComplete: () => true }));
jest.mock('../lib/natalChartV2Repository', () => ({ natalChartV2Repository: {
  getPrimary: async () => ({ id: 1, user_id: 'u', input_hash: mockHash, chart_data: {
    positions: Object.fromEntries(Object.entries(mockPoints).map(([k, longitude]) => [k, { longitude }])),
  } }),
} }));
jest.mock('../lib/openaiResponses', () => ({ createOpenAILunaStructuredResponse: (req: unknown) => mockModel(req) }));

test.each([
  ['2026-12-09', false, false, '2026-12-07'], ['2026-12-10', true, false, '2026-12-07'],
  ['2026-12-12', true, true, '2026-12-07'], ['2026-12-13', true, true, '2026-12-07'],
  ['2026-12-14', false, false, '2026-12-14'], ['2027-01-01', true, false, '2026-12-28'],
] as const)('Moscow calendar %s', (today, early, weekend, week) => {
  expect(periodDates(new Date(today+'T12:00Z'))).toMatchObject({ today, early, weekend, week });
});

test('one saved overview on Thursday, both weekend jobs and Monday', async () => {
  const first = await prepareWeekOverview('u', '2026-12-14');
  expect(first).toMatchObject({ status: 'ready', fromCache: false });
  const prepareNextWeek = jest.fn(prepareWeekOverview);
  const runtime = {
    listUsers: async () => ['u','f'],
    loadUser: async (id: string) => ({ userId: id, profile: { birthTimezone: 'America/New_York' }, accessTier: id === 'u' ? 'premium' : 'free' }),
    prewarm: async () => ({ generated: [], inProgress: [], failed: [] }),
    prepareNextWeek,
  } as unknown as PersonalForecastIncrementRuntime;
  for (const day of [10,12,13,14]) {
    const now = new Date('2026-12-' + day + 'T12:00Z');
    await prewarmPersonalForecastIncrement({ now }, runtime);
  }
  expect(prepareNextWeek.mock.calls).toEqual([['u','2026-12-14'],['u','2026-12-14']]);
  const monday = periodDates(new Date('2026-12-13T21:00Z'));
  expect(await prepareWeekOverview('u', monday.week)).toEqual({ ...first, fromCache: true });
  expect(mockWrite).toHaveBeenCalledTimes(1);
  expect(mockModel).not.toHaveBeenCalled();
});

test('the 2027 banner and the rolling year share computed months and captions', () => {
  const chart = { positions: { sun: { longitude: 42 }, venus: { longitude: 122 } } };
  const year = buildCanvasYear(engine, {}, chart as Parameters<typeof buildCanvasYear>[2], new Date(2026, 11, 12));
  const banner = year.forCalendarYear(2027);
  expect(year.rows[0][0]).toBe('Декабрь 2026');
  expect(year.rows[11][0]).toBe('Ноябрь 2027');
  expect(banner.rows).toHaveLength(12);
  expect(banner.rows[0][0]).toBe('Январь 2027');
  expect(banner.rows[11][0]).toBe('Декабрь 2027');
  year.rows.slice(1).forEach((row, i) => expect(banner.rows[i]).toBe(row));
  expect(year.forCalendarYear(2027)).toBe(banner);
});

test('five weekly curves follow the selected map and signed balance', () => {
  const week = buildWeekOverview(engine, mockPoints, '2026-12-14');
  expect(week.series).toHaveLength(5);
  for (const s of week.series) {
    expect(s.days).toHaveLength(7);
    for (const day of s.days) if (day.factor) expect(day.factor.tone).toBe(day.score > 0 ? 'good' : 'hard');
  }
  expect(buildWeekOverview(engine,{ ...mockPoints, moon: 300 },week.monday).series).not.toEqual(week.series);
});

test('close aspects dominate, weak and mixed days stay distinct', () => {
  const f = (tone: Factor['tone'], weight = 1) => ({ tone, weight }) as Factor;
  const g = f('good'), h = f('hard');
  expect(rateMonthDay([f('good', .79)]).rating).toBe('neutral');
  expect(rateMonthDay([g,h]).rating).toBe('mixed');
  expect(rateMonthDay([g,h,g]).rating).toBe('good');
  expect(rateMonthDay([g,h,h]).rating).toBe('hard');
});

test.each([['2027-02',28],['2028-02',29],['2026-11',30],['2026-12',31]] as const)('all dates in %s', (month, count) => {
  expect(buildCanvasMonthCalendar(engine, mockPoints, month)).toHaveLength(count);
});

test('one structured call per map and month, none on reads and repeat preparation', async () => {
  const read = (prepare = false) => monthCalendar('u','2026-12',prepare);
  const { days } = await read();
  expect(mockModel).not.toHaveBeenCalled();
  const rows = days.map((d,i) => ({ date: d.key, text: 'Тест проверки формата ответа номер ' + i + '.', aspectIds: d.aspects.map(f => f.id) }));
  mockModel.mockResolvedValue({ content: JSON.stringify({ days: rows }) });
  const [first, overlapping] = await Promise.all([read(true), read(true)]);
  expect(first.copy).toEqual(overlapping.copy);
  expect(Object.keys(first.copy!)).toHaveLength(31);
  expect((await read(true)).copy).toEqual(first.copy);
  expect((await read()).copy).toEqual(first.copy);
  expect(mockModel).toHaveBeenCalledTimes(1);
  const input = mockModel.mock.calls[0][0];
  expect(input.singleAttempt).toBe(true);
  expect(JSON.parse(input.input).days.map((d: { date: string }) => d.date)).toEqual(days.map(d => d.key));
  expect(() => validateMonthCopy({ days: rows.slice(1) },days)).toThrow('DATES_INCOMPLETE');
  expect(() => validateMonthCopy({ days: [rows[1], ...rows.slice(1)] },days)).toThrow('DATE_INVALID');
  expect(() => validateMonthCopy({ days: [{ ...rows[0], aspectIds: ['invalid'] }, ...rows.slice(1)] },days)).toThrow('EVIDENCE_INVALID');
  mockHash = 'changed';
  expect((await read()).copy).toBeUndefined();
});

test('a difficult day can describe irritation without losing the whole month', () => {
  const day = buildCanvasMonthCalendar(engine, mockPoints, '2026-12').find(day => day.rating === 'hard')!;
  const text = 'Если приходится повторять просьбу, раздражение заметно сильнее.';
  const raw = { days: [{ date: day.key, text, aspectIds: day.aspects.map(f => f.id) }] };
  expect(validateMonthCopy(raw, [day])[day.key].text).toBe(text);
  expect(() => validateMonthCopy(raw, [{ ...day, rating: 'good' }])).toThrow('TEXT_INVALID');
});

test('other readers wait during a long generation and a failed batch never triggers a request per tap', async () => {
  mockHash = 'inflight';
  mockModel.mockClear();
  const read = (prepare = false) => monthCalendar('u', '2026-12', prepare);
  let stop!: () => void;
  let started!: () => void;
  const running = new Promise<void>(resolve => { started = resolve; });
  mockModel.mockImplementationOnce(() => new Promise(resolve => {
    stop = () => resolve({ content: '{"days":[]}' });
    started();
  }));
  const original = read(true);
  await running;
  expect(await read()).toMatchObject({ pending: true, paused: false });
  expect(await read(true)).toMatchObject({ pending: true, paused: false });
  stop();
  await expect(original).rejects.toThrow('MONTH_COPY_DATES_INCOMPLETE');
  expect(await read()).toMatchObject({ pending: false, paused: true });
  expect(await read(true)).toMatchObject({ pending: false, paused: true });
  expect(mockModel).toHaveBeenCalledTimes(1);
});
