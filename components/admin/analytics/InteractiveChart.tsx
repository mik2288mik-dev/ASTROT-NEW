import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { fmt } from '../ui';

export type InteractivePoint = {
  key: string;
  label: string;
  fullLabel: string;
  value: number;
  prevValue?: number | null;
  incomplete?: boolean;
};

function niceScale(maxValue: number): { top: number; ticks: number[] } {
  const safe = Math.max(1, maxValue);
  const power = 10 ** Math.floor(Math.log10(Math.max(1, safe / 4)));
  const target = safe / 4;
  const interval = ([1, 2, 2.5, 5, 10].find((m) => power * m >= target) ?? 10) * power;
  const step = Math.max(1, Math.ceil(interval));
  const top = Math.max(step, Math.ceil(safe / step) * step);
  const ticks: number[] = [];
  for (let v = 0; v <= top; v += step) ticks.push(v);
  return { top, ticks };
}

export function Sparkline({
  values,
  color = '#2563eb',
  width = 96,
  height = 30,
}: {
  values: number[];
  color?: string;
  width?: number;
  height?: number;
}) {
  const safe = values.length > 1 ? values : [0, ...(values.length ? values : [0])];
  const pad = 3;
  const max = Math.max(1, ...safe);
  const min = Math.min(0, ...safe);
  const span = Math.max(1, max - min);
  const pts = safe
    .map((v, i) => {
      const x = pad + (i / Math.max(1, safe.length - 1)) * (width - pad * 2);
      const y = height - pad - ((v - min) / span) * (height - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const lastX = width - pad;
  const lastY = height - pad - ((safe[safe.length - 1] - min) / span) * (height - pad * 2);

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="adm-spark" aria-hidden="true">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={pts}
      />
      <circle cx={lastX} cy={lastY} r="2.7" fill={color} />
    </svg>
  );
}

export function InteractiveChart({
  points,
  unit,
  color = '#2563eb',
  formatValue = fmt,
  variant = 'area',
  showCompare = true,
  height = 230,
  onZoom,
  zoomLabel = 'Увеличить',
}: {
  points: InteractivePoint[];
  unit: string;
  color?: string;
  formatValue?: (v: number) => string;
  variant?: 'area' | 'columns';
  showCompare?: boolean;
  height?: number;
  onZoom?: () => void;
  zoomLabel?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(600);
  const [hovered, setHovered] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const gradId = 'adm-g-' + useId().replace(/:/g, '');

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const obs = new ResizeObserver(([entry]) => {
      setWidth(Math.max(260, Math.floor(entry.contentRect.width)));
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const firstKey = points[0]?.key;
  const lastKey = points[points.length - 1]?.key;
  useEffect(() => {
    setHovered(null);
    setSelected(null);
  }, [firstKey, lastKey]);

  const hasPrev = showCompare && points.some((p) => p.prevValue != null);
  const maxVal = useMemo(() => {
    let m = 0;
    for (const p of points) {
      if (p.value > m) m = p.value;
      if (hasPrev && p.prevValue != null && p.prevValue > m) m = p.prevValue;
    }
    return m;
  }, [points, hasPrev]);

  if (!points.length) {
    return <p className="adm-muted">За этот период данных пока нет.</p>;
  }

  const { top, ticks } = niceScale(maxVal);
  const padT = 16;
  const padB = 30;
  const padL = Math.max(38, formatValue(top).length * 7 + 12);
  const padR = 14;
  const plotW = Math.max(120, width - padL - padR);
  const plotH = Math.max(80, height - padT - padB);
  const step = plotW / Math.max(1, points.length);
  const xAt = (i: number) => padL + (i + 0.5) * step;
  const yAt = (v: number) => padT + plotH - (Math.max(0, v) / top) * plotH;

  const activeIdx = hovered ?? selected ?? points.length - 1;
  const activePt = points[Math.min(points.length - 1, Math.max(0, activeIdx))];

  const labelBudget = Math.max(2, Math.floor(plotW / 68));
  const labelIndexes = new Set(
    Array.from({ length: Math.min(labelBudget, points.length) }, (_, idx) =>
      Math.round((idx * (points.length - 1)) / Math.max(1, Math.min(labelBudget, points.length) - 1)),
    ),
  );

  const curLine = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${xAt(i).toFixed(1)},${yAt(p.value).toFixed(1)}`).join(' ');
  const areaPath =
    points.length > 1
      ? `${curLine} L${xAt(points.length - 1).toFixed(1)},${(padT + plotH).toFixed(1)} L${xAt(0).toFixed(1)},${(padT + plotH).toFixed(1)} Z`
      : '';
  const prevLine = hasPrev
    ? points
        .map((p, i) => (p.prevValue == null ? '' : `${i === 0 || points[i - 1]?.prevValue == null ? 'M' : 'L'}${xAt(i).toFixed(1)},${yAt(p.prevValue).toFixed(1)}`))
        .filter(Boolean)
        .join(' ')
    : '';

  const barW = Math.max(4, Math.min(26, step * (hasPrev ? 0.36 : 0.6)));
  const deltaInfo = (() => {
    if (!hasPrev || activePt.prevValue == null) return null;
    const diff = activePt.value - activePt.prevValue;
    if (diff === 0) return { text: '0%', dir: 'same' as const };
    const dir = diff > 0 ? ('higher' as const) : ('lower' as const);
    if (activePt.prevValue > 0) {
      const pct = Math.round((diff * 100) / activePt.prevValue);
      if (pct !== 0) return { text: `${pct > 0 ? '+' : ''}${pct}%`, dir };
    }
    return { text: `${diff > 0 ? '+' : ''}${formatValue(diff)}`, dir };
  })();

  const nudge = (delta: number) => {
    setHovered(null);
    const base = selected ?? points.length - 1;
    setSelected(Math.min(points.length - 1, Math.max(0, base + delta)));
  };

  return (
    <div ref={wrapRef} className="adm-ichart">
      <div className="adm-ichart-bar" aria-live="polite">
        <div className="adm-ichart-readout">
          <strong>{activePt.fullLabel}</strong>
          {activePt.incomplete ? <span className="adm-ichart-tag">идёт сейчас</span> : null}
          <span className="adm-ichart-val" style={{ color }}>
            {formatValue(activePt.value)} {unit}
          </span>
          {hasPrev && activePt.prevValue != null ? (
            <span className="adm-ichart-prev">
              прошлый: {formatValue(activePt.prevValue)}
              {deltaInfo ? (
                <em className="adm-dashboard-delta" data-direction={deltaInfo.dir}>
                  {deltaInfo.text}
                </em>
              ) : null}
            </span>
          ) : null}
        </div>
        <div className="adm-ichart-actions">
          {points.length > 1 ? (
            <span className="adm-dashboard-chart-nav">
              <button type="button" aria-label="Предыдущий день" onClick={() => nudge(-1)}>‹</button>
              <button type="button" aria-label="Следующий день" onClick={() => nudge(1)}>›</button>
            </span>
          ) : null}
          {onZoom ? (
            <button type="button" className="adm-zoom-btn" onClick={onZoom} title={zoomLabel}>
              <Maximize2 size={13} aria-hidden="true" />
              <span>{zoomLabel}</span>
            </button>
          ) : null}
        </div>
      </div>

      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="adm-ichart-svg"
        onPointerLeave={() => setHovered(null)}
      >
        <defs>
          <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.22" />
            <stop offset="100%" stopColor={color} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={padL}
              x2={width - padR}
              y1={yAt(t)}
              y2={yAt(t)}
              stroke={t === 0 ? '#cbd5e1' : '#e8eef6'}
              strokeDasharray={t === 0 ? undefined : '3 4'}
            />
            <text x={padL - 8} y={yAt(t) + 4} textAnchor="end" className="adm-dashboard-axis">
              {formatValue(t)}
            </text>
          </g>
        ))}

        {variant === 'area' ? (
          <>
            {areaPath ? <path d={areaPath} fill={`url(#${gradId})`} /> : null}
            {prevLine ? (
              <path d={prevLine} fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 5" strokeLinecap="round" />
            ) : null}
            {points.length > 1 ? (
              <path d={curLine} fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <circle cx={xAt(0)} cy={yAt(points[0].value)} r="5" fill={color} />
            )}
          </>
        ) : (
          points.map((p, i) => {
            const hCur = Math.max(p.value > 0 ? 3 : 0, padT + plotH - yAt(p.value));
            const hPrev = hasPrev && p.prevValue != null ? Math.max(p.prevValue > 0 ? 3 : 0, padT + plotH - yAt(p.prevValue)) : 0;
            const cx = xAt(i);
            return (
              <g key={p.key}>
                {hasPrev && hPrev > 0 ? (
                  <rect
                    x={cx - barW - 1.5}
                    y={padT + plotH - hPrev}
                    width={barW}
                    height={hPrev}
                    rx={Math.min(4, barW / 2)}
                    fill="#cbd5e1"
                  />
                ) : null}
                {hCur > 0 ? (
                  <rect
                    x={hasPrev ? cx + 1.5 : cx - barW / 2}
                    y={padT + plotH - hCur}
                    width={barW}
                    height={hCur}
                    rx={Math.min(4, barW / 2)}
                    fill={color}
                    opacity={p.incomplete ? 0.55 : activeIdx === i ? 1 : 0.86}
                  />
                ) : null}
              </g>
            );
          })
        )}

        {/* Active crosshair */}
        <line
          x1={xAt(activeIdx)}
          x2={xAt(activeIdx)}
          y1={padT}
          y2={padT + plotH}
          stroke="#64748b"
          strokeDasharray="4 4"
          strokeOpacity="0.6"
        />
        {variant === 'area' ? (
          <>
            {hasPrev && activePt.prevValue != null ? (
              <circle cx={xAt(activeIdx)} cy={yAt(activePt.prevValue)} r="4" fill="#94a3b8" stroke="#fff" strokeWidth="2" />
            ) : null}
            <circle cx={xAt(activeIdx)} cy={yAt(activePt.value)} r="5.5" fill={color} stroke="#fff" strokeWidth="2.5" />
          </>
        ) : null}

        {[...labelIndexes].map((i) => (
          <text key={points[i].key} x={xAt(i)} y={height - 8} textAnchor="middle" className="adm-dashboard-axis">
            {points[i].label}
          </text>
        ))}

        {points.map((p, i) => (
          <rect
            key={`hit-${p.key}`}
            x={padL + i * step}
            y={padT}
            width={step}
            height={plotH + 22}
            fill="transparent"
            style={{ cursor: 'pointer' }}
            onPointerMove={() => setHovered(i)}
            onClick={() => setSelected(i)}
          />
        ))}
      </svg>
    </div>
  );
}
