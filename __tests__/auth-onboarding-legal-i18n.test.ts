import fs from 'node:fs';
import path from 'node:path';
import {
  TAROT_CARDS,
  TAROT_SPREAD_DEFS,
  buildDayCardProof,
  dealTarotFan,
  getTarotSpreadDef,
  resolveTarotSpread,
  sha256Hex,
  tarotCardLabel,
} from '../lib/tarot';
import {
  RUNE_BAG_DETAILS,
  RUNE_BAG_LABEL,
  RUNE_SPREAD_DEFS,
  buildDayRuneProof,
  dayRuneTrio,
  dealRuneBag,
  getRuneSpreadDef,
  resolveRuneSpread,
} from '../lib/runes';
import { CHINESE_ELEMENT_DETAIL, CHINESE_PROFILES } from '../lib/chineseHoroscope';
import { getPythCellReading, NUM_BDAY_RICH, NUM_DAY_RICH, NUM_PERS_RICH, NUM_SOUL_RICH } from '../lib/numerologyRich';
import { computeNameCompatibility } from '../lib/nameCompatibility';
import { getRuneDayTheme, getTarotDayTheme } from '../lib/oracleThemes';
import { buildTranslate } from '../lib/i18n/domTranslator';
import { EN_FROM_RU, ES_FROM_EN, ES_FROM_RU } from '../lib/i18n/strings';
import { CANVAS_EN_FROM_RU, CANVAS_ES_FROM_RU } from '../lib/i18n/canvasStrings';
import { CANVAS_DEEP_EN_FROM_RU, CANVAS_DEEP_ES_FROM_RU } from '../lib/i18n/canvasStringsDeep';
import { CANVAS_TESTS_EN_FROM_RU, CANVAS_TESTS_ES_FROM_RU } from '../lib/i18n/canvasStringsTests';
import { CANVAS_REST_HORO_EN_FROM_RU, CANVAS_REST_HORO_ES_FROM_RU } from '../lib/i18n/canvasStringsRestAndHoro';
import { CANVAS_COMPONENTS_EN_FROM_RU, CANVAS_COMPONENTS_ES_FROM_RU } from '../lib/i18n/canvasStringsComponents';
import { CANVAS_ASTRO1_EN_FROM_RU, CANVAS_ASTRO1_ES_FROM_RU } from '../lib/i18n/canvasStringsAstroData1';
import { CANVAS_ASTRO2_EN_FROM_RU, CANVAS_ASTRO2_ES_FROM_RU } from '../lib/i18n/canvasStringsAstroData2';

const CYR = /[А-Яа-яЁё]/;
const enTr = buildTranslate({
  ...EN_FROM_RU,
  ...CANVAS_DEEP_EN_FROM_RU,
  ...CANVAS_EN_FROM_RU,
  ...CANVAS_TESTS_EN_FROM_RU,
  ...CANVAS_REST_HORO_EN_FROM_RU,
  ...CANVAS_COMPONENTS_EN_FROM_RU,
  ...CANVAS_ASTRO1_EN_FROM_RU,
  ...CANVAS_ASTRO2_EN_FROM_RU,
});
const esTr = buildTranslate({
  ...ES_FROM_EN,
  ...ES_FROM_RU,
  ...CANVAS_DEEP_ES_FROM_RU,
  ...CANVAS_ES_FROM_RU,
  ...CANVAS_TESTS_ES_FROM_RU,
  ...CANVAS_REST_HORO_ES_FROM_RU,
  ...CANVAS_COMPONENTS_ES_FROM_RU,
  ...CANVAS_ASTRO1_ES_FROM_RU,
  ...CANVAS_ASTRO2_ES_FROM_RU,
});

function loadCanvasComponent(lang: 'ru' | 'en' | 'es') {
  const file = path.join(process.cwd(), 'lib', 'canvasApp', 'canvasLogic.js');
  let code = fs.readFileSync(file, 'utf8');
  code = code.replace(/^import .*$/mg, '').replace(/export default Component;?/, 'return Component;');
  class DCLogic {
    props: Record<string, unknown>;
    state: Record<string, unknown> = {};
    constructor(props: Record<string, unknown>) {
      this.props = props || {};
    }
    setState(p: unknown) {
      Object.assign(this.state, typeof p === 'function' ? (p as (s: unknown) => unknown)(this.state) : p);
    }
    toast() {}
  }
  const trI18n = (s: string) => (lang === 'en' ? (enTr(s) ?? s) : lang === 'es' ? (esTr(s) ?? s) : s);
  const getUiLanguage = () => lang;
  return new Function(
    'DCLogic', 'TAROT_CARDS', 'TAROT_DECK_LABEL', 'TAROT_DECK_DETAILS', 'TAROT_EXAMPLE',
    'TAROT_SPREAD_DEFS', 'buildDayCardProof', 'dealTarotFan', 'getTarotSpreadDef', 'resolveTarotSpread', 'sha256Hex', 'tarotCardLabel',
    'RUNE_BAG_LABEL', 'RUNE_BAG_DETAILS', 'RUNE_SPREAD_DEFS', 'buildDayRuneProof', 'dayRuneTrio', 'dealRuneBag', 'getRuneSpreadDef', 'resolveRuneSpread',
    'CHINESE_PROFILES', 'CHINESE_ELEMENT_DETAIL',
    'getPythCellReading', 'NUM_BDAY_RICH', 'NUM_DAY_RICH', 'NUM_PERS_RICH', 'NUM_SOUL_RICH',
    'computeNameCompatibility', 'shareNeboCard', 'getRuneDayTheme', 'getTarotDayTheme', 'getUiLanguage', 'trI18n',
    'window', 'document', 'localStorage', 'navigator',
    code,
  )(
    DCLogic, TAROT_CARDS, 'Waite-Smith Tarot', '78 cards', { question: 'Q', texts: ['a', 'b', 'c'], meaning: 'm', advice: 'adv' },
    TAROT_SPREAD_DEFS, buildDayCardProof, dealTarotFan, getTarotSpreadDef, resolveTarotSpread, sha256Hex, tarotCardLabel,
    RUNE_BAG_LABEL, RUNE_BAG_DETAILS, RUNE_SPREAD_DEFS, buildDayRuneProof, dayRuneTrio, dealRuneBag, getRuneSpreadDef, resolveRuneSpread,
    CHINESE_PROFILES, CHINESE_ELEMENT_DETAIL,
    getPythCellReading, NUM_BDAY_RICH, NUM_DAY_RICH, NUM_PERS_RICH, NUM_SOUL_RICH,
    computeNameCompatibility, async () => 'shared', getRuneDayTheme, getTarotDayTheme, getUiLanguage, trI18n,
    { innerWidth: 412, innerHeight: 915, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false }), location: { href: 'https://localhost/', search: '', pathname: '/' } },
    { createElement() { return { style: {} }; } },
    { getItem() { return null; }, setItem() {} },
    { userAgent: 'Android' },
  );
}

describe('International Auth, Onboarding & 152-FZ Legal Audit', () => {
  it.each(['en', 'es'] as const)('hides 152-FZ checkbox and translates all auth/email/entry/calc/coach/legal texts in %s for international Play', (lang) => {
    const Component = loadCanvasComponent(lang);
    const enterSpy = jest.fn();
    const access = {
      provider: jest.fn(),
      guest: jest.fn(),
      skip: jest.fn(),
      submit: jest.fn(),
      verify: jest.fn(),
      cities: jest.fn(),
      open: jest.fn(),
      enter: enterSpy,
    };

    const app = new Component({ access, start: 'auth', lang });
    app.state.storeChannel = 'google_play';
    app.state.playInternationalAuth = true;
    app.state.googleSignInAvailable = true;
    app.state.lang = lang;

    // 1. Auth screen
    const authVals = app.renderVals();
    expect(authVals.auth.showRuProviders).toBe(false);
    expect(authVals.auth.showIntlProviders).toBe(true);
    expect(authVals.googleSignIn.label).not.toMatch(CYR);
    for (const key of ['tagline', 'authTitle', 'authSub', 'authMail', 'authGuest', 'authTerms']) {
      expect(String(authVals.t[key])).not.toMatch(CYR);
    }

    // 2. Email screen across all 4 modes (login, register, forgot, reset)
    app.state.screen = 'email';
    for (const mode of ['login', 'register', 'forgot', 'reset']) {
      app.state.authMode = mode;
      const ev = app.renderVals();
      expect(ev.t.mailTitle).not.toMatch(CYR);
      expect(ev.t.mailSub).not.toMatch(CYR);
      expect(ev.t.mailCta).not.toMatch(CYR);
      expect(ev.t.codeTitle).not.toMatch(CYR);
      expect(ev.mail.mailPh).toBe('name@example.com');
      expect(ev.mail.codeLabel).not.toMatch(CYR);
      expect(ev.mail.passLabel).not.toMatch(CYR);
      expect(ev.mail.confirmLabel).not.toMatch(CYR);
      for (const link of ev.mail.links) {
        expect(link.label).not.toMatch(CYR);
      }
    }

    // 3. Entry / Onboarding screen — NO 152-FZ checkbox!
    app.state.screen = 'entry';
    app.state.consent = false;
    const entryVals = app.renderVals();
    expect(entryVals.entry.showConsentBox).toBe(false);
    expect(entryVals.entry.showIntlLegalNote).toBe(true);
    expect(entryVals.entry.hello).not.toMatch(CYR);
    expect(entryVals.entry.sub).not.toMatch(CYR);
    expect(entryVals.entry.nameLabel).not.toMatch(CYR);
    expect(entryVals.entry.termsLabel).not.toMatch(CYR);
    expect(entryVals.entry.privacyLabel).not.toMatch(CYR);
    expect(entryVals.entry.intlLegalPre).not.toMatch(CYR);
    expect(entryVals.entry.intlLegalAnd).not.toMatch(CYR);
    expect(entryVals.entry.skipLabel).not.toMatch(CYR);
    expect(entryVals.sign.name).not.toMatch(CYR);
    expect(entryVals.sign.range).not.toMatch(CYR);

    // Clicking Terms / Privacy opens in-app localized sheets instead of Russian /personal-data-consent URL
    entryVals.entry.openPrivacy();
    expect(app.state.popup).toBe('about-privacy');
    expect(access.open).not.toHaveBeenCalled();

    // Submitting entry passes consent: true automatically for international users
    entryVals.enter();
    expect(enterSpy).toHaveBeenCalledWith(expect.objectContaining({ consent: true }), app);

    // 4. Calculating screen — uses full natal steps (with Houses & Ascendant), no Russian
    app.state.popup = null;
    app.state.screen = 'calc';
    app.state.noTime = false;
    const calcVals = app.renderVals();
    expect(calcVals.t.calcTitle).not.toMatch(CYR);
    expect(calcVals.calc.sub).not.toMatch(CYR);
    expect(calcVals.calc.steps).toHaveLength(4);
    for (const step of calcVals.calc.steps) {
      expect(step.label).not.toMatch(CYR);
    }

    // 5. All 7 coach/tour sets — zero Cyrillic
    for (const cs of ['today', 'signs', 'mine', 'pair', 'rest', 'moon', 'tarot']) {
      app.state.coachSet = cs;
      app.state.coach = 0;
      const cv = app.renderVals();
      expect(cv.coach.on).toBe(true);
      expect(cv.coach.title).not.toMatch(CYR);
      expect(cv.coach.text).not.toMatch(CYR);
      expect(cv.coach.nextLabel).not.toMatch(CYR);
    }

    // 6. StoreCopy legal clauses & FAQ — zero 152-FZ, Roskomnadzor, Russia, VK, Yandex, RuStore
    const sc = authVals.storeCopy;
    const legalJoined = [
      sc.legalConsentClause,
      sc.legalAuthClause,
      sc.legalLiabilityLaw,
      sc.legalGoverningLaw,
      sc.legalPrivacyAuth,
      sc.legalPrivacyBasis,
      sc.legalPrivacyAnalytics,
      sc.legalPrivacyTransfer,
      sc.legalPrivacyRights,
      ...authVals.faq.items.map((i: { a: string }) => i.a),
    ].join('\n');
    expect(legalJoined).not.toMatch(/152|Роскомнадзор|в России|RuStore|VK ID|Яндекс/i);
  });

  it('keeps the explicit 152-FZ consent checkbox enabled for RU users', () => {
    const Component = loadCanvasComponent('ru');
    const app = new Component({ access: { enter: jest.fn(), open: jest.fn() }, start: 'entry', lang: 'ru' });
    app.state.storeChannel = 'rustore';
    app.state.playInternationalAuth = false;
    app.state.lang = 'ru';
    const vals = app.renderVals();
    expect(vals.entry.showConsentBox).toBe(true);
    expect(vals.entry.showIntlLegalNote).toBe(false);
    expect(vals.auth.showRuProviders).toBe(true);
    expect(vals.storeCopy.legalPrivacyBasis).toContain('152-ФЗ');
  });

  it('normalizes Spanish language to en when posting /api/users/legal-acknowledgements so Postgres CHECK never fails', () => {
    const canvasAccess = fs.readFileSync(path.join(process.cwd(), 'services', 'canvasAccess.ts'), 'utf8');
    const gate = fs.readFileSync(path.join(process.cwd(), 'views', 'LegalAcknowledgementGate.tsx'), 'utf8');
    expect(canvasAccess).toContain("const serverLanguage: 'ru' | 'en' = language === 'ru' ? 'ru' : 'en'");
    expect(gate).toContain("language: language === 'ru' ? 'ru' : 'en'");
  });
});
