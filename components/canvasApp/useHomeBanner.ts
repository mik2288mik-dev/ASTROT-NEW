import { useCallback, useEffect, useState } from 'react';
import { selectPublishedHomeCards, type PublishedHomeCard } from '../../lib/homeCards';
import { buildLocalizedHomeBannerPresets, type HomeBannerLocale } from '../../lib/homeBannerPresets';
import { isBannerHiddenToday, isBannerMutedForMonth, recordBannerDismiss } from '../../lib/bannerDismissals';
import { HOME_CARDS_CHANGED_EVENT, HOME_CARDS_STORAGE_SIGNAL, loadHomeCards } from '../../services/homeCardsService';

export type BannerViewer = {
  userId?: string | number;
  premium: boolean;
  preview: boolean;
  previewDay?: string;
  previewBanner?: string | null;
  locale: HomeBannerLocale;
  isPlayIntl?: boolean;
  storePrices?: Record<string, string>;
};

function selectFromPresets(
  premium: boolean,
  nowMs: number,
  locale: HomeBannerLocale,
  isPlayIntl: boolean,
  storePrices?: Record<string, string>,
  previewBanner?: string | null,
): PublishedHomeCard | undefined {
  const start = '2026-12-12';
  const presets = buildLocalizedHomeBannerPresets(locale, { isPlayIntl, storePrices });
  const eligible = presets
    .map((card, i) => ({
      id: i + 1,
      card,
      body: JSON.stringify({ ...card, startsAt: start + 'T00:00:00+03:00' }),
    }))
    .filter(({ card }) => card.audience === 'all' || card.audience === (premium ? 'premium' : 'free'));

  if (previewBanner && previewBanner !== 'auto') {
    const picked = eligible.find(({ card }) => card.action.kind === 'internal' && card.action.target === previewBanner);
    if (picked) {
      return { ...picked.card, id: picked.id };
    }
  }

  const unmuted = eligible.filter(({ card }) => !isBannerMutedForMonth(card, nowMs));
  if (!unmuted.length) return undefined;
  const selected = selectPublishedHomeCards(unmuted.map(({ id, body }) => ({ id, body })), premium, nowMs).cards[0];
  if (!selected) return undefined;
  if (isBannerHiddenToday(selected, nowMs)) return undefined;
  return selected;
}

export function useHomeBanner({ userId, premium, preview, previewDay, previewBanner, locale, isPlayIntl, storePrices }: BannerViewer) {
  const [banner, setBanner] = useState<PublishedHomeCard>();
  const [dismissTick, setDismissTick] = useState(0);
  const intl = Boolean(isPlayIntl);
  const priceSignature = intl && storePrices ? `${storePrices['premium_month:intro'] || ''}|${storePrices.year_ahead || ''}|${storePrices.natal_full || ''}` : '';

  const dismiss = useCallback(() => {
    if (!banner) return;
    recordBannerDismiss(banner, Date.now());
    setBanner(undefined);
    setDismissTick((n) => n + 1);
  }, [banner]);

  useEffect(() => {
    const nowMs = preview && previewDay ? Date.parse(previewDay + 'T12:00Z') : Date.now();
    if (preview || intl || locale !== 'ru') {
      setBanner(selectFromPresets(premium, nowMs, locale, intl, storePrices, previewBanner));
      return;
    }
    let timer: number;
    let active = true;
    let sequence = 0;
    const refresh = async (force = false) => {
      const current = ++sequence;
      window.clearTimeout(timer);
      const liveNow = Date.now();
      try {
        const { cards, nextChangeAt } = await loadHomeCards({ userId: userId ?? null, isPremium: premium, locale: 'ru' }, force);
        if (!active || current !== sequence) return;
        const cmsBanner = cards.find((c) => c.layout === 'banner');
        if (cmsBanner) {
          setBanner(isBannerHiddenToday(cmsBanner, liveNow) ? undefined : cmsBanner);
        } else {
          setBanner(selectFromPresets(premium, liveNow, locale, intl, storePrices, null));
        }
        if (nextChangeAt) {
          const delay = Math.min(2147483647, Math.max(1000, Date.parse(nextChangeAt) - Date.now() + 50));
          timer = window.setTimeout(() => void refresh(true), delay);
        }
      } catch {
        if (active && current === sequence) {
          setBanner(selectFromPresets(premium, liveNow, locale, intl, storePrices, null));
        }
      }
    };
    const sync = () => void refresh(true);
    const visibility = () => { if (!document.hidden) void refresh(); };
    const storage = (e: StorageEvent) => { if (e.key === HOME_CARDS_STORAGE_SIGNAL) sync(); };
    setBanner(undefined);
    void refresh();
    window.addEventListener(HOME_CARDS_CHANGED_EVENT, sync);
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('storage', storage);
    return () => {
      active = false;
      window.clearTimeout(timer);
      window.removeEventListener(HOME_CARDS_CHANGED_EVENT, sync);
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('storage', storage);
    };
  }, [userId, premium, locale, intl, priceSignature, preview, previewDay, previewBanner, dismissTick]);

  return { banner, dismiss };
}
