import { parseHomeCard, safeHomeCardUrl, selectPublishedHomeCards } from '../lib/homeCards';
import { homeBannerPresets } from '../lib/homeBannerPresets';
import { isBannerHiddenToday, isBannerMutedForMonth, recordBannerDismiss } from '../lib/bannerDismissals';
import { homeCardFixture } from './fixtures/homeCard';

describe('home cards content contract', () => {
  it('accepts generated local artwork and compact cards without an image', () => {
    expect(parseHomeCard(JSON.stringify(homeCardFixture()))).toEqual(homeCardFixture());
    expect(parseHomeCard(homeCardFixture({ layout: 'compact', imageUrl: undefined }))).not.toHaveProperty('imageUrl');
  });
  it.each(['javascript:alert(1)', 'data:image/svg+xml,<svg/>', '//evil.com/image.png', 'http://cdn.site.com/a.png', 'https://user:password@site.com/a.png', 'https://localhost/a', 'https://127.0.0.1/a', 'https://0x7f000001/a', 'https://[::1]/a', 'https://app.internal/a', 'https://app.local/a', 'https://site.com:8443/a', '/assets/../private.png', '/assets/x.svg', '/api/users/me'])('rejects unsafe image address %s', (url) => {
    expect(() => safeHomeCardUrl(url, true)).toThrow();
  });
  it('supports HTTPS image hosting and an HTTPS external destination', () => {
    expect(parseHomeCard(homeCardFixture({ imageUrl: 'https://cdn.domain.com/card.webp', action: { kind: 'external', url: 'https://nebo.app/event' } })).action).toEqual({ kind: 'external', url: 'https://nebo.app/event' });
  });
  it.each([
    { audience: 'staff' }, { layout: 'mystery' }, { order: 1.2 }, { schemaVersion: 2 }, { title: ' '.repeat(4) },
    { action: { kind: 'internal', target: 'admin' } }, { imageUrl: undefined },
    { startsAt: '2026-02-30T12:00:00Z' }, { startsAt: '2026-09-08T12:00' },
    { startsAt: '2026-09-09T12:00:00Z', endsAt: '2026-09-08T12:00:00Z' },
  ])('rejects malformed card fields: %j', (changes) => expect(() => parseHomeCard({ ...homeCardFixture(), ...changes })).toThrow());
});

describe('published home cards schedule and audience', () => {
  const now = Date.parse('2026-09-08T12:00:00Z');
  const row = (id: number, changes: Parameters<typeof homeCardFixture>[0] = {}) => ({ id, body: JSON.stringify(homeCardFixture(changes)) });
  const rows = [row(1), row(2, { audience: 'premium', order: 0 }), row(3, { audience: 'free' }), row(4, { endsAt: '2026-09-08T12:00:00Z' }), row(5, { startsAt: '2026-09-08T12:00:10Z' }), { id: 6, body: 'invalid' }];
  it('returns active free/all cards and schedules the nearest future start', () => {
    expect(selectPublishedHomeCards(rows, false, now)).toMatchObject({ cards: [{ id: 1 }, { id: 3 }], nextChangeAt: '2026-09-08T12:00:10.000Z' });
  });
  it('orders Premium cards, excludes free ones and expires the cache at entitlement end', () => {
    expect(selectPublishedHomeCards(rows, true, now, '2026-09-08T12:00:05Z')).toMatchObject({ cards: [{ id: 2 }, { id: 1 }], nextChangeAt: '2026-09-08T12:00:05.000Z' });
  });
  it('includes a card exactly at its start and excludes it exactly at its end', () => {
    const active = [row(9, { startsAt: '2026-09-08T12:00:00Z', endsAt: '2026-09-08T12:01:00Z' })];
    expect(selectPublishedHomeCards(active, false, now).cards).toHaveLength(1);
    expect(selectPublishedHomeCards(active, false, now + 60_000).cards).toHaveLength(0);
  });
});

describe('home banner rotation', () => {
  const startsAt = '2026-12-11T21:00:00Z';
  const rows = [
    { id: 1, body: JSON.stringify({ ...homeBannerPresets[0], audience: 'all', order: 1, rotationDays: 3, startsAt }) },
    { id: 2, body: JSON.stringify({ ...homeBannerPresets[2], audience: 'all', order: 2, rotationDays: 2, startsAt }) },
  ].reverse();
  const read = (stamp: string) => selectPublishedHomeCards(rows, true, Date.parse(stamp));
  it('uses the CMS order, stays for 3 and 2 Moscow days and wraps without a refresh advancing the cycle', () => {
    expect(read('2026-12-11T20:59Z').cards).toEqual([]);
    expect(read(startsAt)).toMatchObject({ cards: [{ id: 1 }], nextChangeAt: '2026-12-14T21:00:00.000Z' });
    expect(read('2026-12-14T20:59Z').cards[0].id).toBe(1);
    expect(read('2026-12-14T21:00Z')).toMatchObject({ cards: [{ id: 2 }], nextChangeAt: '2026-12-16T21:00:00.000Z' });
    expect(read('2026-12-16T20:59Z').cards[0].id).toBe(2);
    expect(read('2026-12-16T21:00Z').cards[0].id).toBe(1);
    expect(read('2026-12-16T21:00Z').cards[0].id).toBe(1);
  });
  it('validates all 7 daily free+premium promo banner presets and supports 2-close 30-day mute', () => {
    expect(homeBannerPresets).toHaveLength(14);
    for (const preset of homeBannerPresets) {
      expect(() => parseHomeCard(preset)).not.toThrow();
      expect(preset.rotationDays).toBe(1);
    }
    const freeBanners = homeBannerPresets.filter((p) => p.audience === 'free');
    const premiumBanners = homeBannerPresets.filter((p) => p.audience === 'premium');
    expect(freeBanners).toHaveLength(7);
    expect(premiumBanners).toHaveLength(7);
    // Free banners include ruble pricing; premium banners contain no price
    for (const b of freeBanners) expect(b.badge).toMatch(/₽/);
    for (const b of premiumBanners) expect(b.badge || '').not.toMatch(/₽/);

    const sample = freeBanners[0];
    const day1 = Date.parse('2026-12-15T12:00:00Z');
    const day2 = day1 + 86_400_000;
    const day31 = day1 + 31 * 86_400_000;
    // 1st dismiss hides today only, not muted for month
    const first = recordBannerDismiss(sample, day1);
    expect(first.mutedForMonth).toBe(false);
    expect(isBannerHiddenToday(sample, day1)).toBe(true);
    expect(isBannerMutedForMonth(sample, day2)).toBe(false);
    // 2nd dismiss on same banner mutes for 30 days
    const second = recordBannerDismiss(sample, day2);
    expect(second.mutedForMonth).toBe(true);
    expect(isBannerMutedForMonth(sample, day2 + 10 * 86_400_000)).toBe(true);
    expect(isBannerMutedForMonth(sample, day31 + 86_400_000)).toBe(false);
  });
  it('skips expired or wrong-tier offers and preserves ordinary cards', () => {
    const data = [...rows,
      { id: 3, body: JSON.stringify({ ...homeBannerPresets[4], audience: 'premium', order: 0 }) },
      { id: 4, body: JSON.stringify({ ...homeBannerPresets[6], endsAt: startsAt, order: 0 }) },
      { id: 5, body: JSON.stringify(homeCardFixture({ audience: 'all', startsAt: null, endsAt: null })) },
    ];
    expect(selectPublishedHomeCards(data, false, Date.parse(startsAt)).cards.map(c => c.id)).toEqual([1, 5]);
    expect(selectPublishedHomeCards(data, true, Date.parse(startsAt)).cards.map(c => c.id)).toEqual([3, 5]);
  });
  it.each([0, -1, 1.2, 31, '2'])('rejects invalid rotation length %p', rotationDays => {
    expect(() => parseHomeCard({ ...homeBannerPresets[0], rotationDays })).toThrow();
  });
});
