import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { parseNoaa27DayOutlook, parseNoaaKpForecast } from '../lib/spaceWeather';
import {
  TAROT_CARDS,
  TAROT_SPREAD_DEFS,
  buildDayCardProof,
  dayCardTrio,
  dealTarotFan,
  getTarotSpreadDef,
  resolveTarotSpread,
  sha256Hex,
  tarotCardLabel,
} from '../lib/tarot';
import {
  RUNES,
  RUNE_BAG_DETAILS,
  RUNE_BAG_LABEL,
  RUNE_SPREAD_DEFS,
  buildDayRuneProof,
  dayRuneTrio,
  dealRuneBag,
  getRuneSpreadDef,
  resolveRuneSpread,
} from '../lib/runes';
import {
  __resetOpenAILunaBudgetForTest,
  recordOpenAILunaTokens,
  selectOpenAILunaModel,
} from '../lib/openaiLunaBudget';
import { CHINESE_ELEMENT_DETAIL, CHINESE_PROFILES } from '../lib/chineseHoroscope';
import { getPythCellReading, NUM_BDAY_RICH, NUM_DAY_RICH, NUM_PERS_RICH, NUM_SOUL_RICH } from '../lib/numerologyRich';
import { computeNameCompatibility } from '../lib/nameCompatibility';
import { getRuneDayTheme, getTarotDayTheme } from '../lib/oracleThemes';
import { ONE_TIME_PRODUCTS } from '../lib/oneTimeProducts';
import { buildCanvasChapters } from '../lib/canvasApp/natalChapters';
import { buildCanvasPeople, buildCanvasRealData, buildCanvasPurchases } from '../lib/canvasApp/realData';
import type { ChartListItem } from '../services/storageService';
import type { UserProfile } from '../types';
import { normalizeDisplayName } from '../lib/displayName';
import { canvasAvatar, forgetAvatar } from '../lib/avatar';
import { canvasCheckoutSelection } from '../lib/canvasApp/checkoutSelection';
import { buildNatalInterpretation } from '../lib/natalInterpretation';
import { canonicalNatalChart } from './fixtures/canonicalNatalChart';
import { createBirthCitySearch, type BirthCity } from '../services/canvasAccess';

jest.mock('../components/nebo/PeriodViews', () => ({}));

function loadCanvasComponent() {
  const file = path.join(process.cwd(), 'lib', 'canvasApp', 'canvasLogic.js');
  let code = fs.readFileSync(file, 'utf8');
  code = code.replace(/^import .*$/mg, '').replace(/export default Component;?/, 'return Component;');
  class DCLogic {
    props: Record<string, unknown>;
    state: Record<string, unknown> = {};
    constructor(props: Record<string, unknown>) {
      this.props = props || {};
    }
    setState(p: unknown) {
      Object.assign(this.state, typeof p === 'function' ? (p as (s: unknown) => unknown)(this.state) : p);
    }
    toast() {}
  }
  return new Function(
    'DCLogic', 'TAROT_CARDS', 'TAROT_DECK_LABEL', 'TAROT_DECK_DETAILS', 'TAROT_EXAMPLE',
    'TAROT_SPREAD_DEFS', 'buildDayCardProof', 'dealTarotFan', 'getTarotSpreadDef', 'resolveTarotSpread', 'sha256Hex', 'tarotCardLabel',
    'RUNE_BAG_LABEL', 'RUNE_BAG_DETAILS', 'RUNE_SPREAD_DEFS', 'buildDayRuneProof', 'dayRuneTrio', 'dealRuneBag', 'getRuneSpreadDef', 'resolveRuneSpread',
    'CHINESE_PROFILES', 'CHINESE_ELEMENT_DETAIL',
    'getPythCellReading', 'NUM_BDAY_RICH', 'NUM_DAY_RICH', 'NUM_PERS_RICH', 'NUM_SOUL_RICH',
    'computeNameCompatibility', 'shareNeboCard', 'getRuneDayTheme', 'getTarotDayTheme',
    'window', 'document', 'localStorage', 'navigator',
    code,
  )(
    DCLogic,
    TAROT_CARDS,
    'Колода Уэйта - Смит',
    '78 карт',
    { question: 'Q', texts: ['a', 'b', 'c'], meaning: 'm', advice: 'adv' },
    TAROT_SPREAD_DEFS,
    buildDayCardProof,
    dealTarotFan,
    getTarotSpreadDef,
    resolveTarotSpread,
    sha256Hex,
    tarotCardLabel,
    RUNE_BAG_LABEL,
    RUNE_BAG_DETAILS,
    RUNE_SPREAD_DEFS,
    buildDayRuneProof,
    dayRuneTrio,
    dealRuneBag,
    getRuneSpreadDef,
    resolveRuneSpread,
    CHINESE_PROFILES,
    CHINESE_ELEMENT_DETAIL,
    getPythCellReading,
    NUM_BDAY_RICH,
    NUM_DAY_RICH,
    NUM_PERS_RICH,
    NUM_SOUL_RICH,
    computeNameCompatibility,
    async () => 'shared',
    getRuneDayTheme,
    getTarotDayTheme,
    { innerWidth: 390, innerHeight: 844, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false }), location: { href: 'https://localhost/', search: '', pathname: '/' } },
    { createElement() { return { style: {} }; } },
    { getItem() { return null; }, setItem() {} },
    { userAgent: 'Android' },
  );
}

describe('CanvasApp real-account render smoke', () => {
  test('avatar survives restart, sign-out and switch, photo upload cannot overwrite a later choice', async () => {
    const Component = loadCanvasComponent();
    const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
    const memory: Record<string, string> = {};
    const storage = {
      getItem: (key: string) => memory[key] ?? null,
      setItem: (key: string, value: string) => { memory[key] = value; },
      removeItem: (key: string) => { delete memory[key]; },
    };
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage });
    const mount = (id: string) => new Component({
      account: 'free', start: 'profile', accountId: id, avatarStore: canvasAvatar(id, false),
      real: buildCanvasRealData({ id, name: 'Ира' } as UserProfile, null, 'ru'),
    });
    try {
      const first = mount('-802');
      first.renderVals().ava.cats[0].go();
      first.renderVals().ava.list[7].go();
      first.renderVals().ava.colors[5].go();
      const cat = first.renderVals().chip;
      expect(cat.hasAva).toBe(true);
      expect(mount('-802').renderVals().chip).toMatchObject({ ava: cat.ava, avatarBg: '#CBEDF7' });
      const second = mount('206');
      expect(second.renderVals().chip.hasAva).toBe(false);
      second.renderVals().ava.cats[1].go();
      second.renderVals().ava.list[1].go();
      expect(mount('206').state.ava).toBe(37);
      expect(mount('-802').state.ava).toBe(8);
      expect(canvasAvatar('-802', true)).toBeUndefined();
      const photo = 'data:image/jpeg;base64,QUJD';
      first.props.avatarStore.photoToAvatar = async () => photo;
      const upload = () => first.renderVals().ava.upload({ target: { files: [{}] } });
      await upload();
      expect(mount('-802').renderVals().chip.ava).toBe(photo);
      const older = upload();
      first.renderVals().ava.list[1].go();
      await older;
      expect(mount('-802').state).toMatchObject({ ava: 2, avaCustom: '', avaBg: 5 });
      forgetAvatar('-802');
      expect(mount('-802').renderVals().chip.hasAva).toBe(false);
      expect(mount('206').state.ava).toBe(37);
    } finally {
      if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
      else Reflect.deleteProperty(globalThis, 'localStorage');
    }
  });

  test('a valid season appears after reopening purchases without granting the full year', () => {
    const Component = loadCanvasComponent();
    const profile = { id: '-802', name: 'Ира' } as UserProfile;
    for (const active of [true,false]) {
      const seasonAheadUntil = new Date(Date.now() + (active ? 1 : -1) * 86400000).toISOString();
      const purchases = buildCanvasPurchases(profile, {seasonAheadUntil,spreadCredits:0,esoUntil:null,giftCodes:[]}, 'ru');
      const real = { ...buildCanvasRealData(profile, null, 'ru'), purchases, seasonAheadUntil };
      const app = new Component({ account:'free', start:'year', real });
      expect(app.renderVals().year).toMatchObject({owned:false,remaining:active ? 9 : 10});
      expect(purchases.some(row=>row[1]==='Сезон вперёд')).toBe(active);
    }
  });

  test('checkout routes selected tariffs, shop cards and gifts by selection, including translated labels', async () => {
    const Component = loadCanvasComponent();
    const buy = jest.fn();
    const app = new Component({ account: 'free', start: 'shop', buy });
    const vals = () => app.renderVals();
    const check = async (id: string) => {
      await Promise.resolve();
      expect(buy).toHaveBeenCalledTimes(1);
      const [kind, , , target] = buy.mock.calls[0];
      const { product, planLabel } = canvasCheckoutSelection(kind, target);
      expect(product || planLabel).toBe(id);
      buy.mockClear();
    };
    for (const [i, id] of ['premium_month', 'premium_quarter', 'premium_year'].entries()) {
      vals().plans[i].pick();
      await vals().buyPlus();
      await check(id);
    }
    for (const [i, id] of ['gift_plus_1m', 'gift_plus_3m', 'gift_plus_12m'].entries()) {
      vals().fr.gifts[i].pick();
      vals().fr.buyGift();
      expect(app.state).toMatchObject({screen:'gift', giftPlan:['m','q','y'][i]});
      vals().gift.plans[i].pick();
      await vals().gift.pay();
      await check(id);
    }
    const items = vals().shop.items.filter((item: {isItem:boolean}) => item.isItem);
    const open = (title: RegExp) => {
      app.setState({ screen: 'shop', popup: null });
      const card = items.find((item: { title: string }) => title.test(item.title));
      expect(card).toBeDefined();
      card.go();
    };
    open(/Пакеты вопросов/);
    expect(app.state.packSel).toBe('p3');
    for (const [i, id] of ['astro_unlimited_7d', 'astro_unlimited_30d', 'questions_10', 'questions_3'].entries()) {
      open(/Пакеты вопросов/);
      vals().pop.options[i].pick();
      await vals().pop.buttons[0].go();
      await check(id);
    }
    for (const [i,id] of ['tips_199', 'tips_597', 'tips_995'].entries()) {
      open(/Поддержать/);
      vals().pop.options[i].pick();
      await vals().pop.buttons[0].go();
      await check(id);
    }
    for (const [name, id, index] of [
      [/Натальная карта/, 'natal_full', 1], [/Сезон/, 'season_ahead', 0], [/Год вперёд/, 'year_ahead', 0],
      [/расклада/, 'spread_3', 0], [/пары|совместимость/i, 'person_reading', 1], [/Постер/, 'poster_sky', 0],
    ] as const) {
      open(name);
      await vals().pop.buttons[index].go();
      await check(id);
    }
    expect(canvasCheckoutSelection('gift', {giftPlan:'bad'}).product).toBeUndefined();
    expect(canvasCheckoutSelection('plus', {plan:'toString'}).planLabel).toBeUndefined();
  });

  test('checkout shows progress, suppresses repeat taps and preserves a real failure instead of dismissing it', async () => {
    const Component = loadCanvasComponent();
    let finish!: () => void;
    const buy = jest.fn(() => new Promise<void>(resolve => { finish = resolve; }));
    const restorePurchases = jest.fn();
    const app = new Component({ start: 'plus', account: 'free', buy, restorePurchases });
    const pending = app.renderVals().buyPlus();
    app.renderVals().buyPlus();
    expect(buy).toHaveBeenCalledTimes(1);
    expect(app.renderVals().pop.title).toContain('Открываем оплату');
    app.setState({ popup: 'checkoutIssue', checkoutIssue: 'Запрос отклонён' });
    finish();
    await pending;
    expect(app.renderVals().pop.text).toBe('Запрос отклонён');
    app.renderVals().pop.buttons[0].go();
    expect(restorePurchases).toHaveBeenCalledWith(app);
    expect(app.state.account).toBe('free');
    const guest = new Component({ start: 'shop', guestCheckout: true });
    guest.setState({popup:'redeem'});
    guest.renderVals().pop.buttons[0].go();
    expect(guest.state).toMatchObject({ popup:'signin', purchaseAfterSignIn: {screen:'shop',popup:'redeem'} });
  });
  test('birth city input ignores late results, stale taps and edits after a selection', async () => {
    jest.useFakeTimers();
    const pending = new Map<string, (response: Response) => void>();
    // Deliberately finish requests even after cancellation, as a slow WebView can.
    const fetchCity = jest.spyOn(globalThis, 'fetch').mockImplementation((url) =>
      new Promise<Response>((resolve) => pending.set(new URL(String(url)).searchParams.get('name')!, resolve)));
    const search = createBirthCitySearch();
    const enter = jest.fn();
    const Component = loadCanvasComponent();
    const app = new Component({ start: 'entry', account: 'guest', access: {
      cities: (text: string) => search.search(text, (entCities: BirthCity[]) => app.setState({ entCities })),
      cancelCitySearch: search.cancel, enter,
    } });
    const field = () => app.renderVals().entry;
    const type = (value: string) => field().cityIn({ target: { value } });
    const answer = async (q: string, results: unknown[]) => {
      pending.get(q)!(Response.json({ results }));
      await jest.advanceTimersByTimeAsync(0);
    };
    const moscow = { name: 'Москва', country: 'Россия', latitude: 55.75, longitude: 37.62 };
    const kazan = { name: 'Казань', country: 'Россия', latitude: 55.79, longitude: 49.12 };
    try {
      type('Мос');
      await jest.advanceTimersByTimeAsync(300);
      type('Каз');
      expect(fetchCity.mock.calls[0][1]?.signal?.aborted).toBe(true);
      await jest.advanceTimersByTimeAsync(300);
      await answer('Каз', [kazan]);
      await answer('Мос', [moscow]);
      expect(field().cities).toEqual([{ label: 'Казань, Россия', pick: expect.any(Function) }]);
      const staleRow = field().cities[0];
      type('Сов');
      await jest.advanceTimersByTimeAsync(300);
      type('Советск');
      expect(field().hasCities).toBe(false);
      staleRow.pick();
      expect(field().cityVal).toBe('Советск');
      await jest.advanceTimersByTimeAsync(300);
      await answer('Советск', [
        { name: 'Советск', country: 'Россия', latitude: null, longitude: null },
        { name: 'Советск', admin1: 'Кировская область', country: 'Россия', latitude: 57.58, longitude: 48.96, timezone: 'Europe/Kirov' },
        { name: 'Советск', admin1: 'Калининградская область', country: 'Россия', latitude: 55.08, longitude: 21.88, timezone: 'Europe/Kaliningrad' },
      ]);
      field().cities[1].pick();
      await answer('Сов', [{ name: 'Советский', latitude: 61.36, longitude: 63.58 }]);
      expect(field().hasCities).toBe(false);
      app.renderVals().enter();
      const label = 'Советск, Калининградская область, Россия';
      expect(enter.mock.calls[0][0]).toMatchObject({ city: label, pick: {
        label, name: 'Советск', lat: 55.08, lon: 21.88, timezone: 'Europe/Kaliningrad',
      } });
      type('Москва');
      app.renderVals().enter();
      expect(enter.mock.calls[1][0]).toMatchObject({ city: 'Москва', pick: null });
      await jest.advanceTimersByTimeAsync(300);
      type('');
      await answer('Москва', [moscow]);
      expect(field().cityVal).toBe('');
      expect(field().hasCities).toBe(false);
    } finally {
      search.cancel();
      fetchCity.mockRestore();
      jest.useRealTimers();
    }
  });

  test('VK after Yandex: home, saved people and compatibility use the current chart keys, even without calculations', () => {
    const Component = loadCanvasComponent();
    const me = { id: '-802', name: 'Ватер', birthDate: '2000-02-02', isSetup: true } as UserProfile;
    const saved = (id: number, name: string) => ({
      id, user_id: me.id, subject_type: 'saved_person', is_primary: false, name,
      birth_date: '1997-08-03', chart_data: null,
    } as unknown as ChartListItem);
    const real = { ...buildCanvasRealData(me, null, 'ru'), people: buildCanvasPeople([
      saved(101, 'Соня'), saved(509, 'Игорь'), { ...saved(301, 'Старая'), archived_at: '2025-01-01' },
    ], 'ru') };
    const pairPreview = jest.fn().mockReturnValue({ status: 'loading' });
    const app = new Component({ start: 'today', vr: 'navN4', homeNov: 'true', real, account: 'free', pairPreview });
    expect(app.renderVals().chip.fullName).toBe('Ватер');
    app.setState({ screen: 'pair', navHub: null, pairA: 'me', pairB: null, pairPick: 'B' });
    const list = app.renderVals().pPick.rows;
    expect(list.map((row: { name: string }) => row.name)).toEqual(['Соня', 'Игорь']);
    expect(list[0].letter).toBe('С');
    expect(list[0].meta).not.toContain('undefined');
    list[0].pick();
    expect(app.state.pairB).toBe('chart101');
    const selected = app.renderVals();
    expect(selected.pairSlotA.name).toBe('Ватер');
    expect(selected.pairSlotB.name).toBe('Соня');
    expect(selected.pairSlotB.hasBadge).toBe(false);
    selected.pairSlotA.pick();
    app.renderVals().pPick.rows.find((row: { name: string }) => row.name === 'Игорь').pick();
    app.renderVals().pairInfo.go();
    expect(app.renderVals().cres.names).toBe('Игорь и Соня');
    expect(pairPreview).toHaveBeenCalledWith('chart509', 'chart101', expect.any(String));
    pairPreview.mockClear();
    app.props.real = { ...real, people: [] };
    app.setState({ screen: 'pairResult', chartOf: 'chart101' });
    const stale = app.renderVals();
    expect(stale.show.pair).toBe(true);
    expect(stale.who.name).toBe('Ватер');
    expect(stale.pairSlotB.empty).toBe(true);
    expect(pairPreview).not.toHaveBeenCalled();
  });

  test('saved card opens without a demo chapter when its calculation is incomplete or birth time is unknown', () => {
    const Component = loadCanvasComponent();
    const profile = { id: '531', name: 'Элина', birthDate: '2000-02-02' } as UserProfile;
    const incomplete = { schemaVersion: 'natal-chart-data-v2', positions: {}, birth: {} };
    const unknownTime = canonicalNatalChart({ time: { mode: 'unknown', localTime: null,
      uncertaintyMinutes: null, rangeStart: null, rangeEnd: null } });
    for (const chart of [null, incomplete, canonicalNatalChart(), unknownTime]) {
      const real = { ...buildCanvasRealData(profile, chart as never, 'ru'), people: buildCanvasPeople([{
        id: 304, user_id: '531', name: 'Виктор', birth_date: '1997-08-03', subject_type: 'saved_person', chart_data: chart,
      } as unknown as ChartListItem], 'ru') };
      const app = new Component({ account: 'free', real, start: 'myCharts' });
      expect(app.renderVals().charts.rows[1].name).toBe('Виктор');
      app.setState({ screen: 'mine', chartOf: 'chart304', seg: 'natal' });
      const mine = app.renderVals();
      expect(mine.who.name).toBe('Виктор');
      expect(mine.chapterPage.paras).toEqual([]);
      expect(mine.who.chartMissing === true).toBe(!chart || chart === incomplete);
      mine.openBuyChart();
      const details = app.renderVals().pop;
      expect(details.buttons.map((b: {label:string}) => b.label).join(' ')).not.toContain('49 ₽');
      details.buttons[0].go();
      expect(app.state.screen).toBe('plus');
    }
  });

  test('renders all main tabs and screens with a real logged-in account (empty friends) without throwing', () => {
    const Component = loadCanvasComponent();

    const realVariants = [
      {
        account: 'plus',
        me: { name: 'Михаил', sign: 'Рыбы', sub: '6 марта 1989', nat: [], big3: [['', ''], ['', ''], ['', '']], highlights: [], chartMissing: false },
        today: { dateLine: '2 декабря', dayTitle: 'День азарта', horoText: 'Тест', yes: ['Сделать важное'], no: ['Не спорить'] },
        feed: [{ id: 'nebo-news-0001', publishedAt: '2026-12-01T09:00:00+03:00', dateKey: '2026-12-01', timeMsk: '09:00', category: 'Сезон', title: 'С первым днём зимы!', body: 'Текст новости для проверки', imageUrl: 'https://api.tvoi-goroskop.ru/assets/nebo-feed/nebo-news-0001.webp', emoji: null, kind: 'event' }],
        people: [], purchases: [], friends: [],
        oracle: { needsPayment: () => false },
      },
      {
        account: 'free',
        me: { name: 'Михаил', sign: 'Рыбы', sub: '6 марта 1989', nat: [['sun', 345, 'Солнце', 'Рыбы', '15°']], chartMissing: false },
        today: { dateLine: '2 декабря' },
        feed: [], people: [], purchases: [], friends: [],
        oracle: { needsPayment: () => false },
      },
      null,
    ];

    for (const real of realVariants) {
      const account = real?.account ?? 'plus';
      for (const nextPage of ['home', 'astro', 'people', 'more']) {
        const inst = new Component({ start: 'today', account, vr: 'navN4', homeNov: 'true', forecastCover: 'photo', natalStyle: 'b', layout: 'f', nextPage, real });
        const vals = inst.renderVals();
        expect(vals.show.app).toBe(true);
      }
      for (const scr of ['today', 'mine', 'pair', 'shop', 'plus', 'friends', 'moon', 'rest', 'tests', 'year', 'profile', 'purchases']) {
        const inst = new Component({ start: scr, account, vr: 'navN4', homeNov: 'true', forecastCover: 'photo', natalStyle: 'b', layout: 'f', nextPage: 'home', real });
        inst.state.screen = scr;
        const vals = inst.renderVals();
        expect(vals).toBeTruthy();
      }
    }
  });

  test('only exposes the real Google action when the Canvas sign-in capability is ready', () => {
    const Component = loadCanvasComponent();
    const access = { provider: jest.fn(), guest: jest.fn(), skip: jest.fn() };
    const realAuth = new Component({ start: 'auth', account: 'guest', access });
    expect(realAuth.renderVals().googleSignIn).toBeNull();
    realAuth.setState({ googleSignInAvailable: true });
    const auth = realAuth.renderVals().googleSignIn;
    expect(auth.label).toBe('Войти с Google');
    auth.onClick();
    expect(access.provider).toHaveBeenCalledWith('google', realAuth);
    realAuth.setState({ googleSignInBusy: true });
    expect(realAuth.renderVals().googleSignIn).toMatchObject({ disabled: true, busy: true });
    const guestSignIn = jest.fn();
    const guest = new Component({ start: 'profile', account: 'guest', signIn: guestSignIn });
    expect(guest.renderVals().googleSignIn).toBeNull();
    guest.setState({ googleSignInAvailable: true });
    guest.renderVals().googleSignIn.onClick();
    expect(guestSignIn).toHaveBeenCalledWith('google', guest);
  });

  test('calendar buttons follow the chosen home button and banners open the correct periods', () => {
    const Component = loadCanvasComponent();
    const inst = new Component({ start: 'today', account: 'plus', vr: 'navN4', homeNov: 'true',
      forecastCover: 'photo', nextPage: 'home', localCalendar: true });
    const backgrounds = new Set<string>();
    for (const style of ['night', 'flow', 'ink', 'ultra', 'violet', 'gold', 'tint', 'light']) {
      inst.state.btnStyle = style;
      const view = inst.renderVals();
      expect(view.personalPeriods.ctaTheme).toBe(view.ctaTheme);
      backgrounds.add(view.ctaTheme.cta);
    }
    expect(backgrounds.size).toBe(8);
    for (const target of ['week', 'month']) {
      inst.renderVals().homeBanner.navigate(target);
      expect(inst.state).toMatchObject({ screen: 'today', period: target });
    }
  });

  test.each([
    ['plus', false, 12], ['free', false, 2], ['free', true, 12],
  ] as const)('the banner uses the existing year screen and rights for %s / purchase %s', (account, yearAhead, count) => {
    const Component = loadCanvasComponent();
    const monthRows = (start: string) => Array.from({ length: 12 }, (_, i) =>
      [start + ' ' + (i + 1), 'Заголовок', 'Описание', 'good']);
    const forCalendarYear = jest.fn(() => ({ rows: monthRows('2027'), best: [['Дела', 'март']] }));
    const inst = new Component({ start: 'today', account, vr: 'navN4', homeNov: 'true', nextPage: 'home',
      real: { account, yearAhead, me: { name: 'Михаил', nat: [], chartMissing: false }, people: [], purchases: [], friends: [],
        year: { rows: monthRows('Каталог'), best: [], forCalendarYear } } });
    inst.renderVals().homeBanner.navigate('year2027');
    const view = inst.renderVals();
    expect(view.show.year).toBe(true);
    expect(forCalendarYear).toHaveBeenCalledWith(2027);
    expect(view.year.visibleRows).toHaveLength(count);
    expect(view.year.visibleRows[0].month).toBe('2027 1');
    expect(view.year.best[0]).toMatchObject({ k: 'Работа и дела', v: 'март' });
    expect(view.year.locked).toBe(count === 2);
    inst.nextBack();
    expect(inst.state.screen).toBe('today');
    inst.renderVals().yearCard.open();
    expect(inst.renderVals().year.visibleRows[0].month).toBe('Каталог 1');
  });

  test('uses real current Moscow date for cover badge, fills daily yes/no, and publishes feed comments through the server', async () => {
    const Component = loadCanvasComponent();
    const shared: Array<{ title: string; text: string }> = [];
    const real = {
      account: 'plus',
      me: { name: 'Михаил', sign: 'Рыбы', sub: '6 марта 1989', nat: [], chartMissing: false },
      today: {
        dateLine: 'Среда, 2 декабря',
        dayTitle: 'День тихих решений',
        horoText: 'Первый абзац.\n\nВторой абзац.',
        yes: ['Закончить важное дело', 'Прогуляться вечером'],
        no: ['Спорить в чатах'],
      },
      feed: [
        {
          id: 'nebo-news-0001',
          publishedAt: '2026-12-01T09:00:00+03:00',
          dateKey: '2026-12-01',
          timeMsk: '09:00',
          category: 'Сезон',
          title: 'С первым днём зимы!',
          body: 'Зима началась мягко и красиво.',
          imageUrl: 'https://api.tvoi-goroskop.ru/assets/nebo-feed/nebo-news-0001.webp',
          emoji: null,
          kind: 'event',
        },
      ],
      people: [], purchases: [], friends: [],
      oracle: { needsPayment: () => false },
    };

    const inst = new Component({
      start: 'today', account: 'plus', vr: 'navN4', homeNov: 'true',
      forecastCover: 'photo', natalStyle: 'b', layout: 'f', nextPage: 'home',
      real,
      sharePost: (payload: { title: string; text: string }) => { shared.push(payload); },
      canCommentOnFeed: true,
      feedCommunity: {
        loadComments: async () => ({ comments: [{ id: 'existing', name: 'Редакция', text: 'Первый комментарий' }], total: 1 }),
        publishComment: async (postId: string, text: string) => {
          expect(postId).toBe('nebo-news-0001');
          return { id: 'new', name: 'С сервера', text };
        },
      },
    });
    const vals = inst.renderVals();

    const mskNow = new Date(Date.now() + 3 * 3600000);
    const expectedDay = String(mskNow.getUTCDate());
    const expectedMonths = ['ЯНВ','ФЕВ','МАР','АПР','МАЙ','ИЮН','ИЮЛ','АВГ','СЕН','ОКТ','НОЯ','ДЕК'];
    expect(vals.n.coverDay).toBe(expectedDay);
    expect(vals.n.coverMonth).toBe(expectedMonths[mskNow.getUTCMonth()]);

    expect(vals.n.dayPreview.yes).toEqual(['Закончить важное дело', 'Прогуляться вечером']);
    expect(vals.n.dayPreview.no).toEqual(['Спорить в чатах']);

    const post = vals.n.h28Posts[0];
    expect(post).not.toHaveProperty('viewsLabel');
    expect(fs.readFileSync(path.join(process.cwd(), 'lib', 'canvasApp', 'template.json'), 'utf8')).not.toContain('h28-post-views');
    expect(post.commentCount).toBe('');
    post.toggleComments();
    await Promise.resolve();
    expect(inst.renderVals().n.h28Posts[0].comments[0].id).toBe('existing');
    expect(post.metaShort).toContain('09:00');
    post.share();
    expect(shared.length).toBe(1);
    expect(shared[0].text).toContain('NEBO');

    // No demo people (dariya/nika/mark) leak into real user's charts
    expect(vals.n.whoRows.length).toBe(1);
    expect(vals.n.whoRows[0].name).toBe('Михаил');
    expect(vals.n.cataloguePeople.length).toBe(0);
    expect(vals.n.moonGlowMode).toMatch(/^(warm|amber|blood|silver)$/);
    expect(vals.n.skyEventTitle).toBeTruthy();
    expect(vals.t.cardKeyword).toBeTruthy();
    expect(vals.t.cardAdvice).toBeTruthy();

    post.onDraft({ target: { value: 'Отличная новость!' } });
    const vals2 = inst.renderVals();
    await vals2.n.h28Posts[0].send();
    const vals3 = inst.renderVals();
    expect(vals3.n.h28Posts[0].comments.some((c: { text: string }) => c.text === 'Отличная новость!')).toBe(true);
    expect(vals3.n.h28Posts[0].comments.at(-1).name).toBe('С сервера');
    expect(vals3.n.h28Posts[0].commentCount).toBe(2);
    expect(vals3.n.h28Posts[0].feedback).toBe('');
  });

  test('parses NOAA SWPC live forecast JSON (both object and legacy array formats) and 27-day outlook text', () => {
    const hourlyLegacy = parseNoaaKpForecast([
      ['time_tag', 'kp', 'observed', 'noaa_scale'],
      ['2026-12-02 00:00:00', '2.33', 'observed', null],
      ['2026-12-02 03:00:00', '4.67', 'predicted', null],
    ]);
    expect(hourlyLegacy).toEqual([
      ['2026-12-02T00:00:00', 2.33, 'observed'],
      ['2026-12-02T03:00:00', 4.67, 'predicted'],
    ]);

    const hourlyObjects = parseNoaaKpForecast([
      { time_tag: '2026-12-03T00:00:00', kp: 1.67, observed: 'observed', noaa_scale: null },
      { time_tag: '2026-12-03T03:00:00', kp: 5.33, observed: 'predicted', noaa_scale: 'G1' },
    ]);
    expect(hourlyObjects).toEqual([
      ['2026-12-03T00:00:00', 1.67, 'observed'],
      ['2026-12-03T03:00:00', 5.33, 'predicted'],
    ]);

    const weekly = parseNoaa27DayOutlook([
      ':Product: 27-day Space Weather Outlook Table',
      '2026 Dec 02     155          10          3',
      '2026 Dec 03     160          18          5',
    ].join('\n'));
    expect(weekly).toEqual([
      ['2026-12-02', 3],
      ['2026-12-03', 5],
    ]);
  });

  test('never sticks Home tab badge at 2 in real mode and removes Chinese element backdrop and legacy bitmap glyphs', () => {
    const Component = loadCanvasComponent();
    const realEmptyFeed = {
      account: 'plus',
      me: { name: 'Михаил', sign: 'Рыбы', sub: '6 марта 1989', nat: [], chartMissing: false },
      today: { dateLine: '3 декабря' },
      feed: [], people: [], purchases: [], friends: [],
      oracle: { needsPayment: () => false },
    };
    const instAstro = new Component({
      start: 'today', account: 'plus', vr: 'navN4', homeNov: 'true',
      forecastCover: 'photo', natalStyle: 'b', layout: 'f', nextPage: 'astro',
      real: realEmptyFeed,
    });
    const valsEmpty = instAstro.renderVals();
    expect(valsEmpty.tabs[0].badge).toBe(false);
    expect(valsEmpty.tabs[0].badgeN).toBe(0);

    const realWithFeed = {
      ...realEmptyFeed,
      feed: [
        { id: 'nebo-news-0003', publishedAt: '2026-12-03T09:00:00+03:00', dateKey: '2026-12-03', timeMsk: '09:00', category: 'Небо', title: 'Пост', body: 'Текст', imageUrl: null, emoji: null, kind: 'editorial' },
      ],
    };
    const instHome = new Component({
      start: 'today', account: 'plus', vr: 'navN4', homeNov: 'true',
      forecastCover: 'photo', natalStyle: 'b', layout: 'f', nextPage: 'home',
      real: realWithFeed,
    });
    // Active Home tab does not show a red badge on itself
    const valsHome = instHome.renderVals();
    expect(valsHome.tabs[0].badge).toBe(false);
    // Opening the post marks it read and clears unread count completely
    valsHome.n.h28Posts[0].open();
    const valsAfterRead = instHome.renderVals();
    expect(valsAfterRead.tabs[0].badgeN).toBe(0);

    const tplRaw = fs.readFileSync(path.join(process.cwd(), 'lib', 'canvasApp', 'template.json'), 'utf8');
    expect(tplRaw).not.toContain('cn-detail-element');
    expect(tplRaw).not.toContain('nebo-glyph-friend');
    expect(tplRaw).not.toContain('nebo-glyph-plus');

    // Premium banner and Мои покупки open two distinct screens
    const instMore = new Component({
      start: 'today', account: 'plus', vr: 'navN4', homeNov: 'true',
      forecastCover: 'photo', natalStyle: 'b', layout: 'f', nextPage: 'more',
      real: realEmptyFeed,
    });
    const valsMore = instMore.renderVals();
    valsMore.n.openSubscription();
    expect(instMore.renderVals().show.plus).toBe(true);
    instMore.setState({ navHub: 'hubNMore', screen: 'today' });
    const purRow = instMore.renderVals().n.g.moreRows.find((r: { title: string }) => r.title === 'Мои покупки');
    expect(purRow).toBeTruthy();
    purRow.go();
    expect(instMore.renderVals().show.purchases).toBe(true);
    expect(instMore.renderVals().show.plus).toBe(false);

    // No wedding-ring icon paths and no hardcoded November dates in zodiac horoscopes
    const valsSign = instMore.renderVals();
    expect(valsSign.ic.people).not.toContain('a5.5 5.5');
    expect(valsSign.ic.rings2).not.toContain('a5 5');
    expect(valsSign.signPer.label).not.toContain('18 ноября');
    expect(valsSign.signPer.label).not.toContain('19 ноября');
  });

  test('all 78 Tarot cards have complete NEBO-voice texts and matching bundled WebP artwork', () => {
    expect(TAROT_CARDS.length).toBe(78);
    const slugs = new Set<string>();
    const tarotDir = path.join(process.cwd(), 'public', 'assets', 'tarot');
    for (const card of TAROT_CARDS) {
      expect(slugs.has(card.slug)).toBe(false);
      slugs.add(card.slug);
      expect(fs.existsSync(path.join(tarotDir, `${card.slug}.webp`))).toBe(true);
      expect(card.name.trim().length).toBeGreaterThanOrEqual(3);
      const bannedCliches = /зависш|хвост|задач|20 минут|15 минут|полчаса|хотя бы час|без телефон|сбавить темп|замедлить|\u2014/i;
      for (const field of [card.keyword, card.day, card.past, card.now, card.next, card.advice]) {
        expect(typeof field).toBe('string');
        expect(field.trim().length).toBeGreaterThan(8);
        expect(field).not.toMatch(bannedCliches);
      }
      expect(card.day).not.toMatch(/На карте человек|На \S+ (жезлов|кубков|мечей|пентаклей)/i);
    }
    for (const rune of RUNES) {
      const bannedRuneCliches = /зависш|хвост|задач|20 минут|15 минут|полчаса|хотя бы час|без телефон|сбавить темп|замедлить|\u2014/i;
      for (const field of [rune.keyword, rune.day, rune.past, rune.now, rune.next, rune.advice]) {
        expect(field).not.toMatch(bannedRuneCliches);
      }
    }
    expect(fs.existsSync(path.join(tarotDir, 'back.webp'))).toBe(true);

    // Fair 3-card daily draw: 3 distinct cards from 78, each slot reveals its own card
    const trio = dayCardTrio('user-42', '2026-12-03');
    expect(new Set(trio.map((c) => c.slug)).size).toBe(3);
    const Component = loadCanvasComponent();
    const inst = new Component({
      start: 'today',
      account: 'free',
      vr: 'navN4',
      homeNov: 'true',
      real: {
        account: 'free',
        me: { name: 'Гость', letter: 'Г', sign: 11, signLabel: 'Рыбы' },
        dayCard: {
          ...trio[1],
          short: trio[1].name,
          meaning: trio[1].day,
          img: `/assets/tarot/${trio[1].slug}.webp`,
          choices: trio.map((c) => ({ name: c.name, short: c.name, keyword: c.keyword, meaning: c.day, advice: c.advice, img: `/assets/tarot/${c.slug}.webp` })),
        },
        friends: [],
        purchases: [],
        feed: [],
      },
    });
    const drawnNames = [0, 1, 2].map((pick) => {
      inst.setState({ card: 2, cardPick: pick });
      return inst.renderVals().t.cardName;
    });
    expect(new Set(drawnNames).size).toBe(3);
    expect(inst.renderVals().tarotHub.deckDraw).not.toContain('одну и ту же');
    expect(inst.renderVals().tarotHub.deckDraw).toContain('Астролога-Таролога NEBO');
    expect(inst.renderVals().tarotHub.deckDraw).toContain('SHA-256');

    // FIPS 180-4 SHA-256 vector + UTF-8 Russian proof matches Node crypto identically
    expect(sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    const proof = buildDayCardProof(trio.map((c) => ({ name: c.name })), '2026-12-03', 'user-42');
    const nodeHash = crypto.createHash('sha256').update(proof.payload, 'utf8').digest('hex');
    expect(proof.hash).toBe(nodeHash);
    expect(inst.renderVals().card.proof.verified).toBe(true);
    expect(inst.renderVals().card.proof.cards.length).toBe(3);

    // Zero em-dashes (\u2014) anywhere in app UI or tarot texts
    for (const rel of [
      ['lib', 'canvasApp', 'canvasLogic.js'],
      ['lib', 'canvasApp', 'template.json'],
      ['lib', 'tarot.ts'],
      ['lib', 'tarotMinorArcana.ts'],
      ['components', 'canvasApp', 'CanvasApp.tsx'],
    ]) {
      const content = fs.readFileSync(path.join(process.cwd(), ...rel), 'utf8');
      expect(content).not.toContain('\u2014');
    }
  });

  test('browse-without-chart mode opens signs/tarot/runes/sign-compatibility freely and gates personal chart actions, with Zodiac Signs next to Tarot under Natal', () => {
    const Component = loadCanvasComponent();
    const setupCalls: string[] = [];
    const browseReal = {
      account: 'free',
      signIdx: 11,
      me: { name: 'Гость', letter: 'Г', sign: 11, signLabel: 'Рыбы' },
      today: { dateLine: 'Четверг, 3 декабря' },
      friends: [],
      purchases: [],
      feed: [],
    };
    const inst = new Component({
      start: 'today',
      account: 'guest',
      vr: 'navN4',
      homeNov: 'true',
      forecastCover: 'photo',
      natalStyle: 'b',
      layout: 'f',
      nextPage: 'home',
      noChart: true,
      pairMode: 'sign',
      requestSetup: (reason: string) => setupCalls.push(reason),
      real: browseReal,
    });

    const homeVals = inst.renderVals();
    expect(homeVals.n.h28Button).toBe('Указать дату рождения');
    expect(homeVals.n.dayPreview.title).toBe('Личный гороскоп по твоей карте');

    // Freely browsable screens without birth data
    for (const patch of [
      { screen: 'signs', signsMode: 'zodiac' },
      { screen: 'tarot' },
      { screen: 'mine', seg: 'runes' },
      { screen: 'pair' },
      { screen: 'pairResult' },
      { screen: 'moon' },
      { screen: 'rest' },
      { screen: 'tests' },
    ]) {
      inst.setState(patch);
      expect(inst.renderVals()).toBeTruthy();
    }
    expect(setupCalls).toEqual([]);

    // Chart/account-only actions invoke requestSetup instead of opening empty screens
    inst.renderVals().n.h28Toggle();
    inst.setState({ screen: 'mine', seg: 'natal' });
    inst.setState({ screen: 'mine', seg: 'matrix' });
    inst.setState({ pairMode: 'date' });
    inst.setState({ screen: 'year' });
    expect(setupCalls.length).toBe(5);

    // Zodiac Signs sits directly next to Tarot under Natal Chart in template.json
    const tpl = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'lib', 'canvasApp', 'template.json'), 'utf8'));
    const findNode = (node: unknown): unknown[] | null => {
      if (!Array.isArray(node)) return null;
      if (typeof node[0] === 'string') {
        if ((node[1] as { class?: string } | undefined)?.class?.includes('g-astro')) return node;
        for (const c of (Array.isArray(node[2]) ? node[2] : [])) {
          const hit = findNode(c);
          if (hit) return hit;
        }
      } else {
        for (const c of node) {
          const hit = findNode(c);
          if (hit) return hit;
        }
      }
      return null;
    };
    const gastro = findNode(tpl) as unknown[];
    const sec4 = (gastro[2] as unknown[])[4] as unknown[];
    const grid4 = (sec4[2] as unknown[])[2] as unknown[];
    const grid4Str = JSON.stringify(grid4[2]);
    expect(grid4Str.indexOf('ast-zodiac')).toBeGreaterThan(-1);
    expect(grid4Str.indexOf('g-tarot')).toBeGreaterThan(grid4Str.indexOf('ast-zodiac'));
    expect(grid4Str.indexOf('g-matrix')).toBeGreaterThan(grid4Str.indexOf('g-tarot'));
  });

  test('lunar calendar and good dates always open on live current Moscow month/day and Premium screen uses 1 RUB CTA', () => {
    const Component = loadCanvasComponent();
    const mskNow = new Date(Date.now() + 3 * 3600000);
    const mskDay = mskNow.getUTCDate();
    const mskMonth = mskNow.getUTCMonth();
    const mskYear = mskNow.getUTCFullYear();
    const MGEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    const MNOM = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
    const curMgen = MGEN[mskMonth];
    const curMnom = MNOM[mskMonth];

    const inst = new Component({
      start: 'today',
      account: 'free',
      vr: 'navN4',
      homeNov: 'true',
      forecastCover: 'photo',
      natalStyle: 'b',
      layout: 'f',
      nextPage: 'home',
      noChart: true,
      pairMode: 'sign',
      real: {
        account: 'free',
        signIdx: 11,
        me: { name: 'Гость', letter: 'Г', sign: 11, signLabel: 'Рыбы' },
        today: { dateLine: `${mskDay} ${curMgen}` },
        friends: [],
        purchases: [],
        feed: [],
      },
    });

    // Moon calendar opens on today's Moscow date (never stale 18 ноября)
    inst.setState({ screen: 'moon' });
    const moonVals = inst.renderVals();
    expect(moonVals.moon.date).toContain(`${mskDay} ${curMgen}`);
    expect(moonVals.moon.monthTitle).toBe(`${curMnom} ${mskYear}`);
    expect(moonVals.moon.todayOver).toContain(`Сегодня, ${mskDay} ${curMgen}`);

    // Good dates opens on current Moscow month and recommends day >= today (never stale 27 ноября)
    inst.setState({ screen: 'today', period: 'dates', topic: 'Крупная покупка', dPick: null });
    const datesVals = inst.renderVals();
    expect(datesVals.topic.bestTitle).toContain(curMgen);
    expect(datesVals.topicGroups[0].items[0].note).toContain(`до конца ${curMgen}`);
    const recDay = Number((datesVals.topic.bestTitle.match(/(\d+)/) || [])[1]);
    expect(recDay).toBeGreaterThanOrEqual(mskDay);

    // Premium screen 1 RUB CTA when free user has default month plan selected
    const freeInst = new Component({
      start: 'today',
      account: 'free',
      vr: 'navN4',
      homeNov: 'true',
      forecastCover: 'photo',
      natalStyle: 'b',
      layout: 'f',
    });
    freeInst.setState({ navHub: null, screen: 'plus' });
    const plusVals = freeInst.renderVals();
    expect(plusVals.show.plus).toBe(true);
    expect(plusVals.plusIntro).toBe(true);
    expect(plusVals.plusCtaLabel).toBe('Попробовать за 1 ₽');

    // Second locked section opens the 1 RUB poster offer modal for free users
    freeInst.setState({ navHub: 'hubNHome', screen: 'today', popup: null });
    freeInst.setState({ popup: 'buyNatal' });
    expect(freeInst.state.popup).toBe('buyNatal');
    freeInst.setState({ popup: null });
    freeInst.setState({ popup: 'buyPair' });
    expect(freeInst.state.popup).toBe('premiumOffer');
    expect(freeInst.renderVals().premiumOffer.on).toBe(true);

    // Home forecast editionChoices uses live current Moscow date (never stale 23-28 ноября)
    const homeLiveVals = inst.renderVals();
    expect(homeLiveVals.n.editionChoices.length).toBeGreaterThan(0);
    expect(homeLiveVals.n.editionChoices.every((ed: { label: string }) => !ed.label.includes('23 ноября') && !ed.label.includes('27 ноября'))).toBe(true);
    expect(homeLiveVals.n.editionChoices[0].label).toContain(`${mskDay} ${curMgen}`);

    // Week and Month tabs never render [object Object] or stale November dates
    expect(typeof homeLiveVals.n.weekRange).toBe('string');
    expect(homeLiveVals.n.weekRange).not.toContain('[object Object]');
    expect(homeLiveVals.n.weekRange).toContain(curMgen);
    expect(homeLiveVals.moodW.sum).toBe(homeLiveVals.n.weekRange);
    expect(homeLiveVals.moodM.sum).toContain(curMgen);
    expect(homeLiveVals.weekDays.some((d0: { num: number; sub: string }) => d0.num === mskDay && d0.sub === 'сегодня')).toBe(true);
    expect(homeLiveVals.monthCells.length).toBeGreaterThanOrEqual(28);
    expect(homeLiveVals.events.every((e0: { m: string }) => e0.m === curMgen.slice(0, 3))).toBe(true);

    // Good Dates search input filters across all 37 topics and clears cleanly
    inst.setState({ screen: 'today', period: 'dates', topic: '' });
    inst.renderVals().dates.onQ({ target: { value: 'стриж' } });
    const filteredDates = inst.renderVals();
    expect(filteredDates.dates.q).toBe('стриж');
    expect(filteredDates.topicGroups.length).toBe(1);
    expect(filteredDates.topicGroups[0].items[0].name).toBe('Стрижка и уход');
    filteredDates.dates.clear();
    expect(inst.renderVals().topicGroups.length).toBe(5);

    // Real onboarding form bindings are present in template.json and persist City/Time/Name input
    const tplRaw = fs.readFileSync(path.join(process.cwd(), 'lib', 'canvasApp', 'template.json'), 'utf8');
    for (const marker of ['{{ entry.cityIn }}', '{{ entry.timeIn }}', '{{ entry.nameIn }}', '{{ entry.hasCities }}', '{{ mail.mailIn }}', '{{ code.input }}', '{{ addChart.name }}']) {
      expect(tplRaw).toContain(marker);
    }
    const cityQueries: string[] = [];
    let submitted: Record<string, unknown> | null = null;
    const entryInst = new Component({
      start: 'entry',
      account: 'guest',
      access: {
        provider: () => undefined,
        guest: () => undefined,
        skip: () => undefined,
        submit: () => undefined,
        verify: () => undefined,
        cities: (q: string) => cityQueries.push(q),
        open: () => undefined,
        enter: (form: Record<string, unknown>) => { submitted = form; },
      },
    });
    const ev1 = entryInst.renderVals();
    ev1.entry.nameIn({ target: { value: 'Анна' } });
    ev1.entry.timeIn({ target: { value: '1430' } });
    ev1.entry.cityIn({ target: { value: 'Москва' } });
    entryInst.setState({ consent: true });
    const ev2 = entryInst.renderVals();
    expect(ev2.entry.cityVal).toBe('Москва');
    expect(ev2.entry.timeVal).toBe('14:30');
    expect(cityQueries).toEqual(['Москва']);
    ev2.enter();
    expect(submitted).toMatchObject({ name: 'Анна', city: 'Москва', time: '14:30', consent: true });
  });

  test('provably fair SHA-256 works across all 5 Tarot spreads, Rune of the Day, and 3-Rune bag spread', () => {
    const Component = loadCanvasComponent();

    // 1. All 5 Tarot spreads (1, 3, 5, 6, 7 cards) seal 13 distinct cards from 78 and match Node crypto SHA-256
    for (const def of TAROT_SPREAD_DEFS) {
      const sealed = dealTarotFan(def.id, '2026-12-03', 13);
      expect(sealed.fan).toHaveLength(13);
      expect(new Set(sealed.fan.map((c0) => c0.slug)).size).toBe(13);
      const nodeDigest = crypto.createHash('sha256').update(sealed.payload, 'utf8').digest('hex');
      expect(sealed.hash).toBe(nodeDigest);
      expect(sealed.shortHash).toBe(`#${nodeDigest.slice(0, 10)}`);

      const picks = Array.from({ length: def.count }, (_, idx) => (idx * 2) % 13);
      const resolved = resolveTarotSpread(sealed, picks);
      expect(resolved.cards).toHaveLength(def.count);
      expect(resolved.reading).toHaveLength(def.count);
      resolved.cards.forEach((card, slotIdx) => {
        expect(card.name).toBe(sealed.fan[picks[slotIdx]].name);
        expect(card.label).toBe(def.slots[slotIdx]);
      });
    }

    // 2. Rune of the Day deals 3 distinct runes from 24 and matches Node crypto SHA-256
    const runeTrio = dayRuneTrio('user-42', '2026-12-03');
    expect(new Set(runeTrio.map((r0) => r0.slug)).size).toBe(3);
    const dayRuneProof = buildDayRuneProof(runeTrio, '2026-12-03', 'user-42');
    expect(dayRuneProof.hash).toBe(crypto.createHash('sha256').update(dayRuneProof.payload, 'utf8').digest('hex'));

    // 3. Runes 9-stone bag spread seals 9 distinct runes from 24 and resolves exact 3 picked stones
    const sealedBag = dealRuneBag('2026-12-03', 9);
    expect(sealedBag.stones).toHaveLength(9);
    expect(new Set(sealedBag.stones.map((r0) => r0.slug)).size).toBe(9);
    expect(sealedBag.hash).toBe(crypto.createHash('sha256').update(sealedBag.payload, 'utf8').digest('hex'));
    const runeRes = resolveRuneSpread(sealedBag, [1, 4, 8]);
    expect(runeRes.cast.map((x) => x[1])).toEqual([
      sealedBag.stones[1].slug,
      sealedBag.stones[4].slug,
      sealedBag.stones[8].slug,
    ]);

    // 4. End-to-end UI flow inside CanvasLogic for 5-card Tarot spread + Rune of the Day + 3-Rune bag spread
    const inst = new Component({ account: 'plus' });
    inst.setState({ tarotSpread: 'love' });
    inst.startDeck();
    inst.setState({ tarotStage: 1 });
    const preTarot = inst.renderVals();
    expect(preTarot.show.tarotDeck).toBe(true);
    expect(preTarot.tarot.preProof.shortHash).toMatch(/^#[0-9a-f]{10}$/);
    expect(preTarot.tarot.slots).toHaveLength(5);
    expect(preTarot.tarot.slotsCompact).toBe(true);
    for (const idx of [0, 3, 5, 9, 12]) {
      inst.renderVals().tarot.fan[idx].pick();
    }
    // Opening without a question is now allowed seamlessly (question is optional)
    inst.renderVals().tarot.open();
    const openNoQ = inst.renderVals();
    expect(openNoQ.show.tarotRead).toBe(true);
    expect(openNoQ.tarot.qNeed).toBe(false);
    expect(openNoQ.tarot.hasQ).toBe(false);
    // And opening with a custom question also displays the question cleanly
    inst.setState({ tarotQ: 'Что ждёт нас в ближайший месяц?' });
    inst.renderVals().tarot.open();
    const postTarot = inst.renderVals();
    expect(postTarot.show.tarotRead).toBe(true);
    expect(postTarot.tarot.hasQ).toBe(true);
    // Verify 78-card deck gallery, 3D viewer + pure fullscreen toggle, and pinned Astrologer NEBO in Messages
    expect(postTarot.tarotGallery.cards).toHaveLength(78);
    postTarot.tarot.cards[0].open3d();
    expect(inst.renderVals().tarotViewer.on).toBe(true);
    expect(inst.renderVals().tarotViewer.showDesc).toBe(true);
    inst.renderVals().tarotViewer.togglePure();
    expect(inst.renderVals().tarotViewer.showDesc).toBe(false);
    inst.renderVals().tarotViewer.close();
    expect(inst.renderVals().tarotViewer.on).toBe(false);
    expect(postTarot.cres.gauge.isLegacy).toBe(true);
    expect(postTarot.tarot.cards).toHaveLength(5);
    expect(postTarot.tarot.hasProof).toBe(true);
    expect(postTarot.tarot.proof.verified).toBe(true);
    expect(postTarot.tarot.proof.hash).toBe(preTarot.tarot.preProof.hash);
    expect(postTarot.tarot.proof.cards.filter((c0: { chosen: boolean }) => c0.chosen)).toHaveLength(5);
    // Meaning never verbatim-duplicates any card's slot text
    for (const row of postTarot.tarot.reading as Array<{ text: string }>) {
      expect(postTarot.tarot.meaning).not.toContain(row.text);
    }

    // Rune of the Day overlay flow
    inst.renderVals().dayRune.open();
    const preDayRune = inst.renderVals();
    expect(preDayRune.runeCard.on).toBe(true);
    expect(preDayRune.runeCard.fan).toBe(true);
    expect(preDayRune.runeCard.proof.verified).toBe(true);
    preDayRune.runeCard.backs[2].pick();
    const postDayRune = inst.renderVals();
    expect(postDayRune.runeCard.face).toBe(true);
    expect(postDayRune.runeCard.proof.stones[2].chosen).toBe(true);

    // 3-Rune pouch spread flow
    inst.startRuneBag();
    inst.setState({ runeStage: 1 });
    const preRuneBag = inst.renderVals();
    expect(preRuneBag.show.runeDeck).toBe(true);
    expect(preRuneBag.runes.preProof.shortHash).toMatch(/^#[0-9a-f]{10}$/);
    for (const idx of [2, 5, 7]) {
      inst.renderVals().runes.bagStones[idx].pick();
    }
    inst.renderVals().runes.open();
    const postRuneBag = inst.renderVals();
    expect(postRuneBag.show.runeRead).toBe(true);
    expect(postRuneBag.runes.hasProof).toBe(true);
    expect(postRuneBag.runes.proof.verified).toBe(true);
    expect(postRuneBag.runes.proof.hash).toBe(preRuneBag.runes.preProof.hash);
    expect(postRuneBag.runes.proof.stones.filter((r0: { chosen: boolean }) => r0.chosen)).toHaveLength(3);

    // Zero em-dashes in runes/tarot and updated canvas files
    for (const rel of ['lib/runes.ts', 'lib/tarot.ts', 'lib/tarotMinorArcana.ts', 'lib/canvasApp/canvasLogic.js', 'lib/canvasApp/template.json', 'lib/canvasApp/canvasStyles.ts', 'pages/api/content/oracle/interpret.ts']) {
      expect(fs.readFileSync(path.join(process.cwd(), rel), 'utf8')).not.toContain('\u2014');
    }
    // No green leaf icon in advice blocks and no stiff AI cliches in the 78-card deck
    const tplRaw = fs.readFileSync(path.join(process.cwd(), 'lib/canvasApp/template.json'), 'utf8');
    expect(tplRaw).not.toContain('997f3dcd68993bd89fa44bf3d4251de1');
    const deckText = fs.readFileSync(path.join(process.cwd(), 'lib/tarot.ts'), 'utf8')
      + fs.readFileSync(path.join(process.cwd(), 'lib/tarotMinorArcana.ts'), 'utf8');
    for (const banned of ['дай себе немного тишины', 'внутренний компас', 'управление ресурсами', 'щедрый достаток', 'удержать ситуацию под контролем', 'стечение обстоятельств', 'поймать волну', 'приоритетное направление']) {
      expect(deckText.toLowerCase()).not.toContain(banned);
    }
    clearTimeout(inst.deckT);
    clearTimeout(inst.runeT);
  });

  test('Tarot has all 7 spreads in order, Runes has 3 spreads, questions are editable, and OpenAI Luna switches 5.6 -> 6 at daily cap', async () => {
    expect(TAROT_SPREAD_DEFS.map((d) => d.id)).toEqual(['three', 'money', 'one', 'love', 'feelings', 'choice', 'week']);
    expect(RUNE_SPREAD_DEFS.map((d) => d.id)).toEqual(['three', 'money', 'one']);

    const Component = loadCanvasComponent();
    const inst = new Component({ account: 'plus' });
    const v0 = inst.renderVals();
    v0.tarot.onQ({ target: { value: 'Вырастет ли мой доход весной?' } });
    v0.runes.onQ({ target: { value: 'Стоит ли запускать проект?' } });
    const v1 = inst.renderVals();
    expect(v1.tarot.q).toBe('Вырастет ли мой доход весной?');
    expect(v1.runes.q).toBe('Стоит ли запускать проект?');
    expect(v1.runes.spreads).toHaveLength(3);
    // Premium has zero "в Premium" spam on spread rows, uses clear button labels, and tracks 15/month shared pool
    expect(v1.tarot.spreads.every((sp: { price: string }) => sp.price === '')).toBe(true);
    expect(v1.runes.spreads.every((sp: { price: string }) => sp.price === '')).toBe(true);
    expect(v1.tarot.cta).toBe('Разложить карты');
    expect(v1.runes.cta).toBe('Вытянуть руны');
    expect(v1.tarotHub.price).toContain('Осталось 15 из 15');
    // Natal chapters use distinct icons instead of repeating one book glyph
    expect(new Set(v1.chapters.map((ch: { icon: string }) => ch.icon)).size).toBeGreaterThanOrEqual(5);

    // 1-rune spread ("Да или нет") resolves 1 stone and decrements the shared 15/month pool
    v1.runes.spreads[2].pick();
    inst.startRuneBag();
    expect(inst.renderVals().tarotHub.price).toContain('Осталось 14 из 15');
    inst.setState({ runeStage: 1 });
    inst.renderVals().runes.bagStones[4].pick();
    inst.renderVals().runes.open();
    const runeOne = inst.renderVals();
    expect(runeOne.runes.cast).toHaveLength(1);
    expect(runeOne.runes.spreadName).toBe('Да или нет');
    // Once 15/15 used in Premium, CTA offers extra pack 3 for 49 RUB
    inst.setState({ premOracleUsed: 15, spreadBalance: 0 });
    expect(inst.renderVals().tarot.cta).toBe('3 расклада за 49 ₽');
    expect(inst.renderVals().runes.cta).toBe('3 расклада за 49 ₽');
    clearTimeout(inst.runeT);

    // OpenAI Luna daily budget router: gpt-5.6-luna < 2.4M -> gpt-6-luna >= 2.4M -> resets next UTC day (03:00 MSK)
    __resetOpenAILunaBudgetForTest();
    const day1 = new Date('2026-12-03T12:00:00Z');
    const day2 = new Date('2026-12-04T00:05:00Z'); // 03:05 MSK next day
    const r1 = await selectOpenAILunaModel({ now: day1, skipDbSync: true });
    expect(r1.model).toBe('gpt-5.6-luna');
    recordOpenAILunaTokens('gpt-5.6-luna', 1_500_000, 950_000, day1); // 2.45M > 2.4M cap
    const r2 = await selectOpenAILunaModel({ now: day1, skipDbSync: true });
    expect(r2.model).toBe('gpt-6-luna');
    const r3 = await selectOpenAILunaModel({ now: day2, skipDbSync: true });
    expect(r3.model).toBe('gpt-5.6-luna');
  });

  test('UI polish: ALL INCLUSIVE card, golden daily buttons, clean example spreads, red month days, 3-btn day card, active Premium state', () => {
    const Component = loadCanvasComponent();
    const tplRaw = fs.readFileSync(path.join(process.cwd(), 'lib', 'canvasApp', 'template.json'), 'utf8');

    // 1. ALL INCLUSIVE full-width band under NEBO Premium
    expect(tplRaw).toContain('ALL INCLUSIVE');
    // 2. Golden gradient styling on Карта дня and Руна дня buttons
    expect(tplRaw).toContain('linear-gradient(135deg, #FFE699 0%, #F7C948 52%, #EAB32E 100%)');
    // 3. No foreign demo names in example banners or receipts/inputs; single Понятно button on examples
    expect(tplRaw).not.toContain('вопрос Кати');
    expect(tplRaw).not.toContain('вопрос Ильи');
    expect(tplRaw).not.toContain('misha@example.com');
    expect(tplRaw).toContain('Так выглядит пример расклада. Твой будет про твой вопрос.');
    expect(tplRaw).toContain('["Понятно"]');
    // 5. Card of the Day clean 2-button row (Поделиться + Закрыть) without confusing Сохранить
    expect(tplRaw).toContain('grid-template-columns: repeat(2, minmax(0, 1fr))');
    expect(tplRaw).toContain('"onClick":"{{ closeCard }}"');
    expect(tplRaw).not.toContain('"onClick":"{{ toastSaved }}"');

    // 4. Month calendar highlights BOTH good (green) and challenging (red/peach) days in live month
    const plusInst = new Component({ account: 'plus' });
    plusInst.setState({ screen: 'today', period: 'month' });
    const monthVals = plusInst.renderVals();
    const redCells = monthVals.monthCells.filter((cell: { bg: string }) => /255,148,148|240,106,61/.test(cell.bg));
    expect(redCells.length).toBeGreaterThanOrEqual(3);
    expect(typeof monthVals.monthBadLabel).toBe('string');
    expect(monthVals.monthBadLabel.length).toBeGreaterThan(0);

    // 6. Active Premium user sees active state & 15/month bullet instead of purchase CTA; Free user keeps 1 RUB offer
    plusInst.setState({ navHub: null, screen: 'plus' });
    const activePlusVals = plusInst.renderVals();
    expect(activePlusVals.plusActive).toBe(true);
    expect(activePlusVals.plusFree).toBe(false);
    expect(activePlusVals.plusIntro).toBe(false);
    expect(activePlusVals.plusIncl.some((item: { text: string }) => item.text === '15 раскладов Таро и рун в месяц')).toBe(true);
    expect(tplRaw).toContain('Ты уже в Premium');
    expect(tplRaw).toContain('Управлять подпиской');

    const freeInst = new Component({ account: 'free' });
    freeInst.setState({ navHub: null, screen: 'plus' });
    const freePlusVals = freeInst.renderVals();
    expect(freePlusVals.plusActive).toBe(false);
    expect(freePlusVals.plusFree).toBe(true);
    expect(freePlusVals.plusIntro).toBe(true);
    expect(freePlusVals.plusCtaLabel).toBe('Попробовать за 1 ₽');
  });

  it('verifies all 5 audit blocks: liquid-glass header, live numerology, Лудомания, 4-style Poster NEBO, Chinese Horoscope, and «ты» signs prompt', () => {
    const Component = loadCanvasComponent();
    const tplRaw = fs.readFileSync(path.join(process.cwd(), 'lib', 'canvasApp', 'template.json'), 'utf8');
    const signGenRaw = fs.readFileSync(path.join(process.cwd(), 'lib', 'horoscope', 'signGeneration.ts'), 'utf8');

    // Block 1: liquid-glass top header + Android safe offset
    expect(tplRaw).toContain('height: calc(var(--nb-top-safe, 26px) + 56px)');
    expect(tplRaw).toContain('padding-top: calc(var(--nb-top-safe, 26px) + 60px)');
    expect(tplRaw).toContain('backdrop-filter: {{ bar.barBlur }}');

    // Block 2: transparent header bar + liquid glass lq.bf.brand, live Numerology matches Home, Year range dynamic, Good Dates renamed, no 999 RUB esoteric banner
    const inst = new Component({ account: 'plus' });
    const homeVals = inst.renderVals();
    expect(homeVals.bar.barBg).toBe('transparent');
    expect(homeVals.bar.barBlur).toBe('none');
    expect(homeVals.lq.on).toBe(true);
    expect(homeVals.lq.bf.brand).toMatch(/^url\(#lqBrand\)/);
    expect(homeVals.numx.dayN).toBe(homeVals.dayNum.n);
    expect(homeVals.numx.monthOver).not.toContain('октябрь');
    expect(homeVals.year.range).not.toContain('Ноябрь 2026 - октябрь 2027');
    expect(tplRaw).not.toContain('Вся эзотерика на 12 месяцев');
    expect(tplRaw).not.toContain('Что лежало рядом и проверить честность');
    expect(tplRaw).toContain('Проверить честность · SHA-256');
    const allTopicNames = homeVals.topicGroups.flatMap((g: { items: Array<{ name: string }> }) => g.items.map((x) => x.name));
    expect(allTopicNames).toContain('Лудомания');
    expect(allTopicNames).toContain('Признаться в чувствах');
    expect(allTopicNames).not.toContain('Игра на деньги');

    // Block 3: Poster NEBO has 4 styles, wall toggle, clean Закрыть button, single watermark
    inst.setState({ popup: 'poster', posterTheme: 'gold', posterWallMode: true });
    const posterVals = inst.renderVals();
    expect(posterVals.pop.hasPoster).toBe(true);
    expect(posterVals.pop.posterThemes.map((x: { label: string }) => x.label)).toEqual(['Светлый', 'Ночь', 'Золото', 'Графит']);
    expect(posterVals.pop.posterViews.map((x: { label: string }) => x.label)).toEqual(['Постер', 'На стене']);
    expect(posterVals.pop.posterWallOn).toBe(true);
    expect(posterVals.pop.buttons.some((b: { label: string; price?: string }) => b.label === 'Закрыть' && !b.price)).toBe(true);

    // Block 4: Chinese Horoscope has rich gender-neutral character, strengths, love, work, and 2026 forecast
    inst.setState({ popup: null, screen: 'signs', signsMode: 'cn' });
    const cnVals = inst.renderVals();
    expect(cnVals.cn.character.length).toBeGreaterThan(80);
    expect(cnVals.cn.strengths.length).toBeGreaterThan(30);
    expect(cnVals.cn.love.length).toBeGreaterThan(50);
    expect(cnVals.cn.work.length).toBeGreaterThan(50);
    expect(cnVals.cn.year.length).toBeGreaterThan(80);
    expect(cnVals.cn.character).not.toMatch(/^Мудрая/);

    // Block 5: DeepSeek Zodiac Signs prompt uses warm NEBO «ты» voice for day, week, and month
    expect(signGenRaw).toContain('Обращайся строго на «ты»');
    expect(signGenRaw).toContain('на этот день на «ты»');
    expect(signGenRaw).toContain('на эту неделю на «ты»');
    expect(signGenRaw).toContain('на этот месяц на «ты»');
  });

  it('verifies Wave 2 fixes: distinct natal chapters, Good Dates, clickable Pythagorean square, По именам compatibility, real share card, and 199₽ coffee tips', () => {
    const Component = loadCanvasComponent();
    const tplRaw = fs.readFileSync(path.join(process.cwd(), 'lib', 'canvasApp', 'template.json'), 'utf8');
    const localSignRaw = fs.readFileSync(path.join(process.cwd(), 'lib', 'synastry', 'localSignText.ts'), 'utf8');
    const numRichRaw = fs.readFileSync(path.join(process.cwd(), 'lib', 'numerologyRich.ts'), 'utf8');
    const nameCompRaw = fs.readFileSync(path.join(process.cwd(), 'lib', 'nameCompatibility.ts'), 'utf8');
    const shareCardRaw = fs.readFileSync(path.join(process.cwd(), 'lib', 'canvasApp', 'shareCard.ts'), 'utf8');

    // Zero em-dashes in our new modules
    expect(numRichRaw).not.toContain('\u2014');
    expect(nameCompRaw).not.toContain('\u2014');
    expect(shareCardRaw).not.toContain('\u2014');

    // 1. Distinct Natal Chapters (Story & Topics)
    const inst = new Component({ account: 'plus' });
    inst.setState({ screen: 'mine', seg: 'natal', story: 'story' });
    const natalVals = inst.renderVals();
    expect(natalVals.chapters[0].title).toBe('Главное о тебе');
    natalVals.chapters[0].open();
    const ch0 = inst.renderVals().chapterPage;
    inst.setState({ screen: 'mine', seg: 'natal', story: 'story' });
    inst.renderVals().chapters[1].open();
    const ch1 = inst.renderVals().chapterPage;
    expect(ch0.title).not.toBe(ch1.title);
    expect(ch0.paras[0].text).not.toBe(ch1.paras[0].text);
    expect(ch0.over).not.toContain('Глава 1 из 12 · 4 минуты');

    inst.setState({ screen: 'mine', seg: 'natal', story: 'topics' });
    const topicVals = inst.renderVals();
    topicVals.chapters[0].open();
    const tp0 = inst.renderVals().chapterPage;
    inst.setState({ screen: 'mine', seg: 'natal', story: 'topics' });
    inst.renderVals().chapters[1].open();
    const tp1 = inst.renderVals().chapterPage;
    expect(tp0.title).not.toBe(tp1.title);
    expect(tp0.paras[0].text).not.toBe(tp1.paras[0].text);

    // 2. Good Dates: no 'по этой школе', Визит к врачу & Лудомания work, no half-month red waning bug
    inst.setState({ screen: 'today', period: 'dates', topic: 'doctor' });
    const docVals = inst.renderVals();
    expect(JSON.stringify(docVals.topic)).not.toContain('по этой школе');
    expect(docVals.topic.whyGood || '').not.toContain('по этой школе');
    expect(tplRaw).toContain('лучше перенести');
    expect(tplRaw).not.toContain('лучше не стоит');

    // 3. Numerology: clickable 9 Pythagorean cells, clean Personal Day labels, accurate 2-digit birthday
    inst.setState({ screen: 'mine', seg: 'numbers', chartOf: 'olya', popup: null });
    const numVals = inst.renderVals();
    expect(numVals.pyth.length).toBe(9);
    numVals.pyth[0].open();
    const pyPop0 = inst.renderVals().pop;
    expect(pyPop0.on).toBe(true);
    expect(pyPop0.over).toContain('Квадрат Пифагора');
    expect(pyPop0.steps.length).toBe(2);
    numVals.pyth[6].open();
    const pyPop6 = inst.renderVals().pop;
    expect(pyPop6.title).not.toBe(pyPop0.title);
    expect(numVals.numx.dayTitle).not.toBe('День начать');
    expect(numVals.numx.dayTitle).not.toBe('День итогов');
    const bdayItem = numVals.nmr.items.find((x: { k: string }) => x.k === 'bday');
    expect(bdayItem.n).toBe('5'); // Olya born 14.10.1994 -> 1+4 = 5 (previously bugged to 1!)
    expect(bdayItem.how).toContain('14');

    // 4. Compatibility: 3 modes including «По именам», zero {вами|ними}, updated paywall prices, Virgo gender-neutral
    inst.setState({ screen: 'pair', pairMode: 'names', pairNameA: 'Михаил', pairNameB: 'Дария', popup: null });
    const pairScreenVals = inst.renderVals();
    expect(pairScreenVals.pairModes.map((m: { label: string }) => m.label)).toEqual(['По дате', 'По знакам', 'По именам']);
    expect(pairScreenVals.pairInfo.isNames).toBe(true);
    pairScreenVals.pairInfo.go();
    const nameResVals = inst.renderVals();
    expect(nameResVals.show.pairResult).toBe(true);
    expect(nameResVals.cres.namesMode).toBe(true);
    expect(nameResVals.cres.names).toBe('Михаил и Дария');
    expect(nameResVals.cres.nameRes.attract.length).toBeGreaterThan(30);
    expect(nameResVals.cres.nameRes.advice.length).toBeGreaterThan(20);

    // Sign mode fire-fire must never render raw {вами|ними}
    inst.setState({ screen: 'pairResult', pairMode: 'sign', pairSignA: 0, pairSignB: 4 });
    const fireSignVals = inst.renderVals();
    expect(fireSignVals.cres.signStrong).not.toContain('{');
    expect(fireSignVals.cres.signAdvice.length).toBeGreaterThan(20);
    expect(tplRaw).not.toContain('Или только эта пара за 99 ₽');
    expect(tplRaw).toContain('{{ storeCopy.onlyThisPair }}');
    expect(fireSignVals.storeCopy.onlyThisPair).toBe('Или только эта пара за 49 ₽');
    expect(tplRaw).not.toContain('заказать пиццу');
    expect(localSignRaw).not.toContain('принимай её замечания');

    // 5. Day Card Share opens real share popup (not Friends) & Tips 199/597/995 RUB
    inst.setState({ screen: 'today', period: 'day', card: 2, cardFromChat: false, popup: null });
    inst.renderVals().dayCardAction();
    const sharePopVals = inst.renderVals();
    expect(sharePopVals.pop.on).toBe(true);
    expect(sharePopVals.pop.hasShare).toBe(true);
    expect(sharePopVals.pop.buttons[0].label).toBe('Отправить картинку');
    expect(sharePopVals.pop.buttons[1].label).toBe('Сохранить картинку');

    inst.setState({ popup: 'tips', tipSel: 't3' });
    const tipsVals = inst.renderVals();
    expect(tipsVals.pop.hasOptions).toBe(true);
    expect(tipsVals.pop.options.map((o: { label: string }) => o.label)).toEqual(['1 чашка кофе', '3 чашки кофе', '5 чашек кофе']);
    expect(tipsVals.pop.options.map((o: { price: string }) => o.price)).toEqual(['199 ₽', '597 ₽', '995 ₽']);
    expect(tipsVals.pop.options[1].ring).toContain('inset 0 0 0 2px');
    expect(tipsVals.pop.options[1].radio).toContain('7px solid');
    expect(tipsVals.pop.buttons[0].label).toBe('Подарить 3 чашки кофе');
    expect(tipsVals.pop.buttons[0].price).toBe('597 ₽');
    inst.setState({ popup: 'tips', tipSel: 't1' });
    expect(inst.renderVals().pop.buttons[0].label).toBe('Подарить 1 чашку кофе');
    expect(ONE_TIME_PRODUCTS.tips_199.priceRub).toBe(199);
    expect(ONE_TIME_PRODUCTS.tips_597.priceRub).toBe(597);
    expect(ONE_TIME_PRODUCTS.tips_995.priceRub).toBe(995);
  });

  it('verifies Wave 3 UI fixes: liquid glass brand, storms weekly short dates, 3-tab periods, Good Dates picker, 2026/2027 Chinese Horoscope, Stories episodes, rewritten Day Card/Rune, clean aboutNebo, and feed/hero variants', () => {
    const Component = loadCanvasComponent();
    const tplRaw = fs.readFileSync(path.join(process.cwd(), 'lib', 'canvasApp', 'template.json'), 'utf8');
    const cssRaw = fs.readFileSync(path.join(process.cwd(), 'lib', 'canvasApp', 'canvasStyles.ts'), 'utf8');
    const logicRaw = fs.readFileSync(path.join(process.cwd(), 'lib', 'canvasApp', 'canvasLogic.js'), 'utf8');
    const runesRaw = fs.readFileSync(path.join(process.cwd(), 'lib', 'runes.ts'), 'utf8');
    const tarotRaw = fs.readFileSync(path.join(process.cwd(), 'lib', 'tarot.ts'), 'utf8');

    // 1. Liquid glass lq.bf.brand (url(#lqBrand)...) and transparent header bar
    const baseInst = new Component({ account: 'plus', vr: 'navN4', homeNov: 'true', nextPage: 'home' });
    const baseVals = baseInst.renderVals();
    expect(baseVals.bar.barBg).toBe('transparent');
    expect(baseVals.bar.barBlur).toBe('none');
    expect(baseVals.bar.barBorder).toBe('none');
    expect(baseVals.bar.barShadow).toBe('none');
    expect(baseVals.lq.on).toBe(true);
    expect(baseVals.lq.bf.brand).toMatch(/^url\(#lqBrand\)\s+blur\(/);
    expect(baseVals.lq.map.lqBrand).toContain('data:image/svg+xml');
    expect(tplRaw).toContain('lq.bf.brand');
    expect(tplRaw).toContain('lqBrand');

    // 2. Magnetic storms weekly labels use short dates ("7 дек" style, not bare "07")
    const dayMs = 86400000;
    const nowMs = Date.now();
    const weeklyRows: Array<[string, number]> = Array.from({ length: 7 }, (_, i) => [
      new Date(nowMs + i * dayMs).toISOString().slice(0, 10),
      i === 2 ? 5 : 2 + (i % 3),
    ]);
    baseInst.setState({
      popup: 'n35Kp',
      kpWeekly: true,
      kpWeather: { hourly: [], weekly: weeklyRows },
    });
    const kpVals = baseInst.renderVals();
    expect(kpVals.pop.on).toBe(true);
    expect(kpVals.pop.kpChart).toBe(true);
    expect(kpVals.pop.kpDaily).toBe(false);
    expect(kpVals.pop.kpBars.length).toBeGreaterThanOrEqual(5);
    expect(kpVals.pop.kpAxis).toContain('самый сильный пик за каждые сутки');
    for (const bar of kpVals.pop.kpBars as Array<{ hour: string }>) {
      expect(bar.hour).toMatch(/^\d{1,2}\s+[а-яё]{3,}/i);
      expect(bar.hour).not.toMatch(/^\d{1,2}$/);
    }
    baseInst.setState({ popup: null });

    // 3. 3-tab home period switcher (День, Неделя, Месяц - no Даты)
    expect(baseVals.periods.map((p: { label: string }) => p.label)).toEqual(['День', 'Неделя', 'Месяц']);
    expect(baseVals.periods.some((p: { label: string }) => p.label === 'Даты')).toBe(false);

    // 4. Good Dates (astroStudy.openDate / openAutoDate) opens category picker (topic: '') and hasRemind: false in REAL mode
    const realObj = {
      account: 'plus',
      me: { name: 'Михаил', sign: 'Рыбы', sub: '6 марта 1989', nat: [], big3: [['', ''], ['', ''], ['', '']], highlights: [], chartMissing: false },
      today: { dateLine: '7 декабря' },
      feed: [], people: [], purchases: [], friends: [],
      oracle: { needsPayment: () => false },
    };
    const realInst = new Component({
      start: 'today', account: 'plus', vr: 'navN4', homeNov: 'true',
      forecastCover: 'photo', natalStyle: 'b', layout: 'f', nextPage: 'astro',
      real: realObj,
    });
    expect(realInst.renderVals().hasRemind).toBe(false);
    expect(baseVals.hasRemind).toBe(true);

    realInst.setState({ topic: 'Крупная покупка', dPick: 12 });
    realInst.renderVals().n.astroStudy.openDate();
    expect(realInst.state.screen).toBe('today');
    expect(realInst.state.period).toBe('dates');
    expect(realInst.state.topic).toBe('');
    expect(realInst.state.dPick).toBeNull();

    realInst.setState({ topic: 'Стрижка и уход', dPick: 15, navHub: 'hubNAstro' });
    realInst.renderVals().n.astroStudy.openAutoDate();
    expect(realInst.state.screen).toBe('today');
    expect(realInst.state.period).toBe('dates');
    expect(realInst.state.topic).toBe('');
    expect(realInst.state.dPick).toBeNull();

    // 5. Chinese Horoscope defaults to current year (2026), keeps jumpMine, and exposes 2027 Fire Goat Premium card
    const mskYear = new Date(Date.now() + 3 * 3600000).getUTCFullYear();
    const cnPlusInst = new Component({ account: 'plus', vr: 'navN4', homeNov: 'true' });
    cnPlusInst.setState({ navHub: null, screen: 'signs', signsMode: 'cn' });
    const cnPlusVals = cnPlusInst.renderVals();
    expect(cnPlusVals.cn.browseYear).toBe(mskYear);
    expect(cnPlusVals.cn.yearTitle).toContain(String(mskYear));
    expect(cnPlusVals.cn.nextYearTitle).toContain(String(mskYear + 1));
    expect(cnPlusVals.cn.nextYearTitle).toContain('Огненной Козы');
    expect(cnPlusVals.cn.nextYearText.length).toBeGreaterThan(40);
    expect(cnPlusVals.cn.nextYearOpen).toBe(true);
    expect(cnPlusVals.cn.nextYearLocked).toBe(false);
    expect(typeof cnPlusVals.cn.jumpMine).toBe('function');
    cnPlusVals.cn.jumpMine();
    const cnAfterJump = cnPlusInst.renderVals();
    expect(cnAfterJump.cn.mine).toBe(true);
    // Default homeNov preview persona is Dariya (1994); jumpMine navigates to that user's birth year
    expect(cnAfterJump.cn.browseYear).toBe(1994);

    const cnFreeInst = new Component({ account: 'free', vr: 'navN4', homeNov: 'true' });
    cnFreeInst.setState({ navHub: null, screen: 'signs', signsMode: 'cn' });
    const cnFreeVals = cnFreeInst.renderVals();
    expect(cnFreeVals.cn.browseYear).toBe(mskYear);
    expect(cnFreeVals.cn.nextYearOpen).toBe(false);
    expect(cnFreeVals.cn.nextYearLocked).toBe(true);
    expect(cnFreeVals.cn.nextYearPreview).toContain('Огненной Козы');
    cnFreeVals.cn.nextYearUnlock();
    expect(cnFreeInst.renderVals().show.plus).toBe(true);

    expect(CHINESE_PROFILES).toHaveLength(12);
    for (const profile of CHINESE_PROFILES) {
      expect(profile.year2027.trim().length).toBeGreaterThan(40);
      expect(profile.year2027).not.toContain('\u2014');
    }

    // 6. Stories renamed (Рассказы), modes: [], 3 episodes per story, switching episodes resets scroll & updates story.episode
    const storyInst = new Component({ account: 'plus', vr: 'navN4', homeNov: 'true' });
    storyInst.setState({ navHub: null, screen: 'story', storyId: 'quiet', storyEp: 0 });
    const stVals0 = storyInst.renderVals();
    expect(stVals0.bar.title).toBe('Рассказы');
    expect(stVals0.story.modes).toEqual([]);
    expect(stVals0.story.listen).toBe(false);
    expect(stVals0.story.read).toBe(true);

    for (const storyId of ['quiet', 'stair', 'polyn']) {
      storyInst.setState({ screen: 'story', storyId, storyEp: 0 });
      const sv = storyInst.renderVals().story;
      expect(sv.episodes).toHaveLength(3);
      expect(sv.modes).toEqual([]);
    }
    storyInst.setState({ screen: 'story', storyId: 'quiet', storyEp: 0 });
    const ep1Title = storyInst.renderVals().story.episode;
    storyInst.scroller = { scrollTop: 420 };
    storyInst.renderVals().story.episodes[1].pick();
    expect(storyInst.scroller.scrollTop).toBe(0);
    const ep2Title = storyInst.renderVals().story.episode;
    expect(ep2Title).not.toBe(ep1Title);
    expect(ep2Title).toContain('Серия 2');
    storyInst.scroller.scrollTop = 260;
    storyInst.renderVals().story.goNext();
    expect(storyInst.scroller.scrollTop).toBe(0);
    expect(storyInst.renderVals().story.episode).toContain('Серия 3');

    // 7. Day Card & Day Rune rewritten texts (no "зависшее дело", no "20 минут", no "Разложить три руны" in dayRune popup)
    for (const banned of ['зависшее дело', '20 минут']) {
      expect(tarotRaw.toLowerCase()).not.toContain(banned);
      expect(runesRaw.toLowerCase()).not.toContain(banned);
    }
    for (const card of TAROT_CARDS) {
      const joined = `${card.keyword} ${card.day} ${card.advice}`.toLowerCase();
      expect(joined).not.toContain('зависшее дело');
      expect(joined).not.toContain('20 минут');
    }
    baseInst.setState({ popup: 'dayRune' });
    const runePop = baseInst.renderVals().pop;
    expect(runePop.on).toBe(true);
    expect(runePop.buttons.map((b: { label: string }) => b.label)).toEqual(['Понятно']);
    expect(runePop.buttons.some((b: { label: string }) => b.label.includes('Разложить три руны'))).toBe(false);
    expect(`${runePop.text} ${runePop.tipText}`.toLowerCase()).not.toContain('зависшее дело');
    expect(`${runePop.text} ${runePop.tipText}`.toLowerCase()).not.toContain('20 минут');

    // 8. aboutNebo without fake support@tvoi-goroskop.ru
    baseInst.setState({ popup: 'aboutNebo' });
    const aboutPop = baseInst.renderVals().pop;
    expect(aboutPop.on).toBe(true);
    expect(aboutPop.text).not.toContain('support@tvoi-goroskop.ru');
    expect(JSON.stringify(aboutPop)).not.toContain('support@tvoi-goroskop.ru');
    expect(logicRaw).not.toContain('support@tvoi-goroskop.ru');
    expect(tplRaw).not.toContain('support@tvoi-goroskop.ru');

    // 9. Journal v2 is now the default feed style; v1/v2/v3 and h1/h2/h3 variants still work on canvas-compare
    expect(baseVals.n.feedStyle).toBe('v2');
    expect(baseVals.n.heroStyle).toBe('default');
    expect(typeof baseVals.n.closeLightbox).toBe('function');
    for (const feedStyle of ['v1', 'v2', 'v3'] as const) {
      const fInst = new Component({ account: 'free', vr: 'navN4', homeNov: 'true', nextPage: 'home', feedStyle });
      expect(fInst.renderVals().n.feedStyle).toBe(feedStyle);
      expect(cssRaw).toContain(`data-feed-style=${feedStyle}`);
    }
    for (const heroStyle of ['h1', 'h2', 'h3'] as const) {
      const hInst = new Component({ account: 'free', vr: 'navN4', homeNov: 'true', nextPage: 'home', heroStyle });
      expect(hInst.renderVals().n.heroStyle).toBe(heroStyle);
      expect(cssRaw).toContain(`data-hero-style=${heroStyle}`);
    }
    expect(tplRaw).toContain('n.feedStyle');
    expect(tplRaw).toContain('n.heroStyle');

    // 10. 3-tab period switcher thumb uses /3 width (not stale /4), and calDay popup has crisp dark text & clean Russian without jargon or fake reminders
    expect(cssRaw).toContain('.home-periods.n31-periods i {left:4px;top:4px;bottom:4px;width:calc((100% - 8px)/3)');
    expect(cssRaw).not.toContain('.home-periods.n31-periods i {left:4px;top:4px;bottom:4px;width:calc((100% - 8px)/4)');
    baseInst.setState({ popup: 'calDay', calPick: [3, 12] });
    const calVals = baseInst.renderVals();
    const calPop = calVals.pop;
    expect(calPop.on).toBe(true);
    expect(calPop.textFg).toBe(calVals.c.label);
    expect(calPop.hasTip).toBe(true);
    expect(calPop.buttons.map((b: { label: string }) => b.label)).toEqual(['Понятно']);
    const calDump = JSON.stringify({ title: calPop.title, text: calPop.text, tip: calPop.tipText, rows: calPop.rows });
    expect(calDump).not.toMatch(/идёт прямо|колюче|ровное|привычных дел|Напомнить/i);
  });
});

test('Canvas renders again without sending the same screen, publishes a changed tab and a real return',()=>{
  const send=jest.fn();
  const Component=loadCanvasComponent();
  const inst=new Component({start:'today', onTelemetryView:send});
  inst.publishTelemetryView();
  inst.setState({notificationBanner:true});
  inst.publishTelemetryView();
  expect(send).toHaveBeenCalledTimes(1);
  inst.setState({screen:'mine',seg:'tarot',navHub:null});
  inst.publishTelemetryView();
  expect(send.mock.calls[1][0]).toEqual(expect.objectContaining({screen:'mine',seg:'tarot'}));
  inst.setState({screen:'today'});
  inst.publishTelemetryView();
  expect(send).toHaveBeenCalledTimes(3);
  expect(Object.keys(send.mock.calls[2][0]).sort()).toEqual(['navHub','period','popup','screen','seg']);
});

describe('Canvas settings, welcome and guest checkout screens', () => {
  test('an empty chart does not hide account screens from a previously set up profile', () => {
    const Component = loadCanvasComponent();
    const requestSetup = jest.fn();
    const app = new Component({ account: 'free', start: 'profile', noChart: true, profileSetup: true, requestSetup });
    app.setState({ screen: 'purchases' });
    expect(app.state.screen).toBe('purchases');
    expect(requestSetup).not.toHaveBeenCalled();
    app.setState({ screen: 'mine', seg: 'natal' });
    expect(requestSetup).toHaveBeenCalledWith('mine');
  });

  test.each(['free', 'plus'])('edits the display name from Settings repeatedly for %s without changing account data', async account => {
    const Component = loadCanvasComponent();
    const profile = { id: '-802', name: 'Ватер', birthDate: '2000-02-02', isPremium: account === 'plus' } as UserProfile;
    const save = jest.fn(async (value: string, app) => {
      const name = normalizeDisplayName(value);
      if (!name) throw new Error('INVALID_DISPLAY_NAME');
      app.props.real = buildCanvasRealData({ ...profile, name }, null, 'ru');
      return name;
    });
    const app = new Component({ account, accountId: profile.id, start: 'profile', noChart: account === 'free',
      real: buildCanvasRealData(profile, null, 'ru'), saveDisplayName: save, vr: 'navN4', homeNov: 'true', forecastCover: 'photo' });
    app.toast = jest.fn();
    const nameRow = () => app.renderVals().settingsGroups.find((group: {title: string}) => group.title === 'Мои данные')
      .rows.find((item: {label: string}) => item.label === 'Имя');
    expect(nameRow().value).toBe('Ватер');
    nameRow().go();
    const popup = () => app.renderVals().pop;
    expect(popup().editName).toBe(true);
    expect(popup().nameDraft).toBe('Ватер');
    popup().onName({ target: { value: '   ' } });
    await popup().buttons[0].go();
    expect(popup().nameError).toContain('имя');
    save.mockRejectedValueOnce(new Error('offline'));
    popup().onName({ target: { value: 'Миша' } });
    await popup().buttons[0].go();
    expect(popup().nameError).toContain('Не удалось');
    expect(nameRow().value).toBe('Ватер');
    popup().buttons[1].go();
    expect(app.state.popup).toBeNull();
    for (const name of ['Миша', '李 明', 'Ana María', 'Михаил']) {
      nameRow().go();
      popup().onName({ target: { value: '  ' + name + '  ' } });
      const submit = popup().buttons[0].go;
      await Promise.all([submit(), submit()]);
      expect(app.renderVals().chip.fullName).toBe(name);
      expect(nameRow().value).toBe(name);
      expect(app.state.uname).toBe(name);
      expect(app.state.account).toBe(account);
      expect(app.props.accountId).toBe('-802');
    }
    expect(save).toHaveBeenCalledTimes(6);
  });

  test.each([false, true])('manual restore reaches the store and pending never says paid, noChart=%s', noChart => {
    const Component = loadCanvasComponent();
    const restorePurchases = jest.fn();
    const app = new Component({ start: 'today', account: 'free', noChart, restorePurchases });
    const home = app.renderVals().n;
    expect(home.h28Open).toBe(!noChart);
    expect(home.h28ShowToggleBtn).toBe(noChart);
    app.setState({ screen: 'purchases', popup: 'payPending' });
    const controls = app.renderVals();
    expect(controls.pop.title).toBe('Проверяем оплату');
    controls.pur.restore();
    expect(restorePurchases).toHaveBeenCalledWith(app);
    expect(app.state.account).toBe('free');
  });

  test('the RuStore 1 RUB poster selects the month plan and only starts checkout on the CTA', () => {
    const Component = loadCanvasComponent();
    const buy = jest.fn();
    const app = new Component({ account: 'free', guestCheckout: false, buy });
    app.setState({ screen: 'today', popup: 'premiumOffer', plan: 'year' });
    const offer = app.renderVals().premiumOffer;
    expect(offer.on).toBe(true);
    offer.go();
    expect(buy).not.toHaveBeenCalled();
    const plus = app.renderVals();
    expect(plus.show.plus).toBe(true);
    expect(plus.plusCtaLabel).toBe('Попробовать за 1 ₽');
    plus.buyPlus();
    expect(buy).toHaveBeenCalledTimes(1);
    expect(buy).toHaveBeenCalledWith('plus', 'NEBO Premium · 1 месяц', app,
      expect.objectContaining({ screen: 'plus', plan: 'month' }));
    expect(app.state.payPrice).toBe('1 ₽');
  });

  test('settings title is not Profile, and welcome shows only current destinations', () => {
    const Component = loadCanvasComponent();
    const app = new Component({ start: 'profile' });
    expect(app.renderVals().bar.title).toBe('Настройки');
    const home = new Component({ start: 'today', vr: 'navN4', homeNov: 'true' });
    expect(home.renderVals().coach.on).toBe(false);
    home.setState({ coach: 0 });
    for (const title of ['Главная', 'Астрология', 'Совместимость', 'Ещё']) {
      const current = home.renderVals();
      expect(current.coach.title).toBe(title);
      current.coachNext();
    }
    expect(home.renderVals().coach.on).toBe(false);
  });

  test('guest Premium shows Yandex sign-in without opening payment and restores the selected plan only', () => {
    const Component = loadCanvasComponent();
    const signIn = jest.fn();
    const buy = jest.fn();
    const guest = new Component({ start: 'plus', guestCheckout: true, signIn, buy });
    guest.setState({ plan: 'quarter' });
    guest.renderVals().buyPlus();
    expect(buy).not.toHaveBeenCalled();
    const prompt = guest.renderVals().pop;
    expect(prompt.title).toBe('Войди, чтобы продолжить покупку');
    const yandex = prompt.buttons.find((button: { label?: string }) => button.label === 'Войти с Яндекс ID');
    expect(yandex).toBeDefined();
    yandex.go();
    expect(signIn).toHaveBeenCalledWith('yandex', guest, expect.objectContaining({ screen: 'plus', plan: 'quarter' }));
    const shop = new Component({ start: 'today', purchaseStart: { screen: 'plus', popup: null, plan: 'quarter' }, account: 'free', buy });
    expect(shop.state).toMatchObject({ screen: 'plus', popup: null, plan: 'quarter' });
    expect(buy).not.toHaveBeenCalled();
    shop.renderVals().buyPlus();
    expect(buy).toHaveBeenCalledTimes(1);
  });
});


describe('Card of the Day and home Rune tile layout', () => {
  const guestReal = {
    account: 'free', signIdx: 11,
    me: { name: 'Гость', sign: 'Рыбы', nat: [], chartMissing: false },
    friends: [], people: [], purchases: [], feed: [],
  };

  test('the centering layout is for the three-card fan, with full proof preserved after reveal', () => {
    const Component = loadCanvasComponent();
    const app = new Component({ start: 'card', account: 'guest', real: guestReal });
    const first = app.renderVals().card;
    expect(first).toMatchObject({ on: true, fan: true, face: false, layout: 'fan' });
    expect(first.backs).toHaveLength(3);
    app.setState({ card: 2 });
    const face = app.renderVals().card;
    expect(face).toMatchObject({ fan: false, face: true, layout: 'face' });
    face.openProof();
    expect(app.renderVals().card.proofOpen).toBe(true);
    expect(app.renderVals().card.proof.hash).toMatch(/^[a-f0-9]{64}$/i);

    const [[, , nodes]] = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'lib/canvasApp/template.json'), 'utf8'));
    const overlay = nodes.find((node: any) => node[1]?.value === '{{ card.on }}')[2][0];
    const declaration = JSON.stringify(overlay);
    expect(overlay[1]['data-layout']).toBe('{{ card.layout }}');
    expect(declaration).toContain('"class":"nb-day-card-reading"');
    expect(declaration).toContain('"onClick":"{{ card.openProof }}"');
  });

  test('home Rune tile uses the plain draw instruction while Rune overlay centers fan and face layouts cleanly', () => {
    const Component = loadCanvasComponent();
    const app = new Component({ start: 'today', account: 'guest', real: guestReal, vr: 'navN4', homeNov: 'true' });
    expect(app.renderVals().t.runeTileSub).toBe('Выбери 1 из 3 камней');
    app.renderVals().dayRune.open();
    const rune = app.renderVals().runeCard;
    expect(rune).toMatchObject({ on: true, fan: true, face: false, layout: 'fan' });
    expect(rune.proof.hash).toMatch(/^[a-f0-9]{64}$/i);

    rune.backs[1].pick();
    const face = app.renderVals().runeCard;
    expect(face).toMatchObject({ on: true, fan: false, face: true, layout: 'face' });

    const [[, , nodes]] = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'lib/canvasApp/template.json'), 'utf8'));
    const overlay = nodes.find((node: any) => node[1]?.value === '{{ runeCard.on }}')[2][0];
    const declaration = JSON.stringify(overlay);
    expect(overlay[1].class).toBe('nb-day-rune');
    expect(overlay[1]['data-layout']).toBe('{{ runeCard.layout }}');
    expect(overlay[1].style).toContain('var(--nb-top-safe');
    expect(declaration).toContain('"class":"nb-day-rune-fan"');
    expect(declaration).toContain('"class":"nb-day-rune-scroll"');
    expect(declaration).toContain('"class":"nb-day-rune-center"');
    expect(declaration).toContain('"class":"nb-day-rune-foot"');
    expect(declaration).toContain('"onClick":"{{ runeCard.openProof }}"');
  });
});

test('a gifted credit opens the selected Tarot and Rune draw without another purchase or an included-quota debit', async () => {
  jest.useFakeTimers();
  try {
    const Component = loadCanvasComponent();
    for (const kind of ['tarot','runes'] as const) {
      let release!: (v: unknown) => void;
      const useOracleCredit = jest.fn(() => new Promise(resolve => { release = resolve; }));
      const buy = jest.fn();
      const markUse = jest.fn();
      const done = jest.fn();
      const inst = new Component({ start:kind, account:'free', vr:'navN4', homeNov:'true', forecastCover:'photo',
        real:{account:'free',me:{name:'Локальная проверка',sign:'Рыбы',nat:[]},spreadCredits:1, people:[], purchases:[],friends:[]},
        oracle:{needsPayment:()=>true,markUse}, buy, useOracleCredit });
      const open = inst.renderVals()[kind].go;
      open(); open();
      expect(useOracleCredit).toHaveBeenCalledTimes(1);
      expect(useOracleCredit).toHaveBeenCalledWith(kind, 'three', inst);
      expect(inst.state.screen).not.toBe(kind==='tarot' ? 'tarotDeck' : 'runeDeck');
      release({spreadId:'three',done});
      await Promise.resolve();
      expect(inst.state.screen).toBe(kind==='tarot' ? 'tarotDeck' : 'runeDeck');
      expect(done).toHaveBeenCalledTimes(1);
      expect(markUse).not.toHaveBeenCalled();
      expect(buy).not.toHaveBeenCalled();
      expect(inst.renderVals()[kind].preProof.shortHash).toMatch(/^#[a-f0-9]{10}$/);
    }
  } finally { jest.useRealTimers(); }
});

test('included spreads run first, and a pending debit is retried even when the displayed balance reaches zero', async () => {
  jest.useFakeTimers();
  try {
    const Component = loadCanvasComponent();
    const used = jest.fn();
    const useOracleCredit = jest.fn(async () => ({spreadId:'three',done:jest.fn()}));
    const real = {account:'free',me:{name:'Локальная проверка',sign:'Рыбы',nat:[]},spreadCredits:1,people:[],purchases:[],friends:[]};
    const available = new Component({start:'tarot',account:'free',vr:'navN4', homeNov:'true', forecastCover:'photo',
      real,oracle:{needsPayment:()=>false,markUse:used},useOracleCredit});
    available.renderVals().tarot.go();
    expect(available.state.screen).toBe('tarotDeck');
    expect(used).toHaveBeenCalledWith('tarot');
    expect(useOracleCredit).not.toHaveBeenCalled();
    const resumed = new Component({start:'runes',account:'free',vr:'navN4', homeNov:'true', forecastCover:'photo',
      real:{...real,spreadCredits:0,pendingSpreadKind:'runes'},oracle:{needsPayment:()=>true,markUse:used},useOracleCredit});
    expect(resumed.renderVals().runes.cta).toBe('Продолжить расклад');
    resumed.renderVals().runes.go();
    await Promise.resolve();
    expect(resumed.state.screen).toBe('runeDeck');
    expect(useOracleCredit).toHaveBeenCalledTimes(1);
  } finally { jest.useRealTimers(); }
});

describe('Release 1.0.35 vc40 UI and natal fixes', () => {
  test('Astrologer NEBO chat hides bottom tabs and uses WhatsApp-style pinned composer layout', () => {
    const Component = loadCanvasComponent();
    const inst = new Component({ start: 'today', account: 'plus', vr: 'navN4', homeNov: 'true', forecastCover: 'photo' });
    inst.openAstroChat();
    const vals = inst.renderVals();
    expect(vals.show.askAnswer).toBe(true);
    expect(vals.showTabs).toBe(false);
    expect(typeof vals.ask.chatMount).toBe('function');

    const tpl = fs.readFileSync(path.join(process.cwd(), 'lib/canvasApp/template.json'), 'utf8');
    expect(tpl).toContain('"class":"nb-astro-log"');
    expect(tpl).toContain('"class":"nb-astro-foot"');
    expect(tpl).toContain('"ref":"{{ ask.chatMount }}"');

    const canvasAppSrc = fs.readFileSync(path.join(process.cwd(), 'components/canvasApp/CanvasApp.tsx'), 'utf8');
    expect(canvasAppSrc).toContain(':host([data-theme="dark"]){background:#0A0B10;}');
    expect(canvasAppSrc).toContain('.nbs[data-screen="askAnswer"]{overflow:hidden!important;}');
    expect(canvasAppSrc).toContain('.nb-astro-foot{');
  });

  test('Year 2027 month card has no colored top bar stripe', () => {
    const tpl = fs.readFileSync(path.join(process.cwd(), 'lib/canvasApp/template.json'), 'utf8');
    expect(tpl).not.toContain('year.active.barColor');
  });

  test('buildCanvasChapters groups story paragraphs cleanly with truthful titles, real why basis, and chapter prev/next nav', () => {
    const chart = canonicalNatalChart();
    const interpretation = buildNatalInterpretation(chart, 'ru');
    const byTopic = (topic: string) => interpretation.meanings.find((m) => m.topics[0] === topic)?.id ?? interpretation.storyMeaningIds[0];
    const reading = {
      schemaVersion: 'natal-unified-reading-v1' as const,
      contractVersion: 'natal-unified-reading-v2' as const,
      interpretationVersion: interpretation.schemaVersion,
      tier: 'premium' as const,
      story: [
        { id: 'story:1', text: 'Первый абзац о характере и общем темпе.', meaningIds: [byTopic('character')] },
        { id: 'story:2', text: 'Второй абзац о том, как ты держишь ритм.', meaningIds: [byTopic('emotions')] },
        { id: 'story:3', text: 'Третий абзац про разговор и обмен мыслями.', meaningIds: [byTopic('communication')] },
        { id: 'story:4', text: 'Четвёртый абзац про слова и проверку версий.', meaningIds: [byTopic('communication')] },
        { id: 'story:5', text: 'Пятый абзац про дела и привычный способ действовать.', meaningIds: [byTopic('work')] },
      ],
      topics: interpretation.topics.slice(0, 3).map((topic, idx) => ({
        key: topic.key,
        title: topic.title,
        blocks: [
          { id: `topic:${topic.key}:1`, text: `Глубокий разбор темы ${idx + 1}, абзац один.`, meaningIds: topic.meaningIds.slice(0, 2) },
          { id: `topic:${topic.key}:2`, text: `Глубокий разбор темы ${idx + 1}, абзац два.`, meaningIds: topic.meaningIds.slice(2, 4).length ? topic.meaningIds.slice(2, 4) : topic.meaningIds.slice(0, 1) },
        ],
      })),
      meaningIds: interpretation.storyMeaningIds,
      evidenceIds: interpretation.evidence.slice(0, 4).map((e) => e.id),
    };

    const built = buildCanvasChapters(chart as never, reading, true);
    expect(built).not.toBeNull();
    // 5 blocks must group into 2 substantial chapters (3 + 2), never 5 tiny 1-paragraph chapters
    expect(built!.story).toHaveLength(2);
    expect(built!.story[0].paras).toHaveLength(3);
    expect(built!.story[1].paras).toHaveLength(2);
    expect(built!.story[0].title).toBe('Главное о тебе');
    expect(built!.story[1].title).not.toBe('Чувства и близость');
    expect(built!.story[0].why).toMatch(/^В твоей карте это опирается на:/);
    expect(built!.story[1].why).toMatch(/^В твоей карте это опирается на:/);
    expect(built!.topics.every((t) => typeof t.why === 'string' && t.why.startsWith('В твоей карте это опирается на:'))).toBe(true);

    const Component = loadCanvasComponent();
    const inst = new Component({
      start: 'mine',
      account: 'plus',
      vr: 'navN4',
      homeNov: 'true',
      forecastCover: 'photo',
      real: {
        account: 'plus',
        me: { name: 'Михаил', sign: 'Рыбы', nat: [], chReal: built },
        people: [], purchases: [], friends: [],
      },
    });
    const listVals = inst.renderVals();
    expect(listVals.chapters).toHaveLength(2);
    listVals.chapters[0].open();
    const ch1 = inst.renderVals().chapterPage;
    expect(ch1.hasWhy).toBe(true);
    expect(ch1.hasNav).toBe(true);
    expect(ch1.hasPrev).toBe(false);
    expect(ch1.hasNext).toBe(true);
    ch1.openNext();
    const ch2 = inst.renderVals().chapterPage;
    expect(ch2.title).toBe(built!.story[1].title);
    expect(ch2.hasPrev).toBe(true);
    expect(ch2.hasNext).toBe(false);
  });
});

describe('120/144Hz Android smoothness and zero-lag typing optimizations', () => {
  test('Android MainActivity requests max refresh rate and Manifest declares hardware acceleration', () => {
    const mainActivity = fs.readFileSync(
      path.join(process.cwd(), 'android/app/src/main/java/ru/tvoygoroskop/app/MainActivity.java'),
      'utf8',
    );
    const manifest = fs.readFileSync(
      path.join(process.cwd(), 'android/app/src/main/AndroidManifest.xml'),
      'utf8',
    );
    expect(mainActivity).toContain('requestHighRefreshRate()');
    expect(mainActivity).toContain('preferredDisplayModeId');
    expect(mainActivity).toContain('preferredRefreshRate');
    expect(mainActivity).toContain('getSupportedModes()');
    expect(mainActivity).toContain('getPhysicalWidth()');
    expect(mainActivity).toContain('getPhysicalHeight()');
    expect((manifest.match(/android:hardwareAccelerated="true"/g) || []).length).toBeGreaterThanOrEqual(2);
  });

  test('Canvas runtime normalizes WebkitBackdropFilter on Android and APP_CSS guards scroll layers', () => {
    const runtimeSrc = fs.readFileSync(path.join(process.cwd(), 'lib/canvasApp/runtime.tsx'), 'utf8');
    const canvasAppSrc = fs.readFileSync(path.join(process.cwd(), 'components/canvasApp/CanvasApp.tsx'), 'utf8');
    expect(runtimeSrc).toContain("key === 'backdropFilter' || key === 'WebkitBackdropFilter'");
    expect(runtimeSrc).toContain('Object.create(scope)');
    expect(canvasAppSrc).toContain('.nb-scrolling *,.nb-scrolling *::before,.nb-scrolling *::after{animation-play-state:paused!important;}');
    expect(canvasAppSrc).toContain('.nb-scrolling .nbs *{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;}');
    expect(canvasAppSrc).toContain('.h28-post{content-visibility:auto;contain-intrinsic-size:auto 380px;}');
    expect(canvasAppSrc).toContain('if (!isScrolling)');
  });

  test('Astrologer chat typing triggers zero setState re-renders while send/spread/reset still work', () => {
    const Component = loadCanvasComponent();
    const inst = new Component({
      start: 'askAnswer',
      account: 'plus',
      vr: 'navN4',
      homeNov: 'true',
      forecastCover: 'photo',
    });
    const spySetState = jest.spyOn(inst, 'setState');
    const vals = inst.renderVals();
    const mockInput = { value: '' };
    vals.ask.inputRef(mockInput);

    let typed = '';
    for (const ch of 'Что ждёт меня в любви и работе на этой неделе?') {
      typed += ch;
      mockInput.value = typed;
      vals.ask.onDraft({ target: mockInput });
    }
    expect(spySetState).toHaveBeenCalledTimes(0);
    expect(inst.readAstroDraft()).toBe(typed);

    vals.ask.send();
    expect(spySetState).toHaveBeenCalled();
    expect(inst.readAstroDraft()).toBe('');
    expect(mockInput.value).toBe('');
    const afterVals = inst.renderVals();
    expect(afterVals.ask.msgs.some((m: { text?: string }) => m.text === typed)).toBe(true);
  });

  test('Friend chat typing updates setState at most once per empty->non-empty transition and sends cleanly', () => {
    const Component = loadCanvasComponent();
    const inst = new Component({
      start: 'friends',
      account: 'plus',
      vr: 'navN4',
      homeNov: 'true',
      forecastCover: 'photo',
    });
    inst.setState({ fScr: 'socialChat', fWho: 'dariya' });
    const spySetState = jest.spyOn(inst, 'setState');
    const vals = inst.renderVals();
    const mockInput = { value: '' };
    vals.n.chatInputRef(mockInput);

    let typed = '';
    for (const ch of 'Привет! Как прошёл твой день? Пойдём гулять вечером?') {
      typed += ch;
      mockInput.value = typed;
      vals.n.chatInput({ target: mockInput });
    }
    expect(spySetState).toHaveBeenCalledTimes(1);
    expect(inst.renderVals().n.chatSendDisabled).toBe(false);

    inst.renderVals().n.chatSend();
    expect(inst.readSocialDraft()).toBe('');
    expect(mockInput.value).toBe('');
    expect(inst.renderVals().n.chatMessages.some((m: { text?: string }) => m.text === typed)).toBe(true);
  });
});

describe('Year screen Glowing Optical Dial', () => {
  const MONTHS_2027: Array<[string, string, string, string]> = [
    ['Январь 2027', 'Январь с проверкой на прочность', 'Спокойный старт года.', 'hard'],
    ['Февраль 2027', 'Тёплый разговор', 'Удачный месяц для встреч.', 'good'],
    ['Март 2027', 'Ясный план на весну', 'Ровный рабочий ритм.', 'calm'],
    ['Апрель 2027', 'Свежий импульс', 'Хорошо идут новые идеи.', 'good'],
    ['Май 2027', 'Свой ритм', 'Без спешки и гонки.', 'calm'],
    ['Июнь 2027', 'Проверяй детали', 'Не спеши с крупными решениями.', 'hard'],
    ['Июль 2027', 'Яркие встречи', 'Тёплый месяц для отдыха.', 'good'],
    ['Август 2027', 'Время плодов', 'Хорошая отдача в делах.', 'good'],
    ['Сентябрь 2027', 'Сильный рывок', 'Ясность в работе и планах.', 'good'],
    ['Октябрь 2027', 'Настройка баланса', 'Спокойный ритм осени.', 'calm'],
    ['Ноябрь 2027', 'Глубина и порядок', 'Честные решения без суеты.', 'calm'],
    ['Декабрь 2027', 'Тёплый финал года', 'Завершение года в лёгком тоне.', 'good'],
  ];

  const BEST_2027: Array<[string, string]> = [
    ['Любовь', 'февраль и июль'],
    ['Дела', 'сентябрь и декабрь'],
    ['Деньги', 'август и декабрь'],
    ['Осторожно', 'январь и июнь'],
  ];

  test('renders all 12 months strictly in chronological order 01..12 with rich Light/Dark dialGlow, optical depth, tap, jump, and pointer drag', () => {
    const Component = loadCanvasComponent();
    const real = {
      account: 'plus',
      yearAhead: true,
      me: { name: 'Михаил', sign: 'Рыбы', nat: [], chartMissing: false },
      people: [],
      purchases: [],
      friends: [],
      feed: [],
      year: {
        rows: MONTHS_2027,
        best: BEST_2027,
        forCalendarYear: () => ({ rows: MONTHS_2027, best: BEST_2027 }),
      },
    };
    const inst = new Component({
      start: 'year',
      account: 'plus',
      theme: 'light',
      vr: 'navN4',
      homeNov: 'true',
      real,
    });

    const v0 = inst.renderVals();
    expect(v0.show.year).toBe(true);
    expect(v0.year.seasonTabs).toBeUndefined();
    expect(v0.year.seasonMonthBtns).toBeUndefined();
    expect(v0.year.dialItems).toHaveLength(12);

    // Strictly chronological Jan (01) -> Dec (12), December is index 11, NEVER after February
    expect(v0.year.dialItems.map((it: { num: string }) => it.num)).toEqual([
      '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12',
    ]);
    expect(v0.year.dialItems.map((it: { monthOnly: string }) => it.monthOnly)).toEqual([
      'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
      'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
    ]);
    expect(v0.year.dialItems[2].monthOnly).toBe('Март');
    expect(v0.year.dialItems[11].monthOnly).toBe('Декабрь');

    // Initial active month = Январь (idx 0, tone hard -> amber #F27D3B)
    expect(v0.year.active.monthOnly).toBe('Январь');
    expect(v0.year.dial.railTf).toBe('translate3d(calc(50% - 44px), 0, 0)');
    expect(v0.year.dial.status).toBe('Январь · 1/12');
    expect(v0.year.dial.hint).toBe('Крути шкалу или тапай по бокам');
    expect(v0.year.dialGlow.hex).toBe('#F27D3B');
    expect(v0.year.dialGlow.rgb).toBe('242, 125, 59');
    expect(v0.year.dialGlow.shellBg).toContain('rgba(242, 125, 59, 0.12)');
    expect(v0.year.dialGlow.auraBg).toContain('rgba(242, 125, 59, 0.28)');
    expect(v0.year.dialGlow.lensBorder).toContain('rgba(242, 125, 59, 0.56)');

    // Optical depth scales & opacity across active / dist 1 / dist >= 2
    expect(v0.year.dialItems[0]).toMatchObject({ active: true, label: 'Январь', tf: 'scale(1.06)', op: '1', tickH: '11px' });
    expect(v0.year.dialItems[1]).toMatchObject({ active: false, label: 'Фев', tf: 'scale(0.88)', op: '0.58', tickH: '8px' });
    expect(v0.year.dialItems[2]).toMatchObject({ active: false, label: 'Мар', tf: 'scale(0.78)', op: '0.30', tickH: '6px' });

    // Switching to December (idx 11, good -> emerald #1FA866) updates active, rail offset, status, and glow
    v0.year.dialItems[11].pick();
    const vDec = inst.renderVals();
    expect(vDec.year.active.monthOnly).toBe('Декабрь');
    expect(vDec.year.dial.activeIdx).toBe(11);
    expect(vDec.year.dial.railTf).toBe('translate3d(calc(50% - 1012px), 0, 0)');
    expect(vDec.year.dial.status).toBe('Декабрь · 12/12');
    expect(vDec.year.dialItems[11]).toMatchObject({ active: true, label: 'Декабрь', tf: 'scale(1.06)', op: '1' });
    expect(vDec.year.dialGlow.hex).toBe('#1FA866');
    expect(vDec.year.dialGlow.rgb).toBe('31, 168, 102');

    // Long active month name (>7 chars: Сентябрь) uses compact short label inside 100px reticle
    vDec.year.dialItems[8].pick();
    const vSep = inst.renderVals();
    expect(vSep.year.active.monthOnly).toBe('Сентябрь');
    expect(vSep.year.dialItems[8].label).toBe('Сен');
    expect(vSep.year.dial.railTf).toBe('translate3d(calc(50% - 748px), 0, 0)');

    // Switching to Dark theme + calm month (Март, idx 2 -> indigo #635BFF) updates luminous dark glow
    inst.setState({ theme: 'dark' });
    vSep.year.dialItems[2].pick();
    const vMarDark = inst.renderVals();
    expect(vMarDark.year.active.monthOnly).toBe('Март');
    expect(vMarDark.year.dialGlow.hex).toBe('#635BFF');
    expect(vMarDark.year.dialGlow.rgb).toBe('99, 91, 255');
    expect(vMarDark.year.dialGlow.shellBg).toContain('rgba(99, 91, 255, 0.15)');
    expect(vMarDark.year.dialGlow.shellBg).toContain('rgba(19, 22, 34, 0.96)');
    expect(vMarDark.year.dialGlow.auraBg).toContain('rgba(99, 91, 255, 0.38)');
    expect(vMarDark.year.dial.railTf).toBe('translate3d(calc(50% - 220px), 0, 0)');

    // Highlight tile jump moves dial smoothly (and toggles between 1st and 2nd best month on repeat tap)
    vMarDark.year.best[0].jump(); // 'февраль и июль' -> Февраль (idx 1)
    expect(inst.renderVals().year.active.monthOnly).toBe('Февраль');
    inst.renderVals().year.best[0].jump(); // already on Февраль -> Июль (idx 6)
    expect(inst.renderVals().year.active.monthOnly).toBe('Июль');

    // Horizontal pointer drag scrubs across months and snaps cleanly on pointerup
    const mockRail = { style: { transform: '' }, classList: { add: jest.fn(), remove: jest.fn() }, offsetWidth: 358 };
    const mockShell = {
      clientWidth: 358,
      getBoundingClientRect: () => ({ width: 358 }),
      setPointerCapture: jest.fn(),
      releasePointerCapture: jest.fn(),
    };
    const vDrag = inst.renderVals();
    vDrag.year.dial.shellRef(mockShell);
    vDrag.year.dial.railRef(mockRail);
    vDrag.year.dial.down({ pointerId: 1, pointerType: 'touch', clientX: 250, clientY: 120, currentTarget: mockShell });
    // Drag left by 176px (2 items forward from idx 6 Июль -> idx 8 Сентябрь)
    vDrag.year.dial.move({ pointerId: 1, clientX: 74, clientY: 122 });
    expect(mockShell.setPointerCapture).toHaveBeenCalledWith(1);
    expect(mockRail.classList.add).toHaveBeenCalledWith('dragging');
    expect(inst.renderVals().year.active.monthOnly).toBe('Сентябрь');
    vDrag.year.dial.up({ pointerId: 1 });
    expect(mockRail.classList.remove).toHaveBeenCalledWith('dragging');
    expect(inst.renderVals().year.dial.railCls).toBe('nb-year-dial-rail');
    expect(inst.renderVals().year.dial.railTf).toBe('translate3d(calc(50% - 748px), 0, 0)');

    // Template and CanvasApp CSS include required optical dial classes and zero legacy season picker
    const tplRaw = fs.readFileSync(path.join(process.cwd(), 'lib/canvasApp/template.json'), 'utf8');
    const canvasAppRaw = fs.readFileSync(path.join(process.cwd(), 'components/canvasApp/CanvasApp.tsx'), 'utf8');
    for (const cls of ['nb-year-dial-shell', 'nb-year-dial-aura', 'nb-year-dial-lens', 'nb-year-dial-ptr', 'nb-year-dial-rail']) {
      expect(tplRaw).toContain(cls);
      expect(canvasAppRaw).toContain(`.${cls}`);
    }
    expect(tplRaw).not.toContain('year.seasonTabs');
    expect(tplRaw).not.toContain('year.seasonMonthBtns');
  });
});
