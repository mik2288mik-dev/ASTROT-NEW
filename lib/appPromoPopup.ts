export const APP_PROMO_POPUP_FLAG = 'app_promo_popup';
export const APP_PROMO_POPUP_MAX_TITLE_LENGTH = 120;
export const APP_PROMO_POPUP_MAX_MESSAGE_LENGTH = 800;
export const APP_PROMO_POPUP_MAX_BADGE_LENGTH = 48;
export const APP_PROMO_POPUP_MAX_CTA_LENGTH = 48;
export const APP_PROMO_POPUP_MAX_IMAGE_URL_LENGTH = 280_000;

export type AppPromoPopupFrequency = 'per_visit' | 'once_per_day' | 'once_ever';
export type AppPromoPopupAction = 'shop' | 'plus' | 'close';

export type AppPromoPopup = {
  id: string;
  imageUrl: string | null;
  badge: string | null;
  title: string;
  message: string | null;
  ctaLabel: string;
  ctaAction: AppPromoPopupAction;
  frequency: AppPromoPopupFrequency;
};

type StoredAppPromoPopup = {
  enabled?: unknown;
  id?: unknown;
  imageUrl?: unknown;
  badge?: unknown;
  title?: unknown;
  message?: unknown;
  ctaLabel?: unknown;
  ctaAction?: unknown;
  frequency?: unknown;
};

function cleanText(value: unknown, maxLength: number): string | null {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  if (!text || text.length > maxLength || /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/u.test(text)) {
    return null;
  }
  return text;
}

function cleanImageUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const url = value.trim();
  if (!url || url.length > APP_PROMO_POPUP_MAX_IMAGE_URL_LENGTH) return null;
  if (/^(https:\/\/|\/[A-Za-z0-9._~:/?#[\]@!$&'()*+,;=%-]+|data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+)$/u.test(url)) {
    return url;
  }
  return null;
}

function cleanAction(value: unknown): AppPromoPopupAction {
  if (value === 'plus' || value === 'close') return value;
  return 'shop';
}

function cleanFrequency(value: unknown): AppPromoPopupFrequency {
  if (value === 'once_per_day' || value === 'once_ever') return value;
  return 'per_visit';
}

/** Returns a safe, publishable promotional popup from the admin feature flag. */
export function readAppPromoPopup(value: unknown): AppPromoPopup | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const entry = value as StoredAppPromoPopup;
  if (entry.enabled !== true) return null;
  const id = cleanText(entry.id, 80);
  if (!id || !/^[A-Za-z0-9._:-]+$/u.test(id)) return null;
  const imageUrl = cleanImageUrl(entry.imageUrl);
  const title = cleanText(entry.title, APP_PROMO_POPUP_MAX_TITLE_LENGTH);
  if (!title && !imageUrl) return null;
  return {
    id,
    imageUrl,
    badge: cleanText(entry.badge, APP_PROMO_POPUP_MAX_BADGE_LENGTH),
    title: title || '',
    message: cleanText(entry.message, APP_PROMO_POPUP_MAX_MESSAGE_LENGTH),
    ctaLabel: cleanText(entry.ctaLabel, APP_PROMO_POPUP_MAX_CTA_LENGTH) || 'Смотреть в магазине',
    ctaAction: cleanAction(entry.ctaAction),
    frequency: cleanFrequency(entry.frequency),
  };
}

/** Local preview sample shown only when ?promoPreview=1 is explicitly requested. */
export const DEMO_PROMO_POPUP: AppPromoPopup = {
  id: 'promo-preview-winter-2027',
  imageUrl: '/assets/shop/plus.webp',
  badge: 'До 15 января',
  title: 'NEBO Plus — первый месяц за 1 ₽',
  message: 'Затем 399 ₽ в месяц. Натальная карта целиком за 99 ₽, «Год вперёд» за 299 ₽, а месяц эзотерики, 3 расклада, 3 вопроса, разбор пары и постер — по 49 ₽.',
  ctaLabel: 'Открыть акции',
  ctaAction: 'shop',
  frequency: 'per_visit',
};
