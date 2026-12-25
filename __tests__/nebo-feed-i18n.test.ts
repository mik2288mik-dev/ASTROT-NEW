import fs from 'fs';
import path from 'path';
import type { NextApiRequest, NextApiResponse } from 'next';
import rawPostsEn from '../data/neboFeedPosts.en.json';
import rawPostsEs from '../data/neboFeedPosts.es.json';
import rawViralEn from '../data/neboFeedAstroViral50.en.json';
import rawViralEs from '../data/neboFeedAstroViral50.es.json';
import rawViralRu from '../data/neboFeedAstroViral50.json';
import {
  formatNeboFeedDateLabel,
  getAutoFeedForDate,
  getNeboFeed,
  getRecentAutoFeed,
  normalizeNeboFeedLanguage,
  type NeboFeedPost,
} from '../lib/neboFeed';
import feedHandler, { type NeboFeedApiResponse } from '../pages/api/app/feed';

jest.mock('../lib/auth/appAuth', () => ({
  requireAppUser: jest.fn().mockResolvedValue({ id: 'guest-user', isGuest: true }),
}));

jest.mock('../lib/neboFeedEditor', () => ({
  getRecentNeboEditorPosts: jest.fn().mockResolvedValue([
    {
      id: 'nebo-editor-2026-12-25',
      publishedAt: '2026-12-25T17:00:00+03:00',
      dateKey: '2026-12-25',
      timeMsk: '17:00',
      category: 'Редакция',
      title: 'Русский вопрос редакции',
      body: 'Как проходит твой вечер сегодня?',
      imageUrl: null,
      emoji: '✨',
      kind: 'editorial',
    },
  ]),
}));

jest.mock('../lib/neboFeedAdmin', () => ({
  applyAdminFeedOverrides: jest.fn(async (autoPosts: NeboFeedPost[]) => [
    ...autoPosts,
    {
      id: 'nebo-admin-ru-only',
      publishedAt: '2026-12-25T14:00:00+03:00',
      dateKey: '2026-12-25',
      timeMsk: '14:00',
      category: 'Редакция',
      title: 'Админский пост на русском',
      body: 'Тестовый текст для русской ленты.',
      imageUrl: null,
      emoji: '✨',
      kind: 'editorial',
    },
  ]),
}));

const CYRILLIC_RE = /[\u0400-\u04FF]/;
const EM_OR_EN_DASH_RE = /[\u2013\u2014]/;
const EMOJI_RE = /\p{Extended_Pictographic}/u;

function createMockRes() {
  let statusCode = 200;
  let body: unknown = null;
  const headers: Record<string, string> = {};
  const res = {
    setHeader(key: string, value: string) {
      headers[key] = value;
      return res;
    },
    status(code: number) {
      statusCode = code;
      return res;
    },
    json(payload: unknown) {
      body = payload;
      return res;
    },
  } as unknown as NextApiResponse;
  return { res, getStatus: () => statusCode, getBody: () => body, headers };
}

describe('NEBO Feed JSON datasets (EN & ES)', () => {
  it('validates neboFeedAstroViral50.en.json and .es.json against RU schema with 0 Cyrillic, 0 dashes, 0 emojis', () => {
    const ruItems = rawViralRu as Array<{ id: string; date: string; timeMsk: string; ctaScreen: string; image: { local_path: string } | null }>;

    for (const [label, items, expectedCategory] of [
      ['EN', rawViralEn, 'Astro News'],
      ['ES', rawViralEs, 'Astronoticias'],
    ] as const) {
      expect(Array.isArray(items)).toBe(true);
      expect(items).toHaveLength(50);

      const serialized = JSON.stringify(items);
      expect(CYRILLIC_RE.test(serialized)).toBe(false);
      expect(EM_OR_EN_DASH_RE.test(serialized)).toBe(false);
      expect(EMOJI_RE.test(serialized)).toBe(false);

      for (let i = 0; i < 50; i += 1) {
        const item = items[i] as Record<string, unknown>;
        const ru = ruItems[i];
        expect(item.id).toBe(ru.id);
        expect(item.date).toBe(ru.date);
        expect(item.timeMsk).toBe(ru.timeMsk);
        expect(item.ctaScreen).toBe(ru.ctaScreen);
        expect(item.category).toBe(expectedCategory);
        expect(typeof item.title).toBe('string');
        expect((item.title as string).length).toBeGreaterThan(10);
        expect(typeof item.body).toBe('string');
        expect((item.body as string).length).toBeGreaterThan(40);
        expect(typeof item.pushTitle).toBe('string');
        expect(typeof item.pushBody).toBe('string');

        if (ru.image) {
          const img = item.image as { local_path: string; status: string } | null;
          expect(img?.local_path).toBe(ru.image.local_path);
          const diskPath = path.join(process.cwd(), ...ru.image.local_path.split('/'));
          expect(fs.existsSync(diskPath)).toBe(true);
        } else {
          expect(item.image).toBeNull();
        }
      }
      expect(new Set((items as Array<{ title: string }>).map((x) => x.title)).size).toBe(50);
      expect(label).toBeTruthy();
    }
  });

  it('validates neboFeedPosts.en.json and .es.json cover the full year with 0 Cyrillic, 0 dashes, 0 emojis', () => {
    for (const items of [rawPostsEn, rawPostsEs]) {
      expect(Array.isArray(items)).toBe(true);
      expect(items.length).toBeGreaterThanOrEqual(300);

      const serialized = JSON.stringify(items);
      expect(CYRILLIC_RE.test(serialized)).toBe(false);
      expect(EM_OR_EN_DASH_RE.test(serialized)).toBe(false);
      expect(EMOJI_RE.test(serialized)).toBe(false);

      const ids = new Set<string>();
      for (const item of items as Array<Record<string, unknown>>) {
        expect(typeof item.id).toBe('string');
        expect(ids.has(item.id as string)).toBe(false);
        ids.add(item.id as string);
        expect(typeof item.title).toBe('string');
        expect((item.title as string).trim().length).toBeGreaterThan(5);
        expect(typeof item.body).toBe('string');
        expect((item.body as string).trim().length).toBeGreaterThan(20);
        expect(typeof item.category).toBe('string');
        expect(typeof item.publish_date).toBe('string');
      }
    }
  });
});

describe('getNeboFeed multi-language routing (RU / EN / ES)', () => {
  it('normalizes language codes cleanly with ru fallback', () => {
    expect(normalizeNeboFeedLanguage('en')).toBe('en');
    expect(normalizeNeboFeedLanguage('en-US')).toBe('en');
    expect(normalizeNeboFeedLanguage('es')).toBe('es');
    expect(normalizeNeboFeedLanguage('es-MX')).toBe('es');
    expect(normalizeNeboFeedLanguage('ru-RU')).toBe('ru');
    expect(normalizeNeboFeedLanguage(undefined)).toBe('ru');
    expect(normalizeNeboFeedLanguage('fr')).toBe('ru');
  });

  it('returns rich live EN and ES feeds with zero Cyrillic and zero em-dashes across the year', () => {
    const sampleDates = [
      new Date('2026-12-25T18:00:00+03:00'),
      new Date('2027-03-20T18:00:00+03:00'),
      new Date('2027-07-15T18:00:00+03:00'),
      new Date('2028-05-10T18:00:00+03:00'), // fallback fill year
    ];

    for (const lang of ['en', 'es'] as const) {
      for (const now of sampleDates) {
        const posts = getNeboFeed({ lang, days: 14, now });
        expect(posts.length).toBeGreaterThanOrEqual(14);
        for (const post of posts) {
          const text = `${post.category}\n${post.title}\n${post.body}\n${post.pushTitle || ''}\n${post.pushBody || ''}`;
          expect(CYRILLIC_RE.test(text)).toBe(false);
          expect(EM_OR_EN_DASH_RE.test(text)).toBe(false);
        }
      }

      // Viral opener on 2026-12-23 surfaces with verified WebP
      const dec23 = getNeboFeed({ lang, dateKey: '2026-12-23' });
      const viralOpener = dec23.find((p) => p.id === 'astro-viral-01:2026-12-23');
      expect(viralOpener).toBeDefined();
      expect(viralOpener?.imageUrl).toBe('/assets/nebo-feed/nebo-astro-viral-01.webp');
      expect(viralOpener?.category).toBe(lang === 'en' ? 'Astro News' : 'Astronoticias');
    }
  });

  it('keeps RU behavior 100% identical to getRecentAutoFeed and getAutoFeedForDate', () => {
    const now = new Date('2026-12-25T18:00:00+03:00');
    expect(getNeboFeed({ lang: 'ru', days: 14, now })).toEqual(getRecentAutoFeed(14, now));
    expect(getNeboFeed({ lang: 'ru', dateKey: '2026-12-23' })).toEqual(getAutoFeedForDate('2026-12-23'));

    // Regression: Dec 23 2026 RU feed still excludes March 8 holiday
    const dec23Ru = getNeboFeed({ lang: 'ru', dateKey: '2026-12-23' });
    expect(dec23Ru.some((p) => p.id === 'astro-viral-01:2026-12-23')).toBe(true);
    expect(dec23Ru.some((p) => p.id.startsWith('nebo-news-0143'))).toBe(false);
  });

  it('formats relative and calendar feed date labels cleanly in RU, EN, and ES', () => {
    expect(formatNeboFeedDateLabel('2026-12-25', 'ru', '2026-12-25')).toBe('Сегодня');
    expect(formatNeboFeedDateLabel('2026-12-24', 'ru', '2026-12-25')).toBe('Вчера');
    expect(formatNeboFeedDateLabel('2026-12-20', 'ru', '2026-12-25')).toBe('20 декабря');

    expect(formatNeboFeedDateLabel('2026-12-25', 'en', '2026-12-25')).toBe('Today');
    expect(formatNeboFeedDateLabel('2026-12-24', 'en', '2026-12-25')).toBe('Yesterday');
    expect(formatNeboFeedDateLabel('2026-12-20', 'en', '2026-12-25')).toBe('Dec 20');

    expect(formatNeboFeedDateLabel('2026-12-25', 'es', '2026-12-25')).toBe('Hoy');
    expect(formatNeboFeedDateLabel('2026-12-24', 'es', '2026-12-25')).toBe('Ayer');
    expect(formatNeboFeedDateLabel('2026-12-20', 'es', '2026-12-25')).toBe('20 dic');
  });
});

describe('/api/app/feed multi-language API route', () => {
  it('resolves language from query ?lang=en and prevents Russian DB posts from leaking', async () => {
    const req = { method: 'GET', query: { lang: 'en', days: '14' }, headers: {} } as unknown as NextApiRequest;
    const mock = createMockRes();
    await feedHandler(req, mock.res);

    expect(mock.getStatus()).toBe(200);
    expect(mock.headers['Vary']).toBe('X-NEBO-Lang');
    const payload = mock.getBody() as NeboFeedApiResponse;
    expect(payload.meta.lang).toBe('en');
    expect(payload.posts.length).toBeGreaterThan(0);
    expect(CYRILLIC_RE.test(payload.meta.todayLabel)).toBe(false);
    for (const label of Object.values(payload.meta.dateLabels)) {
      expect(CYRILLIC_RE.test(label)).toBe(false);
    }
    for (const post of payload.posts) {
      expect(CYRILLIC_RE.test(`${post.category}\n${post.title}\n${post.body}`)).toBe(false);
    }
  });

  it('resolves language from x-nebo-lang: es header and returns clean Spanish posts & date labels', async () => {
    const req = { method: 'GET', query: { days: '14' }, headers: { 'x-nebo-lang': 'es-MX' } } as unknown as NextApiRequest;
    const mock = createMockRes();
    await feedHandler(req, mock.res);

    expect(mock.getStatus()).toBe(200);
    const payload = mock.getBody() as NeboFeedApiResponse;
    expect(payload.meta.lang).toBe('es');
    expect(payload.posts.length).toBeGreaterThan(0);
    expect(CYRILLIC_RE.test(payload.meta.todayLabel)).toBe(false);
    for (const post of payload.posts) {
      expect(CYRILLIC_RE.test(`${post.category}\n${post.title}\n${post.body}`)).toBe(false);
    }
  });

  it('defaults to ru and preserves Russian editorial/admin posts', async () => {
    const req = { method: 'GET', query: {}, headers: {} } as unknown as NextApiRequest;
    const mock = createMockRes();
    await feedHandler(req, mock.res);

    expect(mock.getStatus()).toBe(200);
    const payload = mock.getBody() as NeboFeedApiResponse;
    expect(payload.meta.lang).toBe('ru');
    expect(payload.posts.some((p) => p.id === 'nebo-editor-2026-12-25')).toBe(true);
    expect(payload.posts.some((p) => p.id === 'nebo-admin-ru-only')).toBe(true);
  });
});

describe('Google Play Store Listing & 23-SKU Catalog docs verification', () => {
  it('has zero em-dashes and zero emojis in STORE_LISTING.md and PLAY_CONSOLE_SKU_CATALOG.md', () => {
    const listingPath = path.join(process.cwd(), 'docs', 'store', 'google-play', 'STORE_LISTING.md');
    const catalogPath = path.join(process.cwd(), 'docs', 'store', 'google-play', 'PLAY_CONSOLE_SKU_CATALOG.md');

    const listing = fs.readFileSync(listingPath, 'utf8');
    const catalog = fs.readFileSync(catalogPath, 'utf8');

    expect(EM_OR_EN_DASH_RE.test(listing)).toBe(false);
    expect(EMOJI_RE.test(listing)).toBe(false);
    expect(EM_OR_EN_DASH_RE.test(catalog)).toBe(false);
    expect(EMOJI_RE.test(catalog)).toBe(false);

    // Verify all 23 Google Play SKUs are documented in the catalog
    const expectedSkus = [
      'premium_month',
      'premium_quarter',
      'premium_year',
      'natal_full',
      'year_ahead',
      'season_ahead',
      'questions_10',
      'questions_3',
      'astro_unlimited_7d',
      'astro_unlimited_30d',
      'person_reading',
      'poster_sky',
      'eso_year',
      'eso_month',
      'spread_one',
      'spread_3',
      'tips_149',
      'tips_199',
      'tips_597',
      'tips_995',
      'gift_plus_1m',
      'gift_plus_3m',
      'gift_plus_12m',
    ];
    for (const sku of expectedSkus) {
      expect(catalog).toContain(`\`${sku}\``);
    }
  });
});
