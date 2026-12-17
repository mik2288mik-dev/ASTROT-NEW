import React, { useEffect, useRef, useState } from 'react';
import { fmt, share } from './ui';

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

/** Horizontal composition. Independent stages cannot prove ordered conversion or loss. */
export function Funnel({ steps, denominator, unit='Аккаунтов' }: {unit?:string; steps: Array<{ key: string; label: string; hint?: string; count: number; eligible?: number }>; denominator?: number }) {
  const [table,setTable] = useState(false);
  if (!steps.length || !steps.some(step => step.count > 0)) return <p className="adm-muted">За этот период событий нет.</p>;
  const max = Math.max(1,...steps.map(step=>step.count));
  const ratio = (step: typeof steps[number]) => step.eligible === 0 ? 'ещё нет закрытых суток' : share(step.count,step.eligible ?? denominator ?? 0);
  return <div className="adm-chart">
    <div className="adm-chips" role="group" aria-label="Вид распределения">
      <button type="button" aria-pressed={!table} onClick={()=>setTable(false)}>Горизонтальные полосы</button>
      <button type="button" aria-pressed={table} onClick={()=>setTable(true)}>Таблица этапов</button>
    </div>
    {table ? <div className="adm-table-wrap"><table className="adm-table">
      <caption className="sr-only">{unit} на каждом этапе</caption>
      <thead><tr><th scope="col">Этап</th><th scope="col" className="num">{unit}</th>{denominator ? <th scope="col" className="num">Доля группы</th> : null}</tr></thead>
      <tbody>{steps.map(step=><tr key={step.key}><th scope="row">{step.label}</th><td className="num">{fmt(step.count)}</td>{denominator ? <td className="num">{ratio(step)}</td> : null}</tr>)}</tbody>
    </table></div> :
      <ol className="adm-funnel">{steps.map(step=><li key={step.key}>
        <div className="adm-funnel-row"><span className="adm-funnel-label">{step.label}{step.hint ? <small>{step.hint}</small> : null}</span>
          <span className="adm-funnel-value"><strong>{fmt(step.count)}</strong>{denominator ? <small>{ratio(step)}</small> : null}</span></div>
        <div className="adm-funnel-track" aria-hidden="true"><span style={{width:step.count ? (Math.max(1,step.count/max*100) + '%') : '0%'}} /></div>
      </li>)}</ol>}
  </div>;
}

/** Day-N retention as columns with the share written on each. */
export function RetentionBars({ points }: { points: Array<{ day: number; cohort: number; returned: number }> }) {
  if (!points.some((p) => p.cohort > 0)) return <p className="adm-muted">Пока мало людей, чтобы посчитать удержание.</p>;
  return (
    <div className="adm-retention">
      {points.map((p) => {
        const value = p.cohort > 0 ? p.returned / p.cohort : 0;
        return (
          <div key={p.day} className="adm-retention-col" title={`${p.returned} из ${p.cohort}`}>
            <strong>{p.cohort > 0 ? share(p.returned, p.cohort) : '–'}</strong>
            <div className="adm-retention-track"><span style={{ height: `${Math.max(2, value * 100)}%` }} /></div>
            <span>день {p.day}</span>
            <small>{p.returned} из {p.cohort}</small>
          </div>
        );
      })}
    </div>
  );
}
