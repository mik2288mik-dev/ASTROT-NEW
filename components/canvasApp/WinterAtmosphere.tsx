import React from 'react';

/**
 * Subtle, Apple/Antigravity-inspired seasonal winter atmosphere for NEBO:
 * - Translucent crystalline frost patterns tucked gently in the viewport corners
 * - Slow, weightless GPU-accelerated snowflakes (disabled under prefers-reduced-motion)
 * - Strictly pointer-events: none so it never interferes with taps, swipes, or card dragging
 */

const FLAKES: ReadonlyArray<{
  left: number;
  size: number;
  dur: number;
  delay: number;
  opacity: number;
  drift: number;
}> = [
  { left: 6, size: 4, dur: 14, delay: -2, opacity: 0.55, drift: 14 },
  { left: 14, size: 3, dur: 18, delay: -9, opacity: 0.4, drift: -12 },
  { left: 22, size: 5, dur: 16, delay: -5, opacity: 0.5, drift: 18 },
  { left: 31, size: 2.5, dur: 20, delay: -14, opacity: 0.35, drift: -10 },
  { left: 40, size: 4.5, dur: 15, delay: -7, opacity: 0.48, drift: 15 },
  { left: 49, size: 3, dur: 19, delay: -11, opacity: 0.38, drift: -16 },
  { left: 57, size: 5, dur: 17, delay: -3, opacity: 0.52, drift: 12 },
  { left: 66, size: 2.5, dur: 21, delay: -16, opacity: 0.36, drift: -14 },
  { left: 74, size: 4, dur: 15.5, delay: -8, opacity: 0.46, drift: 16 },
  { left: 82, size: 3.5, dur: 18.5, delay: -12, opacity: 0.42, drift: -11 },
  { left: 90, size: 4.5, dur: 14.5, delay: -4, opacity: 0.5, drift: 10 },
  { left: 95, size: 3, dur: 19.5, delay: -15, opacity: 0.38, drift: -13 },
  { left: 26, size: 3.5, dur: 22, delay: -1, opacity: 0.34, drift: 11 },
  { left: 62, size: 4, dur: 16.5, delay: -10, opacity: 0.44, drift: -15 },
];

export function isWinterSeason(now: Date = new Date()): boolean {
  const m = now.getMonth(); // 0 = Jan, 11 = Dec
  return m === 11 || m === 0;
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

      {/* Top icy crystal frost corners (Antigravity-inspired delicate frost) */}
      <svg
        viewBox="0 0 180 120"
        style={{ position: 'absolute', left: 0, top: 0, width: 150, height: 100, opacity: 0.58 }}
      >
        <defs>
          <radialGradient id="nbFrostTL" cx="0%" cy="0%" r="92%">
            <stop offset="0%" stopColor="#D7EEFF" stopOpacity="0.52" />
            <stop offset="55%" stopColor="#B8DDFC" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#B8DDFC" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="180" height="120" fill="url(#nbFrostTL)" />
        <g stroke="#E6F4FF" strokeWidth="1" strokeLinecap="round" opacity="0.72" fill="none">
          <path d="M8 8 L46 38 M26 22 L38 14 M26 22 L20 36 M40 33 L50 28" />
          <path d="M18 4 L32 52 M24 26 L12 32 M27 36 L38 42" />
          <path d="M4 26 L56 18 M30 22 L38 10 M42 20 L48 28" />
          <circle cx="58" cy="14" r="1.4" fill="#FFFFFF" stroke="none" />
          <circle cx="14" cy="54" r="1.2" fill="#FFFFFF" stroke="none" />
          <circle cx="44" cy="44" r="1.1" fill="#D7EEFF" stroke="none" />
        </g>
      </svg>

      <svg
        viewBox="0 0 180 120"
        style={{ position: 'absolute', right: 0, top: 0, width: 150, height: 100, opacity: 0.58, transform: 'scaleX(-1)' }}
      >
        <defs>
          <radialGradient id="nbFrostTR" cx="0%" cy="0%" r="92%">
            <stop offset="0%" stopColor="#D7EEFF" stopOpacity="0.52" />
            <stop offset="55%" stopColor="#B8DDFC" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#B8DDFC" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="180" height="120" fill="url(#nbFrostTR)" />
        <g stroke="#E6F4FF" strokeWidth="1" strokeLinecap="round" opacity="0.72" fill="none">
          <path d="M8 8 L46 38 M26 22 L38 14 M26 22 L20 36 M40 33 L50 28" />
          <path d="M18 4 L32 52 M24 26 L12 32 M27 36 L38 42" />
          <path d="M4 26 L56 18 M30 22 L38 10 M42 20 L48 28" />
          <circle cx="58" cy="14" r="1.4" fill="#FFFFFF" stroke="none" />
          <circle cx="14" cy="54" r="1.2" fill="#FFFFFF" stroke="none" />
        </g>
      </svg>

      {/* Bottom subtle frost glaze */}
      <svg
        viewBox="0 0 180 120"
        style={{ position: 'absolute', left: 0, bottom: 0, width: 130, height: 86, opacity: 0.36, transform: 'scaleY(-1)' }}
      >
        <rect width="180" height="120" fill="url(#nbFrostTL)" />
      </svg>
      <svg
        viewBox="0 0 180 120"
        style={{ position: 'absolute', right: 0, bottom: 0, width: 130, height: 86, opacity: 0.36, transform: 'scale(-1, -1)' }}
      >
        <rect width="180" height="120" fill="url(#nbFrostTR)" />
      </svg>

      {/* Soft top edge snow rim */}
      <svg
        viewBox="0 0 400 18"
        preserveAspectRatio="none"
        style={{ position: 'absolute', left: 0, right: 0, top: 0, width: '100%', height: 14, opacity: 0.72 }}
      >
        <path
          d="M0,0 L400,0 L400,7 C376,12 355,4 330,9 C304,14 282,5 256,10 C230,14 205,4 176,9 C148,14 124,5 96,10 C68,14 38,5 0,9 Z"
          fill="rgba(234,245,255,0.78)"
        />
        <path
          d="M0,9 C38,5 68,14 96,10 C124,5 148,14 176,9 C205,4 230,14 256,10 C282,5 304,14 330,9 C355,4 376,12 400,7"
          fill="none"
          stroke="rgba(164,208,248,0.68)"
          strokeWidth="1.2"
        />
      </svg>

      {/* Gentle weightless snowflakes */}
      {FLAKES.map((f, idx) => {
        const st: React.CSSProperties & Record<string, string | number> = {
          position: 'absolute',
          left: `${f.left}%`,
          top: -18,
          width: f.size,
          height: f.size,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,255,255,0.96) 0%, rgba(208,234,255,0.55) 68%, rgba(208,234,255,0) 100%)',
          boxShadow: '0 0 6px rgba(186,224,255,0.55)',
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
