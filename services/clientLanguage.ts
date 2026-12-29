import { getUiLanguage, UI_LANGUAGE_KEY } from '../lib/i18n';
import {
  normalizeRequestLanguage,
  type RequestLanguage,
} from '../lib/requestLanguage';

export function resolveClientLanguage(fallback?: string | null): RequestLanguage {
  const ui = getUiLanguage();
  if (ui === 'en' || ui === 'es') return ui;
  if (typeof window !== 'undefined') {
    try {
      const stored = window.localStorage.getItem(UI_LANGUAGE_KEY);
      if (stored === 'ru' || stored === 'en' || stored === 'es') return stored;
    } catch { /* storage may be unavailable */ }
  }
  return normalizeRequestLanguage(fallback) ?? 'ru';
}
