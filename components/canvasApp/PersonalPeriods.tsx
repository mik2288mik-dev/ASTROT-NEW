import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ForecastButton, type ForecastTheme } from './ForecastButton';
import { ChevronRight, Heart, Wallet, BriefcaseBusiness, Zap, MessagesSquare, LockKeyhole, X } from 'lucide-react';
import { apiFetch } from '../../services/apiClient';
import { factorLabel, periodDates, type MonthCalendarCopy, type MonthCalendarDay } from '../../lib/canvasApp/monthCalendar';
import { dayLabel, sphereLabel, spheres, type WeekOverview } from '../../lib/canvasApp/weekOverview';
import { monthNameRu } from '../../lib/futureCalendar';

type Props = { editorialView?: boolean; overlayRoot: ShadowRoot; ctaTheme: ForecastTheme; previewDay?: string; premium: boolean; preview: boolean; dark: boolean; openPlus: () => void; period: 'week' | 'month' };
type ResponseData = { week?: WeekOverview; days?: MonthCalendarDay[]; copy?: MonthCalendarCopy; pending?: boolean; paused?: boolean };
const weekdays = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
const icons = [Heart, Wallet, BriefcaseBusiness, Zap, MessagesSquare];
const colors = ['#d83a69','#16835d','#2878d6','#cc6600','#8252c8'];
const labels = { good: 'Хороший день', hard: 'Непростой день', mixed: 'Смешанный день', neutral: 'Обычный день' };
const chartHints = [
  'Чем выше линия, тем легче тебе говорить о чувствах и замечать, как к тебе относятся.',
  'Чем выше линия, тем проще решить, за что стоит платить. В дни спада легче купить лишнее.',
  'Чем выше линия, тем проще сосредоточиться и закончить начатое.',
  'Чем выше линия, тем дольше тебе хватает сил. Там, где она опускается, привычные дела могут утомить быстрее.',
  'Чем выше линия, тем легче тебе подобрать слова и понять собеседника.',
];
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
.np dialog{position:fixed;inset:0;margin:auto;padding:20px;width:min(394px,calc(100vw - 28px));height:fit-content;max-height:calc(100dvh - 48px);overflow:auto;overscroll-behavior:contain;box-sizing:border-box;font:inherit;box-shadow:0 12px 50px #06183e29}
.np.dim dialog{background:#121e39}
.np dialog .explanation{font-size:clamp(18px,5vw,20px);line-height:1.43;letter-spacing:-.02em}
.np dialog h2{font-size:23px;margin:12px 0}
.np dialog .over{min-height:24px;display:flex;align-items:center;gap:7px;font-size:15px}
.np dialog details{margin:18px 0 -7px}
.np dialog summary{padding:0;font-size:17px;font-weight:600}
.np dialog details p{margin:3px 0 14px}
.np dialog details p small{display:block;font-size:14px;margin-top:3px}
.np dialog::backdrop{background:#07162b77;backdrop-filter:blur(4px)}
.np .close{float:right;width:44px;margin:-9px -10px 0 0;display:grid;place-items:center}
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

function useData(props: Props, key: string) {
  const { period, premium, preview, previewDay, editorialView } = props;
  const [result, set] = useState<ResponseData>({});
  const [error, fail] = useState('');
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
          if (response.status === 409) return fail('Чтобы посчитать прогноз, нужна твоя натальная карта.');
          if ([401,403].includes(response.status)) return fail('Не удалось проверить доступ. Войди в NEBO заново.');
          throw new Error();
        }
        const data = await response.json() as ResponseData;
        if (!active) return;
        if (data.days || data.week) set(data);
        fail('');
        if (period === 'month' && premium && !preview && !data.copy) {
          if (data.paused) return fail('Пояснения пока не готовы. Цвета уже посчитаны по твоей карте.');
          if (method === 'GET' && !polling && !data.pending) {
            timer = window.setTimeout(() => void request('POST'), 50);
            return;
          }
        } else if (!data.pending) return;
        if (++attempts < 45) timer = window.setTimeout(() => void request('GET', true), 3000);
        else fail('Не удалось дождаться ответа. Открой раздел чуть позже.');
      } catch {
        if (!active) return;
        if (++attempts < 4) {
          fail('Связь прервалась. Пробуем ещё раз.');
          timer = window.setTimeout(() => void request('GET', method === 'POST' || polling), 3500);
        } else fail('Сервер не ответил. Открой раздел чуть позже.');
      }
    };
    void request('GET');
    return () => { active = false; window.clearTimeout(timer); };
  }, [period, key, premium, preview, previewDay, editorialView]);
  return { ...result, error };
}

function Week({ props, monday, today, next }: { props: Props; monday: string; today: string; next?: boolean }) {
  const { week, error } = useData(props, monday);
  const [selected, select] = useState(0);
  const id = useId().replace(/:/g, '');
  if (!week) return <section role="status">{error || (next ? 'Готовим обзор следующей недели…' : 'Смотрим, как пройдёт неделя…')}</section>;
  const series = week.series[selected] || week.series[0];
  const tone = colors[selected];
  const xy = series.days.map(({ score }, i) => [22 + 44 * i, 57 - 48 * score]);
  const path = xy.map(([x, y], i) => i ? `C${x-22} ${xy[i-1][1]} ${x-22} ${y} ${x} ${y}` : `M${x} ${y}`).join(' ');
  return <section>
    <div className="over">{next ? 'Твоя следующая неделя · с ' : 'С '}{dayLabel(monday)} по {dayLabel(week.keys[6])}</div>
    <h2>{week.title}</h2>
    {week.summary && <p>{week.summary}</p>}
    <div className="tabs" aria-label="Сферы жизни">
      {spheres.map((name,i) => {
        const Icon = icons[i];
        const locked = !week.series[i];
        return <button type="button" key={name} aria-pressed={i === selected} style={{ '--tone': colors[i] } as React.CSSProperties}
          onClick={() => locked ? props.openPlus() : select(i)}>
          <Icon size={16} aria-hidden />{sphereLabel(name)}{locked && <LockKeyhole size={12} aria-label="Premium" />}</button>;
      })}
    </div>
    <div className="chart" aria-live="polite">
      <svg viewBox="0 0 308 110" width="100%" role="img" aria-label={sphereLabel(series.sphere) + '. ' + series.days.map((d,i) => weekdays[i] + (d.score > .15 ? ' легче' : d.score < -.15 ? ' сложнее' : ' ровно')).join(', ')}>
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
    <p aria-live="polite">{series.text ? <><b>{dayLabel(series.lead)}. </b>{series.text}</> : 'На этой неделе все семь дней примерно одинаковы.'}</p>
    {!!week.highlights.length && <h3 style={{ marginTop: 24 }}>На что обратить внимание</h3>}
    {week.highlights.map(h => <details key={h.key}>
      <summary><span><small>{dayLabel(h.key)} · {sphereLabel(h.sphere)}</small><br/><b>{h.title}</b></span><ChevronRight size={18}/></summary>
      {(series.text !== h.text || series.lead !== h.key) && <p>{h.text}</p>}
      {h.from && h.to && h.from !== h.to && <>
        <div className="progress"><i style={{ left: (100 * (Date.parse(h.key) - Date.parse(h.from)) / (Date.parse(h.to) - Date.parse(h.from))) + '%' }} /></div>
        <small>С {dayLabel(h.from)} по {dayLabel(h.to)}. Заметнее всего {dayLabel(h.key)}.</small>
      </>}
      <p className="hint">{factorLabel(h.factor)}. До точного аспекта {h.factor.orb.toLocaleString('ru-RU')}°.</p>
    </details>)}
    {!props.premium && <ForecastButton theme={props.ctaTheme} onClick={props.openPlus}>Все пять сфер с Premium</ForecastButton>}
  </section>;
}

function Month({ props, month, today }: { props: Props; month: string; today: string }) {
  const { days, copy, error } = useData(props, month);
  const [picked, pick] = useState<MonthCalendarDay>();
  const dialog = useRef<HTMLDialogElement>(null);
  if (!days) return <section role="status">{error || 'Считаем аспекты на весь месяц…'}</section>;
  const offset = (new Date(days[0].key + 'T12:00Z').getUTCDay() + 6) % 7;
  return <section>
    <div className="over">По твоей натальной карте</div>
    <h2>{monthNameRu(Number(month.slice(5)))} {month.slice(0,4)}</h2>
    <div className="grid dates">
      {weekdays.map(d => <small key={d}>{d}</small>)}
      {days.map((day,i) => <button key={day.key} className={day.rating} aria-label={day.date + ', ' + labels[day.rating]}
        style={{ gridColumn: !i ? offset + 1 : undefined }} aria-current={day.key === today ? 'date' : undefined}
        onClick={() => { pick(day); dialog.current?.showModal(); }}>{i+1}</button>)}
    </div>
    <div className="legend">{(Object.keys(labels) as Array<keyof typeof labels>).map(r =>
      <small key={r}><i className={r}/>{labels[r]}</small>)}</div>
    <p className="hint">{props.premium ? 'Нажми на дату, чтобы узнать, почему у неё такой цвет.' : 'У смешанного дня есть и плюсы, и сложности. В обычный день ничего особенно не выделяется.'}</p>
    {error && <p role="status">{error}</p>}
    {!props.premium && <ForecastButton theme={props.ctaTheme} onClick={props.openPlus}>Пояснения ко всем датам · Premium</ForecastButton>}
    {createPortal(<div className={'np np-overlay' + (props.dark ? ' dim' : '')}>
    <dialog ref={dialog} aria-label={picked?.date || 'День'} onClose={() => pick(undefined)} onClick={e => {
      if (e.target !== e.currentTarget) return;
      const rect = e.currentTarget.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.current?.close();
     }}>
      {picked && <>
        <button className="close" aria-label="Закрыть" onClick={() => dialog.current?.close()}><X size={21}/></button>
        <div className="over"><i className={picked.rating}/> {picked.date}</div>
        <h2>{labels[picked.rating]}</h2>
        {props.preview && props.premium && <small>{props.editorialView ? 'Редакторский вариант' : 'Ответ Luna без правок'}</small>}
        {props.premium ? <>
          <p className="explanation" aria-live="polite">{copy?.[picked.key]?.text || error || (props.preview ? 'Для этого месяца нет сохранённых пояснений.' : 'Готовим пояснения на весь месяц…')}</p>
          <details key={picked.key}><summary>Планеты и аспекты<ChevronRight size={18}/></summary>
            {picked.aspects.length ? picked.aspects.map(f => <p key={f.id}>{factorLabel(f)}<small>До точного аспекта {f.orb.toLocaleString('ru-RU')}°</small></p>) :
              <p>В этот день нет достаточно точных аспектов к твоей карте.</p>}
          </details>
        </> : <ForecastButton theme={props.ctaTheme} onClick={() => { dialog.current?.close(); props.openPlus(); }}>Пояснения с Premium</ForecastButton>}
      </>}
    </dialog></div>, props.overlayRoot)}
  </section>;
}

export function PersonalPeriods(props: Props) {
  const realDates = useForecastDate();
  const dates = props.preview && props.period === 'week' && props.previewDay && Number.isFinite(Date.parse(props.previewDay + 'T09:00Z'))
    ? periodDates(new Date(props.previewDay + 'T09:00Z')) : realDates;
  const [opened, open] = useState('');
  const showNext = props.premium && (dates.weekend || opened === dates.next);
  return <div className={'np' + (props.dark ? ' dim' : '')}>
    <style>{css}</style>
    {props.preview && <small>{props.period === 'month' && props.premium ? (props.editorialView ? 'Редактура' : 'Ответ Luna') : 'Локальный просмотр'} · {props.premium ? 'Premium' : 'Бесплатно'} · {dayLabel(dates.today)}</small>}
    {props.period === 'week' ? <>
      <Week key={dates.week + props.premium} props={props} monday={dates.week} today={dates.today}/>
      {showNext ? <Week key={dates.next} props={props} monday={dates.next} today={dates.today} next/> :
        props.premium && <div className="box"><ForecastButton theme={props.ctaTheme} disabled={!dates.early} onClick={() => open(dates.next)}>Посмотреть следующую неделю</ForecastButton>
          {!dates.early && <p className="hint">Откроется в четверг</p>}</div>}
    </> : <Month key={dates.month + props.premium} props={props} month={dates.month} today={dates.today}/>}
  </div>;
}
