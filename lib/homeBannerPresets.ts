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
    imageUrl: '/assets/forecast-covers/banners/year-2027.webp',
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
    freeBadge: 'В Plus · 1-й месяц за 1 ₽',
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
