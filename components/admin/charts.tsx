import React, { useEffect, useRef, useState } from 'react';
import { fmt } from './ui';

/**
 * Charts of the admin. One measure per chart (never two scales), plain words,
 * a tooltip on every bar and a table view for exact numbers.
 */

function niceMax(value: number): number {
  if (value <= 4) return Math.max(1, Math.ceil(value));
  const power = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 2.5, 5, 10].find((m) => m * power >= value / 4)! * power;
  return Math.ceil(value / step) * step;
}

function dayLabel(day: string, withWeekday = false): string {
  const date = new Date(`${day}T12:00:00Z`);
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', ...(withWeekday ? { weekday: 'short' } : {}), timeZone: 'UTC' }).format(date);
}

function useWidth<T extends HTMLElement>(): [React.RefObject<T | null>, number] {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(640);
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver !== 'function') return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(160, Math.round(entry.contentRect.width))));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

/** A column rounded only at its data end; the baseline stays square. */
function roundedTop(x: number, base: number, w: number, h: number): string {
  const r = Math.min(4, w / 2, h);
  return `M${x},${base} V${base - h + r} Q${x},${base - h} ${x + r},${base - h} H${x + w - r} Q${x + w},${base - h} ${x + w},${base - h + r} V${base} Z`;
}

/** Daily columns for one measure, with a tooltip and an optional table. */
export function DailyBars({ points, unit, format = fmt, label, average = false, periodIsPartial = false, initialDisplay }: {
  points: Array<{ day: string; value: number | null }>; unit: string; format?: (v: number) => string; label: string;
  periodIsPartial?: boolean; initialDisplay?: 'line' | 'bars' | 'table';
  /** People per day cannot be summed (the same person comes on many days): show the daily average. */
  average?: boolean;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [display, setDisplay] = useState<'line' | 'bars' | 'table' | null>(initialDisplay ?? null);
  const mode = display ?? (points.length > 30 ? 'line' : 'bars');
  const firstDay = points[0]?.day;
  const lastDay = points.at(-1)?.day;
  useEffect(() => { setHover(null); setSelected(null); }, [firstDay, lastDay]);
  const height = 220;
  const maxData = Math.max(0, ...points.flatMap((p) => p.value == null ? [] : [p.value]));
  const left = Math.min(82, Math.max(34, format(niceMax(maxData)).length * 7 + 10));
  const bottom = 26;
  const top = 12;
  const plotW = width - left - 8;
  const plotH = height - top - bottom;
  const max = niceMax(maxData);
  const step = plotW / Math.max(1, points.length);
  const barW = Math.min(28, step * 0.72);
  const y = (value: number) => top + plotH - (value / max) * plotH;
  const labelEvery = Math.max(1, Math.ceil(points.length / Math.max(2, Math.floor(plotW / 64))));
  const covered = points.filter(p => p.value != null).length;
  const total = points.reduce((sum, p) => sum + (p.value ?? 0), 0);
  const activeIndex = hover ?? selected;
  const active = activeIndex == null ? null : points[activeIndex];
  const xFor = (index: number) => left + (index + 0.5) * step;
  const line = points.map((point, index) => point.value == null ? '' : `${index === 0 || points[index - 1].value == null ? 'M' : 'L'}${xFor(index)},${y(point.value)}`).join(' ');
  if (!points.length || !covered) return <p className="adm-muted">За этот период данных нет.</p>;

  return (
    <div className="adm-chart" ref={ref}>
      <div className="adm-chart-summary">
        <span>{active ? `${dayLabel(active.day, true)}: ` : average ? `Среднее за дни с данными (${covered}): ` : `Всего за дни с данными (${covered}): `}</span>
        <strong>{active ? (active.value == null ? 'Нет данных' : format(active.value)) : format(average ? total / covered : total)}</strong> {active?.value !== null ? <span>{unit}</span> : null}
      </div>
      {periodIsPartial || covered < points.length ? <p className="adm-chart-footnote">{periodIsPartial ? 'Текущий день ещё не закончился. ' : ''}{covered < points.length ? 'Пробелы означают, что источник не прислал данных, а не ноль.' : ''}</p> : null}
      <div className="adm-chips" role="group" aria-label="Вид графика">
        <button type="button" aria-pressed={mode === 'line'} onClick={() => setDisplay('line')}>Линия</button>
        <button type="button" aria-pressed={mode === 'bars'} onClick={() => setDisplay('bars')}>Столбики</button>
        <button type="button" aria-pressed={mode === 'table'} onClick={() => setDisplay('table')}>Таблица</button>
      </div>
      {mode === 'table' ? (
        <div className="adm-table-wrap"><table className="adm-table">
          <caption className="sr-only">{label} по дням</caption><thead><tr><th scope="col">День</th><th scope="col" className="num">{label}</th></tr></thead>
          <tbody>{[...points].reverse().map((p) => <tr key={p.day}><td>{dayLabel(p.day, true)}</td><td className="num">{p.value == null ? 'Нет данных' : format(p.value)}</td></tr>)}</tbody>
        </table></div>
      ) : (
        <svg width={width} height={height} role="img" aria-label={`${label} по дням, ${unit || 'рубли'}`} onMouseLeave={() => setHover(null)}>
          {[0, 0.5, 1].map((part) => (
            <g key={part}>
              <line x1={left} x2={width - 8} y1={y(max * part)} y2={y(max * part)} className={part === 0 ? 'adm-axis' : 'adm-grid'} />
              <text x={left - 8} y={y(max * part) + 4} textAnchor="end" className="adm-tick">{format(max * part)}</text>
            </g>
          ))}
          {mode === 'line' ? <path d={line} fill="none" stroke="#2267a7" strokeWidth="2" /> : null}
          {mode === 'line' && active && activeIndex != null && active.value != null ? <circle cx={xFor(activeIndex)} cy={y(active.value)} r="4" fill="#2267a7" /> : null}
          {points.map((p, i) => {
            const x = left + i * step + (step - barW) / 2;
            const h = p.value == null ? 0 : Math.max(p.value > 0 ? 2 : 0, top + plotH - y(p.value));
            const isolated = points[i-1]?.value == null && points[i+1]?.value == null;
            const displayLabel = i === points.length - 1 || (i % labelEvery === 0 && i < points.length - Math.max(1,Math.floor(labelEvery/2)));
            return (
              <g key={p.day}>
                {mode === 'line' && isolated && p.value != null ? <circle cx={xFor(i)} cy={y(p.value)} r="3" fill="#2267a7" /> : null}
                {mode === 'bars' && p.value != null && p.value > 0 ? (
                  <path className={`adm-bar ${activeIndex === i ? 'is-active' : ''}`} d={roundedTop(x, top + plotH, barW, h)} />
                ) : null}
                {displayLabel
                  ? <text x={x + barW / 2} y={height - 8} textAnchor="middle" className="adm-tick">{dayLabel(p.day)}</text> : null}
                <rect x={left + i * step} y={top} width={step} height={plotH} fill="transparent"
                  onMouseEnter={() => setHover(i)} onClick={() => setSelected(i)} />
              </g>
            );
          })}
        </svg>
      )}
      {mode !== 'table' && points.length > 1 ? <div className="adm-chips" role="group" aria-label="День на графике">
        <button type="button" disabled={selected === 0} onClick={() => setSelected(i => i == null ? points.length-1 : Math.max(0,i-1))}>Предыдущий день</button>
        <button type="button" disabled={selected === points.length-1} onClick={() => setSelected(i => i == null ? 0 : Math.min(points.length-1,i+1))}>Следующий день</button>
        {selected != null && <button type="button" onClick={() => setSelected(null)}>Показать итог</button>}
      </div> : null}
    </div>
  );
}

/** Unified hybrid funnel: step number, bar scaled to true share, count, share of cohort, and step-to-step conversion. */
export function Funnel({
  steps,
  denominator,
  sequential = false,
}: {
  unit?: string;
  sequential?: boolean;
  steps: Array<{ key: string; label: string; hint?: string; count: number; eligible?: number }>;
  denominator?: number;
}) {
  if (!steps.length || !steps.some((step) => step.count > 0)) {
    return <p className="adm-muted">За этот период событий нет.</p>;
  }
  const base = denominator ?? steps[0]?.count ?? Math.max(1, ...steps.map((s) => s.count));
  return (
    <ol className="adm-funnel-v2">
      {steps.map((step, index) => {
        const denom = step.eligible ?? base;
        const pct = denom > 0 ? Math.min(100, Math.round((step.count * 1000) / denom) / 10) : 0;
        const prev = index > 0 ? steps[index - 1] : null;
        const showStepConv = sequential && prev && prev.count > 0 && step.eligible === undefined;
        const stepConvPct = showStepConv ? Math.min(100, Math.round((step.count * 1000) / prev!.count) / 10) : null;
        const dropTone = stepConvPct == null ? undefined : stepConvPct < 30 ? 'high' : stepConvPct < 60 ? 'mid' : undefined;
        const ratioText = step.eligible === 0
          ? 'сутки не закрыты'
          : denom > 0
            ? `${pct % 1 === 0 ? pct.toFixed(0) : pct.toFixed(1)}%`
            : null;
        return (
          <li key={step.key} className="adm-funnel-v2-item">
            <div className="adm-funnel-v2-top">
              <div className="adm-funnel-v2-left">
                <span className="adm-funnel-v2-num">{index + 1}</span>
                <div className="adm-funnel-v2-title">
                  <strong>{step.label}</strong>
                  {step.hint ? <small>{step.hint}</small> : null}
                </div>
              </div>
              <div className="adm-funnel-v2-metrics">
                <span className="adm-funnel-v2-count">{fmt(step.count)}</span>
                {ratioText ? <span className="adm-funnel-v2-share" title="Доля от начальной группы">{ratioText}</span> : null}
                {stepConvPct != null ? (
                  <span className="adm-funnel-v2-conv" data-drop={dropTone} title="Перешли с предыдущего шага">
                    {`с пред. ${stepConvPct % 1 === 0 ? stepConvPct.toFixed(0) : stepConvPct.toFixed(1)}%`}
                  </span>
                ) : null}
              </div>
            </div>
            <div className="adm-funnel-v2-bar" aria-hidden="true">
              <span style={{ width: step.count > 0 ? `${Math.max(1.5, pct)}%` : '0%' }} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** Crisp Day-N retention summary pills (replaces empty tall gray tracks). */
export function RetentionBars({ points }: { points: Array<{ day: number; cohort: number; returned: number }> }) {
  if (!points.some((p) => p.cohort > 0)) return <p className="adm-muted">Пока мало людей, чтобы посчитать удержание.</p>;
  return (
    <div className="adm-cohort-summary">
      {points.map((p) => {
        const pct = p.cohort > 0 ? Math.round((p.returned * 1000) / p.cohort) / 10 : null;
        return (
          <div key={p.day} className="adm-cohort-pill" title={`${p.returned} из ${p.cohort} вернулись на ${p.day}-й день`}>
            <span>День {p.day}</span>
            <strong>{pct == null ? '–' : `${pct % 1 === 0 ? pct.toFixed(0) : pct.toFixed(1)}%`}</strong>
            <small>{p.cohort > 0 ? `${fmt(p.returned)} из ${fmt(p.cohort)}` : 'нет закрытых'}</small>
          </div>
        );
      })}
    </div>
  );
}

const cohortWeekFmt = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', timeZone: 'UTC' });

function heatmapCellStyle(pct: number | null): React.CSSProperties | undefined {
  if (pct == null) return undefined;
  if (pct <= 0) return { background: '#f5f6f8', color: '#8a8f99' };
  const intensity = Math.min(1, pct / 45);
  const alpha = 0.1 + intensity * 0.72;
  const darkText = intensity < 0.58;
  return {
    background: `rgba(42, 120, 214, ${alpha.toFixed(2)})`,
    color: darkText ? '#17365e' : '#ffffff',
  };
}

/** Weekly cohort retention heatmap matrix (Amplitude / Mixpanel standard). */
export function CohortRetentionMatrix({
  summary,
  cohorts,
}: {
  summary: Array<{ day: number; cohort: number; returned: number }>;
  cohorts: Array<{ weekStart: string; cohortSize: number; days: Record<string, { eligible: number; returned: number; pct: number | null }> }>;
}) {
  const days = [1, 3, 7, 14, 30];
  if (!summary.some((p) => p.cohort > 0) && !cohorts.length) {
    return <p className="adm-muted">Пока мало данных для расчёта удержания.</p>;
  }
  return (
    <div>
      <RetentionBars points={summary} />
      {cohorts.length > 0 ? (
        <div className="adm-table-wrap">
          <table className="adm-cohort-table">
            <thead>
              <tr>
                <th>Неделя прихода</th>
                <th>Людей</th>
                {days.map((d) => <th key={d}>День {d}</th>)}
              </tr>
            </thead>
            <tbody>
              {cohorts.map((row) => (
                <tr key={row.weekStart}>
                  <td>с {cohortWeekFmt.format(new Date(`${row.weekStart}T12:00:00Z`))}</td>
                  <td className="adm-cohort-size">{fmt(row.cohortSize)}</td>
                  {days.map((d) => {
                    const cell = row.days[String(d)];
                    if (!cell || cell.eligible === 0 || cell.pct == null) {
                      return <td key={d} className="adm-cohort-empty" title="Этот день ещё не наступил для когорты">–</td>;
                    }
                    return (
                      <td
                        key={d}
                        style={heatmapCellStyle(cell.pct)}
                        title={`Вернулись ${cell.returned} из ${cell.eligible} чел.`}
                      >
                        {cell.pct % 1 === 0 ? `${cell.pct.toFixed(0)}%` : `${cell.pct.toFixed(1)}%`}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
