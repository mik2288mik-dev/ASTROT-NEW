import { useEffect, type CSSProperties } from 'react';

const assets = '/assets/brand/google-sign-in/';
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
  font: '500 14px/20px "Google Sans", Roboto, Arial, sans-serif',
};

export function GoogleSignInButton({ label, onClick, disabled, busy }: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  busy?: boolean;
}) {
  useEffect(() => {
    if (document.getElementById('nebo-google-sign-in-font')) return;
    const link = document.createElement('link');
    link.id = 'nebo-google-sign-in-font';
    link.rel = 'stylesheet';
    link.href = assets + 'font.css';
    document.head.appendChild(link);
  }, []);

  return (
    <button
      type="button"
      style={{ ...style, cursor: disabled ? 'default' : 'pointer' }}
      aria-busy={busy || undefined}
      disabled={disabled}
      onClick={onClick}
    >
      <img src={assets + 'google-g.png'} alt="" width={18} height={18} draggable={false} style={{ objectFit: 'contain' }} />
      <span>{label}</span>
    </button>
  );
}
