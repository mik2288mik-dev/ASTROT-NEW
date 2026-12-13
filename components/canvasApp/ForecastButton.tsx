import React from 'react';

export type ForecastTheme = { cta: string; shadow: string; fg: string };

export function ForecastButton({ theme, children, ...attributes }: {
  theme: ForecastTheme;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className="nbCta n29-read" {...attributes}
    style={{ background: theme.cta, backgroundSize: '170% 100%', boxShadow: theme.shadow, color: theme.fg,
      width: '100%', minHeight: 52, borderRadius: 999, padding: '10px 14px', fontSize: 16, fontWeight: 650 }}>
    <span className="button-label">{children}</span>
  </button>;
}
