import React, { useEffect, useState } from 'react';
import { ChevronRight, X } from 'lucide-react';
import type { HomeCard } from '../../lib/homeCards';
import { apiUrl } from '../../services/apiClient';
import { withoutLongDash } from '../../lib/voice/punctuation';

const accents = { sky: '#cde5ff', violet: '#e5daff', mint: '#bdffe5', peach: '#ffe2b0', rose: '#ffd7e4' };

const BANNER_TICKERS_RU: Record<string, readonly string[]> = {
  year2027: [
    '12 месяцев · любовь · деньги · даты',
    'Когда действовать, а когда подождать',
    'Главные повороты по твоей карте',
  ],
  astrologer: [
    'Помнит твою карту · тянет Таро в чате',
    'Отвечает сразу и по-человечески',
    'Разберёт любой день, спор или выбор',
  ],
  compatibility: [
    'Пара · друзья · родные · коллеги',
    'Где вы на одной волне, а где искрит',
    'Сравним любые две карты без догадок',
  ],
  natal: [
    'Характер · деньги · любовь · призвание',
    'Все 12 глав про тебя простым языком',
    'Почему ты так чувствуешь и действуешь',
  ],
  month: [
    'Зелёные и красные даты твоего месяца',
    'Понятное объяснение каждого дня',
    'Знай заранее, когда лучше действовать',
  ],
  poster: [
    '4 стиля · на экран телефона или в рамку',
    'Точная карта неба в минуту рождения',
    'Готово в высоком качестве за минуту',
  ],
  tarot: [
    'Да или Нет · Любовь · Выбор · 3 карты',
    'Честная колода Уэйта-Смита (78 карт)',
    'Разбор каждой карты живым языком',
  ],
};

const BANNER_TICKERS_EN: Record<string, readonly string[]> = {
  year2027: [
    '12 months · love · money · key dates',
    'When to act and when to pause',
    'Major turning points from your chart',
  ],
  astrologer: [
    'Knows your chart · draws Tarot in chat',
    'Clear, human answers right away',
    'Unpack any day, conflict, or choice',
  ],
  compatibility: [
    'Love · friends · family · work',
    'Where you click and where sparks fly',
    'Compare any two birth charts clearly',
  ],
  natal: [
    'Character · money · love · calling',
    'All 12 chapters in plain language',
    'Why you feel and act the way you do',
  ],
  month: [
    'Green and red dates across your month',
    'Clear guidance for every single day',
    'Know in advance when timing is best',
  ],
  poster: [
    '4 styles · wallpaper or framed print',
    'Exact sky map at your birth minute',
    'High-resolution artwork in seconds',
  ],
  tarot: [
    'Yes or No · Love · Choice · 3 cards',
    'Provably fair 78-card Waite-Smith deck',
    'Personal meaning for every card drawn',
  ],
};

const BANNER_TICKERS_ES: Record<string, readonly string[]> = {
  year2027: [
    '12 meses · amor · dinero · fechas clave',
    'Cuándo actuar y cuándo esperar',
    'Giros principales según tu carta',
  ],
  astrologer: [
    'Recuerda tu carta · tira Tarot en el chat',
    'Respuestas claras y humanas al instante',
    'Analiza cualquier día, duda o decisión',
  ],
  compatibility: [
    'Pareja · amigos · familia · trabajo',
    'Dónde fluyen y dónde surgen chispas',
    'Compara dos cartas sin suposiciones',
  ],
  natal: [
    'Carácter · dinero · amor · vocación',
    'Los 12 capítulos en lenguaje claro',
    'Por qué sientes y actúas así',
  ],
  month: [
    'Días verdes y rojos de todo tu mes',
    'Explicación clara de cada jornada',
    'Sabe de antemano cuándo dar el paso',
  ],
  poster: [
    '4 estilos · fondo o lámina para marco',
    'Mapa exacto del cielo al nacer',
    'Listo en alta calidad en segundos',
  ],
  tarot: [
    'Sí o No · Amor · Elección · 3 cartas',
    'Baraja Waite-Smith (78 cartas) verificable',
    'Lectura clara de cada carta',
  ],
};

export function HomeBannerCard({
  card,
  onClick,
  onDismiss,
  isFree,
  locale = 'ru',
}: {
  card: HomeCard;
  onClick?: () => void;
  onDismiss?: () => void;
  isFree?: boolean;
  locale?: 'ru' | 'en' | 'es';
}) {
  const target = card.action.kind === 'internal' ? card.action.target : '';
  const tickerMap = locale === 'es' ? BANNER_TICKERS_ES : locale === 'en' ? BANNER_TICKERS_EN : BANNER_TICKERS_RU;
  const ticker = tickerMap[target] || null;
  const dismissLabel = locale === 'es' ? 'Ocultar banner' : locale === 'en' ? 'Hide banner' : 'Скрыть баннер';
  const isPromo = Boolean(ticker);
  const [tick, setTick] = useState(0);
  const isBundledLocal = Boolean(card.imageUrl?.startsWith('/assets/home-banners/'));
  const src = card.imageUrl?.startsWith('/') && !isBundledLocal ? apiUrl(card.imageUrl) : card.imageUrl;

  useEffect(() => {
    setTick(0);
    if (!ticker || ticker.length <= 1) return;
    const id = window.setInterval(() => {
      setTick((n) => (n + 1) % ticker.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, [target, ticker]);

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <button
        type="button"
        className="nebo-promo"
        onClick={onClick}
        disabled={!onClick}
        style={{
          display: 'block',
          position: 'relative',
          width: '100%',
          height: isPromo ? 174 : undefined,
          minHeight: isPromo ? 174 : 128,
          overflow: 'hidden',
          isolation: 'isolate',
          textAlign: 'left',
          background: '#0a1534',
          borderRadius: 24,
          border: 0,
          padding: isPromo ? '14px 18px 14px' : '22px 18px',
          color: '#fff',
          font: 'inherit',
          cursor: onClick ? 'pointer' : 'default',
          boxSizing: 'border-box',
          opacity: 1,
          boxShadow: isPromo ? '0 14px 28px -18px rgba(15,24,84,.55)' : undefined,
        }}
      >
        {src && (
          <img
            key={src}
            src={src}
            alt=""
            referrerPolicy="no-referrer"
            decoding="async"
            onError={(e) => { e.currentTarget.hidden = true; }}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: target === 'year2027' ? '88% 50%' : '82% 50%',
              zIndex: 0,
            }}
          />
        )}
        <span
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            background: isPromo
              ? 'linear-gradient(92deg, rgba(6,12,42,.9) 0%, rgba(12,18,58,.76) 49%, rgba(18,16,64,.14) 76%, transparent 100%)'
              : 'linear-gradient(90deg, #041030cb, #061638a8 40%, transparent 76%)',
            zIndex: 1,
          }}
        />
        <span style={{ position: 'relative', zIndex: 2, display: 'block', width: isPromo ? '64%' : '64%', overflowWrap: 'anywhere', textWrap: 'balance' }}>
          {card.badge && (
            <span
              style={{
                display: 'inline-block',
                fontSize: 11,
                fontWeight: 700,
                marginBottom: isPromo ? 6 : 8,
                lineHeight: 1.2,
                padding: isPromo && isFree ? '3px 8px' : 0,
                borderRadius: isPromo && isFree ? 999 : 0,
                background: isPromo && isFree ? 'rgba(255,226,154,.2)' : 'transparent',
                border: isPromo && isFree ? '1px solid rgba(255,226,154,.45)' : 'none',
                color: isPromo && isFree ? '#FFE7A8' : accents[card.tone],
              }}
            >
              {withoutLongDash(card.badge)}
            </span>
          )}
          <strong style={{ display: 'block', fontSize: isPromo ? 21.5 : 25, letterSpacing: '-.038em', lineHeight: 1.1, color: '#fff' }}>
            {withoutLongDash(card.title)}
          </strong>
          {ticker && (
            <span
              style={{
                display: 'flex',
                alignItems: 'center',
                height: 32,
                overflow: 'hidden',
                marginTop: 5,
              }}
            >
              <span
                key={tick}
                style={{
                  display: 'block',
                  fontSize: 12,
                  fontWeight: 500,
                  lineHeight: 1.3,
                  color: 'rgba(235,240,255,.92)',
                }}
              >
                {ticker[tick]}
              </span>
            </span>
          )}
          {card.caption && (
            <span
              style={{
                display: 'inline-flex',
                gap: 2,
                alignItems: 'center',
                fontSize: 15,
                fontWeight: 560,
                lineHeight: 1.2,
                marginTop: isPromo ? 8 : 12,
                color: accents[card.tone],
                ...(isPromo && {
                  background: '#fff',
                  color: '#143487',
                  borderRadius: 22,
                  padding: '7px 10px 7px 12px',
                  fontSize: 13.5,
                  fontWeight: 700,
                  boxShadow: '0 6px 14px -8px rgba(0,0,0,.45)',
                }),
              }}
            >
              {withoutLongDash(card.caption)}
              <ChevronRight size={16} style={{ flexShrink: 0 }} aria-hidden />
            </span>
          )}
        </span>
      </button>
      {onDismiss && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDismiss();
          }}
          aria-label={dismissLabel}
          title={dismissLabel}
          style={{
            position: 'absolute',
            top: 9,
            right: 9,
            zIndex: 4,
            width: 26,
            height: 26,
            borderRadius: '50%',
            border: '1px solid rgba(255,255,255,.22)',
            background: 'rgba(8,12,34,.45)',
            color: 'rgba(255,255,255,.88)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 0,
            cursor: 'pointer',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
          }}
        >
          <X size={13} strokeWidth={2.4} aria-hidden />
        </button>
      )}
    </div>
  );
}
