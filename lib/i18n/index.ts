/**
 * Interface language (RU / EN / ES). It is a device setting: the server and all AI generation stay in Russian
 * until the Google Play launch (see services/apiClient.ts, which always sends Russian to the server).
 *
 * - tr('English text') gives the Spanish text when the app is in Spanish, for code that already picks RU or EN.
 * - trf('Text {0}', value) does the same for text with values inside.
 * - t('Русский текст') gives the English or Spanish text outside the page, such as share messages.
 * - Everything else written in Russian is translated on screen by domTranslator.ts, which never runs in Russian.
 * Any missing phrase falls back to the source text, so a gap never breaks a screen.
 */
import { buildTranslate, startDomTranslator, type Translate } from './domTranslator';

export type UiLanguage = 'ru' | 'en' | 'es';
export const UI_LANGUAGES: readonly UiLanguage[] = ['ru', 'en', 'es'];
export const UI_LANGUAGE_KEY = 'nebo.lang';

type Dictionaries = { esFromEn: Record<string, string>; enFromRu: Record<string, string>; esFromRu: Record<string, string> };

const EVENT = 'nebo-language-change';
let current: UiLanguage = 'ru';
let dictionaries: Dictionaries | null = null;
let initialised = false;
let version = 0;

function readStored(): UiLanguage | null {
  try {
    const value = window.localStorage.getItem(UI_LANGUAGE_KEY) as UiLanguage | null;
    return value && UI_LANGUAGES.includes(value) ? value : null;
  } catch {
    return null;
  }
}

/**
 * Detects the best UI language from browser/device locale settings.
 * - ru* -> 'ru'
 * - es* -> 'es'
 * - any other locale (en*, de*, fr*, pt*, etc.) -> 'en'
 * - unavailable navigator (SSR) -> 'ru'
 */
export function detectDeviceUiLanguage(
  nav?: { languages?: readonly string[]; language?: string } | null,
): UiLanguage {
  const source = nav === undefined ? (typeof navigator !== 'undefined' ? navigator : null) : nav;
  if (!source) return 'ru';
  const candidates: string[] = [];
  if (Array.isArray(source.languages)) {
    for (const entry of source.languages) {
      if (typeof entry === 'string' && entry.trim()) candidates.push(entry.trim());
    }
  }
  if (typeof source.language === 'string' && source.language.trim()) {
    candidates.push(source.language.trim());
  }
  const primary = candidates[0];
  if (!primary) return 'ru';
  const lower = primary.toLowerCase();
  if (lower === 'ru' || lower.startsWith('ru-') || lower.startsWith('ru_')) return 'ru';
  if (lower === 'es' || lower.startsWith('es-') || lower.startsWith('es_')) return 'es';
  return 'en';
}

/** Russian users do not download the translations: they load only when another language is on. */
async function ensureDictionaries() {
  if (dictionaries) return;
  const [module, canvas, canvasDeep, canvasTests, canvasRestHoro, canvasComponents, canvasAstro1, canvasAstro2] = await Promise.all([
    import('./strings'),
    import('./canvasStrings'),
    import('./canvasStringsDeep'),
    import('./canvasStringsTests'),
    import('./canvasStringsRestAndHoro'),
    import('./canvasStringsComponents'),
    import('./canvasStringsAstroData1'),
    import('./canvasStringsAstroData2'),
  ]);
  dictionaries = {
    esFromEn: module.ES_FROM_EN,
    enFromRu: {
      ...module.EN_FROM_RU,
      ...canvasDeep.CANVAS_DEEP_EN_FROM_RU,
      ...canvas.CANVAS_EN_FROM_RU,
      ...canvasTests.CANVAS_TESTS_EN_FROM_RU,
      ...canvasRestHoro.CANVAS_REST_HORO_EN_FROM_RU,
      ...canvasComponents.CANVAS_COMPONENTS_EN_FROM_RU,
      ...canvasAstro1.CANVAS_ASTRO1_EN_FROM_RU,
      ...canvasAstro2.CANVAS_ASTRO2_EN_FROM_RU,
    },
    esFromRu: {
      ...module.ES_FROM_RU,
      ...canvasDeep.CANVAS_DEEP_ES_FROM_RU,
      ...canvas.CANVAS_ES_FROM_RU,
      ...canvasTests.CANVAS_TESTS_ES_FROM_RU,
      ...canvasRestHoro.CANVAS_REST_HORO_ES_FROM_RU,
      ...canvasComponents.CANVAS_COMPONENTS_ES_FROM_RU,
      ...canvasAstro1.CANVAS_ASTRO1_ES_FROM_RU,
      ...canvasAstro2.CANVAS_ASTRO2_ES_FROM_RU,
    },
  };
}

function notify() {
  version += 1;
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(EVENT));
}

let translator: ReturnType<typeof startDomTranslator> | null = null;
let cachedTranslateLang: UiLanguage | null = null;
let cachedTranslateFn: Translate | null = null;
/** Parts of the page the translator cannot see from the body, such as a shadow root. */
const extraRoots = new Map<ParentNode, ReturnType<typeof startDomTranslator> | null>();

function syncExtraRoots(translate: Translate | null) {
  extraRoots.forEach((running, root) => {
    if (!translate) { running?.stop(); extraRoots.set(root, null); return; }
    if (running) running.retranslate(translate);
    else extraRoots.set(root, startDomTranslator(root as unknown as HTMLElement, translate));
  });
}

export function attachTranslatorRoot(root: ParentNode) {
  if (extraRoots.has(root)) return;
  extraRoots.set(root, null);
  if (current !== 'ru' && dictionaries) syncExtraRoots(translatorFor(current));
}

function translatorFor(language: UiLanguage): Translate {
  if (!dictionaries) return () => null;
  if (cachedTranslateLang === language && cachedTranslateFn) return cachedTranslateFn;
  const fn = language === 'en'
    ? buildTranslate(dictionaries.enFromRu)
    : buildTranslate({ ...dictionaries.esFromEn, ...dictionaries.esFromRu });
  cachedTranslateLang = language;
  cachedTranslateFn = fn;
  return fn;
}

/** Keeps the page in step with the language. Russian switches it off and puts the original text back. */
function syncTranslator() {
  if (typeof document === 'undefined') return;
  if (current === 'ru') {
    translator?.stop();
    translator = null;
    syncExtraRoots(null);
    return;
  }
  if (!dictionaries) return;
  const translate = translatorFor(current);
  if (translator) translator.retranslate(translate);
  else translator = startDomTranslator(document.body, translate);
  syncExtraRoots(translate);
}

/** Call once on the client, before the first screen. */
export function initUiLanguage() {
  if (typeof window === 'undefined' || initialised) return;
  initialised = true;
  const resolved = readStored() ?? detectDeviceUiLanguage();
  document.documentElement.lang = resolved;
  current = resolved;
  if (resolved === 'ru') return;
  notify();
  void ensureDictionaries().then(() => { syncTranslator(); notify(); }).catch(() => undefined);
}

/** Resets in-memory initialization state for automated tests. */
export function resetUiLanguageForTests() {
  initialised = false;
  current = 'ru';
  translator?.stop();
  translator = null;
  syncExtraRoots(null);
  if (typeof document !== 'undefined') document.documentElement.lang = 'ru';
}

export function getUiLanguage(): UiLanguage {
  return current;
}

export function setUiLanguage(language: UiLanguage) {
  try { window.localStorage.setItem(UI_LANGUAGE_KEY, language); } catch { /* storage may be unavailable */ }
  document.documentElement.lang = language;
  current = language;
  notify();
  if (language === 'ru') {
    syncTranslator();
    return;
  }
  void ensureDictionaries().then(() => {
    // The person may have switched again while the translations were loading.
    if (current === language) syncTranslator();
    notify();
  }).catch(() => undefined);
}

/** An account that saved a language keeps it on this device unless the user already chose one manually. */
export function adoptAccountLanguage(language: string | null | undefined) {
  if (typeof window === 'undefined' || !language || !UI_LANGUAGES.includes(language as UiLanguage) || readStored()) return;
  if (language === current) return;
  setUiLanguage(language as UiLanguage);
}

export function subscribeUiLanguage(listener: () => void) {
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}

export const uiLanguageVersion = () => version;

/** English source text → Spanish, only while the app is in Spanish. */
export function tr(english: string): string {
  if (current !== 'es') return english;
  return dictionaries?.esFromEn[english] ?? english;
}

/** tr() for text with values inside: trf('Day {0} of {1}', day, total). */
export function trf(english: string, ...values: Array<string | number | null | undefined>): string {
  return tr(english).replace(/\{(\d+)\}/g, (_, index) => String(values[Number(index)] ?? ''));
}

/** Russian source text → the current language (exact + wildcard patterns). */
export function t(russian: string): string {
  if (!russian || typeof russian !== 'string' || current === 'ru' || !dictionaries) return russian ?? '';
  if (current === 'es') {
    const exact = dictionaries.esFromRu[russian];
    if (exact !== undefined) return exact;
    const pat = translatorFor('es')(russian);
    if (pat !== null) return pat;
    return dictionaries.enFromRu[russian] ?? russian;
  }
  const exact = dictionaries.enFromRu[russian];
  if (exact !== undefined) return exact;
  return translatorFor('en')(russian) ?? russian;
}
