import type { ZodiacSign } from './zodiac-utils';
import { ES_PUSH_LINES, ES_RETURN_PUSHES, RU_PUSH_LINES, RU_RETURN_PUSHES } from './nativePushLines';

export type PushRoute = 'today' | 'natal' | 'horoscope' | 'compatibility' | 'mood' | 'stories' | 'answer' | 'day-card';
export type PushCopy = { title: string; body: string; route: PushRoute };
export type SkyEventKind = 'full_moon' | 'new_moon' | 'mercury_rx_start' | 'mercury_rx_end';
type Lang = 'ru' | 'en' | 'es';

type SignForms = { pl: string; gen: string; dat: string; season: string };
export const SIGN_FORMS_RU: Record<ZodiacSign, SignForms> = {
  Aries: { pl: 'Овны', gen: 'Овнов', dat: 'Овнам', season: 'Овна' },
  Taurus: { pl: 'Тельцы', gen: 'Тельцов', dat: 'Тельцам', season: 'Тельца' },
  Gemini: { pl: 'Близнецы', gen: 'Близнецов', dat: 'Близнецам', season: 'Близнецов' },
  Cancer: { pl: 'Раки', gen: 'Раков', dat: 'Ракам', season: 'Рака' },
  Leo: { pl: 'Львы', gen: 'Львов', dat: 'Львам', season: 'Льва' },
  Virgo: { pl: 'Девы', gen: 'Дев', dat: 'Девам', season: 'Девы' },
  Libra: { pl: 'Весы', gen: 'Весов', dat: 'Весам', season: 'Весов' },
  Scorpio: { pl: 'Скорпионы', gen: 'Скорпионов', dat: 'Скорпионам', season: 'Скорпиона' },
  Sagittarius: { pl: 'Стрельцы', gen: 'Стрельцов', dat: 'Стрельцам', season: 'Стрельца' },
  Capricorn: { pl: 'Козероги', gen: 'Козерогов', dat: 'Козерогам', season: 'Козерога' },
  Aquarius: { pl: 'Водолеи', gen: 'Водолеев', dat: 'Водолеям', season: 'Водолея' },
  Pisces: { pl: 'Рыбы', gen: 'Рыб', dat: 'Рыбам', season: 'Рыб' },
};
const SIGN_EN: Record<ZodiacSign, string> = {
  Aries: 'Aries', Taurus: 'Taurus', Gemini: 'Gemini', Cancer: 'Cancer', Leo: 'Leo', Virgo: 'Virgo',
  Libra: 'Libra', Scorpio: 'Scorpio', Sagittarius: 'Sagittarius', Capricorn: 'Capricorn', Aquarius: 'Aquarius', Pisces: 'Pisces',
};
const SIGN_ES: Record<ZodiacSign, string> = {
  Aries: 'Aries', Taurus: 'Tauro', Gemini: 'Géminis', Cancer: 'Cáncer', Leo: 'Leo', Virgo: 'Virgo',
  Libra: 'Libra', Scorpio: 'Escorpio', Sagittarius: 'Sagitario', Capricorn: 'Capricornio', Aquarius: 'Acuario', Pisces: 'Piscis',
};

const SKY = {
  full_moon: ['Сегодня полнолуние', 'Full moon tonight', 'Hoy hay luna llena', 'Look for the Moon low on the horizon after sunset.'],
  new_moon: ['Сегодня новолуние', 'New moon today', 'Hoy hay luna nueva', 'The Moon is hard to see tonight. Look for a thin crescent in the next few evenings.'],
  mercury_rx_start: ['Начался ретроградный Меркурий', 'Mercury retrograde begins', 'Empieza Mercurio retrógrado', 'From Earth, Mercury appears to move backward against the stars.'],
  mercury_rx_end: ['Меркурий вышел из ретрограда', 'Mercury retrograde ends', 'Termina Mercurio retrógrado', 'From Earth, Mercury looks like it is moving forward against the stars again.'],
} as const;

const HOLIDAYS_RU: Record<string, string> = {
  '01-01': 'С Новым годом!',
  '01-07': 'С Рождеством!',
  '02-14': 'С Днём всех влюблённых!',
  '02-23': 'С 23 Февраля!',
  '03-08': 'С 8 Марта!',
  '05-01': 'С Первомаем!',
  '06-12': 'С Днём России!',
  '07-08': 'С Днём семьи, любви и верности!',
  '09-01': 'С первым днём осени!',
  '10-31': 'Сегодня Хэллоуин',
  '11-04': 'С Днём народного единства!',
  '12-31': 'С наступающим Новым годом!',
};

const HOLIDAYS_EN: Record<string, string> = {
  '01-01': 'Happy New Year!',
  '02-14': 'Happy Valentine’s Day!',
  '10-31': 'Happy Halloween!',
  '12-31': 'Happy New Year’s Eve!',
};

const HOLIDAYS_ES: Record<string, string> = {
  '01-01': '¡Feliz Año Nuevo!',
  '02-14': '¡Feliz Día de San Valentín!',
  '10-31': '¡Feliz Halloween!',
  '12-25': '¡Feliz Navidad!',
  '12-31': '¡Feliz Nochevieja!',
};

function rotated<T>(items: readonly T[], ordinal: number): T {
  return items[((ordinal % items.length) + items.length) % items.length];
}

function line(group: keyof typeof RU_PUSH_LINES, ordinal: number): string {
  return rotated(RU_PUSH_LINES[group], ordinal);
}

function lineEs(group: keyof typeof ES_PUSH_LINES, ordinal: number): string {
  return rotated(ES_PUSH_LINES[group], ordinal);
}

export function skyEventCopy(lang: Lang, kind: SkyEventKind, ordinal: number): PushCopy {
  const [ru, en, es, bodyEn] = SKY[kind];
  if (lang === 'es') return { title: es, body: lineEs(kind, ordinal), route: 'today' };
  return { title: lang === 'ru' ? ru : en, body: lang === 'ru' ? line(kind, ordinal) : bodyEn, route: 'today' };
}

export function holidayCopy(lang: Lang, month: number, day: number, weekday: number, ordinal: (group: string) => number): PushCopy | null {
  const date = `${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  if (lang === 'ru' && date === '12-01') {
    return { title: 'С первым днём зимы!', body: line('winter', ordinal('winter')), route: 'today' };
  }
  if (lang === 'ru' && date === '05-09') {
    return { title: 'День Победы', body: 'Мирного неба тебе и твоим близким.', route: 'today' };
  }
  if (lang === 'ru' && date === '04-01') {
    return { title: 'Сегодня первое апреля', body: 'Пусть сегодня получится кого-нибудь рассмешить. Вместе смеяться веселее.', route: 'today' };
  }
  if (lang === 'ru' && day === 13 && weekday === 5) {
    return { title: 'Сегодня пятница, 13-е', body: 'Хорошей пятницы. У неё впереди целых два выходных.', route: 'today' };
  }
  if (lang === 'es') {
    const titleEs = HOLIDAYS_ES[date];
    return titleEs ? { title: titleEs, body: lineEs('holiday', ordinal('holiday')), route: 'today' } : null;
  }
  const title = (lang === 'ru' ? HOLIDAYS_RU : HOLIDAYS_EN)[date];
  return title ? { title, body: lang === 'ru' ? line('holiday', ordinal('holiday')) : 'Hope you have a lovely day.', route: 'today' } : null;
}

export function birthdayCopy(lang: Lang, name: string, ordinal: number): PushCopy {
  const firstName = cleanPushText(name).split(/\s+/)[0]?.slice(0, 32);
  if (lang === 'es') {
    return {
      title: `¡Feliz cumpleaños${firstName ? `, ${firstName}` : ''}!`,
      body: lineEs('birthday', ordinal),
      route: 'today',
    };
  }
  const greeting = lang === 'ru' ? 'С днём рождения' : 'Happy birthday';
  return {
    title: `${greeting}${firstName ? `, ${firstName}` : ''}!`,
    body: lang === 'ru' ? line('birthday', ordinal) : 'Here’s to a year with plenty of days you’ll want to remember.',
    route: 'today',
  };
}

export function seasonCopy(lang: Lang, sign: ZodiacSign): PushCopy {
  if (lang === 'es') {
    return {
      title: `Comienza la temporada de ${SIGN_ES[sign]}`,
      body: 'Entra al horóscopo por signos para ver qué trae este mes para ti.',
      route: 'horoscope',
    };
  }
  return lang === 'ru'
    ? { title: `Начался сезон ${SIGN_FORMS_RU[sign].season}`, body: 'В гороскопе по знакам можно прочитать, что ждёт твой знак в этом месяце.', route: 'horoscope' }
    : { title: `${SIGN_EN[sign]} season is here`, body: 'See what this month looks like for your sign.', route: 'horoscope' };
}

export function moodCopy(lang: Lang, ordinal: number): PushCopy {
  if (lang === 'es') {
    return { title: '¿Cómo estás hoy?', body: lineEs('mood_morning', ordinal), route: 'mood' };
  }
  return lang === 'en'
    ? { title: 'How are you today?', body: 'Add a mood and energy check-in to your week.', route: 'mood' }
    : { title: 'Как ты сегодня?', body: line('mood_morning', ordinal), route: 'mood' };
}

function cleanPushText(value: string): string {
  return String(value || '').replace(/[\s\x00-\x1f\x7f-\x9f]+/g, ' ').trim();
}

function preview(value: string, max: number): string {
  const trimmed = cleanPushText(value);
  if (trimmed.length <= max) return trimmed;
  const boundary = trimmed.lastIndexOf(' ', max - 1);
  return `${trimmed.slice(0, boundary > 0 ? boundary : max - 1).trimEnd()}…`;
}

export function forecastCopy(title: string, text: string): PushCopy | null {
  const headline = preview(title, 70);
  const first = cleanPushText(text).split(/(?<=[.!?…])\s+/u)[0] ?? '';
  const body = preview(first, 155);
  return headline && body ? { title: headline, body, route: 'today' } : null;
}

export function storyCopy(lang: Lang, seriesTitle: string, episodeTitle: string, ordinal: number): PushCopy | null {
  if (!seriesTitle.trim() || !episodeTitle.trim()) return null;
  if (lang === 'es') {
    return {
      title: lineEs('story_chapter', ordinal),
      body: preview(`"${seriesTitle}". ${episodeTitle}`, 155),
      route: 'stories',
    };
  }
  return {
    title: lang === 'ru' ? line('story_chapter', ordinal) : 'One more chapter?',
    body: preview(`«${seriesTitle}». ${episodeTitle}`, 155),
    route: 'stories',
  };
}

export function dailyMorningCopy(lang: Lang, name: string | undefined, ordinal: number): PushCopy {
  if (lang === 'en') {
    return {
      title: 'Your day is ready',
      body: 'Take 30 seconds to check your personal forecast and card of the day.',
      route: 'today',
    };
  }
  if (lang === 'es') {
    const firstName = cleanPushText(name || '').split(/\s+/)[0]?.slice(0, 24);
    const rawTitle = lineEs('daily_morning_titles', ordinal);
    const title = firstName && ordinal % 3 === 0 && !rawTitle.startsWith('¿')
      ? `${firstName}, ${rawTitle.charAt(0).toLowerCase()}${rawTitle.slice(1)}`
      : rawTitle;
    return { title, body: lineEs('daily_morning', ordinal), route: 'today' };
  }
  const firstName = cleanPushText(name || '').split(/\s+/)[0]?.slice(0, 24);
  const rawTitle = line('daily_morning_titles', ordinal);
  const title = firstName && ordinal % 3 === 0 ? `${firstName}, ${rawTitle.charAt(0).toLowerCase()}${rawTitle.slice(1)}` : rawTitle;
  return { title, body: line('daily_morning', ordinal), route: 'today' };
}

export function returnCopy(lang: Lang, day: 2 | 3 | 5 | 7 | 14, ordinal: number): PushCopy {
  const route: PushRoute = day === 7 || day === 5 ? 'day-card' : 'today';
  if (lang === 'ru') {
    const variants: readonly Pick<PushCopy, 'title' | 'body'>[] = RU_RETURN_PUSHES[day] ?? RU_RETURN_PUSHES[3];
    return { ...rotated(variants, ordinal), route };
  }
  if (lang === 'es') {
    const variants: readonly Pick<PushCopy, 'title' | 'body'>[] = ES_RETURN_PUSHES[day] ?? ES_RETURN_PUSHES[3];
    return { ...rotated(variants, ordinal), route };
  }
  return day <= 3
    ? { title: 'Got a minute?', body: 'Your personal forecast and daily card are waiting in NEBO.', route }
    : { title: 'Your card of the day', body: 'Even if it is cloudy out, you might still draw the Sun.', route };
}

export function readyCopy(lang: Lang, route: 'today' | 'natal' | 'answer'): PushCopy | null {
  if (route === 'today') return null;
  if (lang === 'es') {
    if (route === 'answer') {
      return { title: 'Respuesta a tu pregunta sobre la carta', body: 'Puedes seguir leyendo en la misma conversación.', route };
    }
    return { title: 'Tu carta natal ya está lista', body: 'Mira dónde estaban los planetas en el momento en que naciste.', route };
  }
  if (route === 'answer') return lang === 'ru'
    ? { title: 'Ответ на твой вопрос о карте', body: 'Можно продолжить там, где ты задал вопрос.', route }
    : { title: 'An answer to your chart question', body: 'Read the reply in the same conversation.', route };
  return lang === 'ru'
    ? { title: 'Твоя натальная карта готова', body: 'На ней видно, где были планеты в момент твоего рождения.', route }
    : { title: 'Your birth chart is ready', body: 'See where the planets were when you were born.', route };
}
