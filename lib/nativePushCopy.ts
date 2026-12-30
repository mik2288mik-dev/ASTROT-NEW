import type { ZodiacSign } from './zodiac-utils';
import {
  EN_PUSH_LINES,
  EN_RETURN_PUSHES,
  ES_PUSH_LINES,
  ES_RETURN_PUSHES,
  RU_PUSH_LINES,
  RU_RETURN_PUSHES,
} from './nativePushLines';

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

const SKY_TITLES = {
  full_moon: { ru: 'Сегодня полнолуние', en: 'Full Moon tonight', es: 'Hoy hay luna llena' },
  new_moon: { ru: 'Сегодня новолуние', en: 'New Moon today', es: 'Hoy hay luna nueva' },
  mercury_rx_start: { ru: 'Начался ретроградный Меркурий', en: 'Mercury retrograde begins', es: 'Empieza Mercurio retrógrado' },
  mercury_rx_end: { ru: 'Меркурий вышел из ретрограда', en: 'Mercury retrograde ends', es: 'Termina Mercurio retrógrado' },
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
  '12-25': 'Merry Christmas!',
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

function lineEn(group: keyof typeof EN_PUSH_LINES, ordinal: number): string {
  return rotated(EN_PUSH_LINES[group], ordinal);
}

function lineEs(group: keyof typeof ES_PUSH_LINES, ordinal: number): string {
  return rotated(ES_PUSH_LINES[group], ordinal);
}

export function skyEventCopy(lang: Lang, kind: SkyEventKind, ordinal: number): PushCopy {
  const title = SKY_TITLES[kind][lang];
  const body = lang === 'es'
    ? lineEs(kind, ordinal)
    : lang === 'en'
      ? lineEn(kind, ordinal)
      : line(kind, ordinal);
  return { title, body, route: 'today' };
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
  if (lang === 'en') {
    const titleEn = HOLIDAYS_EN[date];
    return titleEn ? { title: titleEn, body: lineEn('holiday', ordinal('holiday')), route: 'today' } : null;
  }
  const title = HOLIDAYS_RU[date];
  return title ? { title, body: line('holiday', ordinal('holiday')), route: 'today' } : null;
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
  if (lang === 'en') {
    return {
      title: `Happy birthday${firstName ? `, ${firstName}` : ''}!`,
      body: lineEn('birthday', ordinal),
      route: 'today',
    };
  }
  return {
    title: `С днём рождения${firstName ? `, ${firstName}` : ''}!`,
    body: line('birthday', ordinal),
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
    ? { title: `Начался сезон ${SIGN_FORMS_RU[sign].season}`, body: 'В гороскопе по знакам уже можно прочитать, что ждёт твой знак в этом месяце.', route: 'horoscope' }
    : { title: `${SIGN_EN[sign]} season is here`, body: 'Open the zodiac horoscope to see what this month brings for your sign.', route: 'horoscope' };
}

export function moodCopy(lang: Lang, ordinal: number): PushCopy {
  if (lang === 'es') {
    return { title: '¿Cómo estás hoy?', body: lineEs('mood_morning', ordinal), route: 'mood' };
  }
  if (lang === 'en') {
    return { title: 'How are you today?', body: lineEn('mood_morning', ordinal), route: 'mood' };
  }
  return { title: 'Как настрой сегодня?', body: line('mood_morning', ordinal), route: 'mood' };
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
  if (lang === 'en') {
    return {
      title: lineEn('story_chapter', ordinal),
      body: preview(`"${seriesTitle}". ${episodeTitle}`, 155),
      route: 'stories',
    };
  }
  return {
    title: line('story_chapter', ordinal),
    body: preview(`«${seriesTitle}». ${episodeTitle}`, 155),
    route: 'stories',
  };
}

export function dailyMorningCopy(lang: Lang, name: string | undefined, ordinal: number): PushCopy {
  const firstName = cleanPushText(name || '').split(/\s+/)[0]?.slice(0, 24);
  if (lang === 'en') {
    const rawTitle = lineEn('daily_morning_titles', ordinal);
    const title = firstName && ordinal % 3 === 0
      ? `${firstName}, ${rawTitle.charAt(0).toLowerCase()}${rawTitle.slice(1)}`
      : rawTitle;
    return { title, body: lineEn('daily_morning', ordinal), route: 'today' };
  }
  if (lang === 'es') {
    const rawTitle = lineEs('daily_morning_titles', ordinal);
    const title = firstName && ordinal % 3 === 0 && !rawTitle.startsWith('¿')
      ? `${firstName}, ${rawTitle.charAt(0).toLowerCase()}${rawTitle.slice(1)}`
      : rawTitle;
    return { title, body: lineEs('daily_morning', ordinal), route: 'today' };
  }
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
  const variants: readonly Pick<PushCopy, 'title' | 'body'>[] = EN_RETURN_PUSHES[day] ?? EN_RETURN_PUSHES[3];
  return { ...rotated(variants, ordinal), route };
}

export function readyCopy(lang: Lang, route: 'today' | 'natal' | 'answer'): PushCopy | null {
  if (route === 'today') return null;
  if (lang === 'es') {
    if (route === 'answer') {
      return { title: 'Tu astrólogo ya respondió', body: 'Puedes seguir leyendo en la misma conversación.', route };
    }
    return { title: 'Ya tienes tu carta natal', body: 'Entra a ver qué revela el cielo de tu fecha de nacimiento.', route };
  }
  if (route === 'answer') return lang === 'ru'
    ? { title: 'Астролог ответил на твой вопрос', body: 'Можно продолжить разговор с того же места.', route }
    : { title: 'Your astrologer replied', body: 'Pick up the conversation right where you left off.', route };
  return lang === 'ru'
    ? { title: 'Мы разобрали твою натальную карту', body: 'Заходи почитать, что сложилось по дате и месту рождения.', route }
    : { title: 'Your birth chart reading is open', body: 'See what came together for your birth date and place.', route };
}
