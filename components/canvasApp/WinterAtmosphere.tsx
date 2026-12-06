import React from 'react';

/**
 * Artisanal Apple / Antigravity-inspired seasonal winter atmosphere for NEBO:
 * - Delicate feathered ice-crystal frost rime tucked lightly into the screen corners (no harsh strokes)
 * - Soft, weightless GPU-accelerated snowflakes (disabled under prefers-reduced-motion)
 * - Strictly pointer-events: none so taps, swipes, and card dragging are never affected
 * Card & tab-bar snowdrifts ("сугробики") and inner corner frost are styled via .nb-winter-on in CanvasApp.tsx.
 */

const FLAKES: ReadonlyArray<{
  left: number;
  size: number;
  dur: number;
  delay: number;
  opacity: number;
  drift: number;
  blur?: number;
}> = [
  { left: 5, size: 4.5, dur: 15, delay: -2, opacity: 0.62, drift: 16 },
  { left: 13, size: 3, dur: 19, delay: -9, opacity: 0.44, drift: -12 },
  { left: 21, size: 5.5, dur: 16.5, delay: -5, opacity: 0.56, drift: 18, blur: 0.4 },
  { left: 29, size: 2.5, dur: 22, delay: -14, opacity: 0.38, drift: -10 },
  { left: 37, size: 4, dur: 17, delay: -7, opacity: 0.5, drift: 15 },
  { left: 46, size: 3, dur: 20, delay: -11, opacity: 0.42, drift: -14 },
  { left: 54, size: 5, dur: 16, delay: -3, opacity: 0.55, drift: 12, blur: 0.3 },
  { left: 63, size: 2.5, dur: 21.5, delay: -16, opacity: 0.36, drift: -13 },
  { left: 71, size: 4.5, dur: 15.5, delay: -8, opacity: 0.52, drift: 16 },
  { left: 79, size: 3.5, dur: 18.5, delay: -12, opacity: 0.45, drift: -11 },
  { left: 87, size: 5, dur: 14.8, delay: -4, opacity: 0.58, drift: 11, blur: 0.3 },
  { left: 94, size: 3, dur: 19.5, delay: -15, opacity: 0.42, drift: -14 },
  { left: 18, size: 3.5, dur: 23, delay: -1, opacity: 0.35, drift: 11 },
  { left: 59, size: 4, dur: 17.5, delay: -10, opacity: 0.46, drift: -15 },
  { left: 42, size: 2.8, dur: 24, delay: -19, opacity: 0.34, drift: 9 },
  { left: 83, size: 3.2, dur: 20.5, delay: -6, opacity: 0.4, drift: -9 },
];

export function isWinterSeason(now: Date = new Date()): boolean {
  const m = now.getMonth(); // 0 = Jan, 11 = Dec
  return m === 11 || m === 0;
}

/** Delicate feathered frost crystal cluster for a single corner (160x120) */
function CornerFrostSvg({
  idSuffix,
  style,
}: {
  idSuffix: string;
  style: React.CSSProperties;
}) {
  const gradId = `nbIceMist_${idSuffix}`;
  return (
    <svg viewBox="0 0 160 120" style={style}>
      <defs>
        <radialGradient id={gradId} cx="0%" cy="0%" r="88%">
          <stop offset="0%" stopColor="#B8DCFF" stopOpacity="0.46" />
          <stop offset="35%" stopColor="#CEE7FF" stopOpacity="0.22" />
          <stop offset="70%" stopColor="#E4F2FF" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#E4F2FF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="160" height="120" fill={`url(#${gradId})`} />
      {/* Ultra-fine branching ice-fern dendrites like real frosted glass */}
      <g stroke="#9CCAF8" strokeLinecap="round" fill="none">
        <path d="M2 2 Q16 14 34 26 Q48 35 60 40" strokeWidth="0.65" opacity="0.48" />
        <path d="M16 13 Q26 10 34 5 M22 18 Q20 28 16 36 M32 25 Q42 22 49 18 M38 29 Q36 38 32 45 M48 34 Q55 32 61 29" strokeWidth="0.48" opacity="0.4" />
        <path d="M6 0 Q10 18 18 36 Q24 50 28 62" strokeWidth="0.58" opacity="0.44" />
        <path d="M10 16 Q4 24 1 30 M13 24 Q22 28 28 29 M17 34 Q11 42 7 48 M21 44 Q28 48 34 49" strokeWidth="0.44" opacity="0.35" />
        <path d="M0 10 Q22 8 44 12 Q62 15 78 14" strokeWidth="0.55" opacity="0.42" />
        <path d="M22 9 Q28 3 34 1 M34 11 Q42 6 48 3 M46 12 Q52 19 56 24 M60 14 Q67 9 72 6" strokeWidth="0.42" opacity="0.34" />
      </g>
      {/* Crisp frost-sparkle dust fading away from the corner */}
      <g fill="#FFFFFF">
        <circle cx="10" cy="8" r="1.2" opacity="0.72" />
        <circle cx="26" cy="14" r="0.9" opacity="0.6" />
        <circle cx="42" cy="22" r="0.8" opacity="0.5" />
        <circle cx="14" cy="28" r="0.95" opacity="0.58" />
        <circle cx="56" cy="11" r="0.75" opacity="0.45" />
        <circle cx="32" cy="36" r="0.75" opacity="0.42" />
        <circle cx="68" cy="18" r="0.65" opacity="0.34" />
        <circle cx="22" cy="48" r="0.7" opacity="0.38" />
        <circle cx="48" cy="32" r="0.65" opacity="0.32" />
        <circle cx="8" cy="42" r="0.8" opacity="0.46" />
      </g>
    </svg>
  );
}

export default function WinterAtmosphere({ active }: { active: boolean }) {
  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="nb-winter-layer"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9985,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      <style>{`
        @keyframes nbSnowFall {
          0% { transform: translate3d(0, -24px, 0); }
          50% { transform: translate3d(var(--sf-drift, 12px), 52vh, 0); }
          100% { transform: translate3d(0, 106vh, 0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .nb-winter-flake { animation: none !important; opacity: 0 !important; }
        }
      `}</style>

      {/* Delicate frozen-window crystal rime in all 4 viewport corners */}
      <CornerFrostSvg
        idSuffix="tl"
        style={{ position: 'absolute', left: 0, top: 0, width: 132, height: 96, opacity: 0.72 }}
      />
      <CornerFrostSvg
        idSuffix="tr"
        style={{ position: 'absolute', right: 0, top: 0, width: 132, height: 96, opacity: 0.72, transform: 'scaleX(-1)' }}
      />
      <CornerFrostSvg
        idSuffix="bl"
        style={{ position: 'absolute', left: 0, bottom: 0, width: 112, height: 82, opacity: 0.45, transform: 'scaleY(-1)' }}
      />
      <CornerFrostSvg
        idSuffix="br"
        style={{ position: 'absolute', right: 0, bottom: 0, width: 112, height: 82, opacity: 0.45, transform: 'scale(-1, -1)' }}
      />

      {/* Gentle weightless snowflakes */}
      {FLAKES.map((f, idx) => {
        const st: React.CSSProperties & Record<string, string | number> = {
          position: 'absolute',
          left: `${f.left}%`,
          top: -18,
          width: f.size,
          height: f.size,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,255,255,0.98) 0%, rgba(210,234,255,0.62) 64%, rgba(210,234,255,0) 100%)',
          boxShadow: '0 0 6px rgba(176,216,255,0.58)',
          filter: f.blur ? `blur(${f.blur}px)` : undefined,
          opacity: f.opacity,
          animation: `nbSnowFall ${f.dur}s ${f.delay}s linear infinite`,
          willChange: 'transform',
          '--sf-drift': `${f.drift}px`,
        };
        return <span key={idx} className="nb-winter-flake" style={st} />;
      })}
    </div>
  );
}
