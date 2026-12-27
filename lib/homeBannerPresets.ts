import type { HomeCard, HomeCardInternalTarget } from './homeCards';

type BannerPair = {
  target: HomeCardInternalTarget;
  order: number;
  tone: HomeCard['tone'];
  imageUrl: string;
  title: string;
  freeBadge: string;
  freeCaption: string;
  premiumBadge: string;
  premiumCaption: string;
};

const PAIRS: readonly BannerPair[] = [
  {
    target: 'year2027',
    order: 1,
    tone: 'peach',
    imageUrl: '/assets/home-banners/promo-year2027.webp',
    title: 'Что ждёт тебя в 2027 году?',
    freeBadge: '299 ₽ · или в Plus за 1 ₽',
    freeCaption: 'Узнать важные даты',
    premiumBadge: 'В твоём Premium',
    premiumCaption: 'Открыть 2027 год',
  },
  {
    target: 'astrologer',
    order: 2,
    tone: 'violet',
    imageUrl: '/assets/home-banners/promo-astrologer.webp',
    title: 'Есть вопрос прямо сейчас?',
    freeBadge: 'От 49 ₽ · или 5/день в Plus',
    freeCaption: 'Спросить астролога',
    premiumBadge: '5 вопросов в день · Plus',
    premiumCaption: 'Написать в чат',
  },
  {
    target: 'compatibility',
    order: 3,
    tone: 'sky',
    imageUrl: '/assets/home-banners/promo-compatibility.webp',
    title: 'Как вы ладите друг с другом?',
    freeBadge: '49 ₽ · или в Plus за 1 ₽',
    freeCaption: 'Проверить связь',
    premiumBadge: 'Любые две карты · Plus',
    premiumCaption: 'Сравнить карты',
  },
  {
    target: 'natal',
    order: 4,
    tone: 'sky',
    imageUrl: '/assets/home-banners/promo-natal.webp',
    title: 'Инструкция к тебе самому',
    freeBadge: '99 ₽ навсегда · или Plus 1 ₽',
    freeCaption: 'Открыть карту',
    premiumBadge: 'Все 12 глав · Plus',
    premiumCaption: 'Читать карту',
  },
  {
    target: 'month',
    order: 5,
    tone: 'mint',
    imageUrl: '/assets/home-banners/promo-month.webp',
    title: 'Какие дни на твоей стороне?',
    freeBadge: 'В Premium · 1-й месяц за 1 ₽',
    freeCaption: 'Открыть календарь',
    premiumBadge: 'По твоей натальной карте',
    premiumCaption: 'Смотреть месяц',
  },
  {
    target: 'poster',
    order: 6,
    tone: 'peach',
    imageUrl: '/assets/home-banners/promo-poster.webp',
    title: 'Небо в минуту рождения',
    freeBadge: '49 ₽ за постер · или в Plus',
    freeCaption: 'Создать постер',
    premiumBadge: 'A3 + обои · в Plus',
    premiumCaption: 'Сделать постер',
  },
  {
    target: 'tarot',
    order: 7,
    tone: 'violet',
    imageUrl: '/assets/home-banners/promo-tarot.webp',
    title: 'Вытяни карту на свой вопрос',
    freeBadge: '49 ₽ · 3 расклада или Plus',
    freeCaption: 'Вытянуть карту',
    premiumBadge: '78 карт · без лимитов',
    premiumCaption: 'Открыть Таро',
  },
];

export type HomeBannerLocale = 'ru' | 'en' | 'es';

export function buildLocalizedHomeBannerPresets(
  locale: HomeBannerLocale,
  options?: { isPlayIntl?: boolean; storePrices?: Record<string, string> },
): HomeCard[] {
  const isPlayIntl = Boolean(options?.isPlayIntl);
  if (locale === 'ru' && !isPlayIntl) {
    return homeBannerPresets;
  }

  const sp = options?.storePrices;
  const px = (sku: string, usdFallback: string, rubFallback: string) =>
    isPlayIntl ? (sp?.[sku] || usdFallback) : rubFallback;

  const intro = px('premium_month:intro', '$0.99', '1 ₽');
  const year = px('year_ahead', '$3.99', '299 ₽');
  const q3 = px('questions_3', '$0.99', '49 ₽');
  const pair = px('person_reading', '$0.99', '49 ₽');
  const natal = px('natal_full', '$1.99', '99 ₽');
  const poster = px('poster_sky', '$0.99', '49 ₽');
  const spread = px('spread_3', '$0.99', '49 ₽');

  const localizedPairs: readonly BannerPair[] =
    locale === 'es'
      ? [
          {
            target: 'year2027',
            order: 1,
            tone: 'peach',
            imageUrl: '/assets/home-banners/promo-year2027.webp',
            title: '¿Qué te espera en 2027?',
            freeBadge: `${year} · o en Premium desde ${intro}`,
            freeCaption: 'Ver fechas clave',
            premiumBadge: 'Incluido en Premium',
            premiumCaption: 'Abrir 2027',
          },
          {
            target: 'astrologer',
            order: 2,
            tone: 'violet',
            imageUrl: '/assets/home-banners/promo-astrologer.webp',
            title: '¿Tienes una pregunta ahora?',
            freeBadge: `Desde ${q3} · o 5/día en Premium`,
            freeCaption: 'Preguntar al astrólogo',
            premiumBadge: '5 preguntas al día · Premium',
            premiumCaption: 'Abrir chat',
          },
          {
            target: 'compatibility',
            order: 3,
            tone: 'sky',
            imageUrl: '/assets/home-banners/promo-compatibility.webp',
            title: '¿Cómo encajan sus cartas?',
            freeBadge: `${pair} · o en Premium desde ${intro}`,
            freeCaption: 'Ver compatibilidad',
            premiumBadge: 'Cualquier pareja · Premium',
            premiumCaption: 'Comparar cartas',
          },
          {
            target: 'natal',
            order: 4,
            tone: 'sky',
            imageUrl: '/assets/home-banners/promo-natal.webp',
            title: 'La guía de tu carta natal',
            freeBadge: `${natal} para siempre · o Premium ${intro}`,
            freeCaption: 'Abrir carta natal',
            premiumBadge: 'Los 12 capítulos · Premium',
            premiumCaption: 'Leer carta',
          },
          {
            target: 'month',
            order: 5,
            tone: 'mint',
            imageUrl: '/assets/home-banners/promo-month.webp',
            title: '¿Qué días están a tu favor?',
            freeBadge: `En Premium · 1er mes ${intro}`,
            freeCaption: 'Abrir calendario',
            premiumBadge: 'Según tu carta natal',
            premiumCaption: 'Ver el mes',
          },
          {
            target: 'poster',
            order: 6,
            tone: 'peach',
            imageUrl: '/assets/home-banners/promo-poster.webp',
            title: 'El cielo en tu nacimiento',
            freeBadge: `${poster} · o incluido en Premium`,
            freeCaption: 'Crear póster',
            premiumBadge: 'A3 y fondo · en Premium',
            premiumCaption: 'Crear póster',
          },
          {
            target: 'tarot',
            order: 7,
            tone: 'violet',
            imageUrl: '/assets/home-banners/promo-tarot.webp',
            title: 'Saca una carta para tu duda',
            freeBadge: `${spread} · 3 tiradas o Premium`,
            freeCaption: 'Sacar carta',
            premiumBadge: '78 cartas · sin límites',
            premiumCaption: 'Abrir Tarot',
          },
        ]
      : locale === 'en'
        ? [
            {
              target: 'year2027',
              order: 1,
              tone: 'peach',
              imageUrl: '/assets/home-banners/promo-year2027.webp',
              title: 'What awaits you in 2027?',
              freeBadge: `${year} · or in Premium from ${intro}`,
              freeCaption: 'See key dates',
              premiumBadge: 'Included in Premium',
              premiumCaption: 'Open 2027',
            },
            {
              target: 'astrologer',
              order: 2,
              tone: 'violet',
              imageUrl: '/assets/home-banners/promo-astrologer.webp',
              title: 'Have a question right now?',
              freeBadge: `From ${q3} · or 5/day in Premium`,
              freeCaption: 'Ask the astrologer',
              premiumBadge: '5 questions/day · Premium',
              premiumCaption: 'Open chat',
            },
            {
              target: 'compatibility',
              order: 3,
              tone: 'sky',
              imageUrl: '/assets/home-banners/promo-compatibility.webp',
              title: 'How do your charts match?',
              freeBadge: `${pair} · or in Premium from ${intro}`,
              freeCaption: 'Check match',
              premiumBadge: 'Any two charts · Premium',
              premiumCaption: 'Compare charts',
            },
            {
              target: 'natal',
              order: 4,
              tone: 'sky',
              imageUrl: '/assets/home-banners/promo-natal.webp',
              title: 'Your personal birth chart guide',
              freeBadge: `${natal} forever · or Premium ${intro}`,
              freeCaption: 'Open birth chart',
              premiumBadge: 'All 12 chapters · Premium',
              premiumCaption: 'Read chart',
            },
            {
              target: 'month',
              order: 5,
              tone: 'mint',
              imageUrl: '/assets/home-banners/promo-month.webp',
              title: 'Which days are on your side?',
              freeBadge: `In Premium · 1st month ${intro}`,
              freeCaption: 'Open calendar',
              premiumBadge: 'Based on your birth chart',
              premiumCaption: 'View month',
            },
            {
              target: 'poster',
              order: 6,
              tone: 'peach',
              imageUrl: '/assets/home-banners/promo-poster.webp',
              title: 'The sky at your birth minute',
              freeBadge: `${poster} · or in Premium`,
              freeCaption: 'Create poster',
              premiumBadge: 'Print + wallpaper · Premium',
              premiumCaption: 'Make poster',
            },
            {
              target: 'tarot',
              order: 7,
              tone: 'violet',
              imageUrl: '/assets/home-banners/promo-tarot.webp',
              title: 'Draw a card for your question',
              freeBadge: `${spread} · 3 spreads or Premium`,
              freeCaption: 'Draw a card',
              premiumBadge: '78 cards · full access',
              premiumCaption: 'Open Tarot',
            },
          ]
        : [
            {
              target: 'year2027',
              order: 1,
              tone: 'peach',
              imageUrl: '/assets/home-banners/promo-year2027.webp',
              title: 'Что ждёт тебя в 2027 году?',
              freeBadge: `${year} · или в Premium за ${intro}`,
              freeCaption: 'Узнать важные даты',
              premiumBadge: 'В твоём Premium',
              premiumCaption: 'Открыть 2027 год',
            },
            {
              target: 'astrologer',
              order: 2,
              tone: 'violet',
              imageUrl: '/assets/home-banners/promo-astrologer.webp',
              title: 'Есть вопрос прямо сейчас?',
              freeBadge: `От ${q3} · или 5/день в Premium`,
              freeCaption: 'Спросить астролога',
              premiumBadge: '5 вопросов в день · Premium',
              premiumCaption: 'Написать в чат',
            },
            {
              target: 'compatibility',
              order: 3,
              tone: 'sky',
              imageUrl: '/assets/home-banners/promo-compatibility.webp',
              title: 'Как вы ладите друг с другом?',
              freeBadge: `${pair} · или в Premium за ${intro}`,
              freeCaption: 'Проверить связь',
              premiumBadge: 'Любые две карты · Premium',
              premiumCaption: 'Сравнить карты',
            },
            {
              target: 'natal',
              order: 4,
              tone: 'sky',
              imageUrl: '/assets/home-banners/promo-natal.webp',
              title: 'Инструкция к тебе самому',
              freeBadge: `${natal} навсегда · или Premium ${intro}`,
              freeCaption: 'Открыть карту',
              premiumBadge: 'Все 12 глав · Premium',
              premiumCaption: 'Читать карту',
            },
            {
              target: 'month',
              order: 5,
              tone: 'mint',
              imageUrl: '/assets/home-banners/promo-month.webp',
              title: 'Какие дни на твоей стороне?',
              freeBadge: `В Premium · 1-й месяц за ${intro}`,
              freeCaption: 'Открыть календарь',
              premiumBadge: 'По твоей натальной карте',
              premiumCaption: 'Смотреть месяц',
            },
            {
              target: 'poster',
              order: 6,
              tone: 'peach',
              imageUrl: '/assets/home-banners/promo-poster.webp',
              title: 'Небо в минуту рождения',
              freeBadge: `${poster} за постер · или в Premium`,
              freeCaption: 'Создать постер',
              premiumBadge: 'A3 + обои · в Premium',
              premiumCaption: 'Сделать постер',
            },
            {
              target: 'tarot',
              order: 7,
              tone: 'violet',
              imageUrl: '/assets/home-banners/promo-tarot.webp',
              title: 'Вытяни карту на свой вопрос',
              freeBadge: `${spread} · 3 расклада или Premium`,
              freeCaption: 'Вытянуть карту',
              premiumBadge: '78 карт · без лимитов',
              premiumCaption: 'Открыть Таро',
            },
          ];

  return localizedPairs.flatMap((p) => [
    {
      schemaVersion: 1,
      title: p.title,
      caption: p.freeCaption,
      badge: p.freeBadge,
      imageUrl: p.imageUrl,
      layout: 'banner',
      tone: p.tone,
      action: { kind: 'internal', target: p.target },
      audience: 'free',
      order: p.order,
      rotationDays: 1,
      startsAt: null,
      endsAt: null,
    },
    {
      schemaVersion: 1,
      title: p.title,
      caption: p.premiumCaption,
      badge: p.premiumBadge,
      imageUrl: p.imageUrl,
      layout: 'banner',
      tone: p.tone,
      action: { kind: 'internal', target: p.target },
      audience: 'premium',
      order: p.order,
      rotationDays: 1,
      startsAt: null,
      endsAt: null,
    },
  ]);
}

export const homeBannerPresets: HomeCard[] = PAIRS.flatMap((p) => [
  {
    schemaVersion: 1,
    title: p.title,
    caption: p.freeCaption,
    badge: p.freeBadge,
    imageUrl: p.imageUrl,
    layout: 'banner',
    tone: p.tone,
    action: { kind: 'internal', target: p.target },
    audience: 'free',
    order: p.order,
    rotationDays: 1,
    startsAt: null,
    endsAt: null,
  },
  {
    schemaVersion: 1,
    title: p.title,
    caption: p.premiumCaption,
    badge: p.premiumBadge,
    imageUrl: p.imageUrl,
    layout: 'banner',
    tone: p.tone,
    action: { kind: 'internal', target: p.target },
    audience: 'premium',
    order: p.order,
    rotationDays: 1,
    startsAt: null,
    endsAt: null,
  },
]);
