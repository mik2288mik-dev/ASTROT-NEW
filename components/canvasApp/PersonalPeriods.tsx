import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ForecastButton, type ForecastTheme } from './ForecastButton';
import { ChevronRight, Heart, Wallet, BriefcaseBusiness, Zap, MessagesSquare, LockKeyhole, X } from 'lucide-react';
import { apiFetch } from '../../services/apiClient';
import { factorLabel, periodDates, type Factor, type MonthCalendarCopy, type MonthCalendarDay } from '../../lib/canvasApp/monthCalendar';
import { dayLabel, sphereLabel, spheres, type Sphere, type WeekOverview } from '../../lib/canvasApp/weekOverview';
import { monthNameRu } from '../../lib/futureCalendar';
import { useUiLanguage } from '../../lib/i18n/useUiLanguage';
import type { UiLanguage } from '../../lib/i18n';

type Props = { editorialView?: boolean; overlayRoot: ShadowRoot; ctaTheme: ForecastTheme; previewDay?: string; premium: boolean; preview: boolean; dark: boolean; openPlus: () => void; period: 'week' | 'month' };
type ResponseData = { week?: WeekOverview; days?: MonthCalendarDay[]; copy?: MonthCalendarCopy; pending?: boolean; paused?: boolean };
const WEEKDAYS: Record<UiLanguage, readonly string[]> = {
  ru: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  es: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
};
const icons = [Heart, Wallet, BriefcaseBusiness, Zap, MessagesSquare];
const colors = ['#d83a69', '#16835d', '#2878d6', '#cc6600', '#8252c8'];
const DAY_LABELS: Record<UiLanguage, Record<'good' | 'hard' | 'mixed' | 'neutral', string>> = {
  ru: { good: 'Хороший день', hard: 'Непростой день', mixed: 'Смешанный день', neutral: 'Спокойный день' },
  en: { good: 'Good day', hard: 'Challenging day', mixed: 'Mixed day', neutral: 'Calm day' },
  es: { good: 'Buen día', hard: 'Día exigente', mixed: 'Día mixto', neutral: 'Día tranquilo' },
};
const SPHERE_LABELS: Record<UiLanguage, Record<Sphere, string>> = {
  ru: { Любовь: 'Любовь', Деньги: 'Деньги', Работа: 'Работа', 'Запас сил': 'Запас сил / энергия', Общение: 'Общение' },
  en: { Любовь: 'Love', Деньги: 'Money', Работа: 'Work', 'Запас сил': 'Energy', Общение: 'Social' },
  es: { Любовь: 'Amor', Деньги: 'Dinero', Работа: 'Trabajo', 'Запас сил': 'Energía', Общение: 'Comunicación' },
};
const CHART_HINTS: Record<UiLanguage, readonly string[]> = {
  ru: [
    'Чем выше линия, тем теплее и легче идут дела в любви, встречах и отношениях с близкими.',
    'Чем выше линия, тем удачнее дни для денег: проще заработать, выгодно договориться или получить приятный плюс. На спаде лучше придержать кошелёк.',
    'Чем выше линия, тем проще сосредоточиться, сдвинуть важные дела и получить результат.',
    'Чем выше линия, тем больше у тебя сил и бодрости. На спаде не загоняй себя и оставляй время на отдых.',
    'Чем выше линия, тем легче тебя понимают, проще знакомиться, мириться и договариваться.',
  ],
  en: [
    'The higher the line, the warmer and easier things go in love, dates, and close relationships.',
    'The higher the line, the better the days for money: easier to earn, agree on good terms, or see a welcome boost. On dips, hold off on spending.',
    'The higher the line, the easier it is to focus, move important tasks forward, and see results.',
    'The higher the line, the more energy and drive you have. On dips, do not push too hard and leave time to rest.',
    'The higher the line, the easier people understand you and the smoother it is to meet, make peace, and agree.',
  ],
  es: [
    'Cuanto más alta la línea, más cálido y fluido va todo en el amor, las citas y las relaciones cercanas.',
    'Cuanto más alta la línea, mejores días para el dinero: más fácil ganar, negociar bien o recibir un buen extra. En los bajones, mejor cuidar el gasto.',
    'Cuanto más alta la línea, más fácil es concentrarte, avanzar con lo importante y ver resultados.',
    'Cuanto más alta la línea, más energía y vitalidad tienes. En los bajones, no te fuerces y deja espacio para descansar.',
    'Cuanto más alta la línea, mejor te entienden y más fácil resulta conocer gente, reconciliarte y llegar a acuerdos.',
  ],
};
const MONTH_NAMES: Record<UiLanguage, readonly string[]> = {
  ru: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  es: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
};
const LOCALE_MAP: Record<UiLanguage, string> = { ru: 'ru-RU', en: 'en-US', es: 'es-ES' };

function formatPeriodDay(key: string, lang: UiLanguage): string {
  if (lang === 'ru') return dayLabel(key);
  return new Date(`${key}T12:00Z`).toLocaleDateString(LOCALE_MAP[lang], { timeZone: 'UTC', day: 'numeric', month: 'long' });
}

function formatMonthHeading(month: string, lang: UiLanguage): string {
  const num = Number(month.slice(5));
  const year = month.slice(0, 4);
  if (lang === 'ru') return `${monthNameRu(num)} ${year}`;
  return `${MONTH_NAMES[lang][num - 1] ?? ''} ${year}`.trim();
}

function formatLocalizedFactor(f: Factor, lang: UiLanguage): string {
  if (lang === 'ru') return factorLabel(f);
  const plEn = { Sun: 'Sun', Mercury: 'Mercury', Venus: 'Venus', Mars: 'Mars', Jupiter: 'Jupiter', Saturn: 'Saturn' }[f.planet];
  const plEs = { Sun: 'Sol', Mercury: 'Mercurio', Venus: 'Venus', Mars: 'Marte', Jupiter: 'Júpiter', Saturn: 'Saturno' }[f.planet];
  const ptEn = { sun: 'Sun', moon: 'Moon', venus: 'Venus', mars: 'Mars', mercury: 'Mercury', ascendant: 'Ascendant' }[f.point];
  const ptEs = { sun: 'Sol', moon: 'Luna', venus: 'Venus', mars: 'Marte', mercury: 'Mercurio', ascendant: 'Ascendente' }[f.point];
  if (lang === 'en') {
    const asp: Record<number, string> = { 0: 'conjunct', 60: 'sextile', 90: 'square', 120: 'trine', 180: 'opposite' };
    return `${plEn} ${asp[f.angle] ?? 'aspecting'} your natal ${ptEn}`;
  }
  const asp: Record<number, string> = { 0: 'en conjunción con', 60: 'en sextil con', 90: 'en cuadratura con', 120: 'en trígono con', 180: 'en oposición con' };
  return `${plEs} ${asp[f.angle] ?? 'en aspecto con'} tu ${ptEs} natal`;
}

const COPY: Record<UiLanguage, {
  errNoChart: string; errAuth: string; errPaused: string; errTimeout: string; errRetry: string; errServer: string;
  loadingNextWeek: string; loadingWeek: string; loadingMonth: string;
  nextWeekPrefix: string; weekPrefix: string; rangeTo: string;
  spheresAria: string; easier: string; harder: string; steady: string;
  weekEven: string; watchTitle: string; fromLabel: string; peakLabel: string; exactOrb: string;
  allFiveCta: string; byNatalOver: string; monthHintPremium: string; monthHintFree: string;
  monthCta: string; dayFallback: string; closeAria: string;
  noPreviewCopy: string; preparingCopy: string; planetsTitle: string; noAspects: string;
  dialogCta: string; viewNextWeek: string; opensThursday: string;
}> = {
  ru: {
    errNoChart: 'Чтобы посчитать прогноз, нужна твоя натальная карта.',
    errAuth: 'Не удалось проверить доступ. Войди в NEBO заново.',
    errPaused: 'Пояснения пока не готовы. Цвета уже посчитаны по твоей карте.',
    errTimeout: 'Не удалось дождаться ответа. Открой раздел чуть позже.',
    errRetry: 'Связь прервалась. Пробуем ещё раз.',
    errServer: 'Сервер не ответил. Открой раздел чуть позже.',
    loadingNextWeek: 'Готовим обзор следующей недели…',
    loadingWeek: 'Смотрим, как пройдёт неделя…',
    loadingMonth: 'Считаем аспекты на весь месяц…',
    nextWeekPrefix: 'Твоя следующая неделя · с ',
    weekPrefix: 'С ',
    rangeTo: ' по ',
    spheresAria: 'Сферы жизни',
    easier: ' легче',
    harder: ' сложнее',
    steady: ' ровно',
    weekEven: 'На этой неделе все семь дней примерно одинаковы.',
    watchTitle: 'На что обратить внимание',
    fromLabel: 'С ',
    peakLabel: '. Заметнее всего ',
    exactOrb: 'До точного аспекта ',
    allFiveCta: 'Все пять сфер с Premium',
    byNatalOver: 'По твоей натальной карте',
    monthHintPremium: 'Нажми на дату, чтобы узнать, почему у неё такой цвет.',
    monthHintFree: 'У смешанного дня есть и плюсы, и сложности. В спокойный день ничего особенно не выделяется.',
    monthCta: 'Пояснения ко всем датам · Premium',
    dayFallback: 'День',
    closeAria: 'Закрыть',
    noPreviewCopy: 'Для этого месяца нет сохранённых пояснений.',
    preparingCopy: 'Готовим пояснения на весь месяц…',
    planetsTitle: 'Планеты и аспекты',
    noAspects: 'В этот день нет достаточно точных аспектов к твоей карте.',
    dialogCta: 'Пояснения с Premium',
    viewNextWeek: 'Посмотреть следующую неделю',
    opensThursday: 'Откроется в четверг',
  },
  en: {
    errNoChart: 'Your birth chart is needed to calculate this forecast.',
    errAuth: 'Could not verify access. Please sign in to NEBO again.',
    errPaused: 'Notes are not ready yet. Day colors are already calculated from your chart.',
    errTimeout: 'No response yet. Try opening this section a little later.',
    errRetry: 'Connection dropped. Trying again.',
    errServer: 'The server did not respond. Please try again later.',
    loadingNextWeek: 'Preparing next week’s overview...',
    loadingWeek: 'Looking at how your week unfolds...',
    loadingMonth: 'Calculating aspects for the whole month...',
    nextWeekPrefix: 'Your next week · ',
    weekPrefix: '',
    rangeTo: ' to ',
    spheresAria: 'Life areas',
    easier: ' easier',
    harder: ' heavier',
    steady: ' steady',
    weekEven: 'All seven days feel fairly even this week.',
    watchTitle: 'What to watch for',
    fromLabel: 'From ',
    peakLabel: '. Strongest on ',
    exactOrb: 'Orb to exact aspect: ',
    allFiveCta: 'All five areas with Premium',
    byNatalOver: 'Based on your birth chart',
    monthHintPremium: 'Tap any date to see why it has that color.',
    monthHintFree: 'A mixed day brings both upsides and friction. On a calm day nothing stands out strongly.',
    monthCta: 'Notes for every date · Premium',
    dayFallback: 'Day',
    closeAria: 'Close',
    noPreviewCopy: 'No saved notes for this month.',
    preparingCopy: 'Preparing notes for the whole month...',
    planetsTitle: 'Planets and aspects',
    noAspects: 'There are no close aspects to your chart on this day.',
    dialogCta: 'Read notes with Premium',
    viewNextWeek: 'See next week',
    opensThursday: 'Opens on Thursday',
  },
  es: {
    errNoChart: 'Necesitamos tu carta natal para calcular este pronóstico.',
    errAuth: 'No pudimos comprobar tu acceso. Vuelve a entrar en NEBO.',
    errPaused: 'Las notas aún no están listas. Los colores ya están calculados con tu carta.',
    errTimeout: 'No hubo respuesta a tiempo. Abre esta sección un poco más tarde.',
    errRetry: 'Se cortó la conexión. Intentando de nuevo.',
    errServer: 'El servidor no respondió. Vuelve a intentarlo más tarde.',
    loadingNextWeek: 'Preparando el resumen de la próxima semana...',
    loadingWeek: 'Viendo cómo irá tu semana...',
    loadingMonth: 'Calculando aspectos para todo el mes...',
    nextWeekPrefix: 'Tu próxima semana · del ',
    weekPrefix: 'Del ',
    rangeTo: ' al ',
    spheresAria: 'Áreas de vida',
    easier: ' más ligero',
    harder: ' más intenso',
    steady: ' estable',
    weekEven: 'Esta semana los siete días se sienten bastante parejos.',
    watchTitle: 'A qué prestar atención',
    fromLabel: 'Del ',
    peakLabel: '. Más notable el ',
    exactOrb: 'Orbe al aspecto exacto: ',
    allFiveCta: 'Las cinco áreas con Premium',
    byNatalOver: 'Según tu carta natal',
    monthHintPremium: 'Toca cualquier fecha para saber por qué tiene ese color.',
    monthHintFree: 'Un día mixto trae tanto ventajas como roces. En un día tranquilo nada destaca en exceso.',
    monthCta: 'Notas para cada fecha · Premium',
    dayFallback: 'Día',
    closeAria: 'Cerrar',
    noPreviewCopy: 'No hay notas guardadas para este mes.',
    preparingCopy: 'Preparando notas para todo el mes...',
    planetsTitle: 'Planetas y aspectos',
    noAspects: 'Este día no hay aspectos exactos destacados con tu carta.',
    dialogCta: 'Ver notas con Premium',
    viewNextWeek: 'Ver la próxima semana',
    opensThursday: 'Se abre el jueves',
  },
};
const css = `
.nbs:has(.np){--edge:linear-gradient(to bottom,transparent calc(var(--nb-top-safe,26px) + 47px),#000 calc(var(--nb-top-safe,26px) + 60px),#000 calc(100% - 104px),transparent calc(100% - 80px));-webkit-mask-image:var(--edge);mask-image:var(--edge)}
.np{--blue:#1266c7;--muted:#626b7a;--surface:#fff;--line:#e4e9f1;--ink:#131e32;color:var(--ink);font:inherit;margin:12px 16px 38px;text-align:left;overflow-wrap:anywhere}
.np.dim{--surface:rgba(18,30,57,.9);--blue:#98ccff;--muted:#c0ccdf;--line:#ffffff24;--ink:white}
.np section,.np .box,.np dialog{background:var(--surface);border:1px solid var(--line);border-radius:24px;padding:17px;margin:12px 0;box-shadow:0 6px 24px #0c26450a;color:var(--ink)}
.np h2,.np h3,.np p{margin:0;letter-spacing:-.02em}
.np h2{font-size:26px;line-height:1.12;font-weight:720;margin:7px 0 12px;text-wrap:balance}
.np h3{font-size:19px;font-weight:680;line-height:1.25}
.np p{font-size:16px;line-height:1.43;margin-top:8px}
.np small,.np .hint{font-size:13px;font-weight:500;line-height:1.35;color:var(--muted)}
.np .over{font-size:14px;font-weight:650;color:var(--blue)}
.np button{font:inherit;color:inherit;background:transparent;cursor:pointer;min-height:44px;box-sizing:border-box;padding:0;border:0}
.np button:disabled{opacity:.6;cursor:default}
.np button:focus-visible,.np summary:focus-visible{outline:2px solid var(--blue);outline-offset:1px}
.np .tabs{display:flex;flex-wrap:wrap;gap:4px;margin:14px -5px 0}
.np .tabs button{padding:0 9px;border-radius:22px;font-size:14px;font-weight:600;display:flex;align-items:center;gap:5px}
.np .tabs button[aria-pressed=true]{color:white;background:var(--tone)}
.np .chart{margin:12px -8px 0}
.np .grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));text-align:center;align-items:center;gap:3px}
.np .grid small{margin-bottom:5px}
.np .chart strong{font-size:14px;display:block}
.np details{border-top:1px solid var(--line);margin-top:12px}
.np summary{display:flex;align-items:center;justify-content:space-between;font-size:16px;cursor:pointer;min-height:48px;line-height:1.28;gap:7px;padding:6px 0;list-style:none}
.np summary::-webkit-details-marker{display:none}
.np summary svg{flex-shrink:0;color:var(--muted)}
.np details[open] summary svg{transform:rotate(90deg)}
.np section>.nbCta,.np dialog>.nbCta{margin-top:16px}
.np .dates{margin:19px -10px 0;gap:5px 2px}
.np .dates button{font-size:16px;font-weight:600;border-radius:14px;color:#142335}
.np .dates button[aria-current=date]{box-shadow:inset 0 0 0 2px #1472e2}
.np .good{background:#a6eac9}.np .hard{background:#ffb5af}.np .mixed{background:#ffe287}.np .neutral{background:white;border:1px solid #d5dce6}
.np .legend{display:grid;grid-template-columns:1fr 1fr;gap:10px 5px;margin-top:18px}
.np .legend small{display:flex;align-items:center;gap:6px}
.np i{display:inline-block;width:12px;height:12px;border-radius:50%;flex:none}
.np.np-overlay{margin:0;font:400 16px/1.43 Onest,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
.np dialog{position:fixed;inset:0;margin:auto;padding:20px;width:min(394px,calc(100vw - 28px));height:fit-content;max-height:calc(100dvh - 48px);overflow:auto;overscroll-behavior:contain;box-sizing:border-box;font:inherit;box-shadow:0 20px 60px rgba(6,24,62,.24);border-radius:28px;border:0}
.np dialog.tone-good{--day-accent:#16A34A;--day-pill-bg:rgba(22,163,74,.14);--day-pill-fg:#15803D;background:linear-gradient(180deg,#E2F7EC 0%,#F3FCF7 52%,#FFFFFF 100%)}
.np dialog.tone-hard{--day-accent:#EA580C;--day-pill-bg:rgba(234,88,12,.14);--day-pill-fg:#C2410C;background:linear-gradient(180deg,#FFE8E1 0%,#FFF5F2 52%,#FFFFFF 100%)}
.np dialog.tone-mixed{--day-accent:#CA8A04;--day-pill-bg:rgba(202,138,4,.16);--day-pill-fg:#92400E;background:linear-gradient(180deg,#FFF3CC 0%,#FFFBF0 52%,#FFFFFF 100%)}
.np dialog.tone-neutral{--day-accent:#64748B;--day-pill-bg:rgba(100,116,139,.12);--day-pill-fg:#334155;background:linear-gradient(180deg,#EEF2F8 0%,#F7F9FC 52%,#FFFFFF 100%)}
.np.dim dialog.tone-good{--day-accent:#4ADE80;--day-pill-bg:rgba(74,222,128,.18);--day-pill-fg:#86EFAC;background:linear-gradient(180deg,#123528 0%,#122238 56%,#121E39 100%)}
.np.dim dialog.tone-hard{--day-accent:#FB923C;--day-pill-bg:rgba(251,146,60,.18);--day-pill-fg:#FDBA74;background:linear-gradient(180deg,#3A1F1B 0%,#1E1D35 56%,#121E39 100%)}
.np.dim dialog.tone-mixed{--day-accent:#FACC15;--day-pill-bg:rgba(250,204,21,.18);--day-pill-fg:#FDE047;background:linear-gradient(180deg,#362C14 0%,#1D2136 56%,#121E39 100%)}
.np.dim dialog.tone-neutral{--day-accent:#94A3B8;--day-pill-bg:rgba(148,163,184,.18);--day-pill-fg:#CBD5E1;background:linear-gradient(180deg,#1C2744 0%,#15213E 56%,#121E39 100%)}
.np dialog .day-badge{display:inline-flex;align-items:center;gap:6px;padding:4px 11px;border-radius:999px;background:var(--day-pill-bg);color:var(--day-pill-fg);font-size:12.5px;font-weight:700;margin-top:4px}
.np dialog .explanation-card{margin-top:14px;padding:16px 17px;border-radius:20px;background:rgba(255,255,255,.92);border:1px solid rgba(15,23,42,.05);box-shadow:0 8px 24px -14px rgba(15,23,42,.16)}
.np.dim dialog .explanation-card{background:rgba(255,255,255,.07);border-color:rgba(255,255,255,.09);box-shadow:none}
.np dialog .explanation{margin:0;font-size:15.5px;line-height:1.58;font-weight:450;letter-spacing:-.01em;color:var(--ink)}
.np dialog h2{font-size:23px;margin:8px 0 4px;line-height:1.14}
.np dialog .over{min-height:24px;display:flex;align-items:center;gap:7px;font-size:14.5px;font-weight:700;color:var(--day-pill-fg,var(--blue))}
.np dialog details{margin:16px 0 -6px;border-top-color:rgba(15,23,42,.07)}
.np.dim dialog details{border-top-color:rgba(255,255,255,.10)}
.np dialog summary{padding:0;font-size:15.5px;font-weight:600}
.np dialog details p{margin:4px 0 12px;font-size:14.5px;line-height:1.45}
.np dialog details p small{display:block;font-size:13px;margin-top:2px}
.np dialog::backdrop{background:#07162b77;backdrop-filter:blur(6px)}
.np dialog .close{float:right;width:32px;height:32px;min-height:32px;margin:-2px -2px 0 0;border-radius:50%;background:rgba(15,23,42,.07);display:grid;place-items:center;color:var(--ink)}
.np.dim dialog .close{background:rgba(255,255,255,.12)}
.np .progress{height:5px;border-radius:8px;background:var(--line);margin:14px 0 6px;position:relative}
.np .progress i{background:var(--blue);position:absolute;top:-3px;transform:translateX(-50%)}
`;

export function useForecastDate() {
  const [day, setDay] = useState(() => periodDates().today);
  useEffect(() => {
    const refresh = () => setDay(periodDates().today);
    const timer = window.setInterval(refresh, 30000);
    document.addEventListener('visibilitychange', refresh);
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', refresh); };
  }, []);
  return periodDates(new Date(day + 'T09:00Z'));
}

function useData(props: Props, key: string, lang: UiLanguage) {
  const { period, premium, preview, previewDay, editorialView } = props;
  const [result, set] = useState<ResponseData>({});
  const [error, fail] = useState('');
  const c = COPY[lang];
  useEffect(() => {
    let active = true;
    let timer: number;
    let attempts = 0;
    const url = '/api/content/forecast/calendar?period=' + period + '&key=' + key +
      (preview ? '&preview=local&tier=' + (premium ? 'plus' : 'free') + '&asOf=' + encodeURIComponent(previewDay || '') + (editorialView ? '&review=editor' : '') : '');
    const request = async (method: 'GET' | 'POST', polling = false) => {
      try {
        const response = await apiFetch(url, { method }, 125000);
        if (!active) return;
        if (!response.ok) {
          if (response.status === 409) return fail(c.errNoChart);
          if ([401,403].includes(response.status)) return fail(c.errAuth);
          throw new Error();
        }
        const data = await response.json() as ResponseData;
        if (!active) return;
        if (data.days || data.week) set(data);
        fail('');
        if (period === 'month' && premium && !preview && !data.copy) {
          if (data.paused) return fail(c.errPaused);
          if (method === 'GET' && !polling && !data.pending) {
            timer = window.setTimeout(() => void request('POST'), 50);
            return;
          }
        } else if (!data.pending) return;
        if (++attempts < 45) timer = window.setTimeout(() => void request('GET', true), 3000);
        else fail(c.errTimeout);
      } catch {
        if (!active) return;
        if (++attempts < 4) {
          fail(c.errRetry);
          timer = window.setTimeout(() => void request('GET', method === 'POST' || polling), 3500);
        } else fail(c.errServer);
      }
    };
    void request('GET');
    return () => { active = false; window.clearTimeout(timer); };
  }, [period, key, premium, preview, previewDay, editorialView, c.errAuth, c.errNoChart, c.errPaused, c.errRetry, c.errServer, c.errTimeout]);
  return { ...result, error };
}

function Week({ props, monday, today, next, lang }: { props: Props; monday: string; today: string; next?: boolean; lang: UiLanguage }) {
  const { week, error } = useData(props, monday, lang);
  const [selected, select] = useState(0);
  const id = useId().replace(/:/g, '');
  const c = COPY[lang];
  const weekdays = WEEKDAYS[lang];
  const chartHints = CHART_HINTS[lang];
  const locale = LOCALE_MAP[lang];
  if (!week) return <section role="status">{error || (next ? c.loadingNextWeek : c.loadingWeek)}</section>;
  const series = week.series[selected] || week.series[0];
  const tone = colors[selected];
  const xy = series.days.map(({ score }, i) => [22 + 44 * i, 57 - 48 * score]);
  const path = xy.map(([x, y], i) => i ? `C${x-22} ${xy[i-1][1]} ${x-22} ${y} ${x} ${y}` : `M${x} ${y}`).join(' ');
  const labelOfSphere = (s: Sphere) => (lang === 'ru' ? sphereLabel(s) : SPHERE_LABELS[lang][s]);
  return <section>
    <div className="over">{next ? c.nextWeekPrefix : c.weekPrefix}{formatPeriodDay(monday, lang)}{c.rangeTo}{formatPeriodDay(week.keys[6], lang)}</div>
    <h2>{week.title}</h2>
    {week.summary && <p>{week.summary}</p>}
    <div className="tabs" aria-label={c.spheresAria}>
      {spheres.map((name,i) => {
        const Icon = icons[i];
        const locked = !week.series[i];
        return <button type="button" key={name} aria-pressed={i === selected} style={{ '--tone': colors[i] } as React.CSSProperties}
          onClick={() => locked ? props.openPlus() : select(i)}>
          <Icon size={16} aria-hidden />{labelOfSphere(name)}{locked && <LockKeyhole size={12} aria-label="Premium" />}</button>;
      })}
    </div>
    <div className="chart" aria-live="polite">
      <svg viewBox="0 0 308 110" width="100%" role="img" aria-label={labelOfSphere(series.sphere) + '. ' + series.days.map((d,i) => weekdays[i] + (d.score > .15 ? c.easier : d.score < -.15 ? c.harder : c.steady)).join(', ')}>
        <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop stopColor={tone} stopOpacity=".23"/><stop offset="1" stopColor={tone} stopOpacity=".015"/></linearGradient></defs>
        <path d="M10 57 H298" stroke="currentColor" opacity=".18" strokeDasharray="3 4"/>
        <path d={path + ' L286 110 H22 Z'} fill={'url(#' + id + ')'}/>
        <path d={path} fill="none" stroke={tone} strokeWidth="3" strokeLinecap="round"/>
        {xy.map(([x,y],i) => <circle key={i} cx={x} cy={y} r={series.days[i].key === series.lead ? 5 : 3.5} stroke={tone} fill="white" strokeWidth="2.5"/>)}
      </svg>
      <div className="grid">{week.keys.map((key,i) => <span key={key} style={{ color: key === today ? 'var(--blue)' : undefined }}>
        <small>{weekdays[i]}</small><strong>{Number(key.slice(8))}</strong></span>)}</div>
    </div>
    <p className="hint">{chartHints[selected]}</p>
    <p aria-live="polite">{series.text ? <><b>{formatPeriodDay(series.lead, lang)}. </b>{series.text}</> : c.weekEven}</p>
    {!!week.highlights.length && <h3 style={{ marginTop: 24 }}>{c.watchTitle}</h3>}
    {week.highlights.map(h => <details key={h.key}>
      <summary><span><small>{formatPeriodDay(h.key, lang)} · {labelOfSphere(h.sphere)}</small><br/><b>{h.title}</b></span><ChevronRight size={18}/></summary>
      {(series.text !== h.text || series.lead !== h.key) && <p>{h.text}</p>}
      {h.from && h.to && h.from !== h.to && <>
        <div className="progress"><i style={{ left: (100 * (Date.parse(h.key) - Date.parse(h.from)) / (Date.parse(h.to) - Date.parse(h.from))) + '%' }} /></div>
        <small>{c.fromLabel}{formatPeriodDay(h.from, lang)}{c.rangeTo}{formatPeriodDay(h.to, lang)}{c.peakLabel}{formatPeriodDay(h.key, lang)}.</small>
      </>}
      <p className="hint">{formatLocalizedFactor(h.factor, lang)}. {c.exactOrb}{h.factor.orb.toLocaleString(locale)}°.</p>
    </details>)}
    {!props.premium && <ForecastButton theme={props.ctaTheme} onClick={props.openPlus}>{c.allFiveCta}</ForecastButton>}
  </section>;
}

function Month({ props, month, today, lang }: { props: Props; month: string; today: string; lang: UiLanguage }) {
  const { days, copy, error } = useData(props, month, lang);
  const [picked, pick] = useState<MonthCalendarDay>();
  const dialog = useRef<HTMLDialogElement>(null);
  const c = COPY[lang];
  const weekdays = WEEKDAYS[lang];
  const labels = DAY_LABELS[lang];
  const locale = LOCALE_MAP[lang];
  if (!days) return <section role="status">{error || c.loadingMonth}</section>;
  const offset = (new Date(days[0].key + 'T12:00Z').getUTCDay() + 6) % 7;
  const pickedDate = picked ? (lang === 'ru' ? picked.date : formatPeriodDay(picked.key, lang)) : '';
  return <section>
    <div className="over">{c.byNatalOver}</div>
    <h2>{formatMonthHeading(month, lang)}</h2>
    <div className="grid dates">
      {weekdays.map(d => <small key={d}>{d}</small>)}
      {days.map((day,i) => {
        const dayText = lang === 'ru' ? day.date : formatPeriodDay(day.key, lang);
        return <button key={day.key} className={day.rating} aria-label={dayText + ', ' + labels[day.rating]}
          style={{ gridColumn: !i ? offset + 1 : undefined }} aria-current={day.key === today ? 'date' : undefined}
          onClick={() => { pick(day); dialog.current?.showModal(); }}>{i+1}</button>;
      })}
    </div>
    <div className="legend">{(Object.keys(labels) as Array<keyof typeof labels>).map(r =>
      <small key={r}><i className={r}/>{labels[r]}</small>)}</div>
    <p className="hint">{props.premium ? c.monthHintPremium : c.monthHintFree}</p>
    {error && <p role="status">{error}</p>}
    {!props.premium && <ForecastButton theme={props.ctaTheme} onClick={props.openPlus}>{c.monthCta}</ForecastButton>}
    {createPortal(<div className={'np np-overlay' + (props.dark ? ' dim' : '')}>
    <dialog ref={dialog} className={picked ? 'tone-' + picked.rating : ''} aria-label={pickedDate || c.dayFallback} onClose={() => pick(undefined)} onClick={e => {
      if (e.target !== e.currentTarget) return;
      const rect = e.currentTarget.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.current?.close();
     }}>
      {picked && <>
        <button className="close" aria-label={c.closeAria} onClick={() => dialog.current?.close()}><X size={17}/></button>
        <div className="over"><i className={picked.rating}/> {pickedDate}</div>
        <h2>{labels[picked.rating]}</h2>
        {props.premium ? <>
          <div className="explanation-card">
            <p className="explanation" aria-live="polite">{copy?.[picked.key]?.text || error || (props.preview ? c.noPreviewCopy : c.preparingCopy)}</p>
          </div>
          <details key={picked.key}><summary>{c.planetsTitle}<ChevronRight size={18}/></summary>
            {picked.aspects.length ? picked.aspects.map(f => <p key={f.id}>{formatLocalizedFactor(f, lang)}<small>{c.exactOrb}{f.orb.toLocaleString(locale)}°</small></p>) :
              <p>{c.noAspects}</p>}
          </details>
        </> : <ForecastButton theme={props.ctaTheme} onClick={() => { dialog.current?.close(); props.openPlus(); }}>{c.dialogCta}</ForecastButton>}
      </>}
    </dialog></div>, props.overlayRoot)}
  </section>;
}

export function PersonalPeriods(props: Props) {
  const [lang] = useUiLanguage();
  const c = COPY[lang];
  const realDates = useForecastDate();
  const dates = props.preview && props.period === 'week' && props.previewDay && Number.isFinite(Date.parse(props.previewDay + 'T09:00Z'))
    ? periodDates(new Date(props.previewDay + 'T09:00Z')) : realDates;
  const [opened, open] = useState('');
  const showNext = props.premium && (dates.weekend || opened === dates.next);
  return <div className={'np' + (props.dark ? ' dim' : '')}>
    <style>{css}</style>
    {props.period === 'week' ? <>
      <Week key={dates.week + props.premium} props={props} monday={dates.week} today={dates.today} lang={lang}/>
      {showNext ? <Week key={dates.next} props={props} monday={dates.next} today={dates.today} next lang={lang}/> :
        props.premium && <div className="box"><ForecastButton theme={props.ctaTheme} disabled={!dates.early} onClick={() => open(dates.next)}>{c.viewNextWeek}</ForecastButton>
          {!dates.early && <p className="hint">{c.opensThursday}</p>}</div>}
    </> : <Month key={dates.month + props.premium} props={props} month={dates.month} today={dates.today} lang={lang}/>}
  </div>;
}
