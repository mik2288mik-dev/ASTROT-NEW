import fs from 'fs';
import path from 'path';
import type { NextApiRequest, NextApiResponse } from 'next';
import rawAstroViral50 from '../data/neboFeedAstroViral50.json';
import {
  getAutoFeedForDate,
  getRecentAutoFeed,
  NEBO_FEED_START_DATE,
  type NeboFeedPost,
} from '../lib/neboFeed';
import feedHandler from '../pages/api/app/feed';
import {
  getUnreadFeedCount,
  markFeedSeen,
  resolveFeedImageUrl,
} from '../services/neboFeedService';

jest.mock('../lib/auth/appAuth', () => ({
  requireAppUser: jest.fn().mockResolvedValue({ id: 'guest-user', isGuest: true }),
}));

function publicAssetPath(imageUrl: string): string {
  const relative = imageUrl.replace(/^\/+/, '');
  return path.join(process.cwd(), 'public', ...relative.split('/'));
}

describe('NEBO automatic daily feed (lib/neboFeed)', () => {
  it('starts strictly from 2026-12-01 and never returns posts from before NEBO_FEED_START_DATE', () => {
    expect(NEBO_FEED_START_DATE).toBe('2026-12-01');
    expect(getAutoFeedForDate('2026-11-30')).toEqual([]);
    expect(getAutoFeedForDate('2026-05-10')).toEqual([]);
    expect(getRecentAutoFeed(14, new Date('2026-11-30T18:00:00+03:00'))).toEqual([]);

    const recent = getRecentAutoFeed(14, new Date('2026-12-02T12:00:00+03:00'));
    expect(recent.length).toBeGreaterThan(0);
    expect(recent.every((p) => p.dateKey >= '2026-12-01')).toBe(true);
    expect(recent.some((p) => p.id === 'nebo-news-0001')).toBe(true);
  });

  it('caps every day to 1–3 posts across dates inside and outside the dataset', () => {
    const sampleDates = [
      '2026-12-01', // exact dataset match (2 posts)
      '2026-12-04', // dataset + exact MM-DD holiday
      '2027-01-21', // dataset + exact MM-DD holiday (День объятий)
      '2027-03-20', // dataset + exact MM-DD holiday (День счастья)
      '2027-06-15',
      '2027-11-30',
      '2028-02-14', // outside dataset -> fallback fill
      '2028-05-10', // outside dataset -> fallback fill
      '2028-08-08', // outside dataset + exact MM-DD holiday (День кошек)
      '2028-11-18', // outside dataset + exact MM-DD holiday (День принцесс)
    ];

    for (const dateKey of sampleDates) {
      const posts = getAutoFeedForDate(dateKey);
      expect(posts.length).toBeGreaterThanOrEqual(1);
      expect(posts.length).toBeLessThanOrEqual(3);
    }
  });

  it('matches exact dataset dates and exact MM-DD holidays', () => {
    const dec1 = getAutoFeedForDate('2026-12-01');
    const dec1Ids = dec1.map((p) => p.id);
    expect(dec1Ids).toContain('nebo-news-0001');
    expect(dec1Ids).toContain('nebo-news-0002');

    const princessDay = getAutoFeedForDate('2028-11-18');
    expect(princessDay.some((p) => p.title.includes('День принцесс'))).toBe(true);
    expect(princessDay.length).toBeGreaterThanOrEqual(2);
    expect(princessDay.length).toBeLessThanOrEqual(3);

    // Exact holiday still appears on March 8
    const march8 = getAutoFeedForDate('2027-03-08');
    expect(march8.some((p) => p.id === 'nebo-news-0143' && p.title.includes('8 Марта'))).toBe(true);

    // Exact YYYY-MM-DD astro-viral opener appears on 2026-12-23 at 18:30 MSK with verified WebP, never repeats in 2027
    const dec23 = getAutoFeedForDate('2026-12-23');
    const viralOpener = dec23.find((p) => p.id === 'astro-viral-01:2026-12-23');
    expect(viralOpener).toBeDefined();
    expect(viralOpener?.timeMsk).toBe('18:30');
    expect(viralOpener?.category).toBe('Астроновости');
    expect(viralOpener?.imageUrl).toBe('/assets/nebo-feed/nebo-astro-viral-01.webp');
    expect(fs.existsSync(publicAssetPath(viralOpener!.imageUrl!))).toBe(true);
    expect(getAutoFeedForDate('2027-12-23').some((p) => p.id.startsWith('astro-viral-01'))).toBe(false);
  });

  it('never leaks dated holidays, event posts, or wrong-season posts into fallback days', () => {
    // Regression: Dec 23 2026 previously leaked "С 8 Марта!" (nebo-news-0143) as fallback fill
    const dec23 = getAutoFeedForDate('2026-12-23');
    expect(dec23.length).toBeGreaterThanOrEqual(2);
    expect(dec23.some((p) => p.id.startsWith('nebo-news-0143'))).toBe(false);
    expect(dec23.some((p) => /8\s+март|весны,\s*цветов|дн[еёя]м?\s+кошек/iu.test(p.title))).toBe(false);

    // Every fallback post (id containing ":YYYY-MM-DD") across a full year outside dataset must never be kind === 'event'
    const allYearDates = [
      '2026-12-19', '2026-12-23', '2026-12-27',
      '2027-01-10', '2027-04-15', '2027-07-20', '2027-10-12',
      '2028-01-15', '2028-03-22', '2028-06-18', '2028-09-14', '2028-12-23',
    ];
    for (const dateKey of allYearDates) {
      const posts = getAutoFeedForDate(dateKey);
      expect(posts.length).toBeGreaterThanOrEqual(2);
      for (const post of posts) {
        if (post.id.includes(`:${dateKey}`) && post.kind !== 'short') {
          expect(post.kind).toBe('editorial');
          expect(post.title).not.toMatch(/8\s+март|23\s+февр|пасх|завтра\s+(?:новолун|зимнее\s+солнцестоян)/iu);
        }
      }
    }

    // Winter days must never receive spring/summer/autumn seasonal editorial fallbacks
    const decRecent = getRecentAutoFeed(25, new Date('2026-12-25T20:00:00+03:00'));
    for (const post of decRecent) {
      if (post.id.includes(':')) {
        expect(post.title).not.toMatch(/весенн|мартовск|майск|июльск|августовск|осенн|белые\s+ночи|летн(?:яя|ий|ее|ем)/iu);
      }
    }
  });

  it('is deterministic and avoids repeats across a 14-day window', () => {
    const runA = getAutoFeedForDate('2028-07-12');
    const runB = getAutoFeedForDate('2028-07-12');
    expect(runA).toEqual(runB);

    // Fallback date should include at least one image post and one short
    expect(runA.some((p) => p.imageUrl !== null)).toBe(true);
    expect(runA.some((p) => p.kind === 'short')).toBe(true);

    // 14-day recent feed must have no duplicate base IDs
    const recent = getRecentAutoFeed(14, new Date('2026-12-15T18:00:00Z'));
    expect(recent.length).toBeGreaterThanOrEqual(14);
    expect(recent.length).toBeLessThanOrEqual(14 * 3);

    const baseIds = recent.map((p) => p.id.split(':')[0]);
    expect(new Set(baseIds).size).toBe(baseIds.length);
  });

  it('filters today posts by Moscow publish_time_msk while keeping full past days', () => {
    const earlyMorning = getAutoFeedForDate('2026-12-01', 8 * 60); // 08:00 MSK
    expect(earlyMorning).toHaveLength(0);

    const midMorning = getAutoFeedForDate('2026-12-01', 10 * 60); // 10:00 MSK
    expect(midMorning.some((p) => p.id === 'nebo-news-0001')).toBe(true);
    expect(midMorning.some((p) => p.id === 'nebo-news-0002')).toBe(false);

    const lateEvening = getAutoFeedForDate('2026-12-01', 23 * 60 + 59); // 23:59 MSK
    expect(lateEvening.some((p) => p.id === 'nebo-news-0001')).toBe(true);
    expect(lateEvening.some((p) => p.id === 'nebo-news-0002')).toBe(true);

    // At 06:00 UTC (09:00 MSK) on 2026-12-02, past day 2026-12-01 still has all its posts
    const feed = getRecentAutoFeed(2, new Date('2026-12-02T06:00:00Z'));
    const dec1InFeed = feed.filter((p) => p.dateKey === '2026-12-01');
    expect(dec1InFeed.length).toBeGreaterThanOrEqual(2);
  });

  it('never returns broken imageUrl paths and always assigns emoji when imageUrl is null', () => {
    const allChecked: NeboFeedPost[] = [
      ...getRecentAutoFeed(30, new Date('2026-12-20T18:00:00Z')),
      ...getRecentAutoFeed(30, new Date('2028-05-20T18:00:00Z')),
    ];
    expect(allChecked.length).toBeGreaterThan(40);

    let withImageCount = 0;
    let withoutImageCount = 0;

    for (const post of allChecked) {
      if (post.imageUrl !== null) {
        withImageCount += 1;
        expect(post.imageUrl.startsWith('/assets/nebo-feed/')).toBe(true);
        expect(fs.existsSync(publicAssetPath(post.imageUrl))).toBe(true);
        expect(post.emoji).toBeNull();
      } else {
        withoutImageCount += 1;
        expect(typeof post.emoji).toBe('string');
        expect((post.emoji || '').trim().length).toBeGreaterThan(0);
      }
    }

    expect(withImageCount).toBeGreaterThan(0);
    expect(withoutImageCount).toBeGreaterThan(0);

    // Specifically verify nebo-news-0002 (no image on disk) falls back to category emoji
    const dec1 = getAutoFeedForDate('2026-12-01');
    const moonPost = dec1.find((p) => p.id === 'nebo-news-0002');
    expect(moonPost).toBeDefined();
    expect(moonPost?.imageUrl).toBeNull();
    expect(moonPost?.emoji).toBe('🌙');
  });

  it('loads data/neboFeedViral130.json when present and safely falls back missing viral images to emoji', () => {
    const viralPath = path.join(process.cwd(), 'data', 'neboFeedViral130.json');
    if (!fs.existsSync(viralPath)) return;

    const feed = getRecentAutoFeed(30, new Date('2028-08-30T18:00:00Z'));
    const viralPosts = feed.filter((p) => p.id.startsWith('viral-'));
    expect(viralPosts.length).toBeGreaterThan(0);

    for (const post of viralPosts) {
      if (post.imageUrl !== null) {
        expect(fs.existsSync(publicAssetPath(post.imageUrl))).toBe(true);
      } else {
        expect(typeof post.emoji).toBe('string');
        expect((post.emoji || '').trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('loads data/neboFeedAstroViral50.json with 50 spaced posts, 14 verified WebPs, and zero evergreen leaks', () => {
    const items = rawAstroViral50 as Array<{
      id: string;
      date: string;
      timeMsk: string;
      category: string;
      emoji: string;
      title: string;
      body: string;
      image: { local_path: string; status: string } | null;
      ctaScreen: string;
      pushTitle: string;
      pushBody: string;
    }>;

    expect(items).toHaveLength(50);
    expect(new Set(items.map((x) => x.id)).size).toBe(50);
    expect(new Set(items.map((x) => x.title)).size).toBe(50);

    const toUtcDay = (d: string) => {
      const [y, m, day] = d.split('-').map(Number);
      return Math.floor(Date.UTC(y, m - 1, day) / (24 * 60 * 60 * 1000));
    };

    let illustratedCount = 0;
    let emojiOnlyCount = 0;

    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      expect(item.id).toBe(`astro-viral-${String(i + 1).padStart(2, '0')}`);
      expect(item.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(`${item.title}\n${item.body}\n${item.pushTitle}\n${item.pushBody}`).not.toContain('\u2014');

      if (i > 0) {
        const gapDays = toUtcDay(item.date) - toUtcDay(items[i - 1].date);
        expect(gapDays).toBeGreaterThanOrEqual(4);
        expect(gapDays).toBeLessThanOrEqual(5);
      }

      const dayPosts = getAutoFeedForDate(item.date);
      const surfaced = dayPosts.find((p) => p.id === `${item.id}:${item.date}`);
      expect(surfaced).toBeDefined();

      if (item.image) {
        illustratedCount += 1;
        const expectedPath = `public/assets/nebo-feed/nebo-astro-viral-${String(i + 1).padStart(2, '0')}.webp`;
        expect(item.image.local_path).toBe(expectedPath);
        const diskPath = path.join(process.cwd(), ...expectedPath.split('/'));
        expect(fs.existsSync(diskPath)).toBe(true);
        expect(fs.statSync(diskPath).size).toBeGreaterThan(10 * 1024);
        expect(surfaced?.imageUrl).toBe(`/assets/nebo-feed/nebo-astro-viral-${String(i + 1).padStart(2, '0')}.webp`);
        expect(surfaced?.emoji).toBeNull();
      } else {
        emojiOnlyCount += 1;
        expect(surfaced?.imageUrl).toBeNull();
        expect((surfaced?.emoji || '').trim().length).toBeGreaterThan(0);
      }
    }

    expect(illustratedCount).toBe(14);
    expect(emojiOnlyCount).toBe(36);

    // Dated astro-viral posts must never leak into unrelated fallback dates (e.g., 2028)
    const fallback2028 = getRecentAutoFeed(30, new Date('2028-08-30T18:00:00Z'));
    expect(fallback2028.some((p) => p.id.startsWith('astro-viral-'))).toBe(false);
  });

  it('never assigns the same image file to posts from 2026-12-26 onward or repeats fallback images across rolling feeds', () => {
    const jsonFiles = ['neboFeedPosts.json', 'neboFeedShorts.json', 'neboFeedViral130.json', 'neboFeedAstroViral50.json'];
    const seenFiles = new Map<string, string>();
    for (const fileName of jsonFiles) {
      const fullPath = path.join(process.cwd(), 'data', fileName);
      if (!fs.existsSync(fullPath)) continue;
      const items = JSON.parse(fs.readFileSync(fullPath, 'utf8')) as Array<{
        id: string;
        publish_date?: string | null;
        event_date?: string | null;
        date?: string | null;
        image?: string | { local_path?: string | null } | null;
      }>;
      for (const item of items) {
        const itemDate = item.publish_date || item.event_date || item.date || '';
        if (itemDate && /^\d{4}-\d{2}-\d{2}$/.test(itemDate) && itemDate < '2026-12-26') continue;
        const rawPath = typeof item.image === 'string' ? item.image : item.image?.local_path || null;
        if (!rawPath) continue;
        const base = path.posix.basename(rawPath.replace(/\\/g, '/'));
        expect(seenFiles.has(base)).toBe(false);
        seenFiles.set(base, item.id);
      }
    }

    // Regression: 2026-12-26 gingerbread post and Fire Goat 2027 post must have distinct verified WebPs
    const dec26 = getAutoFeedForDate('2026-12-26');
    const gingerbread = dec26.find((p) => p.id === 'nebo-news-0039');
    const fireGoat = dec26.find((p) => p.id === 'nebo-cur-011');
    expect(gingerbread?.imageUrl).toBe('/assets/nebo-feed/nebo-news-0039.webp');
    expect(fireGoat?.imageUrl).toBe('/assets/nebo-feed/nebo-cur-011.webp');
    expect(fs.existsSync(publicAssetPath(fireGoat!.imageUrl!))).toBe(true);

    // Zero duplicate imageUrls across rolling 30-day feeds from 2027 onward
    const checkpoints = [
      '2027-01-25T20:00:00+03:00',
      '2027-06-15T20:00:00+03:00',
      '2027-12-26T20:00:00+03:00',
      '2028-05-20T20:00:00+03:00',
    ];
    for (const iso of checkpoints) {
      const feed = getRecentAutoFeed(30, new Date(iso));
      const images = feed.map((p) => p.imageUrl).filter((url): url is string => Boolean(url));
      expect(new Set(images).size).toBe(images.length);
    }
  });
});

describe('NEBO feed API route (/api/app/feed)', () => {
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

  it('returns 200 with posts and generatedAt on GET', async () => {
    const req = { method: 'GET', query: {} } as unknown as NextApiRequest;
    const mock = createMockRes();
    await feedHandler(req, mock.res);
    expect(mock.getStatus()).toBe(200);
    const payload = mock.getBody() as { posts: NeboFeedPost[]; generatedAt: string };
    expect(Array.isArray(payload.posts)).toBe(true);
    expect(payload.posts.length).toBeGreaterThan(0);
    expect(typeof payload.generatedAt).toBe('string');
  });

  it('returns 405 on non-GET requests', async () => {
    const req = { method: 'POST', query: {} } as unknown as NextApiRequest;
    const mock = createMockRes();
    await feedHandler(req, mock.res);
    expect(mock.getStatus()).toBe(405);
  });
});

describe('NEBO feed client unread tracking (services/neboFeedService)', () => {
  const originalWindow = (globalThis as { window?: unknown }).window;

  beforeEach(() => {
    const store = new Map<string, string>();
    (globalThis as { window?: unknown }).window = {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        },
        removeItem: (k: string) => {
          store.delete(k);
        },
      },
    };
  });

  afterAll(() => {
    if (originalWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = originalWindow;
    }
  });

  it('computes unread count and updates after markFeedSeen', () => {
    const posts = getRecentAutoFeed(3, new Date('2026-12-05T18:00:00Z'));
    expect(posts.length).toBeGreaterThanOrEqual(3);

    // Before seeing anything -> all posts unread
    expect(getUnreadFeedCount(posts)).toBe(posts.length);

    // Mark third post as seen -> 2 newer posts unread
    markFeedSeen(posts[2].id);
    expect(getUnreadFeedCount(posts)).toBe(2);

    // Mark latest post as seen -> 0 unread
    markFeedSeen(posts[0].id);
    expect(getUnreadFeedCount(posts)).toBe(0);
  });

  it('keeps relative feed image URLs on web and resolves via NEXT_PUBLIC_API_URL on native', () => {
    const sample = '/assets/nebo-feed/nebo-news-0001.webp';
    expect(resolveFeedImageUrl(null)).toBeNull();
    expect(resolveFeedImageUrl('https://cdn.example.com/x.webp')).toBe('https://cdn.example.com/x.webp');
    expect(resolveFeedImageUrl(sample)).toBe(sample);

    const prevApiUrl = process.env.NEXT_PUBLIC_API_URL;
    const prevMobileBuild = process.env.NEXT_PUBLIC_MOBILE_BUILD;
    try {
      process.env.NEXT_PUBLIC_API_URL = 'https://api.tvoi-goroskop.ru';
      process.env.NEXT_PUBLIC_MOBILE_BUILD = '1';
      expect(resolveFeedImageUrl(sample)).toBe('https://api.tvoi-goroskop.ru/assets/nebo-feed/nebo-news-0001.webp');
    } finally {
      if (prevApiUrl === undefined) delete process.env.NEXT_PUBLIC_API_URL;
      else process.env.NEXT_PUBLIC_API_URL = prevApiUrl;
      if (prevMobileBuild === undefined) delete process.env.NEXT_PUBLIC_MOBILE_BUILD;
      else process.env.NEXT_PUBLIC_MOBILE_BUILD = prevMobileBuild;
    }
  });
});
