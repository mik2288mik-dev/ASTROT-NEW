import rawPosts from '../data/neboFeedPosts.json';
import rawShorts from '../data/neboFeedShorts.json';
import rawViral from '../data/neboFeedViral130.json';
import rawAstroViral50 from '../data/neboFeedAstroViral50.json';
import { APP_PUSH_BODY_MAX, APP_PUSH_ROUTES, APP_PUSH_TITLE_MAX } from '../lib/appPushLimits';
import { validateAppPushDraft } from '../lib/appPush';
import { buildFeedPushDraft, buildFeedPushVariants } from '../lib/neboFeedPush';

describe('NEBO feed push notifications', () => {
  test('every post across all 4 feed catalogs produces a valid Android push draft without long dashes', () => {
    const all = [
      ...(rawPosts as any[]),
      ...(rawShorts as any[]),
      ...(rawViral as any[]),
      ...(rawAstroViral50 as any[]),
    ];
    expect(all.length).toBeGreaterThanOrEqual(550);

    for (const item of all) {
      const variants = buildFeedPushVariants({
        id: item.id,
        category: item.category || 'Редакция',
        title: item.title,
        body: item.body,
        pushTitle: item.pushTitle,
        pushBody: item.pushBody,
      });
      expect(variants.length).toBeGreaterThanOrEqual(1);
      for (const v of variants) {
        expect(v.title.length).toBeGreaterThan(0);
        expect(v.title.length).toBeLessThanOrEqual(APP_PUSH_TITLE_MAX);
        expect(v.body.length).toBeGreaterThan(0);
        expect(v.body.length).toBeLessThanOrEqual(APP_PUSH_BODY_MAX);
        expect(v.title).not.toContain('\u2014');
        expect(v.body).not.toContain('\u2014');
        expect(APP_PUSH_ROUTES).toContain(v.route);

        const validated = validateAppPushDraft({
          title: v.title,
          body: v.body,
          route: v.route,
          audience: 'all',
        });
        expect(typeof validated).toBe('object');
      }
    }
  });

  test('all Dec 2026 & Jan 2027 posts and all 85 shorts have bespoke hand-crafted pushTitle and pushBody', () => {
    const decJan = (rawPosts as any[]).filter((p) => {
      const d = String(p.publish_date || p.event_date || '');
      return d.startsWith('2026-12') || d.startsWith('2027-01');
    });
    expect(decJan.length).toBe(70);
    for (const p of decJan) {
      expect(typeof p.pushTitle).toBe('string');
      expect(typeof p.pushBody).toBe('string');
      expect(p.pushTitle.length).toBeLessThanOrEqual(APP_PUSH_TITLE_MAX);
      expect(p.pushBody.length).toBeLessThanOrEqual(APP_PUSH_BODY_MAX);
    }

    for (const s of rawShorts as any[]) {
      expect(typeof s.pushTitle).toBe('string');
      expect(typeof s.pushBody).toBe('string');
      expect(s.pushTitle.length).toBeLessThanOrEqual(APP_PUSH_TITLE_MAX);
      expect(s.pushBody.length).toBeLessThanOrEqual(APP_PUSH_BODY_MAX);
    }

    expect((rawAstroViral50 as any[]).length).toBe(50);
    for (const item of rawAstroViral50 as any[]) {
      expect(typeof item.pushTitle).toBe('string');
      expect(typeof item.pushBody).toBe('string');
      expect(item.pushTitle.length).toBeLessThanOrEqual(APP_PUSH_TITLE_MAX);
      expect(item.pushBody.length).toBeLessThanOrEqual(APP_PUSH_BODY_MAX);
      expect(item.title).not.toContain('\u2014');
      expect(item.body).not.toContain('\u2014');
      expect(item.pushTitle).not.toContain('\u2014');
      expect(item.pushBody).not.toContain('\u2014');
    }
  });

  test('auto-generates clean catchy push variants for brand-new custom admin posts', () => {
    const draft = buildFeedPushDraft({
      id: 'nebo-admin-custom1',
      category: 'Уют',
      title: 'Почему горячий чай в декабре реально спасает вечер — проверенный секрет',
      body: 'Пять минут тишины с тёплой кружкой выключают суету быстрее любого совета. Попробуй сегодня вечером убрать телефон подальше.',
    });
    expect(draft.title.length).toBeLessThanOrEqual(APP_PUSH_TITLE_MAX);
    expect(draft.body.length).toBeLessThanOrEqual(APP_PUSH_BODY_MAX);
    expect(draft.title).not.toContain('\u2014');
    expect(draft.route).toBe('today');
  });
});
