import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Maximize2,
  Sparkles,
} from 'lucide-react';
import {
  admin2,
  type AdminRangeKey,
  type AdminStudioDeep,
  type AdminStudioPulse,
} from '../../../services/admin2Service';
import type { StudioDailyPoint } from '../../../lib/admin/analyticsStudio';
import { CohortRetentionMatrix } from '../charts';
import { InteractiveChart, Sparkline, type InteractivePoint } from '../analytics/InteractiveChart';
import { ChartZoomModal, type ZoomModalSpec } from '../analytics/ChartZoomModal';
import { ConnectedFunnel, type ConnectedFunnelStep } from '../analytics/ConnectedFunnel';
import { ago, Card, duration, Empty, ErrorBox, fmt, Loading, rub, share, Tone, useLoad } from '../ui';
import type { AdminSectionKey } from '../AdminShell';

const RETENTION_DAYS = [1, 3, 7, 14, 30];

type StudioTab = 'pulse' | 'growth' | 'features' | 'money';
type MainMetricKey = 'active' | 'charts' | 'paywall' | 'revenue' | 'health';

const dayShortFmt = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const dayFullFmt = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', weekday: 'short', timeZone: 'UTC' });
const fmtDayShort = (day: string) => dayShortFmt.format(new Date(`${day}T12:00:00Z`));
const fmtDayFull = (day: string) => dayFullFmt.format(new Date(`${day}T12:00:00Z`));

function calcDelta(current: number, previous: number): { text: string | null; dir: 'higher' | 'lower' | 'same' } {
  if (!Number.isFinite(previous)) return { text: null, dir: 'same' };
  const diff = current - previous;
  if (diff === 0) return { text: '0%', dir: 'same' };
  const dir = diff > 0 ? 'higher' : 'lower';
  if (previous > 0) {
    const pct = Math.round((diff * 100) / previous);
    if (pct !== 0) return { text: `${pct > 0 ? '+' : ''}${pct}%`, dir };
  }
  return { text: `${diff > 0 ? '+' : ''}${fmt(diff)}`, dir };
}

function toPoints(
  cur: StudioDailyPoint[],
  prev: StudioDailyPoint[],
  pick: (row: StudioDailyPoint) => number,
  partialLast: boolean,
): InteractivePoint[] {
  return cur.map((row, idx) => ({
    key: row.day,
    label: fmtDayShort(row.day),
    fullLabel: fmtDayFull(row.day),
    value: pick(row),
    prevValue: prev[idx] ? pick(prev[idx]) : null,
    incomplete: partialLast && idx === cur.length - 1,
  }));
}

export function OverviewSection({
  range,
  source,
  onNavigate,
  onOpenPerson,
}: {
  range: AdminRangeKey;
  source: string;
  onNavigate: (section: AdminSectionKey) => void;
  onOpenPerson?: (id: string) => void;
}) {
  const [tab, setTab] = useState<StudioTab>('pulse');
  const [includeTests, setIncludeTests] = useState(false);
  const [onlyWithChart, setOnlyWithChart] = useState(true);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [mainMetric, setMainMetric] = useState<MainMetricKey>('active');
  const [mainVariant, setMainVariant] = useState<'area' | 'columns'>('area');
  const [comparePrev, setComparePrev] = useState(true);
  const [selectedLiveId, setSelectedLiveId] = useState<string | null>(null);
  const [selectedHourCell, setSelectedHourCell] = useState<{ day: string; slot: string; count: number } | null>(null);
  const [zoomSpec, setZoomSpec] = useState<ZoomModalSpec | null>(null);

  const overviewReq = useLoad(
    () => admin2.overview(range, RETENTION_DAYS, { includeTests, onlyWithChart }),
    [range, source, includeTests, onlyWithChart],
  );
  const pulseReq = useLoad<AdminStudioPulse>(
    () => admin2.analyticsStudioPulse(range, { includeTests, active: overviewReq.data?.metrics.active }),
    [range, source, includeTests],
  );
  const deepReq = useLoad<AdminStudioDeep | null>(
    () => (tab === 'pulse' ? Promise.resolve(null) : admin2.analyticsStudioDeep(range, { includeTests, active: overviewReq.data?.metrics.active })),
    [tab, range, source, includeTests],
  );

  const data = overviewReq.data;
  const pulse = pulseReq.data;
  const deep = deepReq.data;

  const partial = useMemo(() => {
    if (!data) return false;
    const end = new Date(data.range.end);
    const clock = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Moscow',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    });
    return Number.isFinite(+end) && clock.format(end) !== '00:00:00';
  }, [data]);

  if (!data && overviewReq.busy) return <Loading text="Собираем аналитику NEBO…" />;
  if (!data) return <ErrorBox error={overviewReq.error} onRetry={overviewReq.reload} />;

  const m = data.metrics;
  const p = data.previous;

  const curSeries: StudioDailyPoint[] = pulse?.series?.length
    ? pulse.series
    : data.series.map((s) => ({
        day: s.day,
        active: s.active,
        newAccounts: s.firstLaunches,
        newWithChart: 0,
        registrations: s.registrations,
        paywallViewers: 0,
        payments: s.payments,
        revenueRub: s.revenueRub,
        requestsTotal: 0,
        requestsFailed: 0,
        okRatePct: null,
      }));
  const prevSeries: StudioDailyPoint[] = pulse?.prevSeries || [];

  const activeDelta = calcDelta(m.active, p.active);
  const newChartCount = m.newWithChart ?? m.activation.activated;
  const prevChartCount = p.newWithChart ?? p.activation.activated;
  const newDelta = calcDelta(newChartCount, prevChartCount);
  const revDelta = calcDelta(m.revenueRub, p.revenueRub);
  const stickiness = data.audience.mau > 0 ? Math.round((data.audience.dau * 1000) / data.audience.mau) / 10 : 0;

  const d1Point = data.retention.find((r) => r.day === 1);
  const d1Pct = d1Point && d1Point.cohort > 0 ? Math.round((d1Point.returned * 1000) / d1Point.cohort) / 10 : null;
  const latestCohort = data.cohorts?.[0];
  const freshD1 = latestCohort?.days?.['1']?.pct ?? null;
  const healthRate = m.appHealth?.okRatePct ?? null;

  const activePts = toPoints(curSeries, prevSeries, (r) => r.active, partial);
  const chartPts = toPoints(curSeries, prevSeries, (r) => r.newWithChart, partial);
  const paywallPts = toPoints(curSeries, prevSeries, (r) => r.paywallViewers, partial);
  const revPts = toPoints(curSeries, prevSeries, (r) => r.revenueRub, partial);
  const healthPts = toPoints(curSeries, prevSeries, (r) => (r.okRatePct == null ? 100 : r.okRatePct), partial);

  const mainMetricConfig: Record<MainMetricKey, { title: string; unit: string; color: string; points: InteractivePoint[]; format?: (v: number) => string }> = {
    active: { title: 'Активные люди', unit: 'чел.', color: '#2563eb', points: activePts },
    charts: { title: 'Новые с картой', unit: 'карт', color: '#7c3aed', points: chartPts },
    paywall: { title: 'Видели Premium', unit: 'чел.', color: '#d97706', points: paywallPts },
    revenue: { title: 'Выручка RuStore', unit: '₽', color: '#15803d', points: revPts },
    health: { title: 'Запросы без сбоев', unit: '%', color: '#0891b2', points: healthPts, format: (v) => `${v}` },
  };
  const activeMainCfg = mainMetricConfig[mainMetric];

  const openKpiZoom = (kind: 'active' | 'charts' | 'revenue' | 'health') => {
    if (kind === 'active') {
      setZoomSpec({
        title: 'Активные люди',
        subtitle: `${data.range.label} · уникальные аккаунты по дням (включая новый Android)`,
        headline: fmt(m.active),
        deltaText: activeDelta.text,
        deltaDir: activeDelta.dir,
        unit: 'чел.',
        color: '#2563eb',
        points: activePts,
        summaryItems: [
          { label: 'Сегодня (DAU)', value: fmt(data.audience.dau), hint: `DAU/MAU ${stickiness}%` },
          { label: 'За 7 дней (WAU)', value: fmt(data.audience.wau) },
          { label: 'За 30 дней (MAU)', value: fmt(data.audience.mau) },
          { label: 'Вернувшиеся', value: fmt(m.returning), hint: `Новых: ${fmt(m.firstLaunches)}` },
        ],
        actionLabel: 'Открыть список в «Люди»',
        onAction: () => onNavigate('people'),
      });
      return;
    }
    if (kind === 'charts') {
      const chartShare = m.firstLaunches > 0 ? Math.round((newChartCount * 100) / m.firstLaunches) : 0;
      setZoomSpec({
        title: 'Новые с натальной картой',
        subtitle: `${data.range.label} · активация новых пользователей`,
        headline: fmt(newChartCount),
        deltaText: newDelta.text,
        deltaDir: newDelta.dir,
        unit: 'карт',
        color: '#7c3aed',
        points: chartPts,
        initialVariant: 'columns',
        summaryItems: [
          { label: 'Доля дошедших до карты', value: `${chartShare}%`, hint: `из ${fmt(m.firstLaunches)} новых` },
          { label: 'Регистраций (VK/Яндекс/Почта)', value: fmt(m.registrations) },
          { label: 'Без карты (гости)', value: fmt(Math.max(0, m.firstLaunches - newChartCount)) },
          { label: 'Прошлый период', value: fmt(prevChartCount) },
        ],
        actionLabel: 'Воронка и отвалившиеся',
        onAction: () => setTab('growth'),
      });
      return;
    }
    if (kind === 'revenue') {
      const payConv = m.paywallViewers > 0 ? Math.round((m.buyers * 1000) / m.paywallViewers) / 10 : 0;
      setZoomSpec({
        title: 'Выручка и подписки RuStore',
        subtitle: `${data.range.label} · подтверждённые оплаты без тестовых`,
        headline: rub(m.revenueRub),
        deltaText: revDelta.text,
        deltaDir: revDelta.dir,
        unit: '₽',
        color: '#15803d',
        points: revPts,
        initialVariant: 'columns',
        summaryItems: [
          { label: 'Активных Premium', value: fmt(m.premiumActive) },
          { label: 'Оплат за период', value: fmt(m.payments), hint: `Новых ${fmt(m.firstPayments)} · Продл. ${fmt(m.renewals)}` },
          { label: 'Видели экран Premium', value: fmt(m.paywallViewers), hint: `Конверсия ${payConv}%` },
          { label: 'Начали оплату', value: fmt(m.checkoutStarted), hint: `Отмен: ${fmt(m.cancellations)}` },
        ],
        actionLabel: 'Открыть раздел «Деньги»',
        onAction: () => onNavigate('money'),
      });
      return;
    }
    setZoomSpec({
      title: 'Здоровье приложения и возврат D1',
      subtitle: `${data.range.label} · доля успешных запросов без шумовых 401/404`,
      headline: healthRate != null ? `${healthRate}%` : d1Pct != null ? `${d1Pct}%` : '–',
      deltaText: freshD1 != null ? `Свежий D1: ${freshD1}%` : null,
      deltaDir: 'higher',
      unit: '%',
      color: '#0891b2',
      formatValue: (v) => `${v}`,
      points: healthPts,
      summaryItems: [
        { label: 'Успешных запросов', value: healthRate != null ? `${healthRate}%` : '–', hint: `${fmt(m.appHealth?.failedRequests || 0)} сбоев из ${fmt(m.appHealth?.totalRequests || 0)}` },
        { label: 'Ошибок сервера / ИИ', value: fmt(m.errors) },
        { label: 'Возврат День 1 (общий)', value: d1Pct != null ? `${d1Pct}%` : '–' },
        { label: 'Возврат День 1 (свежая нед.)', value: freshD1 != null ? `${freshD1}%` : '–' },
      ],
      actionLabel: 'Открыть «Ошибки и версии»',
      onAction: () => onNavigate('quality'),
    });
  };

  const openRetentionCurveZoom = () => {
    const basePts: InteractivePoint[] = data.retention.map((r) => {
      const basePct = r.cohort > 0 ? Math.round((r.returned * 1000) / r.cohort) / 10 : 0;
      const freshCell = latestCohort?.days?.[String(r.day)];
      return {
        key: `d${r.day}`,
        label: `День ${r.day}`,
        fullLabel: `Возврат на ${r.day}-й день`,
        value: freshCell?.pct != null ? freshCell.pct : basePct,
        prevValue: basePct,
      };
    });
    setZoomSpec({
      title: 'Кривая удержания (Retention Curve)',
      subtitle: 'Свежая неделя (синяя) против среднего за 90 дней (пунктир)',
      headline: d1Pct != null ? `D1 ${d1Pct}%` : '–',
      deltaText: freshD1 != null ? `Свежая: ${freshD1}%` : null,
      deltaDir: freshD1 != null && d1Pct != null && freshD1 >= d1Pct ? 'higher' : 'same',
      unit: '%',
      color: '#2563eb',
      formatValue: (v) => `${v}`,
      points: basePts,
      summaryItems: data.retention.map((r) => ({
        label: `День ${r.day}`,
        value: r.cohort > 0 ? `${Math.round((r.returned * 1000) / r.cohort) / 10}%` : '–',
        hint: `${fmt(r.returned)} из ${fmt(r.cohort)}`,
      })),
    });
  };

  const openFeatureZoom = () => {
    const list = (deep?.features || pulse?.topFeatures || []).slice(0, 10);
    setZoomSpec({
      title: 'Популярность разделов NEBO',
      subtitle: `${data.range.label} · уникальные пользователи в каждом разделе`,
      headline: `${list.length} разделов`,
      unit: 'чел.',
      color: '#2563eb',
      initialVariant: 'columns',
      points: list.map((f) => ({
        key: f.key,
        label: f.label.slice(0, 11),
        fullLabel: `${f.label} (${f.sharePct}% активных · медиана ${f.medianSeconds ? duration(f.medianSeconds) : '–'})`,
        value: f.users,
      })),
      summaryItems: list.slice(0, 4).map((f) => ({
        label: f.label,
        value: `${fmt(f.users)} чел.`,
        hint: `${f.sharePct}% · ${f.opens} откр.`,
      })),
    });
  };

  const importantAlerts = data.hints.filter((h) => h.tone === 'bad' || h.tone === 'warn');
  const liveVisits = pulse?.liveVisits || [];
  const selectedLive = liveVisits.find((v) => v.userId === selectedLiveId) || null;
  const versionsList = pulse?.versionComparison || [];
  const topFeatures = pulse?.topFeatures || [];

  // Build horizontal connected funnel in true NEBO chronological order
  const rawFunnelByKey = new Map((data.funnel || []).map((s) => [s.key, s]));
  const launchedCount = rawFunnelByKey.get('launched')?.count ?? m.firstLaunches;
  const chartCount = rawFunnelByKey.get('chart')?.count ?? newChartCount;
  const regCount = rawFunnelByKey.get('registered')?.count ?? m.registrations;
  const paywallCount = Math.max(rawFunnelByKey.get('paywall')?.count ?? 0, m.paywallViewers);
  const checkoutCount = Math.max(rawFunnelByKey.get('checkout')?.count ?? 0, m.checkoutStarted);
  const paidCount = Math.max(rawFunnelByKey.get('paid')?.count ?? 0, m.buyers);

  const funnelSteps: ConnectedFunnelStep[] = [
    {
      key: 'launched',
      label: 'Запустили NEBO',
      hint: 'Создали новый аккаунт за период (включая гостей)',
      count: launchedCount,
    },
    {
      key: 'chart',
      label: 'Построили натальную карту',
      hint: 'Ввели дату рождения и получили расчёт карты',
      count: chartCount,
      dropoffPeople: deep?.dropoffs?.beforeChart,
      dropoffLabel: 'Кто ушёл до карты',
    },
    {
      key: 'paywall',
      label: 'Увидели предложение Premium',
      hint: 'Открыли оффер 1 ₽ или экран покупки внутри фич',
      count: paywallCount,
    },
    {
      key: 'checkout',
      label: 'Начали оплату в RuStore',
      hint: 'Нажали кнопку покупки и перешли к оплате',
      count: checkoutCount,
      dropoffPeople: deep?.dropoffs?.sawPaywallNoPay,
      dropoffLabel: 'Кто видел Premium и не купил',
    },
    {
      key: 'paid',
      label: 'Оплатили подписку',
      hint: 'Подтверждённая оплата RuStore (без тестовых)',
      count: paidCount,
    },
  ];

  const versionTotalUsers = data.versions.people || versionsList.reduce((s, v) => s + v.users, 0) || 1;
  const latestVer = data.versions.latest;
  const latestVerCount = data.versions.versions.find((v) => v.label === latestVer)?.count || 0;
  const latestVerShare = Math.round((latestVerCount * 100) / versionTotalUsers);

  return (
    <div className="adm-stack adm-dashboard adm-studio" aria-busy={overviewReq.busy}>
      {Boolean(overviewReq.error) && <ErrorBox error={overviewReq.error} onRetry={overviewReq.reload} />}

      {/* Calm Studio Header (NO giant stacked pink walls!) */}
      <section className="adm-studio-header">
        <div>
          <p className="adm-dashboard-kicker">
            <span className="adm-live-dot" aria-hidden="true" /> NEBO АНАЛИТИКА
          </p>
          <h2>Пульс приложения</h2>
          <p className="adm-studio-sub">
            {data.range.label} · московское время{partial ? ' · текущий день ещё идёт' : ''} · нажми на любую карточку или график для разбора
          </p>
        </div>

        <div className="adm-dashboard-heading-actions">
          <button
            type="button"
            className="adm-toggle-pill"
            aria-pressed={!includeTests}
            onClick={() => setIncludeTests((v) => !v)}
          >
            {includeTests ? 'Показаны все (с тестами)' : 'Без админов и тестов'}
          </button>

          {importantAlerts.length > 0 ? (
            <button
              type="button"
              className="adm-alerts-pill"
              aria-expanded={alertsOpen}
              onClick={() => setAlertsOpen((v) => !v)}
            >
              <AlertTriangle size={14} aria-hidden="true" />
              <span>Внимание: {importantAlerts.length}</span>
              {alertsOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          ) : (
            <span className="adm-ok-pill">Всё стабильно</span>
          )}
        </div>
      </section>

      {/* Collapsible Alerts Drawer (closed by default so KPIs & charts sit immediately above the fold) */}
      {alertsOpen && importantAlerts.length > 0 ? (
        <div className="adm-alert-drawer" role="region" aria-label="Пункты внимания">
          {importantAlerts.map((hint) => (
            <div key={hint.title} className="adm-alert-row" data-tone={hint.tone}>
              <Tone tone={hint.tone}>{hint.tone === 'bad' ? 'Важно' : 'Внимание'}</Tone>
              <div>
                <strong>{hint.title}</strong>
                <p>{hint.text}</p>
              </div>
              {hint.section ? (
                <button type="button" className="adm-btn adm-btn--ghost" onClick={() => onNavigate(hint.section!)}>
                  Открыть
                </button>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}

      {/* 4 Clean Studio Sub-tabs */}
      <nav className="adm-studio-tabs" role="tablist" aria-label="Срезы аналитики">
        <button type="button" role="tab" aria-selected={tab === 'pulse'} onClick={() => setTab('pulse')}>
          1. Пульс
        </button>
        <button type="button" role="tab" aria-selected={tab === 'growth'} onClick={() => setTab('growth')}>
          2. Воронка и когорты
        </button>
        <button type="button" role="tab" aria-selected={tab === 'features'} onClick={() => setTab('features')}>
          3. Фичи NEBO и часы
        </button>
        <button type="button" role="tab" aria-selected={tab === 'money'} onClick={() => setTab('money')}>
          4. Деньги и экономика ИИ
        </button>
      </nav>

      {/* ==================== TAB 1: PULSE ==================== */}
      {tab === 'pulse' ? (
        <div className="adm-stack">
          {/* 4 Clickable & Zoomable KPI Cards with inline Sparklines */}
          <div className="adm-studio-kpis">
            <button type="button" className="adm-kpi-v2" onClick={() => openKpiZoom('active')}>
              <div className="adm-kpi-v2-top">
                <span>Активные люди</span>
                <span className="adm-kpi-v2-badges">
                  {activeDelta.text ? <em className="adm-dashboard-delta" data-direction={activeDelta.dir}>{activeDelta.text}</em> : null}
                  <ArrowUpRight size={14} className="adm-kpi-v2-arrow" aria-hidden="true" />
                </span>
              </div>
              <div className="adm-kpi-v2-mid">
                <strong>{fmt(m.active)}</strong>
                <Sparkline values={activePts.map((x) => x.value)} color="#2563eb" />
              </div>
              <p>Сегодня {fmt(data.audience.dau)} · 30д {fmt(data.audience.mau)} · DAU/MAU {stickiness}%</p>
            </button>

            <button type="button" className="adm-kpi-v2" onClick={() => openKpiZoom('charts')}>
              <div className="adm-kpi-v2-top">
                <span>Новые с картой</span>
                <span className="adm-kpi-v2-badges">
                  {newDelta.text ? <em className="adm-dashboard-delta" data-direction={newDelta.dir}>{newDelta.text}</em> : null}
                  <ArrowUpRight size={14} className="adm-kpi-v2-arrow" aria-hidden="true" />
                </span>
              </div>
              <div className="adm-kpi-v2-mid">
                <strong>{fmt(newChartCount)}</strong>
                <Sparkline values={chartPts.map((x) => x.value)} color="#7c3aed" />
              </div>
              <p>{share(newChartCount, m.firstLaunches)} от {fmt(m.firstLaunches)} новых · Регистраций: {fmt(m.registrations)}</p>
            </button>

            <button type="button" className="adm-kpi-v2" onClick={() => openKpiZoom('revenue')}>
              <div className="adm-kpi-v2-top">
                <span>Выручка RuStore</span>
                <span className="adm-kpi-v2-badges">
                  {revDelta.text ? <em className="adm-dashboard-delta" data-direction={revDelta.dir}>{revDelta.text}</em> : null}
                  <ArrowUpRight size={14} className="adm-kpi-v2-arrow" aria-hidden="true" />
                </span>
              </div>
              <div className="adm-kpi-v2-mid">
                <strong>{rub(m.revenueRub)}</strong>
                <Sparkline values={revPts.map((x) => x.value)} color="#15803d" />
              </div>
              <p>Активных Premium: {fmt(m.premiumActive)} · Видели оффер: {fmt(m.paywallViewers)}</p>
            </button>

            <button type="button" className="adm-kpi-v2" onClick={() => openKpiZoom('health')}>
              <div className="adm-kpi-v2-top">
                <span>Возврат D1 · Здоровье</span>
                <span className="adm-kpi-v2-badges">
                  {freshD1 != null ? <em className="adm-dashboard-delta" data-direction="higher">свеж. {freshD1}%</em> : null}
                  <ArrowUpRight size={14} className="adm-kpi-v2-arrow" aria-hidden="true" />
                </span>
              </div>
              <div className="adm-kpi-v2-mid">
                <strong>{d1Pct != null ? `${d1Pct}%` : (healthRate != null ? `${healthRate}%` : '–')}</strong>
                <Sparkline values={healthPts.map((x) => x.value)} color="#0891b2" />
              </div>
              <p>Без сбоев: {healthRate != null ? `${healthRate}%` : '–'} · Ошибок сервера: {fmt(m.errors)}</p>
            </button>
          </div>

          {/* Hero Split: Interactive Trend Chart (2/3) + Live Activity Feed (1/3) */}
          <div className="adm-studio-hero">
            <Card
              title="Динамика по дням"
              hint="Выбирай любой показатель, наводи на точки или нажми «Увеличить» для полного разбора"
              action={
                <div className="adm-studio-chart-tools">
                  <div className="adm-segmented" role="group" aria-label="Вид">
                    <button type="button" aria-pressed={mainVariant === 'area'} onClick={() => setMainVariant('area')}>Линия</button>
                    <button type="button" aria-pressed={mainVariant === 'columns'} onClick={() => setMainVariant('columns')}>Столбики</button>
                  </div>
                </div>
              }
            >
              <div className="adm-metric-pills">
                {(['active', 'charts', 'paywall', 'revenue', 'health'] as MainMetricKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={mainMetric === key}
                    onClick={() => setMainMetric(key)}
                  >
                    {mainMetricConfig[key].title}
                  </button>
                ))}
                <label className="adm-zoom-check" style={{ marginLeft: 'auto' }}>
                  <input type="checkbox" checked={comparePrev} onChange={(e) => setComparePrev(e.target.checked)} />
                  <span>Прошлый период</span>
                </label>
              </div>

              <InteractiveChart
                points={activeMainCfg.points}
                unit={activeMainCfg.unit}
                color={activeMainCfg.color}
                formatValue={activeMainCfg.format || fmt}
                variant={mainVariant}
                showCompare={comparePrev}
                height={240}
                onZoom={() =>
                  setZoomSpec({
                    title: activeMainCfg.title,
                    subtitle: `${data.range.label} · интерактивный график с сравнением прошлого периода`,
                    headline:
                      mainMetric === 'active'
                        ? fmt(m.active)
                        : mainMetric === 'charts'
                        ? fmt(newChartCount)
                        : mainMetric === 'paywall'
                        ? fmt(m.paywallViewers)
                        : mainMetric === 'revenue'
                        ? rub(m.revenueRub)
                        : healthRate != null
                        ? `${healthRate}%`
                        : '–',
                    unit: activeMainCfg.unit,
                    color: activeMainCfg.color,
                    formatValue: activeMainCfg.format || fmt,
                    points: activeMainCfg.points,
                    initialVariant: mainVariant,
                    summaryItems: [
                      { label: 'Активные (период)', value: fmt(m.active) },
                      { label: 'Новые с картой', value: fmt(newChartCount) },
                      { label: 'Видели Premium', value: fmt(m.paywallViewers) },
                      { label: 'Выручка RuStore', value: rub(m.revenueRub) },
                    ],
                  })
                }
              />
            </Card>

            <Card
              title="Сейчас в NEBO"
              hint="Последние реальные визиты · клик показывает маршрут"
              action={<span className="adm-live-badge">{fmt(data.audience.dau)} сегодня</span>}
            >
              {pulseReq.busy && !liveVisits.length ? (
                <Loading text="Загружаю визиты…" />
              ) : liveVisits.length ? (
                <div className="adm-live-list">
                  {liveVisits.map((v) => {
                    const isSel = selectedLiveId === v.userId;
                    return (
                      <button
                        key={v.userId}
                        type="button"
                        className={`adm-live-row ${isSel ? 'is-selected' : ''}`}
                        onClick={() => setSelectedLiveId(isSel ? null : v.userId)}
                      >
                        <div className="adm-live-main">
                          <div className="adm-live-name">
                            <strong>{v.name || (v.isGuest ? `Гость #${v.userId.slice(-4)}` : `ID ${v.userId}`)}</strong>
                            {v.appVersion ? (
                              <span className={`adm-ver-pill ${v.appVersion === latestVer ? 'is-latest' : ''}`}>
                                {v.appVersion}
                              </span>
                            ) : null}
                            {v.isPremium ? <span className="adm-pro-pill">PRO</span> : null}
                          </div>
                          <small>{v.lastScreen}</small>
                        </div>
                        <span className="adm-live-ago">{ago(v.lastAt)}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <Empty text="Пока нет визитов за последние дни." />
              )}

              {selectedLive ? (
                <div className="adm-live-preview">
                  <div>
                    <strong>{selectedLive.name || `ID ${selectedLive.userId}`}</strong>
                    {selectedLive.device ? <span> · {selectedLive.device}</span> : null}
                  </div>
                  <p>
                    {selectedLive.recentScreens.length
                      ? selectedLive.recentScreens.join(' -> ')
                      : selectedLive.lastScreen}
                  </p>
                  {onOpenPerson ? (
                    <button
                      type="button"
                      className="adm-link"
                      onClick={() => onOpenPerson(selectedLive.userId)}
                    >
                      Открыть полную историю человека →
                    </button>
                  ) : null}
                </div>
              ) : null}
            </Card>
          </div>

          {/* Bottom Split: Top NEBO Features + Version Migration & Quality Comparison */}
          <div className="adm-grid-2">
            <Card
              title="Чем реально пользуются в NEBO"
              hint="Топ разделов по уникальным людям и медиане времени"
              action={
                <div className="adm-inline-actions">
                  <button type="button" className="adm-zoom-btn" onClick={openFeatureZoom}>
                    <Maximize2 size={12} /> <span>График</span>
                  </button>
                  <button type="button" className="adm-link" onClick={() => setTab('features')}>
                    Все фичи →
                  </button>
                </div>
              }
            >
              {topFeatures.length ? (
                <div className="adm-feat-bars">
                  {topFeatures.slice(0, 6).map((f) => (
                    <div key={f.key} className="adm-feat-bar-row">
                      <div className="adm-feat-bar-top">
                        <strong>{f.label}</strong>
                        <span>
                          <b>{fmt(f.users)}</b> ({f.sharePct}%){f.medianSeconds > 0 ? ` · ${duration(f.medianSeconds)}` : ''}
                        </span>
                      </div>
                      <div className="adm-funnel-v2-bar">
                        <span style={{ width: `${Math.max(4, f.sharePct)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <Empty text="Данные по разделам появятся по мере накопления визитов." />
              )}
            </Card>

            <Card
              title={`Переезд на новую ${latestVer || 'версию'}`}
              hint="Активные Android за 30 дней и честное сравнение версий"
              action={<span className="adm-ver-pill is-latest">{latestVerShare}% обновились</span>}
            >
              <div className="adm-migration-bar" aria-hidden="true">
                {data.versions.versions.slice(0, 4).map((v, idx) => {
                  const pct = Math.max(2, Math.round((v.count * 100) / versionTotalUsers));
                  const bg = v.label === latestVer ? '#2563eb' : idx === 1 ? '#64748b' : '#cbd5e1';
                  return <span key={v.label} style={{ width: `${pct}%`, background: bg }} title={`${v.label}: ${v.count} чел.`} />;
                })}
              </div>
              <div className="adm-migration-legend">
                {data.versions.versions.slice(0, 4).map((v, idx) => (
                  <span key={v.label}>
                    <i style={{ background: v.label === latestVer ? '#2563eb' : idx === 1 ? '#64748b' : '#cbd5e1' }} />
                    <b>{v.label}</b> · {fmt(v.count)} ({Math.round((v.count * 100) / versionTotalUsers)}%)
                  </span>
                ))}
              </div>

              {versionsList.length > 0 ? (
                <div className="adm-table-wrap" style={{ marginTop: 12 }}>
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>Версия</th>
                        <th className="num">Людей</th>
                        <th className="num">С картой</th>
                        <th className="num">D1</th>
                        <th className="num">Сессия</th>
                      </tr>
                    </thead>
                    <tbody>
                      {versionsList.slice(0, 4).map((v) => (
                        <tr key={v.version}>
                          <td>
                            <strong>{v.version}</strong>
                            {v.version === latestVer ? <span className="adm-ver-pill is-latest" style={{ marginLeft: 6 }}>новая</span> : null}
                          </td>
                          <td className="num">{fmt(v.users)}</td>
                          <td className="num">{v.chartRatePct}%</td>
                          <td className="num">
                            {v.d1RetentionPct != null ? <strong>{v.d1RetentionPct}%</strong> : '–'}
                          </td>
                          <td className="num">{v.medianSessionSeconds > 0 ? duration(v.medianSessionSeconds) : '–'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </Card>
          </div>
        </div>
      ) : null}

      {/* ==================== TAB 2: GROWTH (FUNNEL & COHORTS) ==================== */}
      {tab === 'growth' ? (
        <div className="adm-stack">
          <Card
            title="Воронка пути пользователя"
            hint="Последовательный путь с переходами и потерями. Нажми «Кто ушёл», чтобы увидеть реальных людей."
            action={
              <button type="button" className="adm-link" onClick={() => onNavigate('journey')}>
                Онбординг и ожидания →
              </button>
            }
          >
            <ConnectedFunnel
              steps={funnelSteps}
              registrationCallout={`Привязали вход (VK / Яндекс / Почта): ${fmt(regCount)} чел. (${share(regCount, Math.max(1, chartCount))} от построивших карту)`}
              onOpenPerson={onOpenPerson}
            />
          </Card>

          <Card
            title="Когортное удержание (тепловая карта)"
            hint="Чем насыщеннее ячейка - тем выше возврат. Нажми «Кривая удержания», чтобы сравнить свежую неделю с базой."
            action={
              <div className="adm-inline-actions">
                <button type="button" className="adm-zoom-btn" onClick={openRetentionCurveZoom}>
                  <Maximize2 size={12} /> <span>Кривая удержания</span>
                </button>
                <div className="adm-segmented" role="group" aria-label="Фильтр когорт">
                  <button type="button" aria-pressed={onlyWithChart} onClick={() => setOnlyWithChart(true)}>Только с картой</button>
                  <button type="button" aria-pressed={!onlyWithChart} onClick={() => setOnlyWithChart(false)}>Все (с гостями)</button>
                </div>
              </div>
            }
          >
            <CohortRetentionMatrix summary={data.retention} cohorts={data.cohorts || []} />
          </Card>
        </div>
      ) : null}

      {/* ==================== TAB 3: FEATURES & HOURS ==================== */}
      {tab === 'features' ? (
        <div className="adm-stack">
          {deepReq.busy && !deep ? <Loading text="Считаю разделы, Астролога и часы активности…" /> : null}

          <Card
            title="Рейтинг всех разделов NEBO"
            hint="Уникальные люди, доля от активной аудитории, открытия и медиана времени в разделе"
            action={
              <button type="button" className="adm-zoom-btn" onClick={openFeatureZoom}>
                <Maximize2 size={12} /> <span>Увеличить график</span>
              </button>
            }
          >
            {(deep?.features || topFeatures).length ? (
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Раздел NEBO</th>
                      <th className="num">Людей</th>
                      <th className="num">% активных</th>
                      <th className="num">Открытий</th>
                      <th className="num">Медиана времени</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(deep?.features || topFeatures).map((f) => (
                      <tr key={f.key}>
                        <td><strong>{f.label}</strong></td>
                        <td className="num">{fmt(f.users)}</td>
                        <td className="num">{f.sharePct}%</td>
                        <td className="num">{fmt(f.opens)}</td>
                        <td className="num">{f.medianSeconds > 0 ? duration(f.medianSeconds) : '–'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <Empty text="Пока нет событий по разделам за этот период." />
            )}
          </Card>

          <div className="adm-grid-2">
            <Card
              title="Астролог NEBO и Лента"
              hint="Вовлечённость в ключевые фичи обновления 1.0.35"
            >
              <div className="adm-spotlight-grid">
                <div className="adm-zoom-stat">
                  <span>Писали Астрологу</span>
                  <strong>{fmt(deep?.astrologer.uniqueUsers || 0)}</strong>
                  <small>{fmt(deep?.astrologer.totalQuestions || 0)} вопросов · ср. {deep?.astrologer.avgPerUser || 0}</small>
                </div>
                <div className="adm-zoom-stat">
                  <span>Упёрлись в 5/день</span>
                  <strong>{fmt(deep?.astrologer.limitHits || 0)}</strong>
                  <small>горячие лиды на безлимит</small>
                </div>
                <div className="adm-zoom-stat">
                  <span>Просмотры Ленты</span>
                  <strong>{fmt(deep?.feed.periodViews || 0)}</strong>
                  <small>Всего: {fmt(deep?.feed.totalViews || 0)} · Комм.: {fmt(deep?.feed.periodComments || 0)}</small>
                </div>
              </div>

              {deep?.astrologer.heavyUsers?.length ? (
                <div style={{ marginTop: 12 }}>
                  <p className="adm-muted" style={{ marginBottom: 6 }}>Самые активные в чате с Астрологом:</p>
                  <div className="adm-cfunnel-drop-list">
                    {deep.astrologer.heavyUsers.map((u) => (
                      <button
                        key={u.userId}
                        type="button"
                        className="adm-cfunnel-person"
                        onClick={() => onOpenPerson && onOpenPerson(u.userId)}
                      >
                        <strong>{u.name || `ID ${u.userId}`}</strong>
                        <span className="adm-ver-pill is-latest">{u.questions} вопр.</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {deep?.feed.topPosts?.length ? (
                <div style={{ marginTop: 12 }}>
                  <p className="adm-muted" style={{ marginBottom: 6 }}>Топ постов Ленты NEBO по просмотрам:</p>
                  <ul className="adm-plain-list">
                    {deep.feed.topPosts.map((post) => (
                      <li key={post.postId} className="adm-feed-top-row">
                        <span className="adm-mono">{post.postId}</span>
                        <span><b>{fmt(post.views)}</b> просм. · {fmt(post.comments)} комм.</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </Card>

            <Card
              title="Когда люди открывают NEBO (МСК)"
              hint={
                deep?.hoursHeatmap.peakLabel
                  ? `Лучшее время для пушей: ${deep.hoursHeatmap.peakLabel}. Нажми на любую ячейку для деталей.`
                  : 'Тепловая карта визитов по дням недели и 3-часовым окнам (МСК)'
              }
            >
              {deep?.hoursHeatmap ? (
                <div>
                  <div className="adm-table-wrap">
                    <table className="adm-hours-table">
                      <thead>
                        <tr>
                          <th />
                          {deep.hoursHeatmap.slots.map((s) => (
                            <th key={s}>{s}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {deep.hoursHeatmap.days.map((dayName, r) => (
                          <tr key={dayName}>
                            <th>{dayName}</th>
                            {deep.hoursHeatmap.matrix[r].map((cnt, c) => {
                              const ratio = deep.hoursHeatmap.maxCell > 0 ? cnt / deep.hoursHeatmap.maxCell : 0;
                              const bg = cnt === 0
                                ? '#f6f7f9'
                                : `rgba(37, 99, 235, ${(0.14 + ratio * 0.72).toFixed(2)})`;
                              const color = ratio > 0.55 ? '#ffffff' : '#1e293b';
                              return (
                                <td
                                  key={c}
                                  style={{ background: bg, color, cursor: 'pointer' }}
                                  title={`${dayName} ${deep.hoursHeatmap.slots[c]} МСК: ${cnt} визитов`}
                                  onClick={() => setSelectedHourCell({ day: dayName, slot: deep.hoursHeatmap.slots[c], count: cnt })}
                                >
                                  {cnt || '·'}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {selectedHourCell ? (
                    <p className="adm-muted" style={{ marginTop: 8 }}>
                      Выбрано: <strong>{selectedHourCell.day}, {selectedHourCell.slot} МСК</strong> - {fmt(selectedHourCell.count)} открытий за период.
                    </p>
                  ) : null}
                </div>
              ) : (
                <Loading text="Считаю часы активности…" />
              )}
            </Card>
          </div>
        </div>
      ) : null}

      {/* ==================== TAB 4: MONEY & AI UNIT ECONOMICS ==================== */}
      {tab === 'money' ? (
        <div className="adm-stack">
          {deepReq.busy && !deep ? <Loading text="Считаю экономику подписок и ИИ…" /> : null}

          <div className="adm-studio-kpis">
            <button type="button" className="adm-kpi-v2" onClick={() => openKpiZoom('revenue')}>
              <div className="adm-kpi-v2-top">
                <span>Выручка RuStore</span>
                <ArrowUpRight size={14} className="adm-kpi-v2-arrow" />
              </div>
              <div className="adm-kpi-v2-mid">
                <strong>{rub(m.revenueRub)}</strong>
                <Sparkline values={revPts.map((x) => x.value)} color="#15803d" />
              </div>
              <p>Оплат: {fmt(m.payments)} (нов. {fmt(m.firstPayments)}, продл. {fmt(m.renewals)})</p>
            </button>

            <div className="adm-kpi-v2 is-static">
              <div className="adm-kpi-v2-top"><span>Активные Premium</span></div>
              <div className="adm-kpi-v2-mid"><strong>{fmt(deep?.premium.activeTotal ?? m.premiumActive)}</strong></div>
              <p>
                RuStore: {fmt(deep?.premium.activeRuStore || 0)} · Ручные/промо: {fmt(deep?.premium.activeManualOrOther ?? m.premiumActive)} · Истекают 7д: {fmt(deep?.premium.expiring7d || 0)}
              </p>
            </div>

            <div className="adm-kpi-v2 is-static">
              <div className="adm-kpi-v2-top"><span>Расход на ИИ за период</span></div>
              <div className="adm-kpi-v2-mid">
                <strong>{deep ? rub(deep.aiEconomics.estimatedCostRub) : '–'}</strong>
              </div>
              <p>
                Запросов: {fmt(deep?.aiEconomics.totalRequests || 0)} · Токенов: {fmt(deep?.aiEconomics.totalTokens || 0)}
              </p>
            </div>

            <div className="adm-kpi-v2 is-static">
              <div className="adm-kpi-v2-top">
                <span>ИИ на 1 активного</span>
                <Sparkles size={14} style={{ color: '#0f7b2f' }} />
              </div>
              <div className="adm-kpi-v2-mid">
                <strong>{deep?.aiEconomics.costPerActiveRub != null ? `${deep.aiEconomics.costPerActiveRub} ₽` : '–'}</strong>
              </div>
              <p>
                {deep?.aiEconomics.costPerActiveRub != null
                  ? `Маржа тарифа 249 ₽: ~${Math.max(0, Math.round(((249 - deep.aiEconomics.costPerActiveRub) * 100) / 249))}%`
                  : 'Себестоимость ИИ на 1 пользователя'}
              </p>
            </div>
          </div>

          <div className="adm-grid-2">
            <Card
              title="Откуда открывают экран оплаты"
              hint="Какие экраны приводят людей к офферу 1 ₽ и покупке Premium"
              action={<button type="button" className="adm-link" onClick={() => onNavigate('money')}>Все оплаты →</button>}
            >
              {deep?.paywallPlaces?.length ? (
                <div className="adm-feat-bars">
                  {deep.paywallPlaces.map((pl) => {
                    const maxC = Math.max(1, deep.paywallPlaces[0]?.count || 1);
                    return (
                      <div key={pl.label} className="adm-feat-bar-row">
                        <div className="adm-feat-bar-top">
                          <strong>{pl.label}</strong>
                          <span><b>{fmt(pl.count)}</b>{pl.note ? ` · ${pl.note}` : ''}</span>
                        </div>
                        <div className="adm-funnel-v2-bar">
                          <span style={{ width: `${Math.max(4, Math.round((pl.count * 100) / maxC))}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <Empty text="Событий открытия paywall по местам за период пока нет." />
              )}
            </Card>

            <Card
              title="Юнит-экономика ИИ по сценариям"
              hint="Реальные расходы моделей OpenAI / DeepSeek / Claude из app_ai_requests"
              action={
                deep?.aiEconomics.byScenario.length ? (
                  <button
                    type="button"
                    className="adm-zoom-btn"
                    onClick={() =>
                      setZoomSpec({
                        title: 'Расходы ИИ по сценариям (₽)',
                        subtitle: `${data.range.label} · реальная оценка по токенам`,
                        headline: rub(deep.aiEconomics.estimatedCostRub),
                        unit: '₽',
                        color: '#7c3aed',
                        initialVariant: 'columns',
                        points: deep.aiEconomics.byScenario.map((s) => ({
                          key: s.scenario,
                          label: s.label.slice(0, 11),
                          fullLabel: `${s.label} · ${fmt(s.requests)} запр. · ${fmt(s.tokens)} ток.`,
                          value: Math.round(s.costRub),
                        })),
                        summaryItems: deep.aiEconomics.byScenario.slice(0, 4).map((s) => ({
                          label: s.label,
                          value: `${s.costRub} ₽`,
                          hint: `${fmt(s.requests)} запр. (${s.sharePct}%)`,
                        })),
                        actionLabel: 'Открыть логи ИИ',
                        onAction: () => onNavigate('ai'),
                      })
                    }
                  >
                    <Maximize2 size={12} /> <span>Увеличить</span>
                  </button>
                ) : null
              }
            >
              {deep?.aiEconomics.byScenario.length ? (
                <div className="adm-feat-bars">
                  {deep.aiEconomics.byScenario.slice(0, 8).map((s) => (
                    <div key={s.scenario} className="adm-feat-bar-row">
                      <div className="adm-feat-bar-top">
                        <strong>{s.label}</strong>
                        <span>
                          {fmt(s.requests)} запр. · <b>{s.costRub} ₽</b> ({s.sharePct}%)
                        </span>
                      </div>
                      <div className="adm-funnel-v2-bar">
                        <span style={{ width: `${Math.max(3, s.sharePct)}%`, background: '#7c3aed' }} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <Empty text="Запросов к ИИ за период не записано." />
              )}
            </Card>
          </div>
        </div>
      ) : null}

      {/* Fullscreen Interactive Drill-Down Zoom Modal */}
      <ChartZoomModal spec={zoomSpec} onClose={() => setZoomSpec(null)} />
    </div>
  );
}
