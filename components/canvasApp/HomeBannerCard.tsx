import React from 'react';
import { ChevronRight } from 'lucide-react';
import type { HomeCard } from '../../lib/homeCards';
import { apiUrl } from '../../services/apiClient';
import { withoutLongDash } from '../../lib/voice/punctuation';

const accents = { sky: '#cde5ff', violet: '#e5daff', mint: '#bdffe5', peach: '#ffe2b0', rose: '#ffd7e4' };

export function HomeBannerCard({ card, onClick }: { card: HomeCard; onClick?: () => void }) {
  const annual = card.action.kind === 'internal' && card.action.target === 'year2027';
  const src = card.imageUrl?.startsWith('/') ? apiUrl(card.imageUrl) : card.imageUrl;
  return <button type="button" className="nebo-promo" onClick={onClick} disabled={!onClick}
    style={{ display: 'block', position: 'relative', width: '100%', minHeight: 128, overflow: 'hidden', isolation: 'isolate',
      textAlign: 'left', background: '#0a1534', borderRadius: 24, border: 0, padding: annual ? '13px 18px' : '22px 18px',
      color: '#fff', font: 'inherit', cursor: onClick ? 'pointer' : 'default', boxSizing: 'border-box', opacity: 1 }}>
    {src && <img key={src} src={src} alt="" referrerPolicy="no-referrer" decoding="async" onError={e => { e.currentTarget.hidden = true; }}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: annual ? '85% 50%' : '72% 50%', zIndex: -2 }}/>}
    <span aria-hidden style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, #041030cb, #061638a8 40%, transparent 76%)', zIndex: -1 }}/>
    <span style={{ display: 'block', width: annual ? '61%' : '64%', overflowWrap: 'anywhere', textWrap: 'balance' }}>
      {card.badge && <span style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: annual ? 4 : 8, lineHeight: annual ? 1.2 : undefined, color: accents[card.tone] }}>{withoutLongDash(card.badge)}</span>}
      <strong style={{ display: 'block', fontSize: annual ? 24 : 25, letterSpacing: '-.045em', lineHeight: 1.08, color: '#fff' }}>{withoutLongDash(card.title)}</strong>
      {card.caption && <span style={{ display: 'inline-flex', gap: 2, alignItems: 'center', fontSize: 15, fontWeight: 560, lineHeight: 1.2, marginTop: annual ? 9 : 12, color: accents[card.tone],
        ...(annual && { background: '#fff', color: '#143487', borderRadius: 22, padding: '8px 8px 8px 11px', fontSize: 14, fontWeight: 680 }) }}>
        {withoutLongDash(card.caption)}<ChevronRight size={17} style={{ flexShrink: 0 }} aria-hidden/>
      </span>}
    </span>
  </button>;
}
