import React, { useEffect } from 'react';
import type { AppPromoPopup as AppPromoPopupData } from '../lib/appPromoPopup';

type Props = {
  popup: AppPromoPopupData | null;
  onAction: (popup: AppPromoPopupData) => void;
  onClose: () => void;
};

/**
 * Standalone floating promotional poster modal (separate from AppEntryAnnouncement).
 * Styled to NEBO iPhone-white / Apple HIG tokens with 44px hit targets and reduced-motion support.
 */
export function AppPromoPopup({ popup, onAction, onClose }: Props) {
  useEffect(() => {
    if (!popup) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [popup, onClose]);

  if (!popup) return null;

  return (
    <div
      className="nebo-promo-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={popup.title || 'Предложение NEBO'}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <style>{`
        .nebo-promo-backdrop {
          position: fixed;
          inset: 0;
          z-index: 9990;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: max(20px, env(safe-area-inset-top)) 18px max(20px, env(safe-area-inset-bottom));
          background: rgba(11, 13, 18, 0.56);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          animation: neboPromoFade 220ms cubic-bezier(.23, 1, .32, 1) both;
          font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", Onest, "Segoe UI", sans-serif;
        }
        .nebo-promo-card {
          position: relative;
          display: flex;
          flex-direction: column;
          width: 100%;
          max-width: 354px;
          max-height: calc(100vh - 40px);
          overflow-y: auto;
          background: #FFFFFF;
          color: #0B0D12;
          border-radius: 26px;
          box-shadow: 0 24px 64px rgba(11, 13, 18, 0.34);
          animation: neboPromoPop 260ms cubic-bezier(.23, 1, .32, 1) both;
        }
        .nebo-promo-close {
          position: absolute;
          top: 10px;
          right: 10px;
          z-index: 2;
          width: 44px;
          height: 44px;
          border: 0;
          background: transparent;
          display: grid;
          place-items: center;
          cursor: pointer;
          padding: 0;
        }
        .nebo-promo-close-pill {
          width: 32px;
          height: 32px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.92);
          color: #0B0D12;
          display: grid;
          place-items: center;
          box-shadow: 0 2px 10px rgba(11, 13, 18, 0.14);
          transition: transform 160ms ease;
        }
        .nebo-promo-close:active .nebo-promo-close-pill {
          transform: scale(.93);
        }
        .nebo-promo-media {
          width: 100%;
          flex-shrink: 0;
          background: #F4F4F6;
          display: block;
          overflow: hidden;
        }
        .nebo-promo-media img {
          display: block;
          width: 100%;
          height: 210px;
          object-fit: cover;
        }
        .nebo-promo-body {
          padding: 20px 20px 18px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .nebo-promo-badge {
          display: inline-flex;
          align-self: flex-start;
          padding: 4px 10px;
          border-radius: 999px;
          background: #F4F4F6;
          color: #0B0D12;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: -0.01em;
        }
        .nebo-promo-title {
          margin: 0;
          font-size: 22px;
          line-height: 1.18;
          font-weight: 800;
          letter-spacing: -0.025em;
          color: #0B0D12;
        }
        .nebo-promo-message {
          margin: 0;
          font-size: 14.5px;
          line-height: 1.45;
          color: #4B5262;
          white-space: pre-line;
        }
        .nebo-promo-actions {
          margin-top: 6px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .nebo-promo-cta {
          width: 100%;
          min-height: 48px;
          border: 0;
          border-radius: 16px;
          background: #0B0D12;
          color: #FFFFFF;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          transition: transform 160ms ease, opacity 160ms ease;
        }
        .nebo-promo-cta:active {
          transform: scale(.97);
          opacity: .92;
        }
        .nebo-promo-dismiss {
          width: 100%;
          min-height: 40px;
          border: 0;
          border-radius: 12px;
          background: transparent;
          color: #6B7280;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }
        @keyframes neboPromoFade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes neboPromoPop {
          from { opacity: 0; transform: scale(.95); }
          to { opacity: 1; transform: scale(1); }
        }
        @media (prefers-reduced-motion: reduce) {
          .nebo-promo-backdrop, .nebo-promo-card { animation: none; }
          .nebo-promo-cta, .nebo-promo-close-pill { transition: none; }
        }
      `}</style>

      <div className="nebo-promo-card">
        <button type="button" className="nebo-promo-close" onClick={onClose} aria-label="Закрыть рекламное окно">
          <span className="nebo-promo-close-pill" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2.5 2.5L11.5 11.5M11.5 2.5L2.5 11.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
            </svg>
          </span>
        </button>

        {popup.imageUrl ? (
          <div className="nebo-promo-media">
            <img src={popup.imageUrl} alt={popup.title || 'Рекламный постер NEBO'} />
          </div>
        ) : null}

        <div className="nebo-promo-body">
          {popup.badge ? <span className="nebo-promo-badge">{popup.badge}</span> : null}
          {popup.title ? <h2 className="nebo-promo-title">{popup.title}</h2> : null}
          {popup.message ? <p className="nebo-promo-message">{popup.message}</p> : null}

          <div className="nebo-promo-actions">
            <button type="button" className="nebo-promo-cta" onClick={() => onAction(popup)}>
              {popup.ctaLabel}
            </button>
            {popup.ctaAction !== 'close' ? (
              <button type="button" className="nebo-promo-dismiss" onClick={onClose}>
                Позже
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
