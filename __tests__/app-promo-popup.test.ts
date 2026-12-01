import { readAppPromoPopup, DEMO_PROMO_POPUP } from '../lib/appPromoPopup';

describe('appPromoPopup', () => {
  test('returns null when disabled or missing both title and image', () => {
    expect(readAppPromoPopup({ enabled: false, id: 'p1', title: 'Sale' })).toBeNull();
    expect(readAppPromoPopup({ enabled: true, id: 'p1', title: '   ', imageUrl: '' })).toBeNull();
    expect(readAppPromoPopup({ enabled: true, id: 'bad id!', title: 'Sale' })).toBeNull();
  });

  test('accepts poster-only popup and normalizes frequency/action defaults', () => {
    const popup = readAppPromoPopup({
      enabled: true,
      id: 'winter-2027',
      imageUrl: '/assets/shop/plus.webp',
      ctaAction: 'unknown',
      frequency: 'unknown',
    });
    expect(popup).toEqual({
      id: 'winter-2027',
      imageUrl: '/assets/shop/plus.webp',
      badge: null,
      title: '',
      message: null,
      ctaLabel: 'Смотреть в магазине',
      ctaAction: 'shop',
      frequency: 'per_visit',
    });
  });

  test('rejects unsafe javascript image URLs and preserves valid fields', () => {
    expect(readAppPromoPopup({ enabled: true, id: 'p2', imageUrl: 'javascript:alert(1)' })).toBeNull();
    const valid = readAppPromoPopup({
      enabled: true,
      id: 'promo-1',
      imageUrl: 'https://example.com/poster.webp',
      badge: 'До 15 января',
      title: 'Первый месяц за 1 ₽',
      message: 'Затем 399 ₽/мес',
      ctaLabel: 'Открыть',
      ctaAction: 'plus',
      frequency: 'once_per_day',
    });
    expect(valid?.ctaAction).toBe('plus');
    expect(valid?.frequency).toBe('once_per_day');
    expect(DEMO_PROMO_POPUP.ctaAction).toBe('shop');
  });
});
