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
import { paymentFailureCopy } from '../lib/paymentFailureCopy';

const CYR = /[А-Яа-яЁё]/;
const RU_LEAK = /RuStore|₽|\bруб\b|VK ID|Яндекс|Yandex|152-ФЗ/i;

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
  }
  const trI18n = (s: string) => {
    if (!s || typeof s !== 'string') return s ?? '';
    return lang === 'en' ? (enTr(s) ?? s) : lang === 'es' ? (esTr(s) ?? s) : s;
  };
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

const SKIP_KEYS = new Set([
  'sticker', 'iconPath', 'iconBg', 'iconFg', 'bg', 'fg', 'sh', 'ring', 'radio', 'border',
  'bigNumGrad', 'shareImg', 'posterImg', 'posterFilter', 'posterFrameBg', 'posterMatBg',
  'shareConst', 'shareCStars', 'shareStars', 'conf', 'stones', 'textFs', 'textFg', 'align',
  'd', 'w', 'h', 'gw', 'gh', 'rot', 'delay', 'vc', 'height', 'level', 'kind', 'brandBg',
  'brandR', 'brandFs', 'cls', 'shadow', 'fw', 'justify',
]);

function extractStrings(obj: unknown, prefix = ''): Array<{ path: string; val: string }> {
  const out: Array<{ path: string; val: string }> = [];
  if (typeof obj === 'string') {
    if (
      obj.trim()
      && !obj.startsWith('/')
      && !obj.startsWith('http')
      && !obj.startsWith('linear-gradient')
      && !obj.startsWith('rgba(')
      && !obj.startsWith('#')
      && !/^M[\d\s.,LHVCSQTAZ-]+$/i.test(obj)
    ) {
      out.push({ path: prefix, val: obj });
    }
    return out;
  }
  if (Array.isArray(obj)) {
    obj.forEach((v, i) => out.push(...extractStrings(v, `${prefix}[${i}]`)));
    return out;
  }
  if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      if (SKIP_KEYS.has(k) || typeof v === 'function') continue;
      out.push(...extractStrings(v, prefix ? `${prefix}.${k}` : k));
    }
  }
  return out;
}

const STORE_PRICES = {
  plus_intro: '$0.99',
  plus_month: '$3.99',
  plus_quarter: '$8.99',
  plus_year: '$24.99',
  natal_full: '$4.99',
  person_reading: '$2.99',
  spread_3: '$1.99',
  astro_unlimited_7d: '$4.99',
  astro_unlimited_30d: '$12.99',
  questions_10: '$3.99',
  questions_3: '$1.49',
  season_ahead: '$2.99',
  year_ahead: '$6.99',
  poster_sky: '$2.99',
  tips_199: '$1.99',
  tips_597: '$5.99',
  tips_995: '$9.99',
};

const POPUP_CASES: Array<{ id: string; state?: Record<string, unknown>; real?: Record<string, unknown> }> = [
  { id: 'why' },
  { id: 'nmr_soul' },
  { id: 'nmr_pers' },
  { id: 'nmr_bday' },
  { id: 'nmr_lesson' },
  { id: 'bundleYear', state: { account: 'free' } },
  { id: 'bundleYear', state: { account: 'plus' } },
  { id: 'frAsk' },
  { id: 'voc' },
  { id: 'retroNow' },
  { id: 'retroNow', real: { me: { name: 'Alex' }, signIdx: 11, retro: { active: true, from: 'Nov 1', to: 'Nov 20' } } },
  { id: 'info' },
  { id: 'btnStyle' },
  { id: 'pyth_0' },
  { id: 'dayNumber' },
  { id: 'numFull_month' },
  { id: 'dayRune' },
  { id: 'rune_0' },
  { id: 'buyRunes', state: { account: 'free' } },
  { id: 'buyRunes', state: { account: 'plus' } },
  { id: 'buyNumbers' },
  { id: 'numFull_year' },
  { id: 'numFull_pairs' },
  { id: 'numFull_name' },
  { id: 'planet_sun' },
  { id: 'planet_asc' },
  { id: 'house_1' },
  { id: 'sign_0' },
  { id: 'asp_0' },
  { id: 'aspects' },
  { id: 'buyNatal' },
  { id: 'buyMatrix' },
  { id: 'buyOther' },
  { id: 'buyPair' },
  { id: 'buyPerson' },
  { id: 'otherSuccess' },
  { id: 'pairSuccess' },
  { id: 'signin', state: { purchaseAfterSignIn: null } },
  { id: 'signin', state: { purchaseAfterSignIn: { kind: 'plus' } } },
  { id: 'payPending' },
  { id: 'payFail' },
  { id: 'success' },
  { id: 'manageSubscription' },
  { id: 'aboutNebo' },
  { id: 'about-terms' },
  { id: 'about-privacy' },
  { id: 'review', state: { stars: 0 } },
  { id: 'review', state: { stars: 2 } },
  { id: 'review', state: { stars: 5 } },
  { id: 'notify' },
  { id: 'sysNotif' },
  { id: 'offline' },
  { id: 'cityError' },
  { id: 'noTime' },
  { id: 'deletePerson' },
  { id: 'deletePerson', state: { deleteName: 'Alex' }, real: { me: { name: 'Mikhail' }, birthFull: '6 March 1989', birthShort: '06.03.1989', people: [] } },
  { id: 'logout' },
  { id: 'update' },
  { id: 'proof' },
  { id: 'natalData' },
  { id: 'natalData', real: { me: { name: 'Mikhail' }, birthFull: '6 March 1989, 23:15, London', birthShort: '06.03.1989', people: [] } },
  { id: 'inbox', state: { inboxEmpty: true } },
  { id: 'inbox', state: { inboxEmpty: false } },
  { id: 'moonDay' },
  { id: 'moonLock' },
  { id: 'region' },
  { id: 'buySpread', state: { account: 'free' } },
  { id: 'buySpread', state: { account: 'plus' } },
  { id: 'packs', state: { account: 'free' } },
  { id: 'packs', state: { account: 'plus' } },
  { id: 'buySeason' },
  { id: 'buyYear' },
  { id: 'share', state: { shareFrom: 'card' } },
  { id: 'share', state: { shareFrom: 'tarot' } },
  { id: 'share', state: { shareFrom: 'sign' } },
  { id: 'share', state: { shareFrom: 'day' } },
  { id: 'share', state: { shareFrom: 'test' } },
  { id: 'share', state: { shareFrom: 'runes' } },
  { id: 'paidPlus' },
  { id: 'paid', state: { paidWhat: 'poster' } },
  { id: 'paid', state: { paidWhat: 'tips' } },
  { id: 'paid', state: { paidWhat: 'season' } },
  { id: 'paid', state: { paidWhat: 'year' } },
  { id: 'avaPick' },
  { id: 'petPick' },
  { id: 'redeem' },
  { id: 'giftDone', state: { giftHow: 'code' } },
  { id: 'giftDone', state: { giftHow: 'link' } },
  { id: 'deleteAccount', state: { deleteOk: false } },
  { id: 'deleteAccount', state: { deleteOk: true } },
  { id: 'poster', state: { posterWallMode: false } },
  { id: 'poster', state: { posterWallMode: true } },
  { id: 'tips' },
  { id: 'n35Kp', state: { kpWeekly: false } },
  { id: 'n35Kp', state: { kpWeekly: true } },
  { id: 'h30Why' },
  { id: 'h28Moon' },
  { id: 'h28Mercury' },
  { id: 'hours' },
  { id: 'calDay' },
  { id: 'calDay', state: { calPick: [23, 10] } },
  { id: 'addChart' },
  { id: 'premiumOffer' },
  { id: 'rustore', state: { payKind: 'plus', payLabel: 'NEBO Premium', payPrice: '$0.99' } },
];

const TOAST_STRINGS = [
  'Ответ о раскладе не пришёл. Нажми «Продолжить расклад»: повторно его не спишем.',
  'На сегодня достигнут лимит 60 сообщений - продолжим завтра!',
  'Вопросы на сегодня закончились - можно включить безлимитный чат или пакет',
  'Таро, руны и нумерология открыты на 60 дней',
  'Добавлено три расклада',
  'Безлимитный чат с Астрологом NEBO открыт на 7 дней',
  'Безлимитный чат с Астрологом NEBO открыт на 30 дней',
  'Всё о числах открыто',
  'Руна дня сохранена в дневник',
  'Напомним завтра в 8:30',
  'Новость готова к отправке',
  'Карта дня сохранена в «Моих разборах»',
  'Открытка отправлена',
  'Картинка сохранена',
  'Картинка сохранена и ссылка скопирована',
  'Текст и ссылка скопированы',
  'Не получилось подготовить картинку',
  'Не получилось удалить аккаунт. Проверь интернет и попробуй ещё раз.',
  'Оплата не прошла. Попробуй ещё раз.',
  'Расклады добавлены. Их можно использовать в Таро или рунах.',
  'Покупка сейчас недоступна. Попробуй позже.',
  'Оплата временно недоступна. Попробуй позже.',
  'Зимнее настроение включено · отключить можно в Настройках',
  'Новость скопирована - можно вставить в любой чат',
  'Не получилось открыть окно отправки',
  'Не получилось включить звук. Проверь интернет и попробуй ещё раз.',
  'Напиши имя человека',
  'Проверь дату: день, месяц и год',
  'Проверь время: часы и минуты, например 14:30',
  'Напиши город рождения',
  'Карта добавлена',
  'Не получилось посчитать карту. Проверь город и попробуй ещё раз.',
  'Карта удалена',
  'Не получилось удалить карту. Попробуй ещё раз.',
  'Введи код друга',
  'Друг добавлен',
  'Сначала заполни дату рождения в профиле',
  'Не получилось сохранить файл постера. Попробуй ещё раз.',
  'Сначала продолжи расклад Таро.',
  'Сначала продолжи расклад рун.',
  'Расклады закончились. Проверь остаток в магазине.',
  'Готовим полный разбор, это займёт до минуты',
  'Сейчас не получилось подготовить разбор. Покупка сохранена, попробуй ещё раз позже.',
  'Готово: код применён',
  'Проверь интернет и попробуй ещё раз.',
  'Такой код не подошёл. Проверь буквы и цифры.',
  'Покупки проверены',
  'Не получилось проверить покупки. Попробуй позже.',
  'Не получилось включить уведомления. Проверь настройки Android.',
  'Тестовый пуш отправлен. Смотри шторку уведомлений.',
  'Android не показал пуш. Включи уведомления NEBO в настройках телефона.',
  'Открой настройки телефона: Приложения, NEBO, Автозапуск и Батарея без ограничений.',
  'Подписками можно управлять в Google Play.',
  'Данные скопированы',
  'Аккаунт удалён',
  'Ты вышел из аккаунта',
  'Спасибо, прочитаем',
  'Покупки восстановлены',
  'Напиши оба имени, чтобы сравнить',
  'Начали новый диалог с Астрологом NEBO',
  'Хорошо подышали',
  'Расклад сохранён в дневник',
  'Код скопирован',
  'Ссылка скопирована',
  'Скопировано',
];

describe('All Popups, Confirmation Dialogs & Toasts i18n (EN & ES)', () => {
  it.each(['en', 'es'] as const)('renders all 103 popup states with zero Cyrillic and zero RuStore/RUB/152-FZ leaks in %s', (lang) => {
    const Component = loadCanvasComponent(lang);
    const tr = lang === 'en' ? enTr : esTr;
    const failures: string[] = [];

    for (const tc of POPUP_CASES) {
      const app = new Component({
        vr: 'navN4',
        homeNov: 'true',
        storeChannel: 'google_play',
        playInternationalAuth: true,
        googleSignInAvailable: true,
        storePrices: STORE_PRICES,
        real: tc.real || null,
      });
      app.state = Object.assign({}, app.state, {
        lang,
        popup: tc.id,
        storeChannel: 'google_play',
        playInternationalAuth: true,
        googleSignInAvailable: true,
        storePrices: STORE_PRICES,
      }, tc.state || {});

      const v = app.renderVals();
      const target = tc.id === 'addChart' ? v.addChart
        : tc.id === 'sysNotif' ? v.sysn
        : tc.id === 'premiumOffer' ? v.premiumOffer
        : tc.id === 'rustore' ? v.paySheet
        : v.pop;

      for (const { path: fieldPath, val } of extractStrings(target, tc.id)) {
        const rendered = tr(val) ?? val;
        if (CYR.test(rendered)) {
          failures.push(`[CYR] ${fieldPath}: ${JSON.stringify(val)} -> ${JSON.stringify(rendered)}`);
        }
        if (RU_LEAK.test(rendered)) {
          failures.push(`[LEAK] ${fieldPath}: ${JSON.stringify(rendered)}`);
        }
      }
    }

    expect(failures).toEqual([]);
  });

  it.each(['en', 'es'] as const)('translates every toast message immediately in canvasLogic.toast() for %s', (lang) => {
    const Component = loadCanvasComponent(lang);
    const app = new Component({ storeChannel: 'google_play', playInternationalAuth: true });
    app.state.lang = lang;
    const failures: string[] = [];

    for (const msg of TOAST_STRINGS) {
      app.toast(msg);
      const shown = String(app.state.toast || '');
      if (!shown || CYR.test(shown)) {
        failures.push(`${JSON.stringify(msg)} -> ${JSON.stringify(shown)}`);
      }
      clearTimeout(app.toastT);
    }

    expect(failures).toEqual([]);
  });

  it('supports Spanish in paymentFailureCopy without breaking RU/EN', () => {
    expect(paymentFailureCopy('RUSTORE_PURCHASE_OWNED_BY_ANOTHER_USER', 'es')).toContain('Menú → Soporte');
    expect(paymentFailureCopy('RUSTORE_SUBSCRIPTION_PAUSED', 'es')).toContain('pausada');
    expect(paymentFailureCopy('RECOVERY_IDENTITY_REQUIRED', 'es')).not.toMatch(CYR);
  });
});
