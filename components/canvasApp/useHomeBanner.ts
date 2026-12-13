import { useEffect, useState } from 'react';
import { selectPublishedHomeCards, type PublishedHomeCard } from '../../lib/homeCards';
import { homeBannerPresets } from '../../lib/homeBannerPresets';
import { HOME_CARDS_CHANGED_EVENT, HOME_CARDS_STORAGE_SIGNAL, loadHomeCards } from '../../services/homeCardsService';

export type BannerViewer = { userId?: string | number; premium: boolean; preview: boolean; previewDay?: string; locale: 'ru' | 'en' };

export function useHomeBanner({ userId, premium, preview, previewDay, locale }: BannerViewer) {
  const [banner, setBanner] = useState<PublishedHomeCard>();
  useEffect(() => {
    if (preview) {
      // Only local review uses unpublished presets. It never writes to the CMS.
      const start = '2026-12-12';
      const rows = homeBannerPresets.map((card, i) => ({
        id: i + 1, body: JSON.stringify({ ...card, startsAt: start + 'T00:00:00+03:00' }),
      }));
      const date = Date.parse((previewDay || start) + 'T12:00Z');
      setBanner(selectPublishedHomeCards(rows, premium, date).cards[0]);
      return;
    }
    let timer: number;
    let active = true;
    let sequence = 0;
    const refresh = async (force = false) => {
      const current = ++sequence;
      window.clearTimeout(timer);
      try {
        const { cards, nextChangeAt } = await loadHomeCards({ userId: userId ?? null, isPremium: premium, locale }, force);
        if (!active || current !== sequence) return;
        setBanner(cards.find(c => c.layout === 'banner'));
        if (nextChangeAt) {
          const delay = Math.min(2147483647, Math.max(1000, Date.parse(nextChangeAt) - Date.now() + 50));
          timer = window.setTimeout(() => void refresh(true), delay);
        }
      } catch {
        if (active && current === sequence) setBanner(undefined);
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
  }, [userId, premium, locale, preview, previewDay]);
  return banner;
}
