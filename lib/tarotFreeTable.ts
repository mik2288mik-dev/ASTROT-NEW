/**
 * Free 78-card Tarot Table engine for NEBO.
 * - Provably fair full-deck FIPS 180-4 SHA-256 commit-and-reveal across all 78 Waite-Smith cards
 * - Real deck cut without breaking the original cryptographic commitment
 * - Quintessence (Banzhaf method) & elemental / suit balance analysis (0 AI tokens)
 * - 8 spread templates with normalized percentage coordinates (responsive from 360px phone to iPad)
 * - Practical 5-chapter Tarot guidebook & velvet cloth / card back themes
 * - Local reading journal with "what came true" notes
 */
import {
  TAROT_CARDS,
  cardImage,
  cryptoRandomFloat,
  cryptoRandomSalt8,
  sha256Hex,
  type TarotCard,
} from './tarot';

export type TarotSuit = 'major' | 'wands' | 'cups' | 'swords' | 'pentacles';
export type TarotArcanaKind = 'major' | 'minor' | 'court';

export type TarotCardMeta = {
  arcana: TarotArcanaKind;
  suit: TarotSuit;
  suitLabel: string;
  element: 'spirit' | 'fire' | 'water' | 'air' | 'earth';
  elementLabel: string;
  numericValue: number;
  reversedMeaning: string;
};

export type SealedDeckEntry = {
  index: number; // 0..77 in sealed sequence
  card: TarotCard;
  reversed: boolean;
};

export type SealedFullTarotDeck = {
  dateKey: string;
  salt: string;
  allowReversed: boolean;
  payload: string;
  hash: string;
  shortHash: string;
  entries: SealedDeckEntry[]; // original sealed 78 order
  cutIndex: number; // 0..77 deck cut offset
};

export type TableCardItem = {
  uid: string;
  deckOrder: number; // index in current cut deck (0..77)
  sealedIndex: number; // 1..78 in original SHA-256 sequence
  card: TarotCard;
  reversed: boolean;
  xPct: number; // 8..92
  yPct: number; // 10..86
  rotDeg: number; // 0, 90, -90, or slight natural tilt
  faceUp: boolean;
  zIndex: number;
  slotId?: number;
  slotLabel?: string;
  isClarifier?: boolean;
};

export type TemplateSlot = {
  n: number;
  label: string;
  tip: string;
  xPct: number;
  yPct: number;
  rotDeg?: number;
};

export type TarotTableTemplateId =
  | 'free'
  | 'three'
  | 'choice'
  | 'money'
  | 'station'
  | 'horseshoe'
  | 'celtic'
  | 'year';

export type TarotTableTemplate = {
  id: TarotTableTemplateId;
  title: string;
  shortTitle: string;
  subtitle: string;
  cardCount: number;
  premium: boolean;
  difficulty: 'Базовый' | 'Средний' | 'Профи';
  whenToUse: string;
  readingTip: string;
  slots: TemplateSlot[];
};

export type TarotClothId = 'night' | 'emerald' | 'burgundy' | 'linen';
export type TarotClothTheme = {
  id: TarotClothId;
  name: string;
  premium: boolean;
  bg: string;
  accent: string;
  slotBorder: string;
  text: string;
  muted: string;
  swatch: string;
};

export type TarotBackId = 'classic' | 'gold' | 'obsidian';
export type TarotBackTheme = {
  id: TarotBackId;
  name: string;
  premium: boolean;
  bg: string;
  edgeColor: string;
  border: string;
  accent: string;
  image: string;
};

export type TarotGuideChapter = {
  id: string;
  title: string;
  subtitle: string;
  premium: boolean;
  bullets: string[];
  proTip: string;
};

export type TableAnalysis = {
  openedCount: number;
  totalCount: number;
  majorCount: number;
  courtCount: number;
  reversedCount: number;
  suits: Record<TarotSuit, number>;
  quint: TarotCard | null;
  quintSum: number;
  insights: string[];
};

export type TarotJournalEntry = {
  id: string;
  createdAt: number;
  dateLabel: string;
  question: string;
  templateId: TarotTableTemplateId;
  templateTitle: string;
  shortHash: string;
  note: string;
  cards: Array<{
    slug: string;
    name: string;
    reversed: boolean;
    slotLabel?: string;
    xPct: number;
    yPct: number;
    rotDeg: number;
  }>;
  bottomCardSlug?: string;
};

const RANK_NUMBERS: Record<string, number> = {
  ace: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  page: 0,
  knight: 0,
  queen: 0,
  king: 0,
};

const SUIT_META: Record<TarotSuit, { label: string; element: TarotCardMeta['element']; elementLabel: string }> = {
  major: { label: 'Старший аркан', element: 'spirit', elementLabel: 'Дух / Судьба' },
  wands: { label: 'Жезлы', element: 'fire', elementLabel: 'Огонь · действие' },
  cups: { label: 'Кубки', element: 'water', elementLabel: 'Вода · чувства' },
  swords: { label: 'Мечи', element: 'air', elementLabel: 'Воздух · мысли' },
  pentacles: { label: 'Пентакли', element: 'earth', elementLabel: 'Земля · деньги и дела' },
};

export function getCardMeta(card: TarotCard): TarotCardMeta {
  if (card.n < 22) {
    return {
      arcana: 'major',
      suit: 'major',
      suitLabel: SUIT_META.major.label,
      element: SUIT_META.major.element,
      elementLabel: SUIT_META.major.elementLabel,
      numericValue: card.n === 0 ? 0 : card.n,
      reversedMeaning: `В перевёрнутом положении тема «${card.keyword.toLowerCase()}» уходит внутрь, запаздывает или требует пересмотра. Не форсируй события - посмотри, где ты сдерживаешь себя или держишься за старый сценарий.`,
    };
  }
  const [suitRaw, rankRaw] = card.slug.split('-');
  const suit: TarotSuit =
    suitRaw === 'wands' || suitRaw === 'cups' || suitRaw === 'swords' || suitRaw === 'pentacles'
      ? suitRaw
      : 'wands';
  const isCourt = rankRaw === 'page' || rankRaw === 'knight' || rankRaw === 'queen' || rankRaw === 'king';
  const info = SUIT_META[suit];
  const numericValue = RANK_NUMBERS[rankRaw] ?? 0;

  return {
    arcana: isCourt ? 'court' : 'minor',
    suit,
    suitLabel: info.label,
    element: info.element,
    elementLabel: info.elementLabel,
    numericValue,
    reversedMeaning: isCourt
      ? `Перевёрнутая фигурная карта показывает незрелую, скрытую или чрезмерную сторону роли «${card.name}». Проверь, о ком речь: о твоём внутреннем состоянии или о человеке рядом.`
      : `В перевёрнутом виде энергия «${card.keyword.toLowerCase()}» буксует, проявляется с задержкой или просит сбавить напор. Сфокусируйся на внутренней причине, прежде чем действовать снаружи.`,
  };
}

export function todayMoscowKey(): string {
  const msk = new Date(Date.now() + 3 * 3600000);
  const y = msk.getUTCFullYear();
  const m = String(msk.getUTCMonth() + 1).padStart(2, '0');
  const d = String(msk.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Shuffles all 78 Waite-Smith cards with Fisher-Yates and seals the complete sequence
 * (and orientation if allowReversed=true) into a real FIPS 180-4 SHA-256 commitment
 * BEFORE the user touches a single card.
 */
export function dealFullTarotDeck(
  allowReversed: boolean,
  dateKey: string = todayMoscowKey(),
  customRandom?: () => number,
): SealedFullTarotDeck {
  const pool = TAROT_CARDS.slice();
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(cryptoRandomFloat(customRandom) * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }

  const entries: SealedDeckEntry[] = pool.map((card, index) => ({
    index,
    card,
    reversed: allowReversed ? cryptoRandomFloat(customRandom) >= 0.5 : false,
  }));

  const salt = cryptoRandomSalt8(customRandom);
  const deckSpec = entries
    .map((e) => `${e.index + 1}:${e.card.slug}:${e.reversed ? 'rev' : 'up'}`)
    .join(',');
  const payload = [
    'NEBO-TAROT-FULL-78-V1',
    `date:${dateKey}`,
    `reversed:${allowReversed ? 'on' : 'off'}`,
    `salt:${salt}`,
    `deck:${deckSpec}`,
  ].join('\n');

  const hash = sha256Hex(payload);
  return {
    dateKey,
    salt,
    allowReversed,
    payload,
    hash,
    shortHash: `#${hash.slice(0, 10)}`,
    entries,
    cutIndex: 0,
  };
}

/**
 * Cuts the deck at cutIndex (1..77) just like lifting the top half of a physical deck
 * and placing it under the bottom half. Original SHA-256 payload stays 100% intact.
 */
export function cutSealedDeck(deck: SealedFullTarotDeck, cutIndex: number): SealedFullTarotDeck {
  const total = deck.entries.length;
  const safeCut = ((Math.round(cutIndex) % total) + total) % total;
  return { ...deck, cutIndex: safeCut };
}

/** Returns the 78 entries in current play order after the deck cut. */
export function getCutDeckOrder(deck: SealedFullTarotDeck): SealedDeckEntry[] {
  const cut = deck.cutIndex % deck.entries.length;
  if (cut === 0) return deck.entries;
  return deck.entries.slice(cut).concat(deck.entries.slice(0, cut));
}

/** Bottom of the deck (the shadow / background card loved by professional Tarot readers). */
export function getBottomOfDeck(deck: SealedFullTarotDeck, drawnSealedIndices: Set<number>): SealedDeckEntry | null {
  const ordered = getCutDeckOrder(deck);
  for (let i = ordered.length - 1; i >= 0; i -= 1) {
    if (!drawnSealedIndices.has(ordered[i].index)) {
      return ordered[i];
    }
  }
  return null;
}

export function buildExternalSha256Url(payload: string): string {
  return `https://emn178.github.io/online-tools/sha256.html?input=${encodeURIComponent(payload)}`;
}

/**
 * Computes Tarot Quintessence (Banzhaf method) and elemental/suit balance for opened cards.
 * Zero AI tokens required - instant pro-reader diagnostics right on the table.
 */
export function analyzeTableCards(cards: TableCardItem[]): TableAnalysis {
  const opened = cards.filter((c) => c.faceUp);
  const suits: Record<TarotSuit, number> = {
    major: 0,
    wands: 0,
    cups: 0,
    swords: 0,
    pentacles: 0,
  };
  let courtCount = 0;
  let reversedCount = 0;
  let quintSum = 0;

  for (const item of opened) {
    const meta = getCardMeta(item.card);
    suits[meta.suit] += 1;
    if (meta.arcana === 'court') courtCount += 1;
    if (item.reversed) reversedCount += 1;
    quintSum += meta.numericValue;
  }

  let quint: TarotCard | null = null;
  if (opened.length >= 2) {
    let q = quintSum;
    while (q > 22) {
      q = String(q)
        .split('')
        .reduce((acc, ch) => acc + Number(ch), 0);
    }
    const targetN = q === 22 || q === 0 ? 0 : q;
    quint = TAROT_CARDS.find((c) => c.n === targetN) || null;
  }

  const insights: string[] = [];
  if (opened.length > 0) {
    if (suits.major >= Math.max(2, Math.ceil(opened.length * 0.5))) {
      insights.push('Много Старших арканов - тема важная и поворотная, не случайная мелочь.');
    }
    if (courtCount >= 2) {
      insights.push('На столе несколько Придворных карт - в ситуации сильно замешаны конкретные люди и их характеры.');
    }
    if (reversedCount >= Math.max(2, Math.ceil(opened.length * 0.5))) {
      insights.push('Преобладают перевёрнутые карты - многое сейчас происходит внутри, не спеши давить на результат.');
    }

    const minorSuits: Array<[TarotSuit, number, string]> = [
      ['wands', suits.wands, 'Много Жезлов (Огонь) - главный рычаг в инициативе, энергии и смелых шагах.'],
      ['cups', suits.cups, 'Много Кубков (Вода) - история крутится вокруг чувств, доверия и личного отклика.'],
      ['swords', suits.swords, 'Много Мечей (Воздух) - всё решается через ясность, честный разговор и трезвый расчёт.'],
      ['pentacles', suits.pentacles, 'Много Пентаклей (Земля) - ключ в конкретике, деньгах, сроках и спокойном труде.'],
    ];
    minorSuits.sort((a, b) => b[1] - a[1]);
    if (minorSuits[0][1] >= 2) {
      insights.push(minorSuits[0][2]);
    }
    if (opened.length >= 4 && suits.pentacles === 0) {
      insights.push('Нет Пентаклей - не хватает заземления: проверь реальные сроки, бюджет и бытовые детали.');
    }
    if (opened.length >= 4 && suits.cups === 0) {
      insights.push('Нет Кубков - решения принимаются головой, проверь, чего ты сам по-настоящему хочешь.');
    }
  }

  return {
    openedCount: opened.length,
    totalCount: cards.length,
    majorCount: suits.major,
    courtCount,
    reversedCount,
    suits,
    quint,
    quintSum,
    insights: insights.slice(0, 3),
  };
}

export const TAROT_TABLE_TEMPLATES: readonly TarotTableTemplate[] = [
  {
    id: 'free',
    title: 'Свободный стол',
    shortTitle: 'Свободный',
    subtitle: 'Без схемы - клади карты пальцем куда хочешь',
    cardCount: 0,
    premium: false,
    difficulty: 'Базовый',
    whenToUse: 'Когда хочешь сам задавать ритм, тянуть по одной карте или придумывать свой авторский расклад.',
    readingTip: 'Дотягивай доп-карты прямо из оставшейся стопки, а в конце обязательно проверь «Дно колоды» - оно покажет скрытый фон.',
    slots: [],
  },
  {
    id: 'three',
    title: 'Три карты: Прошлое - Сейчас - Итог',
    shortTitle: 'Три карты',
    subtitle: 'Классический быстрый расклад на любой вопрос',
    cardCount: 3,
    premium: false,
    difficulty: 'Базовый',
    whenToUse: 'Универсальный расклад на каждый день: понять, откуда пришла ситуация, что происходит сейчас и куда всё идёт.',
    readingTip: 'Сравни 1-ю и 3-ю карты: если масть сменилась, ситуация меняет природу (например, из переживаний Кубков переходит в действия Жезлов).',
    slots: [
      { n: 1, label: 'Прошлое', tip: 'Что привело к этой точке и заложило основу ситуации.', xPct: 20, yPct: 48 },
      { n: 2, label: 'Сейчас', tip: 'Главная энергия текущего момента и то, на что ты можешь опереться.', xPct: 50, yPct: 48 },
      { n: 3, label: 'Куда идёт', tip: 'Наиболее вероятный итог, если ничего резко не менять.', xPct: 80, yPct: 48 },
    ],
  },
  {
    id: 'money',
    title: 'Денежный поток',
    shortTitle: 'Денежный поток',
    subtitle: 'Доход, скрытый блок, ресурс, шаг и результат',
    cardCount: 5,
    premium: true,
    difficulty: 'Средний',
    whenToUse: 'Когда нужен честный разбор работы, проекта, смены должности или роста дохода.',
    readingTip: 'Особое внимание на пару 2 (Блок) и 3 (Ресурс) - именно в их контрасте обычно лежит главный финансовый рывок.',
    slots: [
      { n: 1, label: 'Точка А', tip: 'Твоё реальное положение в деньгах и работе прямо сейчас.', xPct: 50, yPct: 47 },
      { n: 2, label: 'Что тормозит', tip: 'Скрытая утечка сил, страх или ошибка в стратегии.', xPct: 20, yPct: 47 },
      { n: 3, label: 'Твой ресурс', tip: 'Сильный навык, контакт или шанс, который уже рядом.', xPct: 80, yPct: 47 },
      { n: 4, label: 'Лучший шаг', tip: 'Конкретное действие, которое быстрее всего даст отдачу.', xPct: 50, yPct: 21 },
      { n: 5, label: 'Итог', tip: 'Финансовый результат в ближайшем цикле.', xPct: 50, yPct: 74 },
    ],
  },
  {
    id: 'station',
    title: 'Вокзал для двоих',
    shortTitle: 'Вокзал для двоих',
    subtitle: 'Мысли, чувства и шаги двоих + общий вектор',
    cardCount: 7,
    premium: true,
    difficulty: 'Средний',
    whenToUse: 'Лучший классический расклад Банцхафа на отношения, симпатию, конфликт или партнёрство.',
    readingTip: 'Читай горизонтальными парами: сравни верх (мысли 2 и 7), середину (чувства 3 и 6) и низ (внешние действия 4 и 5).',
    slots: [
      { n: 1, label: 'Суть связи', tip: 'Что реально происходит между вами сейчас.', xPct: 50, yPct: 48 },
      { n: 2, label: 'Твои мысли', tip: 'Как ты видишь ситуацию головой.', xPct: 21, yPct: 22 },
      { n: 3, label: 'Твои чувства', tip: 'Что на самом деле у тебя на сердце.', xPct: 21, yPct: 48 },
      { n: 4, label: 'Как ты ведёшь себя', tip: 'Что партнёр видит со стороны.', xPct: 21, yPct: 74 },
      { n: 5, label: 'Его/её поведение', tip: 'Что человек показывает внешне.', xPct: 79, yPct: 74 },
      { n: 6, label: 'Его/её чувства', tip: 'Что человек реально чувствует внутри.', xPct: 79, yPct: 48 },
      { n: 7, label: 'Его/её мысли', tip: 'Что человек думает о тебе и ваших перспективах.', xPct: 79, yPct: 22 },
    ],
  },
  {
    id: 'choice',
    title: 'Выбор из двух дорог',
    shortTitle: 'Выбор пути',
    subtitle: 'Две ветки развития: вариант А против варианта Б',
    cardCount: 7,
    premium: true,
    difficulty: 'Средний',
    whenToUse: 'Когда стоишь на развилке: уходить или остаться, соглашаться на оффер или ждать, начинать или нет.',
    readingTip: 'Карта 1 показывает саму суть выбора. Верхняя ветка (2-4) - развитие варианта А, нижняя (5-7) - варианта Б.',
    slots: [
      { n: 1, label: 'Суть выбора', tip: 'Почему ты на развилке и что для тебя главное.', xPct: 16, yPct: 48 },
      { n: 2, label: 'Вариант А · старт', tip: 'Что случится сразу после выбора А.', xPct: 39, yPct: 28 },
      { n: 3, label: 'Вариант А · путь', tip: 'Как будет развиваться вариант А.', xPct: 62, yPct: 28 },
      { n: 4, label: 'Вариант А · итог', tip: 'К чему приведёт вариант А.', xPct: 84, yPct: 28 },
      { n: 5, label: 'Вариант Б · старт', tip: 'Что случится сразу после выбора Б.', xPct: 39, yPct: 68 },
      { n: 6, label: 'Вариант Б · путь', tip: 'Как будет развиваться вариант Б.', xPct: 62, yPct: 68 },
      { n: 7, label: 'Вариант Б · итог', tip: 'К чему приведёт вариант Б.', xPct: 84, yPct: 68 },
    ],
  },
  {
    id: 'horseshoe',
    title: 'Подкова судьбы',
    shortTitle: 'Подкова',
    subtitle: 'Полный цикл развития ситуации с советом',
    cardCount: 7,
    premium: true,
    difficulty: 'Средний',
    whenToUse: 'Когда нужен объёмный прогноз на 1-3 месяца с учётом скрытых факторов и препятствий.',
    readingTip: 'Двигайся по дуге слева направо: 5-я карта показывает внешнее окружение, а 6-я даёт прямой совет, как дойти до лучшей версии 7-й карты.',
    slots: [
      { n: 1, label: 'Прошлое', tip: 'Корни вопроса.', xPct: 14, yPct: 27 },
      { n: 2, label: 'Настоящее', tip: 'Текущий момент.', xPct: 21, yPct: 54 },
      { n: 3, label: 'Скрытое', tip: 'То, чего ты пока не замечаешь.', xPct: 35, yPct: 73 },
      { n: 4, label: 'Препятствие', tip: 'Что мешает двигаться быстрее.', xPct: 50, yPct: 78 },
      { n: 5, label: 'Окружение', tip: 'Влияние других людей и обстоятельств.', xPct: 65, yPct: 73 },
      { n: 6, label: 'Совет', tip: 'Лучшая тактика действий.', xPct: 79, yPct: 54 },
      { n: 7, label: 'Итог', tip: 'Вероятный результат.', xPct: 86, yPct: 27 },
    ],
  },
  {
    id: 'celtic',
    title: 'Кельтский крест',
    shortTitle: 'Кельтский крест',
    subtitle: 'Легендарный расклад профи с поперечной картой №2',
    cardCount: 10,
    premium: true,
    difficulty: 'Профи',
    whenToUse: 'Для глубоких жизненных вопросов, когда нужно увидеть все слои: подсознание, внешнее влияние, страхи и долгосрочный финал.',
    readingTip: 'Карта №2 ложится поперёк карты №1 (под 90 градусов) - она показывает силу, которая пересекает ситуацию (вызов или катализатор). Правая колонна 7-10 читается снизу вверх.',
    slots: [
      { n: 1, label: 'Суть', tip: 'Сердце вопроса прямо сейчас.', xPct: 34, yPct: 48 },
      { n: 2, label: 'Пересечение', tip: 'Что пересекает ситуацию: главный вызов или импульс.', xPct: 34, yPct: 48, rotDeg: 90 },
      { n: 3, label: 'Сознание', tip: 'Твои цели и то, как ты видишь ситуацию.', xPct: 34, yPct: 21 },
      { n: 4, label: 'Основа', tip: 'Подсознание и глубинный фундамент.', xPct: 34, yPct: 75 },
      { n: 5, label: 'Недавнее', tip: 'Уходящее влияние прошлого.', xPct: 14, yPct: 48 },
      { n: 6, label: 'Ближайшее', tip: 'Что входит в жизнь прямо сейчас.', xPct: 54, yPct: 48 },
      { n: 7, label: 'Ты сам', tip: 'Твоя позиция и внутренний настрой.', xPct: 82, yPct: 78 },
      { n: 8, label: 'Среда', tip: 'Внешние обстоятельства и люди вокруг.', xPct: 82, yPct: 58 },
      { n: 9, label: 'Надежды / страхи', tip: 'Чего ты ждёшь и чего опасаешься.', xPct: 82, yPct: 38 },
      { n: 10, label: 'Финал', tip: 'Итог всей истории и главный урок.', xPct: 82, yPct: 18 },
    ],
  },
  {
    id: 'year',
    title: 'Колесо года',
    shortTitle: 'Колесо года',
    subtitle: '12 карт по кругу на каждый месяц впереди',
    cardCount: 12,
    premium: true,
    difficulty: 'Профи',
    whenToUse: 'В день рождения, перед Новым годом или в начале важного личного цикла на 12 месяцев вперёд.',
    readingTip: 'Смотри, в каких месяцах вышли Старшие арканы - именно они станут ключевыми точками года. Лучше всего раскладывать на широком экране или планшете.',
    slots: Array.from({ length: 12 }, (_, idx) => {
      const angle = ((idx * 30 - 90) * Math.PI) / 180;
      const monthNames = ['Мес. 1', 'Мес. 2', 'Мес. 3', 'Мес. 4', 'Мес. 5', 'Мес. 6', 'Мес. 7', 'Мес. 8', 'Мес. 9', 'Мес. 10', 'Мес. 11', 'Мес. 12'];
      return {
        n: idx + 1,
        label: monthNames[idx],
        tip: `Главная тема и энергия ${idx + 1}-го месяца цикла.`,
        xPct: Math.round(50 + Math.cos(angle) * 35),
        yPct: Math.round(49 + Math.sin(angle) * 33),
      };
    }),
  },
];

export const TAROT_CLOTH_THEMES: readonly TarotClothTheme[] = [
  {
    id: 'night',
    name: 'Звёздный NEBO',
    premium: false,
    bg: 'linear-gradient(170deg, #120D33 0%, #24186A 52%, #43208F 100%)',
    accent: '#FFE29A',
    slotBorder: 'rgba(255, 255, 255, 0.34)',
    text: '#FFFFFF',
    muted: 'rgba(232, 236, 255, 0.78)',
    swatch: 'linear-gradient(170deg, #120D33, #24186A, #43208F)',
  },
  {
    id: 'emerald',
    name: 'Изумрудный бархат',
    premium: true,
    bg: 'radial-gradient(ellipse at 50% 35%, #16483B 0%, #0C2E26 58%, #061A15 100%)',
    accent: '#F5D06B',
    slotBorder: 'rgba(245, 208, 107, 0.45)',
    text: '#F7FFF9',
    muted: 'rgba(205, 240, 224, 0.74)',
    swatch: 'linear-gradient(135deg, #1E614F, #081F19)',
  },
  {
    id: 'burgundy',
    name: 'Бордовый винтаж',
    premium: true,
    bg: 'radial-gradient(ellipse at 50% 35%, #531B2E 0%, #330E1C 58%, #1B060E 100%)',
    accent: '#F8D482',
    slotBorder: 'rgba(248, 212, 130, 0.46)',
    text: '#FFF8FA',
    muted: 'rgba(247, 214, 226, 0.74)',
    swatch: 'linear-gradient(135deg, #6E223C, #240812)',
  },
  {
    id: 'linen',
    name: 'Тёплый лён',
    premium: true,
    bg: 'radial-gradient(ellipse at 50% 35%, #F2E9DA 0%, #E4D6BF 60%, #D3C1A3 100%)',
    accent: '#8B5A12',
    slotBorder: 'rgba(139, 90, 18, 0.44)',
    text: '#231A0F',
    muted: 'rgba(58, 43, 24, 0.72)',
    swatch: 'linear-gradient(135deg, #F4EBDC, #CDB997)',
  },
];

export const TAROT_BACK_THEMES: readonly TarotBackTheme[] = [
  {
    id: 'classic',
    name: 'Звёздная NEBO',
    premium: false,
    bg: '#1E1458',
    edgeColor: '#1E154A',
    border: 'rgba(255, 226, 154, 0.45)',
    accent: '#FFE29A',
    image: '/assets/tarot/back.webp',
  },
  {
    id: 'gold',
    name: 'Изумрудная Луна',
    premium: true,
    bg: '#082E22',
    edgeColor: '#0A3528',
    border: 'rgba(245, 210, 114, 0.52)',
    accent: '#F5D272',
    image: '/assets/tarot/back-emerald.webp',
  },
  {
    id: 'obsidian',
    name: 'Чёрное золото',
    premium: true,
    bg: '#0C0B0E',
    edgeColor: '#1B1714',
    border: 'rgba(236, 196, 110, 0.52)',
    accent: '#ECC46E',
    image: '/assets/tarot/back-obsidian.webp',
  },
];

export const TAROT_GUIDE_CHAPTERS: readonly TarotGuideChapter[] = [
  {
    id: 'question',
    title: '1. Как задать точный вопрос',
    subtitle: 'Половина точности расклада - в формулировке',
    premium: false,
    bullets: [
      'Вместо «Получится ли?» спрашивай «Что поможет мне прийти к результату и что сейчас мешает?».',
      'Задавай срок (например, «в ближайший месяц» или «до конца сезона») - так колода отвечает предметно.',
      'Спрашивай про себя и свои действия, а не пытайся угадать чужой шаг без контекста.',
      'Если на душе шум, сделай 2-3 спокойных выдоха, нажми «Тасовать» и один раз срежь колоду.',
    ],
    proTip: 'Правило профи: один вопрос - один расклад. Не перетягивай один и тот же вопрос по три раза подряд, иначе колода начнёт показывать твою тревогу, а не суть.',
  },
  {
    id: 'arcana',
    title: '2. Старшие, Числовые и Придворные',
    subtitle: 'Как мгновенно понять масштаб события',
    premium: false,
    bullets: [
      'Старшие арканы (22 карты, от Шута до Мира) - крупные уроки, развилки и события, на которые важно обратить максимум внимания.',
      'Числовые арканы (от Туза до Десятки) - повседневный ход дел: Туз - импульс, 5 - кризис и рост, 9 - личный итог, 10 - завершение цикла.',
      'Придворные карты (Паж, Рыцарь, Королева, Король) - конкретные люди, их роли или твоя внутренняя стратегия поведения.',
    ],
    proTip: 'Если в раскладе из 3 карт сразу 2-3 Старших аркана - вопрос для тебя гораздо глубже, чем кажется на первый взгляд.',
  },
  {
    id: 'suits',
    title: '3. 4 стихии и перекос мастей',
    subtitle: 'Что показывает баланс мастей на столе',
    premium: true,
    bullets: [
      'Жезлы (Огонь) - воля, работа, амбиции, творческий импульс, скорость.',
      'Кубки (Вода) - любовь, близость, эмоции, интуиция, внутренний отклик.',
      'Мечи (Воздух) - мысли, сомнения, переговоры, решения, честные границы.',
      'Пентакли (Земля) - деньги, тело, быт, реальные сроки и надёжные результаты.',
    ],
    proTip: 'Смотри не только на то, чего много, но и на то, чего нет. Отсутствие Пентаклей при куче Жезлов значит: много азарта, но пока нет твёрдого плана и цифр.',
  },
  {
    id: 'reversed',
    title: '4. Перевёрнутые карты и «Дно колоды»',
    subtitle: 'Секретные приёмы практикующих тарологов',
    premium: true,
    bullets: [
      'Перевёрнутая карта - не «плохая». Обычно это задержка, внутренний процесс, нехватка ресурса или перебор энергии.',
      'Включи тумблер «Перевёрнутые» ДО тасовки - ориентация всех 78 карт честно зафиксируется в SHA-256.',
      '«Дно колоды» (нижняя карта стопки) - это фоновая тема расклада: то, что держит всю ситуацию за кадром, даже если ты об этом не спросил.',
    ],
    proTip: 'Если расклад кажется противоречивым, открой «Дно колоды» - в 8 из 10 случаев именно эта карта собирает пазл воедино.',
  },
  {
    id: 'quint',
    title: '5. Квинтэссенция и доп-карты',
    subtitle: 'Как выжать максимум из своего расклада',
    premium: true,
    bullets: [
      'Квинт (сумма чисел выпавших карт, сведённая к Старшему аркану 1-22) - это главный общий совет всего расклада. NEBO считает его за тебя автоматически.',
      'Доп-карта (кларификатор) тянется из той же стопки без новой тасовки, если конкретная позиция осталась непонятной.',
      'Не тяни больше 1-2 допов на одну карту - иначе ответ размоется.',
    ],
    proTip: 'Положи доп-карту чуть поверх основной карты, чтобы визуально видеть связку. А если хочешь сверить своё чтение - нажми «Разобрать с AI-тарологом NEBO».',
  },
];

const JOURNAL_KEY = 'nebo.tarot.freeTable.journal.v1';

export function loadTarotJournal(): TarotJournalEntry[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(JOURNAL_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 30) : [];
  } catch {
    return [];
  }
}

export function saveTarotJournalEntry(entry: TarotJournalEntry): TarotJournalEntry[] {
  const list = loadTarotJournal();
  const next = [entry, ...list.filter((e) => e.id !== entry.id)].slice(0, 30);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(JOURNAL_KEY, JSON.stringify(next));
    }
  } catch { /* storage quota optional */ }
  return next;
}

export function updateTarotJournalNote(id: string, note: string): TarotJournalEntry[] {
  const list = loadTarotJournal().map((e) => (e.id === id ? { ...e, note } : e));
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(JOURNAL_KEY, JSON.stringify(list));
    }
  } catch { /* ignore */ }
  return list;
}

export function deleteTarotJournalEntry(id: string): TarotJournalEntry[] {
  const list = loadTarotJournal().filter((e) => e.id !== id);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(JOURNAL_KEY, JSON.stringify(list));
    }
  } catch { /* ignore */ }
  return list;
}

export function getCardFaceUrl(card: TarotCard): string {
  return cardImage(card) || '/assets/tarot/sun.webp';
}
