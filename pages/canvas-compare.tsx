import React, { useEffect, useState } from 'react';
import Head from 'next/head';

const PHONE_W = 393;
const PHONE_H = 873;

type LiveTab = 'home' | 'astro' | 'people' | 'more';
type ViewMode = 'preview' | 'real' | 'offer';
type FeedVariant = 'default' | 'v1' | 'v2' | 'v3';
type HeroVariant = 'default' | 'h1' | 'h2' | 'h3';

const FEED_VARIANTS: Array<{ id: FeedVariant; label: string }> = [
  { id: 'default', label: 'Текущая' },
  { id: 'v1', label: '1 · На всю ширину' },
  { id: 'v2', label: '2 · Журнал' },
  { id: 'v3', label: '3 · Без рамок' },
];

const HERO_VARIANTS: Array<{ id: HeroVariant; label: string }> = [
  { id: 'default', label: 'Текущий' },
  { id: 'h1', label: '1 · Сияющая карта' },
  { id: 'h2', label: '2 · Послание' },
  { id: 'h3', label: '3 · Окно неба' },
];

const LIVE_TABS: Array<{ id: LiveTab; label: string }> = [
  { id: 'home', label: 'Главная' },
  { id: 'astro', label: 'Астрология' },
  { id: 'people', label: 'Совместимость' },
  { id: 'more', label: 'Ещё' },
];

export default function XiaomiDevicePreviewPage() {
  const [mode, setMode] = useState<ViewMode>('preview');
  const [liveTab, setLiveTab] = useState<LiveTab>('home');
  const [previewAcc, setPreviewAcc] = useState<'free' | 'plus'>('free');
  const [feedStyle, setFeedStyle] = useState<FeedVariant>('default');
  const [heroStyle, setHeroStyle] = useState<HeroVariant>('default');
  const [scale, setScale] = useState(0.86);
  const [autoScale, setAutoScale] = useState(true);

  useEffect(() => {
    const compute = () => {
      if (!autoScale) return;
      const availH = Math.max(480, window.innerHeight - 108);
      const availW = Math.max(360, window.innerWidth - 48);
      const next = Math.min(availH / (PHONE_H + 18), availW / (PHONE_W + 18), 1);
      setScale(Math.max(0.58, Math.round(next * 100) / 100));
    };
    compute();
    window.addEventListener('resize', compute);
    return () => window.removeEventListener('resize', compute);
  }, [autoScale]);

  const realQuery = [
    feedStyle !== 'default' ? `feedStyle=${feedStyle}` : '',
    heroStyle !== 'default' ? `heroStyle=${heroStyle}` : '',
  ].filter(Boolean).join('&');
  const liveUrl = mode === 'real'
    ? (realQuery ? `/?${realQuery}` : '/')
    : mode === 'offer'
      ? '/canvas?vr=navN4&homeNov=true&forecastCover=photo&natalStyle=b&layout=f&account=free&nextPage=home&popup=premiumOffer'
      : `/canvas?vr=navN4&homeNov=true&forecastCover=photo&natalStyle=b&layout=f&account=${previewAcc}&nextPage=${liveTab}&feedStyle=${feedStyle}&heroStyle=${heroStyle}`;

  return (
    <>
      <Head>
        <title>NEBO · Xiaomi 11 Lite (393×873)</title>
        <meta name="robots" content="noindex" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Onest:wght@500;600;700&display=swap" />
      </Head>

      <div style={{
        minHeight: '100vh',
        background: '#EEF1F7',
        fontFamily: 'Onest, "Segoe UI", sans-serif',
        color: '#0B0D12',
        padding: '12px 16px 18px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 12,
      }}>
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
        }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: 4,
            borderRadius: 999,
            background: '#FFFFFF',
            boxShadow: '0 2px 10px rgba(15,23,42,.06)',
          }}>
            <button
              type="button"
              onClick={() => setMode('real')}
              style={{
                border: 0,
                borderRadius: 999,
                padding: '6px 12px',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
                background: mode === 'real' ? '#16A34A' : 'transparent',
                color: mode === 'real' ? '#FFFFFF' : '#4B5162',
              }}
            >
              Реальный NEBO (вход)
            </button>
            <button
              type="button"
              onClick={() => setMode('preview')}
              style={{
                border: 0,
                borderRadius: 999,
                padding: '6px 12px',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
                background: mode === 'preview' ? '#151E44' : 'transparent',
                color: mode === 'preview' ? '#FFFFFF' : '#4B5162',
              }}
            >
              Превью (/canvas)
            </button>
            <button
              type="button"
              onClick={() => setMode('offer')}
              style={{
                border: 0,
                borderRadius: 999,
                padding: '6px 12px',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
                background: mode === 'offer' ? '#D97706' : 'transparent',
                color: mode === 'offer' ? '#FFFFFF' : '#4B5162',
              }}
            >
              Оффер 1 ₽
            </button>
          </div>

          {mode === 'preview' && (
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: 4,
              borderRadius: 999,
              background: '#FFFFFF',
              boxShadow: '0 2px 10px rgba(15,23,42,.06)',
            }}>
              <span style={{ fontSize: 11.5, fontWeight: 700, color: '#646A7A', padding: '0 8px' }}>
                Xiaomi 11 Lite · 393×873
              </span>
              {LIVE_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLiveTab(tab.id)}
                  style={{
                    border: 0,
                    borderRadius: 999,
                    padding: '6px 12px',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    background: liveTab === tab.id ? '#151E44' : 'transparent',
                    color: liveTab === tab.id ? '#FFFFFF' : '#4B5162',
                  }}
                >
                  {tab.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPreviewAcc((prev) => (prev === 'free' ? 'plus' : 'free'))}
                style={{
                  border: 0,
                  borderRadius: 999,
                  padding: '6px 11px',
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  background: previewAcc === 'free' ? '#FEF3C7' : '#DCFCE7',
                  color: previewAcc === 'free' ? '#92400E' : '#166534',
                }}
              >
                {previewAcc === 'free' ? 'Free (1 ₽)' : 'Premium'}
              </button>
            </div>
          )}

          {mode !== 'offer' && (
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: 4,
              borderRadius: 999,
              background: '#FFFFFF',
              boxShadow: '0 2px 10px rgba(15,23,42,.06)',
            }}>
              <span style={{ fontSize: 11.5, fontWeight: 700, color: '#646A7A', padding: '0 8px' }}>
                Лента:
              </span>
              {FEED_VARIANTS.map((fv) => (
                <button
                  key={fv.id}
                  type="button"
                  onClick={() => { setFeedStyle(fv.id); if (mode === 'preview') setLiveTab('home'); }}
                  style={{
                    border: 0,
                    borderRadius: 999,
                    padding: '5px 10px',
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    background: feedStyle === fv.id ? '#5B4FE0' : 'transparent',
                    color: feedStyle === fv.id ? '#FFFFFF' : '#4B5162',
                  }}
                >
                  {fv.label}
                </button>
              ))}
            </div>
          )}

          {mode !== 'offer' && (
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: 4,
              borderRadius: 999,
              background: '#FFFFFF',
              boxShadow: '0 2px 10px rgba(15,23,42,.06)',
            }}>
              <span style={{ fontSize: 11.5, fontWeight: 700, color: '#646A7A', padding: '0 8px' }}>
                Гороскоп:
              </span>
              {HERO_VARIANTS.map((hv) => (
                <button
                  key={hv.id}
                  type="button"
                  onClick={() => { setHeroStyle(hv.id); if (mode === 'preview') setLiveTab('home'); }}
                  style={{
                    border: 0,
                    borderRadius: 999,
                    padding: '5px 10px',
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    background: heroStyle === hv.id ? '#151E44' : 'transparent',
                    color: heroStyle === hv.id ? '#FFFFFF' : '#4B5162',
                  }}
                >
                  {hv.label}
                </button>
              ))}
            </div>
          )}

          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: 4,
            borderRadius: 999,
            background: '#FFFFFF',
            boxShadow: '0 2px 10px rgba(15,23,42,.06)',
          }}>
            <button
              type="button"
              onClick={() => setAutoScale(true)}
              style={{
                border: 0,
                borderRadius: 999,
                padding: '5px 10px',
                fontSize: 11.5,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
                background: autoScale ? '#151E44' : 'transparent',
                color: autoScale ? '#FFFFFF' : '#5C6170',
              }}
            >
              Авто ({Math.round(scale * 100)}%)
            </button>
            {[0.75, 0.9, 1].map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => { setAutoScale(false); setScale(z); }}
                style={{
                  border: 0,
                  borderRadius: 999,
                  padding: '5px 9px',
                  fontSize: 11.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  background: !autoScale && Math.abs(scale - z) < 0.01 ? '#151E44' : 'transparent',
                  color: !autoScale && Math.abs(scale - z) < 0.01 ? '#FFFFFF' : '#5C6170',
                }}
              >
                {Math.round(z * 100)}%
              </button>
            ))}
          </div>
        </div>

        <div style={{
          width: Math.round((PHONE_W + 18) * scale),
          height: Math.round((PHONE_H + 18) * scale),
          position: 'relative',
        }}>
          <div style={{
            width: PHONE_W,
            height: PHONE_H,
            padding: 9,
            borderRadius: 44,
            background: '#111827',
            boxShadow: '0 24px 56px rgba(15,23,42,.22)',
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            boxSizing: 'content-box',
          }}>
            <div style={{
              width: PHONE_W,
              height: PHONE_H,
              borderRadius: 36,
              overflow: 'hidden',
              background: '#FFFFFF',
            }}>
              <iframe
                key={liveUrl}
                src={liveUrl}
                title="NEBO live Xiaomi 11 Lite"
                style={{
                  width: PHONE_W,
                  height: PHONE_H,
                  border: 0,
                  display: 'block',
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
