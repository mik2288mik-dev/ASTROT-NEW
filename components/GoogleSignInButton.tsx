import type { CSSProperties } from 'react';

const style: CSSProperties = {
  boxSizing: 'border-box',
  display: 'flex',
  flex: '0 0 auto',
  width: '100%',
  height: 54,
  justifyContent: 'center',
  alignItems: 'center',
  gap: 10,
  padding: '0 12px',
  border: '1px solid #747775',
  borderRadius: 27,
  background: '#fff',
  color: '#1f1f1f',
  font: '500 15px/20px Roboto, "Segoe UI", Arial, sans-serif',
};

export function GoogleSignInButton({ label, onClick, disabled, busy }: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  busy?: boolean;
}) {
  return (
    <button
      type="button"
      style={{ ...style, cursor: disabled ? 'default' : 'pointer' }}
      aria-busy={busy || undefined}
      disabled={disabled}
      onClick={onClick}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" style={{ flexShrink: 0 }}>
        <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
        <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
        <path fill="#FBBC05" d="M5.27 14.29A7.12 7.12 0 0 1 4.9 12c0-.79.14-1.56.37-2.29V6.62H1.29A11.99 11.99 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.98-3.09z" />
        <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
      </svg>
      <span>{label}</span>
    </button>
  );
}
