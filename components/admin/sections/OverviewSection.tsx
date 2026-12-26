
import React, { useState } from 'react';
import { Activity, CircleDollarSign, CreditCard, ShieldCheck, UserPlus, type LucideIcon } from 'lucide-react';
import { admin2, type AdminRangeKey } from '../../../services/admin2Service';
import { CohortRetentionMatrix, Funnel } from '../charts';
import { DashboardPlot } from '../DashboardPlot';
import { BarList, Card, ErrorBox, fmt, Loading, rub, share, Tone, useLoad } from '../ui';
import { audiencePoints, onboardingPaymentBuckets } from '../../../lib/admin/dashboardCharts';
import type { AdminSectionKey } from '../AdminShell';

const RETENTION_DAYS = [1, 3, 7, 14, 30];
const AUDIENCE_LINES = [
  { label: 'Активные', color: '#235ccc' },
  { label: 'Новые', color: '#8a4ccc' },
];
const ACTION_BARS = [
  { label: 'Регистрации', color: '#187c81' },
  { label: 'Оплаты RuStore', color: '#6d52c9' },
];
const REVENUE_BARS = [{ label: 'Выручка, ₽', color: '#0f7b2f' }];

function KpiCard({
  label,
  valueText,
  deltaText,
  deltaDir,
  deltaTitle,
  foot,
  icon: Icon,
  color,
  onClick,
}: {
  label: string;
  valueText: string;
  deltaText?: string | null;
  deltaDir?: 'higher' | 'lower' | 'same';
  deltaTitle?: string;
  foot: string;
  icon: LucideIcon;
  color: string;
  onClick?: () => void;
}) {
  return (
    <section
      className="adm-dashboard-kpi"
      aria-label={label}
      style={onClick ? { cursor: 'pointer' } : undefined}
      onClick={onClick}
    >
      <div className="adm-dashboard-kpi-top">
        <span className={`adm-dashboard-kpi-icon ${color}`}>
          <Icon size={16} aria-hidden="true" />
        </span>
        <span>{label}</span>
      </div>
      <div className="adm-dashboard-kpi-value">
        <strong>{valueText}</strong>
        {deltaText ? (
          <span className="adm-dashboard-delta" data-direction={deltaDir || 'same'} title={deltaTitle}>
            {deltaText}
          </span>
        ) : null}
      </div>
      <p className="adm-dashboard-kpi-sub">{foot}</p>
    </section>
  );
}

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

export function OverviewSection({
  range,
  source,
  onNavigate,
}: {
  range: AdminRangeKey;
  source: string;
  onNavigate: (section: AdminSectionKey) => void;
}) {
  const [includeTests, setIncludeTests] = useState(false);
  const [onlyWithChart, setOnlyWithChart] = useState(true);
  const [moneyChartMode, setMoneyChartMode] = useState<'events' | 'revenue'>('events');

  const { data, error, busy, reload } = useLoad(
    () => admin2.overview(range, RETENTION_DAYS, { includeTests, onlyWithChart }),
    [range, source, includeTests, onlyWithChart],
  );

  if (!data && busy) return <Loading text="Собираем аналитику NEBO…" />;
  if (!data) return <ErrorBox error={error} onRetry={reload} />;

  const m = data.metrics;
  const p = data.previous;
  const end = new Date(data.range.end);
  const clock = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Moscow',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const partial = Number.isFinite(+end) && clock.format(end) !== '00:00:00';

  const lines = audiencePoints(data.series).map((pt, i) =>
    partial && i === data.series.length - 1 ? { ...pt, incomplete: true } : pt,
  );
  const actionBars = onboardingPaymentBuckets(data.series, partial);
  const revenuePoints = data.series.map((row, i) => ({
    key: row.day,
    start: row.day,
    end: row.day,
    values: [row.revenueRub],
    incomplete: partial && i === data.series.length - 1,
  }));

  const revDelta = calcDelta(m.revenueRub, p.revenueRub);
  const activeDelta = calcDelta(m.active, p.active);
  const newChartCount = m.newWithChart ?? m.activation.activated;
  const prevChartCount = p.newWithChart ?? p.activation.activated;
  const newDelta = calcDelta(newChartCount, prevChartCount);
  const payConvPct = m.paywallViewers > 0 ? Math.round((m.buyers * 1000) / m.paywallViewers) / 10 : null;
  const stickiness = data.audience.mau > 0 ? Math.round((data.audience.dau * 100) / data.audience.mau) : 0;

  const healthRate = m.appHealth?.okRatePct ?? null;
  const healthColor = healthRate == null ? 'blue' : healthRate >= 98.5 ? 'green' : healthRate >= 95 ? 'amber' : 'red';

  const funnelSteps = (data.funnel && data.funnel.length > 0
    ? data.funnel.filter((s) => ['launched', 'chart', 'registered', 'paywall', 'checkout', 'paid'].includes(s.key))
    : [
        { key: 'paywall', label: 'Открыли Premium', count: m.paywallViewers },
        { key: 'checkout', label: 'Начали оплату', count: m.checkoutStarted },
        { key: 'paid', label: 'Оплатили в RuStore', count: m.buyers },
      ]);

  const cleanSources = m.sources.filter((s) => !/тестовая сборка/i.test(s.label));
  const importantAlerts = data.hints.filter((h) => h.tone === 'bad' || h.tone === 'warn');

  return (
    <div className="adm-stack adm-dashboard" aria-busy={busy}>
      {Boolean(error) && <ErrorBox error={error} onRetry={reload} />}

      <section className="adm-dashboard-heading">
        <div>
          <p className="adm-dashboard-kicker">NEBO · ОБЗОР БИЗНЕСА</p>
          <h2>Пульс приложения</h2>
          <p>{data.range.label} · московское время{partial ? ' · текущий день ещё идёт' : ''}</p>
        </div>
        <div className="adm-dashboard-heading-actions">
          <button
            type="button"
            className="adm-toggle-pill"
            aria-pressed={!includeTests}
            onClick={() => setIncludeTests((v) => !v)}
            title="Исключать аккаунты админов и тестовые сборки из всех цифр"
          >
            {includeTests ? 'Показаны все (с тестами)' : 'Без админов и тестов'}
          </button>
        </div>
      </section>

      {importantAlerts.length > 0 ? (
        <div className="adm-alert-banner" role="region" aria-label="Требует внимания">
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

      <div className="adm-dashboard-kpis--5">
        <KpiCard
          label="Выручка RuStore"
          valueText={rub(m.revenueRub)}
          deltaText={revDelta.text}
          deltaDir={revDelta.dir}
          deltaTitle={`Прошлый период: ${rub(p.revenueRub)}`}
          foot={`Оплат: ${fmt(m.payments)} (нов. ${fmt(m.firstPayments)}, продл. ${fmt(m.renewals)}) · Premium сейчас: ${fmt(m.premiumActive)}${m.stars.payments ? ` · Stars: ${fmt(m.stars.amount)}` : ''}`}
          icon={CircleDollarSign}
          color="green"
          onClick={() => onNavigate('money')}
        />
        <KpiCard
          label="Активные люди"
          valueText={fmt(m.active)}
          deltaText={activeDelta.text}
          deltaDir={activeDelta.dir}
          deltaTitle={`Прошлый период: ${fmt(p.active)}`}
          foot={`Сегодня ${fmt(data.audience.dau)} · 7д ${fmt(data.audience.wau)} · 30д ${fmt(data.audience.mau)} · DAU/MAU ${stickiness}%`}
          icon={Activity}
          color="blue"
          onClick={() => onNavigate('people')}
        />
        <KpiCard
          label="Новые с картой"
          valueText={fmt(newChartCount)}
          deltaText={newDelta.text}
          deltaDir={newDelta.dir}
          deltaTitle={`Прошлый период: ${fmt(prevChartCount)}`}
          foot={`Всего новых аккаунтов: ${fmt(m.firstLaunches)} (в т.ч. гости) · Регистраций: ${fmt(m.registrations)}`}
          icon={UserPlus}
          color="purple"
          onClick={() => onNavigate('journey')}
        />
        <KpiCard
          label="Оплаты и конверсия"
          valueText={payConvPct != null ? `${payConvPct}%` : fmt(m.buyers)}
          foot={`Из ${fmt(m.paywallViewers)} видевших Premium оплатили ${fmt(m.buyers)} · Триалов: ${fmt(m.trials)} · Отмен: ${fmt(m.cancellations)}`}
          icon={CreditCard}
          color="mint"
          onClick={() => onNavigate('money')}
        />
        <KpiCard
          label="Здоровье приложения"
          valueText={healthRate != null ? `${healthRate}%` : '–'}
          foot={
            m.appHealth && m.appHealth.totalRequests > 0
              ? `Реальных сбоев: ${fmt(m.appHealth.failedRequests)} из ${fmt(m.appHealth.totalRequests)} · Ошибок сервера/ИИ: ${fmt(m.errors)}`
              : `Ошибок сервера/ИИ за период: ${fmt(m.errors)}`
          }
          icon={ShieldCheck}
          color={healthColor}
          onClick={() => onNavigate('quality')}
        />
      </div>

      <div className="adm-dashboard-chart-grid">
        <Card className="adm-dashboard-chart-card" title="Аудитория по дням" hint="Уникальные активные и новые аккаунты (включая новый Android)">
          <DashboardPlot points={lines} series={AUDIENCE_LINES} title="Аудитория по дням" units="Люди" variant="line" />
        </Card>
        <Card
          className="adm-dashboard-chart-card"
          title={moneyChartMode === 'revenue' ? 'Выручка по дням' : 'Регистрации и оплаты'}
          hint={moneyChartMode === 'revenue' ? 'Подтверждённые оплаты RuStore в рублях' : 'Новые регистрации и подтверждённые оплаты RuStore'}
          action={
            <div className="adm-segmented" role="group" aria-label="Режим графика денег">
              <button type="button" aria-pressed={moneyChartMode === 'events'} onClick={() => setMoneyChartMode('events')}>Штуки</button>
              <button type="button" aria-pressed={moneyChartMode === 'revenue'} onClick={() => setMoneyChartMode('revenue')}>Рубли</button>
            </div>
          }
        >
          {moneyChartMode === 'revenue' ? (
            <DashboardPlot points={revenuePoints} series={REVENUE_BARS} title="Выручка по дням" units="Рубли" variant="columns" />
          ) : (
            <DashboardPlot points={actionBars} series={ACTION_BARS} title="Регистрации и оплаты" units="События" variant="columns" />
          )}
        </Card>
      </div>

      <Card
        title="Воронка: от запуска до оплаты"
        hint="Единая воронка по всем версиям приложения (включая новый Android). Показана доля от базы и переход с прошлого шага."
        action={<button type="button" className="adm-link" onClick={() => onNavigate('journey')}>Подробно в «Путь и воронки»</button>}
      >
        <Funnel steps={funnelSteps} denominator={funnelSteps[0]?.count} sequential />
        {m.checkoutFailedAccounts || m.checkoutCancelledAccounts ? (
          <p className="adm-muted">
            На этапе оплаты RuStore: ошибка у {fmt(m.checkoutFailedAccounts || 0)}, отмена у {fmt(m.checkoutCancelledAccounts || 0)} чел.
          </p>
        ) : null}
      </Card>

      <Card
        title="Удержание по когортам"
        hint="Какая доля людей возвращается в приложение через 1, 3, 7, 14 и 30 дней после прихода. Чем темнее ячейка - тем лучше удержание."
        action={
          <div className="adm-segmented" role="group" aria-label="Фильтр удержания">
            <button type="button" aria-pressed={onlyWithChart} onClick={() => setOnlyWithChart(true)}>Только с картой</button>
            <button type="button" aria-pressed={!onlyWithChart} onClick={() => setOnlyWithChart(false)}>Все (с гостями)</button>
          </div>
        }
      >
        <CohortRetentionMatrix summary={data.retention} cohorts={data.cohorts || []} />
      </Card>

      <div className="adm-grid-2">
        <Card title="Откуда приходят новые люди" hint="Источники и каналы новых аккаунтов (без тестовых сборок)">
          <BarList items={cleanSources} empty="Нет новых аккаунтов за выбранный период." />
          {data.observed?.status === 'ready' && data.observed.visits > 0 ? (
            <p className="adm-muted">
              Открытий Android за период: <strong>{fmt(data.observed.visits)}</strong> · Первых визитов: <strong>{fmt(data.observed.firstObservedAccounts)}</strong>
            </p>
          ) : null}
        </Card>
        <Card
          title="Версии Android у активных людей"
          hint="Последние 30 дней · объединены старые и новые версии"
          action={<button type="button" className="adm-link" onClick={() => onNavigate('quality')}>Ошибки и версии</button>}
        >
          <BarList
            items={data.versions.versions.map((v) => ({
              ...v,
              note: v.label === data.versions.latest ? 'актуальная' : undefined,
            }))}
            empty="Пока нет данных о версиях."
          />
          {data.versions.outdated > 0 ? (
            <p className="adm-muted">
              На старых версиях: <strong>{fmt(data.versions.outdated)}</strong> из {fmt(data.versions.people)} чел. ({share(data.versions.outdated, data.versions.people)})
            </p>
          ) : null}
        </Card>
      </div>

      {!importantAlerts.length && data.hints.length > 0 ? (
        <Card title="Хорошие новости за период">
          <ul className="adm-hints">
            {data.hints.map((hint) => (
              <li key={hint.title} data-tone={hint.tone}>
                <Tone tone={hint.tone}>Хорошо</Tone>
                <div>
                  <strong>{hint.title}</strong>
                  <p>{hint.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </div>
  );
}
