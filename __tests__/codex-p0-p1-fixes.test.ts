import fs from 'fs';
import path from 'path';

const mockPoolQuery = jest.fn();

jest.mock('../lib/db', () => ({
  getPrimaryPool: () => ({
    query: (...args: unknown[]) => mockPoolQuery(...args),
  }),
}));

jest.mock('../components/nebo/PeriodViews', () => ({
  dayEase: () => 50,
  dayFace: () => ['ok', '', ''],
}));

import {
  TAROT_CARDS,
  TAROT_SPREAD_DEFS,
  buildDayCardProof,
  dealTarotFan,
  getTarotSpreadDef,
  resolveTarotSpread,
  sha256Hex,
  tarotCardLabel,
} from '../lib/tarot';
import {
  RUNE_BAG_DETAILS,
  RUNE_BAG_LABEL,
  RUNE_SPREAD_DEFS,
  buildDayRuneProof,
  dayRuneTrio,
  dealRuneBag,
  getRuneSpreadDef,
  resolveRuneSpread,
} from '../lib/runes';
import { CHINESE_ELEMENT_DETAIL, CHINESE_PROFILES } from '../lib/chineseHoroscope';
import { getPythCellReading, NUM_BDAY_RICH, NUM_DAY_RICH, NUM_PERS_RICH, NUM_SOUL_RICH } from '../lib/numerologyRich';
import { computeNameCompatibility } from '../lib/nameCompatibility';
import { buildCanvasRealData } from '../lib/canvasApp/realData';
import {
  __resetFeedCommunitySchemaCacheForTest,
  createFeedComment,
  listAdminFeedViews,
  listFeedComments,
  recordFeedView,
} from '../lib/neboFeedCommunity';
import { NEBO_FEED_COMMUNITY_SCHEMA_SQL } from '../lib/neboFeedCommunitySchema';
import { getRuneDayTheme, getTarotDayTheme } from '../lib/oracleThemes';
import type { UserProfile } from '../types';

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
    {
      innerWidth: 390,
      innerHeight: 844,
      addEventListener() {},
      removeEventListener() {},
      matchMedia: () => ({ matches: false }),
      location: { href: 'https://localhost/', search: '', pathname: '/' },
    },
    { createElement() { return { style: {} }; } },
    { getItem() { return null; }, setItem() {} },
    { userAgent: 'Android' },
  );
}

describe('Codex P0/P1 regression tests', () => {
  describe('P0 #2: Latin name + unknown birth time + chartMissing renders without throwing', () => {
    test('real profile ("Test", 1995-06-16, London, birthTimeMode: unknown, chartMissing: true) renders all tabs, segments, and numerology popups cleanly', () => {
      const Component = loadCanvasComponent();
      const latinProfile: UserProfile & { birthTimeMode: 'unknown' } = {
        id: 'p0-regression-user',
        name: 'Test',
        birthDate: '1995-06-16',
        birthTime: '',
        birthTimeMode: 'unknown',
        birthPlace: 'London',
        birthLatitude: 51.5072,
        birthLongitude: -0.1276,
        birthTimezone: 'Europe/London',
        isSetup: true,
        language: 'ru',
        theme: 'light',
        isPremium: false,
      };

      const real = {
        ...buildCanvasRealData(latinProfile, null),
        feed: [],
        people: [],
        purchases: [],
        friends: [],
        oracle: { needsPayment: () => false },
      };

      expect(real.me.name).toBe('Test');
      expect(real.me.chartMissing).toBe(true);
      expect(real.me.nat).toEqual([]);

      // All 4 main bottom tabs must render cleanly without throwing TypeError (reading '0')
      for (const nextPage of ['home', 'astro', 'people', 'more']) {
        const inst = new Component({
          start: 'today',
          account: 'free',
          vr: 'navN4',
          homeNov: 'true',
          forecastCover: 'photo',
          natalStyle: 'b',
          layout: 'f',
          nextPage,
          real,
        });
        // Simulate onboarding/profile Latin uname ('Test') to exercise Latin letterNum/nameNum path directly
        inst.setState({ uname: 'Test' });
        const vals = inst.renderVals();
        expect(vals.show.app).toBe(true);
        expect(vals.numx.name).toBe('Test');
        expect(vals.numx.letters).toHaveLength(4);
        expect(Number(vals.numx.nameN)).toBeGreaterThanOrEqual(1);
        expect(Number(vals.numx.nameN)).toBeLessThanOrEqual(9);
        expect(vals.numx.nameTitle.length).toBeGreaterThan(0);
      }

      // All core screens and Mine segments (including numbers/matrix/natal/tarot/runes)
      const inst = new Component({
        start: 'today',
        account: 'free',
        vr: 'navN4',
        homeNov: 'true',
        forecastCover: 'photo',
        natalStyle: 'b',
        layout: 'f',
        nextPage: 'home',
        real,
      });
      inst.setState({ uname: 'Test' });

      for (const seg of ['natal', 'matrix', 'numbers', 'tarot', 'runes']) {
        inst.setState({ navHub: null, screen: 'mine', seg, popup: null });
        const vals = inst.renderVals();
        expect(vals.show.app).toBe(true);
      }

      for (const scr of ['today', 'signs', 'pair', 'moon', 'rest', 'tests', 'year', 'profile', 'purchases', 'plus']) {
        inst.setState({ navHub: null, screen: scr, popup: null });
        const vals = inst.renderVals();
        expect(vals).toBeTruthy();
      }

      // Numerology popups including numFull_name (which indexes NUM_NAME[nn.n - 1][0])
      for (const popup of ['numFull_name', 'numFull_year', 'numFull_month', 'dayNumber', 'nmr_soul', 'nmr_pers', 'nmr_bday', 'nmr_lesson']) {
        inst.setState({ navHub: null, screen: 'mine', seg: 'numbers', popup });
        const vals = inst.renderVals();
        expect(vals.pop.on).toBe(true);
        expect(vals.pop.title.length).toBeGreaterThan(0);
      }

      // Edge case: name with digits/symbols only must still fall back to valid index >= 1
      const digitReal = {
        ...real,
        me: { ...real.me, name: '12345' },
      };
      const digitInst = new Component({
        start: 'today',
        account: 'free',
        vr: 'navN4',
        homeNov: 'true',
        nextPage: 'home',
        real: digitReal,
      });
      digitInst.setState({ navHub: null, screen: 'mine', seg: 'numbers', popup: 'numFull_name', uname: '12345' });
      const digitVals = digitInst.renderVals();
      expect(digitVals.numx.name).toBe('12345');
      expect(digitVals.numx.nameN).toBe('1');
      expect(digitVals.pop.on).toBe(true);
      expect(digitVals.pop.title.length).toBeGreaterThan(0);
    });
  });

  describe('P1 #3: neboFeedCommunity auto-creates schema via NEBO_FEED_COMMUNITY_SCHEMA_SQL before querying', () => {
    beforeEach(() => {
      jest.resetAllMocks();
      __resetFeedCommunitySchemaCacheForTest();
      mockPoolQuery.mockResolvedValue({ rows: [] });
    });

    test('listFeedComments runs NEBO_FEED_COMMUNITY_SCHEMA_SQL before SELECT and caches readiness', async () => {
      mockPoolQuery
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({
          rows: [{ id: '1', name: 'Анна', text: 'Привет', created_at: '2026-12-07T09:00:00.000Z', total: '1' }],
        })
        .mockResolvedValueOnce({ rows: [] });

      const first = await listFeedComments('nebo-news-0001');
      expect(first.total).toBe(1);
      expect(mockPoolQuery).toHaveBeenCalledTimes(2);
      expect(mockPoolQuery.mock.calls[0][0]).toBe(NEBO_FEED_COMMUNITY_SCHEMA_SQL);
      expect(String(mockPoolQuery.mock.calls[1][0])).toContain('FROM nebo_feed_comments');

      // Second call skips DDL because schema promise is cached
      await listFeedComments('nebo-news-0001');
      expect(mockPoolQuery).toHaveBeenCalledTimes(3);
      expect(String(mockPoolQuery.mock.calls[2][0])).toContain('FROM nebo_feed_comments');
    });

    test('createFeedComment runs NEBO_FEED_COMMUNITY_SCHEMA_SQL before querying users or inserting', async () => {
      mockPoolQuery
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [{ name: 'Михаил' }] })
        .mockResolvedValueOnce({
          rows: [{ id: '9', name: 'Михаил', text: 'Классный пост', created_at: '2026-12-07T09:05:00.000Z' }],
        });

      const created = await createFeedComment('nebo-news-0001', '42', 'Классный пост');
      expect(created.id).toBe('9');
      expect(mockPoolQuery.mock.calls[0][0]).toBe(NEBO_FEED_COMMUNITY_SCHEMA_SQL);
      expect(String(mockPoolQuery.mock.calls[1][0])).toContain('SELECT name FROM users');
      expect(String(mockPoolQuery.mock.calls[2][0])).toContain('INSERT INTO nebo_feed_comments');
    });

    test('recordFeedView and listAdminFeedViews run NEBO_FEED_COMMUNITY_SCHEMA_SQL before querying', async () => {
      await recordFeedView('nebo-news-0001', '42', new Date('2026-12-07T10:00:00.000Z'));
      expect(mockPoolQuery.mock.calls[0][0]).toBe(NEBO_FEED_COMMUNITY_SCHEMA_SQL);
      expect(String(mockPoolQuery.mock.calls[1][0])).toContain('WITH new_view AS');

      __resetFeedCommunitySchemaCacheForTest();
      mockPoolQuery.mockClear();
      mockPoolQuery
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [{ post_id: 'nebo-news-0001', view_count: '7' }] });

      const views = await listAdminFeedViews();
      expect(views).toEqual([expect.objectContaining({ postId: 'nebo-news-0001', views: 7 })]);
      expect(mockPoolQuery.mock.calls[0][0]).toBe(NEBO_FEED_COMMUNITY_SCHEMA_SQL);
      expect(String(mockPoolQuery.mock.calls[1][0])).toContain('FROM nebo_feed_view_totals');
    });

    test('clears schema cache on DDL failure so subsequent call retries schema creation', async () => {
      mockPoolQuery
        .mockRejectedValueOnce(new Error('temporary connection failure'))
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [] });

      await expect(listFeedComments('nebo-news-0001')).rejects.toThrow('temporary connection failure');
      const retried = await listFeedComments('nebo-news-0001');
      expect(retried).toEqual({ comments: [], total: 0 });
      expect(mockPoolQuery).toHaveBeenCalledTimes(3);
      expect(mockPoolQuery.mock.calls[0][0]).toBe(NEBO_FEED_COMMUNITY_SCHEMA_SQL);
      expect(mockPoolQuery.mock.calls[1][0]).toBe(NEBO_FEED_COMMUNITY_SCHEMA_SQL);
      expect(String(mockPoolQuery.mock.calls[2][0])).toContain('FROM nebo_feed_comments');
    });
  });
});
