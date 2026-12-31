
export type CanvasTraceSnapshot = { screen?: unknown; seg?: unknown; period?: unknown; navHub?: unknown; popup?: unknown };
export type CanvasTraceView = { screen: string; detail: string };
const HUBS: Record<string, CanvasTraceView> = {
  hubNHome:{screen:'dashboard',detail:'home'}, hubNAstro:{screen:'services',detail:'astrology'},
  hubNPeople:{screen:'synastry',detail:'people'}, hubNMore:{screen:'services',detail:'services'},
  hubNSaved:{screen:'charts',detail:'saved'}, hubChat:{screen:'friends',detail:'astrologer'},
};
const SCREENS: Record<string, string> = {
  splash:'startup',auth:'auth',email:'auth',code:'auth',consent:'legal',entry:'onboarding',calc:'onboarding',
  error:'startup',today:'dashboard',signs:'horoscope',pair:'synastry',pairResult:'synastry',people:'synastry',
  chapter:'chart',ask:'chart',askAnswer:'chart',myCharts:'charts',profile:'settings',settings:'settings',
  tarotDeck:'tarot',tarotRead:'tarot',runeDeck:'runes',runeRead:'runes',moon:'moon',friends:'friends',
  chat:'friends',saved:'charts',rest:'sounds',player:'sounds',story:'stories',stories:'stories',
  tests:'tests',antistress:'antistress',mood:'mood',year:'horoscope',plus:'paywall',shop:'services',
  purchases:'services',gift:'services',encyclopedia:'encyclopedia',
};
const MINE: Record<string,string>={natal:'chart',tarot:'tarot',runes:'runes',matrix:'matrix',numbers:'numbers',personality:'personality'};
const PAYWALLS=new Set(['buyNatal','buyMatrix','buyPair','buyOther','buyPerson','buySpread','buyRunes','buyYear','buySeason','plus','packs','premiumOffer','poster','tips']);
const PERIODS=new Set(['day','week','month','dates']);

/** Only constant structural names; never pass a title, profile, chart, URL, question, or checkout identifier. */
export function canvasTraceView(snapshot: CanvasTraceSnapshot): CanvasTraceView | null {
  const {screen,seg,period,navHub,popup}=snapshot;
  if (typeof popup==='string' && PAYWALLS.has(popup)) return {screen:'paywall',detail:popup};
  if (typeof navHub==='string' && Object.hasOwn(HUBS,navHub)) return HUBS[navHub];
  if (typeof screen!=='string') return null;
  if (screen==='mine') return typeof seg==='string' && Object.hasOwn(MINE,seg) ? {screen:MINE[seg],detail:seg}:null;
  if (!Object.hasOwn(SCREENS,screen)) return null;
  return {screen:SCREENS[screen],detail:screen==='today' && typeof period==='string' && PERIODS.has(period) ? period : screen};
}

export type CanvasCheckoutPhase = 'started' | 'succeeded' | 'failed' | 'cancelled' | 'pending';
export type CanvasCheckoutMeta = {
  channel?: 'rustore' | 'google_play' | 'yookassa' | string;
  product?: string;
  kind?: 'subscription' | 'one_time';
  reason?: string;
};
export function canvasCheckoutEvent(phase:CanvasCheckoutPhase, meta?: CanvasCheckoutMeta) {
  const oneTime = meta?.kind === 'one_time';
  const base = (() => {
    switch(phase) {
      case 'started': return {event_name:'checkout_start',outcome:'started',label: oneTime ? 'Начали открывать оплату товара' : 'Начали открывать оплату Premium',source:'canvas'};
      case 'succeeded': return {event_name:'purchase_success',outcome:'success',label:'Экран оплаты завершился успешно',source:'canvas'};
      case 'failed': return {event_name:'purchase_failed',outcome:'error',label:'Приложение получило ошибку оплаты',source:'canvas'};
      case 'cancelled': return {event_name:'purchase_cancelled',outcome:'cancelled',label:'Оплата отменена',source:'canvas'};
      case 'pending': return {event_name:'checkout_pending',outcome:'pending',label: meta?.channel === 'google_play' ? 'Ожидает подтверждения Google Play' : 'Ожидает подтверждения RuStore',source:'canvas'};
    }
  })();
  if (!meta) return base;
  const extras: Record<string, string> = {};
  if (meta.channel) extras.placement = meta.channel;
  if (meta.product) extras.feature_key = meta.product;
  if (meta.kind) extras.section = meta.kind;
  if (meta.reason) extras.error_kind = meta.reason;
  return { ...base, ...extras };
}
