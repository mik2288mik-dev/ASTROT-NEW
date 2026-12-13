import type { HomeCard, HomeCardInternalTarget } from './homeCards';

function banner(target: HomeCardInternalTarget, title: string, caption: string, image: string, order: number, rotationDays: number): HomeCard {
  return {
    schemaVersion: 1, title, caption, imageUrl: '/assets/forecast-covers/' + image + '.webp',
    layout: 'banner', tone: 'sky', action: { kind: 'internal', target },
    audience: 'all', order, rotationDays, startsAt: null, endsAt: null,
  };
}

export const homeBannerPresets = [
  {
    ...banner('year2027', 'Что ждёт тебя в 2027 году?', 'Узнать важные даты', 'banners/year-2027', 1, 3),
    badge: 'По твоей натальной карте',
  },
  banner('week', 'Как пройдёт неделя', 'Посмотреть по сферам', 'fc-winter-aurora', 2, 2),
  banner('month', 'Важные даты месяца', 'Открыть календарь', 'fc-winter-telescope', 3, 2),
  banner('compatibility', 'Что вас сближает', 'Сравнить две карты', 'fc-winter-pair', 4, 3),
];
