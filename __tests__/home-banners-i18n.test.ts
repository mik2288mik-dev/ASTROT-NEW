import fs from 'node:fs';
import path from 'node:path';
import { buildLocalizedHomeBannerPresets } from '../lib/homeBannerPresets';

describe('Home banners and international offer banner localization', () => {
  it('preserves Russian ruble banners for RuStore / RU channel', () => {
    const cards = buildLocalizedHomeBannerPresets('ru', { isPlayIntl: false });
    const freeBadges = cards.filter((c) => c.audience === 'free').map((c) => c.badge || '');
    expect(freeBadges.some((b) => b.includes('1 ₽'))).toBe(true);
    expect(freeBadges.some((b) => b.includes('299 ₽'))).toBe(true);
  });

  it('uses live Google Play localized prices with zero RUB leaks across EN, ES, and RU-Intl', () => {
    const euPrices = {
      'premium_month:intro': '0,99 €',
      year_ahead: '3,99 €',
      natal_full: '1,99 €',
      questions_3: '0,99 €',
      person_reading: '0,99 €',
      poster_sky: '0,99 €',
      spread_3: '0,99 €',
    };

    for (const locale of ['en', 'es', 'ru'] as const) {
      const cards = buildLocalizedHomeBannerPresets(locale, { isPlayIntl: true, storePrices: euPrices });
      expect(cards.length).toBe(14);
      for (const card of cards) {
        const joined = `${card.title} ${card.badge || ''} ${card.caption || ''}`;
        expect(joined).not.toMatch(/₽|RUB|руб/i);
        if (locale !== 'ru') {
          expect(joined).not.toMatch(/[А-Яа-яЁё]/);
        }
      }
      const freeBadges = cards.filter((c) => c.audience === 'free').map((c) => c.badge || '');
      expect(freeBadges.some((b) => b.includes('0,99 €'))).toBe(true);
      expect(freeBadges.some((b) => b.includes('3,99 €'))).toBe(true);
      expect(freeBadges.some((b) => b.includes('1,99 €'))).toBe(true);
    }
  });

  it('keeps template.json free of hardcoded ruble symbols and ships all 3 international offer poster assets', () => {
    const tplPath = path.join(process.cwd(), 'lib/canvasApp/template.json');
    const raw = fs.readFileSync(tplPath, 'utf8');
    expect(raw).not.toContain('₽');
    expect(raw).toContain('{{ premiumOffer.posterSrc }}');
    expect(raw).toContain('{{ storeCopy.fromMore }}');
    expect(raw).toContain('{{ storeCopy.onlyThisPair }}');
    expect(raw).toContain('{{ storeCopy.buyYear }}');
    for (const file of [
      'public/canvas-assets/nebo-offer-1rub.webp',
      'public/canvas-assets/nebo-offer-intl-en.webp',
      'public/canvas-assets/nebo-offer-intl-es.webp',
      'public/canvas-assets/nebo-offer-intl-ru.webp',
    ]) {
      expect(fs.existsSync(path.join(process.cwd(), file))).toBe(true);
    }
  });
});
