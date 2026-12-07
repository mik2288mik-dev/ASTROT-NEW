/**
 * Instant Compatibility by Names ("Совместимость по именам").
 * Pure deterministic calculation (0 AI tokens, works for guests and signed-in users).
 * Uses Cyrillic + Latin letter numerology (1..9), vowel/consonant resonance,
 * and shared-letter harmony to produce warm, plain conversational NEBO readings.
 */

export type NameArchetype = {
  number: number;
  label: string;
  trait: string;
};

export type NameCompatibilityResult = {
  nameA: string;
  nameB: string;
  score: number;
  headline: string;
  summary: string;
  archetypeA: NameArchetype;
  archetypeB: NameArchetype;
  attract: string;
  talk: string;
  friction: string;
  advice: string;
};

const RU_LETTERS = 'абвгдеёжзийклмнопрстуфхцчшщъыьэюя';
const EN_LETTERS = 'abcdefghijklmnopqrstuvwxyz';
const VOWELS = 'аеёиоуыэюяaeiouy';

function charValue(ch: string): number {
  const low = ch.toLowerCase();
  const ruIdx = RU_LETTERS.indexOf(low);
  if (ruIdx >= 0) return (ruIdx % 9) + 1;
  const enIdx = EN_LETTERS.indexOf(low);
  if (enIdx >= 0) return (enIdx % 9) + 1;
  return 0;
}

function reduceToNine(sum: number): number {
  let n = Math.max(1, Math.abs(Math.trunc(sum)));
  while (n > 9) {
    n = String(n)
      .split('')
      .reduce((acc, d) => acc + Number(d), 0);
  }
  return n || 1;
}

function cleanName(raw: string): string {
  const trimmed = String(raw || '').trim().replace(/\s+/g, ' ');
  if (!trimmed) return '';
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

function analyzeName(name: string): {
  clean: string;
  letters: string[];
  num: number;
  vowelRatio: number;
  hash: number;
} {
  const clean = cleanName(name);
  const letters = clean
    .toLowerCase()
    .split('')
    .filter((ch) => charValue(ch) > 0);
  const sum = letters.reduce((acc, ch) => acc + charValue(ch), 0);
  const vowelCount = letters.filter((ch) => VOWELS.includes(ch)).length;
  const hash = letters.reduce((acc, ch, idx) => acc + charValue(ch) * (idx + 3), 0);
  return {
    clean,
    letters,
    num: reduceToNine(sum || 1),
    vowelRatio: letters.length ? vowelCount / letters.length : 0.45,
    hash,
  };
}

const ARCHETYPES: Record<number, { label: string; trait: string; group: 0 | 1 | 2 }> = {
  1: { label: 'Лидер', trait: 'прямой характер, инициатива и желание выбирать свой путь', group: 0 },
  2: { label: 'Миротворец', trait: 'чуткость к людям, мягкость и умение договариваться', group: 1 },
  3: { label: 'Рассказчик', trait: 'живое обаяние, лёгкость в общении и чувство юмора', group: 2 },
  4: { label: 'Опора', trait: 'надёжность, верность слову и спокойный порядок', group: 1 },
  5: { label: 'Искатель', trait: 'энергия, любопытство и любовь к переменам', group: 0 },
  6: { label: 'Хранитель', trait: 'тепло, забота о близких и вкус к уюту', group: 2 },
  7: { label: 'Мыслитель', trait: 'глубина, наблюдательность и сильная интуиция', group: 0 },
  8: { label: 'Организатор', trait: 'твёрдость, масштаб и умение добиваться результата', group: 1 },
  9: { label: 'Наставник', trait: 'широкая душа, доброта и умение видеть главное', group: 2 },
};

type PairTone = {
  baseScore: number;
  summary: string;
  attract: string;
  talk: string;
  friction: string;
  advice: string;
};

const PAIR_TONES: Record<string, PairTone> = {
  same: {
    baseScore: 81,
    summary: 'У имён одинаковое звучание и похожий жизненный ритм - вы быстро узнаёте друг в друге «своего человека».',
    attract: 'С полуслова считываете настроение и ценности друг друга. Рядом легко быть собой без долгих объяснений и масок.',
    talk: 'Говорите на одном языке и часто думаете об одном и том же одновременно. Шутки и планы легко подхватываются на лету.',
    friction: 'Из-за схожести характеров вы иногда спорите за одну и ту же роль или устаёте от одних и тех же мелочей одновременно.',
    advice: 'Не соревнуйтесь, кто правее - распределяйте роли по очереди и добавляйте в общие дни свежие впечатления.',
  },
  '0-0': {
    baseScore: 79,
    summary: 'Оба имени несут свободу, ум и яркий характер - рядом не бывает скучно и всегда есть движение вперёд.',
    attract: 'Вас притягивают живой ум, смелость и отсутствие скучной предсказуемости. Каждый вдохновляет другого на новый шаг.',
    talk: 'Общение прямое, быстрое и живое: много идей, обсуждений, планов и неожиданных поворотов.',
    friction: 'Оба любят идти своим темпом и не терпят давления. Если кто-то начнёт командовать, второй сразу закроется.',
    advice: 'Уважайте личную свободу друг друга и заранее договаривайтесь, кто ведёт в конкретном деле.',
  },
  '1-1': {
    baseScore: 84,
    summary: 'Спокойное и крепкое сочетание: оба имени про надёжность, уважение к слову и умение строить надолго.',
    attract: 'Рядом с этим человеком чувствуется опора. Нет лишних драм и игр - всё держится на доверии и реальных поступках.',
    talk: 'Разговоры конкретные, спокойные и по делу. Вы умеете слышать аргументы и находить разумный компромисс.',
    friction: 'Со временем быт и дела могут вытеснить лёгкость, а о чувствах вы начинаете говорить реже, чем о задачах.',
    advice: 'Оставляйте в расписании время просто для радости вдвоём, без списков дел и рабочих обсуждений.',
  },
  '2-2': {
    baseScore: 86,
    summary: 'Очень тёплая, душевная связка: оба имени тянутся к близости, искренности и красивым моментам вместе.',
    attract: 'Много тепла, внимания к деталям и желания радовать друг друга. В таком союзе быстро появляется чувство дома.',
    talk: 'Вы тонко чувствуете интонацию и настроение, умеете поддержать и мягко подобрать нужные слова.',
    friction: 'Оба близко к сердцу принимают резкий тон и могут копить мелкие обиды молча, чтобы не испортить атмосферу.',
    advice: 'Говорите о том, что задело, сразу и спокойно - не ждите, пока партнёр сам догадается.',
  },
  '0-1': {
    baseScore: 76,
    summary: 'Сильный союз идеи и опоры: один приносит свежий ветер и размах, другой превращает планы в устойчивый результат.',
    attract: 'Вы заметно дополняете друг друга: там, где один зажигается новой задумкой, второй спокойно подсказывает, как её воплотить.',
    talk: 'Один говорит образно и быстро, другой любит ясность и факты. Когда вы не торопите друг друга, получается отличный диалог.',
    friction: 'Разный темп: одному хочется перемен прямо сейчас, второму важно сначала всё взвесить и проверить.',
    advice: 'Не пытайтесь переделать ритм друг друга - берите сильные стороны обоих: смелость первого и порядок второго.',
  },
  '0-2': {
    baseScore: 78,
    summary: 'Живой и притягательный контраст: яркая индивидуальность одного встречается с теплом и чуткостью другого.',
    attract: 'Между вами быстро возникает интерес: один притягивает масштабом и харизмой, другой - живым теплом и глубиной.',
    talk: 'Разговоры редко бывают формальными: вы легко переходите от шуток и идей к самым личным темам.',
    friction: 'Один иногда уходит в дела и забывает про знаки внимания, а второй считывает это как охлаждение.',
    advice: 'Показывайте интерес не только в большие дни, но и простым сообщением посреди недели - это снимает почти всё напряжение.',
  },
  '1-2': {
    baseScore: 85,
    summary: 'Одно из самых гармоничных сочетаний: надёжное плечо одного соединяется с уютом и душевным теплом другого.',
    attract: 'В этой паре спокойно и тепло одновременно: один создаёт защиту и порядок, другой наполняет жизнь радостью и заботой.',
    talk: 'Доверительный, бережный тон. Вы быстро учитесь понимать, когда нужно просто обнять, а когда помочь делом.',
    friction: 'Иногда один показывает любовь поступками, а второй ждёт тёплых слов вслух - из-за этого оба могут чувствовать недооценённость.',
    advice: 'Чаще благодарите друг друга вслух за привычные мелочи - для вашей пары это лучшее топливо.',
  },
};

function headlineFor(score: number): string {
  if (score >= 86) return 'Очень тёплое созвучие имён';
  if (score >= 78) return 'Легко найти общий язык';
  if (score >= 70) return 'Интересное сочетание с живой искрой';
  return 'Разные ритмы, но сильное притяжение';
}

export function computeNameCompatibility(rawA: string, rawB: string): NameCompatibilityResult {
  const a = analyzeName(rawA);
  const b = analyzeName(rawB);
  const nameA = a.clean || 'Имя 1';
  const nameB = b.clean || 'Имя 2';
  const archA = ARCHETYPES[a.num] || ARCHETYPES[1];
  const archB = ARCHETYPES[b.num] || ARCHETYPES[2];

  const key = a.num === b.num
    ? 'same'
    : `${Math.min(archA.group, archB.group)}-${Math.max(archA.group, archB.group)}`;
  const tone = PAIR_TONES[key] || PAIR_TONES['0-2'];

  // Shared letters & vowel-balance resonance give each unique pair of names a nuanced score (64..95).
  const setA = new Set(a.letters);
  const setB = new Set(b.letters);
  let shared = 0;
  setA.forEach((ch) => {
    if (setB.has(ch)) shared += 1;
  });
  const sharedBonus = Math.min(8, shared * 2);
  const vowelDelta = Math.abs(a.vowelRatio - b.vowelRatio);
  const vowelBonus = vowelDelta <= 0.14 ? 4 : vowelDelta <= 0.25 ? 2 : -2;
  const fineOffset = (((a.hash + b.hash) % 7) - 3);
  const score = Math.max(64, Math.min(95, tone.baseScore + sharedBonus + vowelBonus + fineOffset));

  return {
    nameA,
    nameB,
    score,
    headline: headlineFor(score),
    summary: tone.summary,
    archetypeA: { number: a.num, label: archA.label, trait: archA.trait },
    archetypeB: { number: b.num, label: archB.label, trait: archB.trait },
    attract: tone.attract,
    talk: tone.talk,
    friction: tone.friction,
    advice: tone.advice,
  };
}
