import { buildTranslate } from '../lib/i18n/domTranslator';
import { applyClientLanguageHeaders } from '../services/apiClient';

describe('client API requests propagate the active interface language', () => {
  test('attaches X-NEBO-Lang and Accept-Language headers for ru, en, and es', () => {
    for (const lang of ['ru', 'en', 'es'] as const) {
      const headers = applyClientLanguageHeaders(new Headers(), lang);
      expect(headers.get('X-NEBO-Lang')).toBe(lang);
      expect(headers.get('Accept-Language')).toBe(lang);
    }
  });

  test('respects explicit language headers already set by the caller', () => {
    const headers = new Headers({ 'X-NEBO-Lang': 'es', 'Accept-Language': 'es' });
    applyClientLanguageHeaders(headers, 'ru');
    expect(headers.get('X-NEBO-Lang')).toBe('es');
    expect(headers.get('Accept-Language')).toBe('es');
  });
});

describe('translation of on-screen text', () => {
  const translate = buildTranslate({
    'Настройки': 'Settings',
    'Все звезды\nтвои!': 'All the stars\nare yours!',
    'Осталось {0} из {1}': '{0} of {1} left',
    '{0} из {1}': '{0} of {1}',
    '{0} и {1}': '{0} and {1}',
  });

  test('finds exact phrases whatever the spacing', () => {
    expect(translate('  Настройки ')).toBe('Settings');
    expect(translate('Все звезды твои!')).toBe('All the stars\nare yours!');
  });

  test('moves values into a phrase', () => {
    expect(translate('Осталось 3 из 5')).toBe('3 of 5 left');
    expect(translate('3 из 5')).toBe('3 of 5');
  });

  test('a short frame never catches generated text, which stays as it is', () => {
    expect(translate('Ты часть из них')).toBeNull();
    expect(translate('Любовь и работа')).toBeNull();
    expect(translate('Сегодня хороший день для разговора')).toBeNull();
  });
});
