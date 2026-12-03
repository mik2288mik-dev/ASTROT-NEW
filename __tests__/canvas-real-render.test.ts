import fs from 'fs';
import path from 'path';
import { parseNoaa27DayOutlook, parseNoaaKpForecast } from '../lib/spaceWeather';
import { TAROT_CARDS } from '../lib/tarot';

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
    'DCLogic', 'TAROT_DECK_LABEL', 'TAROT_DECK_DETAILS', 'TAROT_EXAMPLE',
    'window', 'document', 'localStorage', 'navigator',
    code,
  )(
    DCLogic,
    'Колода Уэйта — Смит',
    '78 карт',
    { question: 'Q', texts: ['a', 'b', 'c'], meaning: 'm', advice: 'adv' },
    { innerWidth: 390, innerHeight: 844, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false }), location: { href: 'https://localhost/', search: '', pathname: '/' } },
    { createElement() { return { style: {} }; } },
    { getItem() { return null; }, setItem() {} },
    { userAgent: 'Android' },
  );
}

describe('CanvasApp real-account render smoke', () => {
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

  test('uses real current Moscow date for cover badge, fills daily yes/no, and publishes feed comments instantly', () => {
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
    expect(post.viewsLabel).toMatch(/^\d+(,\dK)?$/);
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
    vals2.n.h28Posts[0].send();
    const vals3 = inst.renderVals();
    expect(vals3.n.h28Posts[0].comments.some((c: { text: string }) => c.text === 'Отличная новость!')).toBe(true);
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
      for (const field of [card.keyword, card.day, card.past, card.now, card.next, card.advice]) {
        expect(typeof field).toBe('string');
        expect(field.trim().length).toBeGreaterThan(8);
      }
      expect(card.day).not.toMatch(/На карте человек|На \S+ (жезлов|кубков|мечей|пентаклей)/i);
    }
    expect(fs.existsSync(path.join(tarotDir, 'back.webp'))).toBe(true);
  });
});
