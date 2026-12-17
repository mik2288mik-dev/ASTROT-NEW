
import React, { useState } from 'react';
import { Activity, CreditCard, UserPlus, Users, type LucideIcon } from 'lucide-react';
import { admin2, type AdminDayPoint, type AdminRangeKey } from '../../../services/admin2Service';
import { DailyBars, Funnel, RetentionBars } from '../charts';
import { DashboardPlot } from '../DashboardPlot';
import { BarList, Card, Empty, ErrorBox, fmt, Loading, rub, Segmented, share, Stat, Tone, useLoad } from '../ui';
import { audiencePoints, onboardingPaymentBuckets } from '../../../lib/admin/dashboardCharts';
import type { AdminSectionKey } from '../AdminShell';

type Measure = 'active' | 'firstLaunches' | 'registrations' | 'payments' | 'revenueRub' | 'observedVisits' | 'firstObserved';
const MEASURES: Array<{ value:Measure;label:string;unit:string }> = [
  {value:'active',label:'Активные',unit:'аккаунтов'},
  {value:'firstLaunches',label:'Новые аккаунты',unit:'аккаунтов'},
  {value:'registrations',label:'Регистрации',unit:'регистраций'},
  {value:'payments',label:'Оплаты RuStore',unit:'периодов'},
  {value:'revenueRub',label:'Оценка по тарифам',unit:''},
  {value:'observedVisits',label:'Открытия Android',unit:'визитов'},
  {value:'firstObserved',label:'Первые записи Android',unit:'аккаунтов'},
];
const dateTime = new Intl.DateTimeFormat('ru-RU',{timeZone:'Europe/Moscow',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
const ch={rustore:'RuStore',google_play:'Google Play',unknown:'Канал неизвестен',development:'Тестовая сборка'};
const canvasCheckoutLabels: Record<string,string> = {
  paywall_view:'Открытия экрана Premium',checkout_start:'Запуски оплаты в RuStore',
  checkout_pending:'Ожидание подтверждения',purchase_success:'Успех по ответу в приложении',
  purchase_cancelled:'Отмена в RuStore',purchase_failed:'Ошибка, которую получило приложение',
};
const RETENTION_CHOICES=[1,3,7,14,30];
const AUDIENCE_LINES=[{label:'Активные аккаунты',color:'#235ccc'},{label:'Новые аккаунты',color:'#8a4ccc'}];
const ACTION_BARS=[{label:'Регистрации',color:'#187c81'},{label:'Подтверждения Premium',color:'#6d52c9'}];

function Kpi({label,value,previous,foot,icon:Icon,color}:{
  label:string;value:number;previous:number;foot:string;icon:LucideIcon;color:string;
}) {
  const change=Number.isFinite(previous) ? value-previous : null;
  const percent=change!=null&&previous>0?Math.round(change*100/previous):null;
  const comparison=change==null?null:change===0?'Без изменения':percent==null||(percent===0&&change!==0)?
    (change>0?'+':'')+fmt(change): (percent>0?'+':'')+fmt(percent)+'%';
  return <section className="adm-dashboard-kpi" aria-label={label}>
    <div className="adm-dashboard-kpi-top"><span className={'adm-dashboard-kpi-icon '+color}><Icon size={17} aria-hidden="true"/></span><span>{label}</span></div>
    <div className="adm-dashboard-kpi-value"><strong>{fmt(value)}</strong>{comparison&&<span className="adm-dashboard-delta" data-direction={change&&change<0?'lower':change&&change>0?'higher':'same'} title={'Прошлый период: '+fmt(previous)}>{comparison}</span>}</div>
    <p>{foot}</p>
  </section>;
}

export function OverviewSection({range,source,onNavigate}:{
  range:AdminRangeKey;source:string;onNavigate:(section:AdminSectionKey)=>void;
}) {
  const [retention,setRetention]=useState<number[]>([1,3,7,30]);
  const [measure,setMeasure]=useState<Measure>('active');
  const {data,error,busy,reload}=useLoad(()=>admin2.overview(range,retention),[range,retention.join(','),source]);
  if(!data&&busy)return <Loading text="Загружаем отчёт…"/>;
  if(!data)return <ErrorBox error={error} onRetry={reload}/>;
  const m=data.metrics,p=data.previous,g=data.glossary;
  const end=new Date(data.range.end);
  const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Moscow',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  const partial=Number.isFinite(+end)&&clock.format(end)!=='00:00:00';
  const lines=audiencePoints(data.series).map((point,i)=>partial&&i===data.series.length-1?{...point,incomplete:true}:point);
  const bars=onboardingPaymentBuckets(data.series,partial);
  const observed=data.observed;
  const coverage=new Map((observed?.days ?? []).map(day=>[day.day,day]));
  const current=MEASURES.find(x=>x.value===measure)!;
  const points=data.series.map((point:AdminDayPoint)=>({day:point.day,value:measure==='observedVisits'?coverage.get(point.day)?.visits??null:
    measure==='firstObserved'?coverage.get(point.day)?.firstObservedAccounts??null:measure==='revenueRub'&&point.unpricedPeriods?null:point[measure]}));

  return <div className="adm-stack adm-dashboard" aria-busy={busy}>
    {Boolean(error)&&<ErrorBox error={error} onRetry={reload}/>}
    <section className="adm-dashboard-heading">
      <div><p className="adm-dashboard-kicker">АНАЛИТИКА NEBO</p><h2>Пульс приложения</h2><p>{data.range.label} · московское время</p></div>
      {data.previousRange&&<details className="adm-dashboard-period"><summary>Сравнение с прошлым периодом</summary>
        <div><span>Текущий: {dateTime.format(new Date(data.range.start))} → {dateTime.format(end)}</span>
          <span>Предыдущий: {dateTime.format(new Date(data.previousRange.start))} → {dateTime.format(new Date(data.previousRange.end))}</span></div>
      </details>}
    </section>
    <div className="adm-dashboard-kpis">
      <Kpi label="Активные аккаунты" value={m.active} previous={p.active} foot={'Из них существовали раньше: '+fmt(m.returning)} icon={Activity} color="blue"/>
      <Kpi label="Новые аккаунты" value={m.firstLaunches} previous={p.firstLaunches} foot={'Включая гостей, из приложения: '+fmt(m.firstLaunchesApp)} icon={Users} color="purple"/>
      <Kpi label="Регистрации" value={m.registrations} previous={p.registrations} foot="Первый подтверждённый способ входа" icon={UserPlus} color="mint"/>
      <Kpi label="Оплаты Premium" value={m.payments} previous={p.payments} foot="Подтверждения RuStore без тестовых" icon={CreditCard} color="blue"/>
    </div>

    <div className="adm-dashboard-chart-grid">
      <Card className="adm-dashboard-chart-card" title="Динамика аудитории" hint="Активные и новые аккаунты по московским дням">
        <DashboardPlot points={lines} series={AUDIENCE_LINES} title="Динамика аудитории" units="Аккаунты" variant="line"/>
        {partial&&<p className="adm-dashboard-chart-note">Сегодняшний день ещё не закончился.</p>}
      </Card>
      <Card className="adm-dashboard-chart-card" title="Регистрации и оплаты" hint={data.series.length>14?'Новые регистрации и подтверждения RuStore по неделям':'Новые регистрации и подтверждения RuStore по дням'}>
        <DashboardPlot points={bars} series={ACTION_BARS} title="Регистрации и оплаты" units="События" variant="columns"/>
        <p className="adm-dashboard-chart-note">Две отдельные величины, не доля зарегистрировавшихся, которые оплатили.</p>
      </Card>
    </div>

    <div className="adm-grid-2 adm-dashboard-breakdown">
      <Card title="Шаги оплаты за период" hint="Уникальные аккаунты по разным признакам. Это не последовательная цепочка."
        action={<button type="button" className="adm-link" onClick={()=>onNavigate('money')}>Деньги</button>}>
        <Funnel steps={[
          {key:'paywall',label:'Увидели предложение',count:m.paywallViewers},
          {key:'checkout',label:'Начали оплату',count:m.checkoutStarted},
          {key:'paid',label:'Подтверждена оплата RuStore',count:m.buyers},
        ]}/>
        {m.checkoutFailedAccounts!==undefined&&m.checkoutCancelledAccounts!==undefined&&
          <p className="adm-muted">На экране оплаты: ошибка у {fmt(m.checkoutFailedAccounts)}, отмена у {fmt(m.checkoutCancelledAccounts)} аккаунтов. Группы могут пересекаться.</p>}
      </Card>
      <Card title="Откуда новые аккаунты" hint="Кампания, сайт или канал установленной сборки; не причина установки">
        <BarList items={m.sources} empty="Нет новых аккаунтов за выбранный период."/>
      </Card>
    </div>

    <Card title="Открытия Android" hint="По полученным записям. Не установки, не первая активация устройства.">
      {observed?.status==='ready'&&observed.days.length?<>
        <div className="adm-stats adm-stats--inline">
          <Stat label="Зафиксированные открытия" value={observed.visits} sub={'У '+fmt(observed.identifiedVisits)+' визитов есть аккаунт'}/>
          <Stat label="Первые записи по аккаунтам" value={observed.firstObservedAccounts} sub="Только доступная история"/>
        </div>
        <BarList items={observed.channels.map(row=>({label:ch[row.channel],count:row.count,note:row.channel==='development'?'не входят в итоги':undefined}))}/>
        <details className="adm-dashboard-exact"><summary>Открытия по дням с данными</summary>
          <DailyBars points={observed.days.map(day=>({day:day.day,value:day.visits}))} label="Открытия Android" unit="визитов" initialDisplay="table"/>
        </details>
      </>:observed?.status==='unavailable'?<ErrorBox error="Не удалось загрузить записи открытий Android." onRetry={reload}/>
        :<Empty text={observed?.status==='ready'?'В этом периоде не зафиксировано запусков Android на нетестовых сборках.':'У этого источника нет данных о запусках Android.'}/>}
      <p className="adm-muted">Установка без открытия видна только магазину. <a className="adm-link" href="https://www.rustore.ru/help/developers/developer-statistics">Как RuStore считает установки</a>.</p>
    </Card>

    <div className="adm-grid-2">
      <Card title="Возвраты после создания аккаунта" hint={g.retention}
        action={<div className="adm-chips" role="group" aria-label="Дни удержания">{RETENTION_CHOICES.map(day=><button key={day} type="button" aria-pressed={retention.includes(day)}
          onClick={()=>setRetention(list=>list.includes(day)?(list.length>1?list.filter(d=>d!==day):list):[...list,day].sort((a,b)=>a-b))}>{day}</button>)}</div>}>
        <RetentionBars points={data.retention}/>
      </Card>
      <Card title="Активность и Premium сейчас" hint="Уникальные аккаунты за календарные периоды; Premium на момент просмотра">
        <div className="adm-stats adm-stats--inline">
          <Stat label="Сегодня" value={data.audience.dau} help={g.dau}/>
          <Stat label="7 дней" value={data.audience.wau} help={g.wau}/>
          <Stat label="30 дней" value={data.audience.mau} help={g.mau}/>
          <Stat label="Активный Premium" value={m.premiumActive}/>
        </div>
      </Card>
    </div>

    <div className="adm-grid-2">
      <Card title="Первые сутки после создания аккаунта" hint={g.activation} action={<button type="button" className="adm-link" onClick={()=>onNavigate('journey')}>Путь</button>}>
        {m.activation.cohort?<><div className="adm-big">{share(m.activation.activated,m.activation.cohort)}</div><p className="adm-muted">{fmt(m.activation.activated)} из {fmt(m.activation.cohort)} аккаунтов получили карту или первый результат за 24 часа. Незакрытые сутки не считаются.</p></>
        :<Empty text="В этом периоде нет аккаунтов с закрытыми первыми сутками."/>}
      </Card>
      <Card title="Версии приложения" hint="Последняя версия, приславшая событие, за 30 дней" action={<button type="button" className="adm-link" onClick={()=>onNavigate('quality')}>Ошибки и версии</button>}>
        <BarList items={data.versions.versions.map(v=>({...v,note:v.label===data.versions.latest?'новейшая из замеченных':undefined}))} empty="Пока нет данных о версиях"/>
      </Card>
    </div>

    <Card title="Оплата Premium в новом интерфейсе Android" hint="Зафиксированные события приложения, не покупки и не уникальные пользователи.">
      {data.canvasCheckout?.status==='unavailable'?<ErrorBox error="Не удалось загрузить шаги оплаты Android." onRetry={reload}/>
        :data.canvasCheckout?.status==='ready'&&data.canvasCheckout.stages.length?<Funnel steps={data.canvasCheckout.stages.map(stage=>({...stage,label:canvasCheckoutLabels[stage.key]||stage.key}))} unit="Событий"/>
        :<Empty text={data.canvasCheckout?.status==='ready'?'За период не получено событий оплаты из нового интерфейса.':'У этого источника нет данных о шагах оплаты из нового интерфейса.'}/>}
      <p className="adm-muted">Одно оформление может дать несколько отметок. Оплату подтверждает RuStore; подтверждённые операции показаны отдельно.</p>
    </Card>
    <Card title="Оценка по тарифам" hint={g.revenue}>
      {m.unpricedPeriods?<p className="adm-muted">Нет полной суммы: у {fmt(m.unpricedPeriods)} подтверждений нет цены в справочнике.</p>
        :<Stat label="Оценка подтверждённых периодов Premium" value={m.revenueRub} previous={p.unpricedPeriods?undefined:p.revenueRub} format={rub}/>}
      {m.trials||m.cancellations||m.refunds?<p className="adm-muted">Пробных периодов {m.trials}, отключений автопродления {m.cancellations}, возвратов {m.refunds}.</p>:null}
      {m.stars.payments?<p className="adm-muted">Telegram отдельно: {fmt(m.stars.payments)} оплат на {fmt(m.stars.amount)} звёзд.</p>:null}
    </Card>
    <Card title="Данные по дням" className="adm-time-chart-card"><details className="adm-dashboard-exact">
      <summary>Показать дневные значения</summary>
      <Segmented label="Показатель" value={measure} onChange={setMeasure} options={MEASURES.map(({value,label})=>({value,label}))}/>
      <DailyBars points={points} unit={current.unit} label={current.label} format={measure==='revenueRub'?rub:undefined} average={measure==='active'} periodIsPartial={partial} initialDisplay="table"/>
    </details></Card>
    {data.hints.length>0&&<Card title="На что обратить внимание" hint="По полученным событиям в выбранном периоде">
      <ul className="adm-hints">{data.hints.map(hint=><li key={hint.title} data-tone={hint.tone}>
        <Tone tone={hint.tone}>{hint.tone==='good'?'Хорошо':hint.tone==='bad'?'Важно':'Стоит посмотреть'}</Tone>
        <div><strong>{hint.title}</strong><p>{hint.text}</p></div>
        {hint.section&&<button type="button" className="adm-btn adm-btn--ghost" onClick={()=>onNavigate(hint.section!)}>Открыть</button>}
      </li>)}</ul>
    </Card>}
  </div>;
}
