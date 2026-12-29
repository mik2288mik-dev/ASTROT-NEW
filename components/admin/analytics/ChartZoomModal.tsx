import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { InteractiveChart, type InteractivePoint } from './InteractiveChart';
import { fmt } from '../ui';

export type ZoomModalSpec = {
  title: string;
  subtitle: string;
  headline: string;
  deltaText?: string | null;
  deltaDir?: 'higher' | 'lower' | 'same';
  unit: string;
  color: string;
  formatValue?: (v: number) => string;
  points: InteractivePoint[];
  initialVariant?: 'area' | 'columns';
  summaryItems: Array<{ label: string; value: string; hint?: string }>;
  actionLabel?: string;
  onAction?: () => void;
};

export function ChartZoomModal({
  spec,
  onClose,
}: {
  spec: ZoomModalSpec | null;
  onClose: () => void;
}) {
  const [variant, setVariant] = useState<'area' | 'columns'>('area');
  const [compare, setCompare] = useState(true);

  useEffect(() => {
    if (!spec) return;
    setVariant(spec.initialVariant || 'area');
    setCompare(true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [spec, onClose]);

  if (!spec) return null;
  const formatVal = spec.formatValue || fmt;
  const hasPrev = spec.points.some((p) => p.prevValue != null);

  return (
    <div className="adm-zoom-backdrop" role="dialog" aria-modal="true" aria-label={spec.title} onClick={onClose}>
      <div className="adm-zoom-modal" onClick={(e) => e.stopPropagation()}>
        <div className="adm-zoom-head">
          <div>
            <p className="adm-dashboard-kicker">ДЕТАЛЬНЫЙ РАЗБОР ГРАФИКА</p>
            <h3>{spec.title}</h3>
            <p className="adm-muted" style={{ margin: '2px 0 0' }}>{spec.subtitle}</p>
          </div>
          <div className="adm-zoom-head-right">
            <div className="adm-zoom-headline">
              <strong>{spec.headline}</strong>
              {spec.deltaText ? (
                <span className="adm-dashboard-delta" data-direction={spec.deltaDir || 'same'}>
                  {spec.deltaText}
                </span>
              ) : null}
            </div>
            <button type="button" className="adm-icon" aria-label="Закрыть" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="adm-zoom-controls">
          <div className="adm-segmented" role="group" aria-label="Вид графика">
            <button type="button" aria-pressed={variant === 'area'} onClick={() => setVariant('area')}>Линия</button>
            <button type="button" aria-pressed={variant === 'columns'} onClick={() => setVariant('columns')}>Столбики</button>
          </div>
          {hasPrev ? (
            <label className="adm-zoom-check">
              <input type="checkbox" checked={compare} onChange={(e) => setCompare(e.target.checked)} />
              <span>Сравнить с прошлым периодом</span>
            </label>
          ) : null}
          {spec.actionLabel && spec.onAction ? (
            <button
              type="button"
              className="adm-btn adm-btn--ghost"
              style={{ marginLeft: 'auto' }}
              onClick={() => {
                spec.onAction!();
                onClose();
              }}
            >
              {spec.actionLabel}
            </button>
          ) : null}
        </div>

        <div className="adm-zoom-chart-box">
          <InteractiveChart
            points={spec.points}
            unit={spec.unit}
            color={spec.color}
            formatValue={formatVal}
            variant={variant}
            showCompare={compare}
            height={300}
          />
        </div>

        {spec.summaryItems.length > 0 ? (
          <div className="adm-zoom-summary">
            {spec.summaryItems.map((item) => (
              <div key={item.label} className="adm-zoom-stat">
                <span>{item.label}</span>
                <strong>{item.value}</strong>
                {item.hint ? <small>{item.hint}</small> : null}
              </div>
            ))}
          </div>
        ) : null}

        {spec.points.length > 0 ? (
          <details className="adm-dashboard-exact">
            <summary>Таблица точных значений по дням ({spec.points.length})</summary>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>День</th>
                    <th className="num">Текущий период</th>
                    {hasPrev ? <th className="num">Прошлый период</th> : null}
                  </tr>
                </thead>
                <tbody>
                  {[...spec.points].reverse().map((p) => (
                    <tr key={p.key}>
                      <td>{p.fullLabel}{p.incomplete ? ' (идёт)' : ''}</td>
                      <td className="num"><strong>{formatVal(p.value)}</strong> {spec.unit}</td>
                      {hasPrev ? <td className="num">{p.prevValue == null ? '–' : `${formatVal(p.prevValue)} ${spec.unit}`}</td> : null}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        ) : null}
      </div>
    </div>
  );
}
