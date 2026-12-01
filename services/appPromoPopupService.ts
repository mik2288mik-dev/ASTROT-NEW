import type { AppPromoPopup } from '../lib/appPromoPopup';
import { apiFetch } from './apiClient';
import { getTelegramInitDataHeaders } from './sessionService';

const PREFIX = 'nebo:promo-popup:v1:';

function safeStorage(kind: 'local' | 'session'): Storage | null {
  try {
    if (typeof window === 'undefined') return null;
    return kind === 'session' ? window.sessionStorage : window.localStorage;
  } catch {
    return null;
  }
}

function dayStamp(now: Date): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function keyFor(popup: AppPromoPopup): string {
  return `${PREFIX}${popup.frequency}:${encodeURIComponent(popup.id)}`;
}

export function shouldShowAppPromoPopup(popup: AppPromoPopup, now = new Date()): boolean {
  const key = keyFor(popup);
  if (popup.frequency === 'per_visit') {
    return safeStorage('session')?.getItem(key) !== 'seen';
  }
  if (popup.frequency === 'once_per_day') {
    return safeStorage('local')?.getItem(key) !== dayStamp(now);
  }
  return safeStorage('local')?.getItem(key) !== 'seen';
}

export function markAppPromoPopupSeen(popup: AppPromoPopup, now = new Date()): void {
  const key = keyFor(popup);
  try {
    if (popup.frequency === 'per_visit') {
      safeStorage('session')?.setItem(key, 'seen');
      return;
    }
    if (popup.frequency === 'once_per_day') {
      safeStorage('local')?.setItem(key, dayStamp(now));
      return;
    }
    safeStorage('local')?.setItem(key, 'seen');
  } catch {
    // Storage can be restricted in embedded WebViews; closing still works.
  }
}

export async function loadAppPromoPopup(): Promise<AppPromoPopup | null> {
  const response = await apiFetch('/api/app/promo-popup', {
    method: 'GET',
    headers: getTelegramInitDataHeaders(),
    cache: 'no-store',
  });
  if (!response.ok) return null;
  const payload = await response.json().catch(() => null) as {
    popup?: AppPromoPopup | null;
  } | null;
  const popup = payload?.popup;
  return popup
    && typeof popup.id === 'string'
    && typeof popup.ctaLabel === 'string'
    && (typeof popup.title === 'string' || typeof popup.imageUrl === 'string')
    ? popup
    : null;
}
