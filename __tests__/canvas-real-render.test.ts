import fs from 'fs';
import path from 'path';

describe('CanvasApp real-account render smoke', () => {
  test('renders all main tabs and screens with a real logged-in account (empty friends) without throwing', () => {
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
    }
    const Component = new Function(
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

    const realVariants = [
      {
        account: 'plus',
        me: { name: 'Михаил', sign: 'Рыбы', sub: '6 марта 1989', nat: [], big3: [['', ''], ['', ''], ['', '']], highlights: [], chartMissing: false },
        today: { dateLine: '2 декабря', headline: 'День азарта', summary: 'Тест' },
        feed: [{ id: 'nebo-news-0001', dateKey: '2026-12-01', timeMsk: '09:00', category: 'Сезон', title: 'С первым днём зимы!', body: 'Текст', imageUrl: 'https://api.tvoi-goroskop.ru/assets/nebo-feed/nebo-news-0001.webp', emoji: null, kind: 'event' }],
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
});
