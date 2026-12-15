import { APP_PUSH_BODY_MAX, APP_PUSH_TITLE_MAX, type AppPushRoute } from './appPushLimits';
import { withoutLongDash } from './voice/punctuation';

export interface FeedPushSource {
  id: string;
  category: string;
  title: string;
  body: string;
  pushTitle?: string | null;
  pushBody?: string | null;
}

export interface FeedPushVariant {
  style: string;
  title: string;
  body: string;
  route: AppPushRoute;
}

function cleanSingleLine(value: string): string {
  return withoutLongDash(String(value || ''))
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function trimToMax(value: string, max: number): string {
  const clean = cleanSingleLine(value);
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, Math.max(1, max - 3));
  const lastSpace = cut.lastIndexOf(' ');
  const base = (lastSpace > Math.floor(max * 0.55) ? cut.slice(0, lastSpace) : cut).replace(/[,:;.\-\s]+$/u, '');
  return `${base}...`.slice(0, max);
}

function firstSentence(body: string): string {
  const clean = cleanSingleLine(body);
  if (!clean) return '';
  const match = clean.match(/^(.+?[.!?])(?:\s|$)/u);
  if (match && match[1].length >= 24 && match[1].length <= 165) {
    return match[1].trim();
  }
  return trimToMax(clean, 150);
}

function secondSentence(body: string): string {
  const clean = cleanSingleLine(body);
  const sentences = clean.split(/(?<=[.!?])\s+/u).map((s) => s.trim()).filter(Boolean);
  if (sentences.length >= 2 && sentences[1].length >= 20) {
    return trimToMax(sentences[1], 145);
  }
  return '';
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const CATEGORY_LEAD_IN: Record<string, string[]> = {
  'Луна и небо': [
    'Подними глаза к небу: ',
    'Короткий небесный знак дня: ',
    'Небо сегодня с сюрпризом: ',
  ],
  'Астрологический календарь': [
    'Небольшая перемена на небе: ',
    'Важный поворот дня: ',
    'Астролог NEBO делится: ',
  ],
  'Астрофакт': [
    'Минутный астрофакт дня: ',
    'Спорим, об этом ты не задумывался? ',
    'Проверь, совпало ли про тебя: ',
  ],
  'Зодиак': [
    'Найди свой знак в новой заметке: ',
    'Узнаешь себя или друзей? ',
    'Честный разбор знаков уже в ленте: ',
  ],
  'Отношения': [
    'Тёплая заметка про своих людей: ',
    'Про близость без лишнего пафоса: ',
    'На заметку для сегодняшнего вечера: ',
  ],
  'Уют': [
    'Пауза на пять минут уюта: ',
    'Маленькая привычка для тёплого дня: ',
    'Завари чай и загляни на минуту: ',
  ],
  'Праздник дня': [
    'Сегодня есть классный повод улыбнуться! ',
    'Официальный повод порадовать себя: ',
    'Загляни в ленту NEBO за настроением: ',
  ],
  'Приметы': [
    'Старая добрая примета на заметку: ',
    'Случайность или хороший знак? ',
    'Проверь, работает ли у тебя: ',
  ],
  'Денежные приметы': [
    'Спокойная привычка для уверенных денег: ',
    'Простая денежная заметка без заклинаний: ',
    'Сохрани себе на удачу: ',
  ],
  'Любопытное': [
    'Классный факт за чашкой кофе: ',
    'Спорим, удивишься за минуту? ',
    'Маленькое открытие дня: ',
  ],
  'Космос': [
    'Космический факт на одну минуту: ',
    'Звучит как фантастика, но это правда: ',
    'Загляни в ленту NEBO: ',
  ],
  'Нумерология': [
    'Числа сегодня подсказывают: ',
    'Быстрый разбор чисел на минуту: ',
    'Замечал такое за своими цифрами? ',
  ],
};

const CLOSERS = [
  'Читай коротко в ленте NEBO.',
  'Загляни на минуту в ленту NEBO.',
  'Уже ждёт тебя на главной в NEBO.',
  'Открывай ленту NEBO, пока свежо.',
];

function compactHeadline(title: string): string {
  const clean = cleanSingleLine(title)
    .replace(/^Сегодня в мире отмечают\s+/iu, 'Сегодня ')
    .replace(/^А ты знал,\s*что\s+/iu, 'Знал, что ')
    .replace(/^А ты знал,\s*почему\s+/iu, 'Почему ')
    .replace(/^А ты замечал,\s*что\s+/iu, 'Замечал: ');
  const capitalized = clean ? clean.charAt(0).toUpperCase() + clean.slice(1) : 'Новая заметка в NEBO';
  if (capitalized.length <= APP_PUSH_TITLE_MAX) return capitalized;
  const colonIdx = capitalized.indexOf(':');
  if (colonIdx >= 14 && colonIdx <= APP_PUSH_TITLE_MAX - 2) {
    return capitalized.slice(0, colonIdx).trim();
  }
  const dashIdx = capitalized.indexOf(' - ');
  if (dashIdx >= 14 && dashIdx <= APP_PUSH_TITLE_MAX - 2) {
    return capitalized.slice(0, dashIdx).trim();
  }
  return trimToMax(capitalized, APP_PUSH_TITLE_MAX);
}

/** News items live on the Home screen directly below the daily forecast, so 'today' opens the feed cleanly. */
export function recommendFeedPushRoute(_category?: string | null): AppPushRoute {
  return 'today';
}

export function buildFeedPushVariants(source: FeedPushSource): FeedPushVariant[] {
  const route = recommendFeedPushRoute(source.category);
  const seed = hashSeed(`${source.id}:${source.title}`);
  const first = firstSentence(source.body);
  const second = secondSentence(source.body);
  const closer = CLOSERS[seed % CLOSERS.length];
  const altCloser = CLOSERS[(seed + 1) % CLOSERS.length];
  const leads = CATEGORY_LEAD_IN[source.category] || ['Новая заметка в ленте NEBO: ', 'Загляни на минуту: ', 'Тёплый повод дня: '];
  const lead = leads[seed % leads.length];

  const customTitle = cleanSingleLine(source.pushTitle || '');
  const customBody = cleanSingleLine(source.pushBody || '');
  const autoTitle = compactHeadline(source.title);

  const primaryTitle = trimToMax(customTitle || autoTitle, APP_PUSH_TITLE_MAX);
  const primaryBody = trimToMax(
    customBody || (first ? `${first} ${closer}` : `${lead}${autoTitle}. ${closer}`),
    APP_PUSH_BODY_MAX,
  );

  const warmTitle = trimToMax(
    source.title.length <= APP_PUSH_TITLE_MAX ? cleanSingleLine(source.title) : autoTitle,
    APP_PUSH_TITLE_MAX,
  );
  const warmBody = trimToMax(
    second ? `${lead}${second} ${altCloser}` : `${lead}${first || autoTitle} ${altCloser}`,
    APP_PUSH_BODY_MAX,
  );

  const shortHookPrefix = source.category === 'Праздник дня'
    ? 'Хороший повод улыбнуться!'
    : source.category === 'Отношения'
      ? 'Про тебя и твоих близких'
      : source.category === 'Уют'
        ? 'На пять минут выдохнуть'
        : source.category === 'Луна и небо' || source.category === 'Астрологический календарь'
          ? 'Небо сегодня подсказывает'
          : 'Загляни в ленту NEBO';

  const shortTitle = trimToMax(
    autoTitle.length <= 44 ? autoTitle : `${shortHookPrefix}: ${autoTitle}`,
    APP_PUSH_TITLE_MAX,
  );
  const shortBody = trimToMax(
    first && first.length <= 170 ? `${first} Загляни в NEBO.` : `${cleanSingleLine(source.title)}. ${altCloser}`,
    APP_PUSH_BODY_MAX,
  );

  const variants: FeedPushVariant[] = [
    { style: customTitle && customBody ? 'Подготовленный' : 'С крючком', title: primaryTitle, body: primaryBody, route },
    { style: 'Тёплый', title: warmTitle, body: warmBody, route },
    { style: 'Короткий', title: shortTitle, body: shortBody, route },
  ];

  // Deduplicate if any two variants ended up identical
  const seen = new Set<string>();
  return variants.filter((v) => {
    const key = `${v.title}|${v.body}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function buildFeedPushDraft(source: FeedPushSource): { title: string; body: string; route: AppPushRoute } {
  const first = buildFeedPushVariants(source)[0];
  return { title: first.title, body: first.body, route: first.route };
}
