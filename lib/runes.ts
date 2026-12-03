/**
 * Runes for «Моя карта → Руны»: the 24 runes of the Elder Futhark, the rune of the day
 * and the three-rune spread. Texts are local, plain and gentle: a rune names a theme, it does not promise a fact.
 */

import { cryptoRandomFloat, cryptoRandomSalt8, sha256Hex } from './tarot';

export type Rune = {
  n: number;
  glyph: string;
  slug: string;
  name: string;
  keyword: string;
  day: string;
  past: string;
  now: string;
  next: string;
  advice: string;
};

export const RUNES: readonly Rune[] = [
  { n: 1, glyph: 'ᚠ', slug: 'fehu', name: 'Феху', keyword: 'Достаток', day: 'Сегодня хорошо заниматься деньгами и тем, что у тебя есть. Ресурсы растут, если ими разумно распоряжаться.', past: 'Раньше у тебя были ресурсы, и ты научился ими пользоваться.', now: 'Сейчас важно понять, чем ты богат: деньгами, временем, людьми.', next: 'Дальше прибавление: денег, возможностей или сил, если не растрачивать их попусту.', advice: 'Посмотри на свои траты за неделю и убери одну лишнюю.' },
  { n: 2, glyph: 'ᚢ', slug: 'uruz', name: 'Уруз', keyword: 'Сила', day: 'Сегодня много сил и напора. Хорошо браться за то, на что раньше не хватало решимости.', past: 'Раньше ты проявлял выносливость, и она до сих пор в тебе.', now: 'Сейчас у тебя достаточно сил. Их лучше направить в дело, а не в споры.', next: 'Дальше восстановление и рост здоровья и уверенности.', advice: 'Займись телом: прогулка, зарядка, нормальный сон.' },
  { n: 3, glyph: 'ᚦ', slug: 'thurisaz', name: 'Турисаз', keyword: 'Преграда', day: 'Сегодня можно столкнуться с препятствием. Не спеши напролом, подумай, как его обойти.', past: 'Раньше ты упирался в препятствия и учился их преодолевать.', now: 'Сейчас на пути стоит преграда. Она проверяет решимость и заставляет остановиться и подумать.', next: 'Дальше препятствие станет ниже, когда ты решишь, что с ним делать.', advice: 'Не принимай решение в раздражении, отложи его на вечер.' },
  { n: 4, glyph: 'ᚨ', slug: 'ansuz', name: 'Ансуз', keyword: 'Слово', day: 'Сегодня слова весят больше обычного. Хороший день для разговоров, писем и важных новостей.', past: 'Раньше тебя заметили по слову: твой разговор, письмо или совет что-то изменили.', now: 'Сейчас важно сказать то, что давно хочется. Тебя услышат.', next: 'Дальше придёт нужная весть или совет от человека, которому ты доверяешь.', advice: 'Отправь сообщение, которое давно откладывал, но перечитай его.' },
  { n: 5, glyph: 'ᚱ', slug: 'raidho', name: 'Райдо', keyword: 'Путь', day: 'Сегодня подходящий день для дороги и перемещений. Путь выбран верно, главное не останавливаться.', past: 'Раньше ты проделал важный путь: буквально или в мыслях. Он многое дал.', now: 'Сейчас ты в дороге. Лучше иметь простой план и время в запасе.', next: 'Дальше поездка, переезд или перемена, которая выведет на нужную дорогу.', advice: 'Составь маршрут на день и оставь запас времени.' },
  { n: 6, glyph: 'ᚲ', slug: 'kenaz', name: 'Кеназ', keyword: 'Огонёк знания', day: 'Сегодня что-то проясняется. Хорошо учиться, творить и разбираться в том, что давно было непонятным.', past: 'Раньше тебя вдохновляла идея, и это зажгло интерес, который не остыл.', now: 'Сейчас тебе по силам понять сложное и создать своё. Не гаси огонёк сомнениями.', next: 'Дальше вдохновение и новое умение, которое пригодится надолго.', advice: 'Потрать час на то, что тебе правда интересно.' },
  { n: 7, glyph: 'ᚷ', slug: 'gebo', name: 'Гебо', keyword: 'Дар и обмен', day: 'Сегодня хорошо делиться и принимать. Взаимность важнее, чем счёт.', past: 'Раньше был важный обмен: помощью, теплом, подарком. Он укрепил связь.', now: 'Сейчас хорошо отдавать и без стыда принимать в ответ. Честный обмен приносит радость.', next: 'Дальше подарок или помощь от человека, которому ты когда-то помог.', advice: 'Сделай небольшой подарок или скажи тёплые слова.' },
  { n: 8, glyph: 'ᚹ', slug: 'wunjo', name: 'Вуньо', keyword: 'Радость', day: 'Сегодня много лёгкости и радости. День хорош для встреч и общего дела.', past: 'Раньше у тебя был светлый период с чувством, что всё на своём месте.', now: 'Сейчас есть повод порадоваться. Позволь себе это без оговорок.', next: 'Дальше удача и тёплые отношения, особенно рядом с близкими.', advice: 'Скажи кому-то вслух, что тебя радует.' },
  { n: 9, glyph: 'ᚺ', slug: 'hagalaz', name: 'Хагалаз', keyword: 'Встряска', day: 'Сегодня возможна неожиданность, которая сломает план. Она показывает, что давно не работало.', past: 'Раньше случилась встряска, после которой пришлось всё переосмыслить.', now: 'Сейчас происходит то, чего ты не ждал. Не воюй с этим, сначала прими.', next: 'Дальше очищение: уйдёт лишнее, и станет легче.', advice: 'Оставь в расписании свободное окно на непредвиденное.' },
  { n: 10, glyph: 'ᚾ', slug: 'nauthiz', name: 'Наутиз', keyword: 'Терпение', day: 'Сегодня чего-то не хватает: времени, денег или сил. Терпение и простые шаги помогут.', past: 'Раньше тебе приходилось обходиться малым, и это закалило тебя.', now: 'Сейчас есть нужда, которая учит ценить главное. Не отчаивайся, она временная.', next: 'Дальше станет легче, если сейчас не тратить силы на лишнее.', advice: 'Определи одну самую нужную вещь и займись ей.' },
  { n: 11, glyph: 'ᛁ', slug: 'isa', name: 'Иса', keyword: 'Пауза', day: 'Сегодня всё как будто замерло. Не торопись, пауза нужна, чтобы понять, куда идти.', past: 'Раньше жизнь останавливалась, и ты учился ждать.', now: 'Сейчас движение замедлилось. Силы лучше беречь, а не толкать то, что застыло.', next: 'Дальше оттепель: всё снова придёт в движение, когда будет готово.', advice: 'Не начинай нового сегодня, закончи то, что уже в руках.' },
  { n: 12, glyph: 'ᛃ', slug: 'jera', name: 'Йера', keyword: 'Урожай', day: 'Сегодня видны плоды давних усилий. Хорошо подвести итог и порадоваться сделанному.', past: 'Раньше ты вкладывался в дело, и результат ты видишь сейчас.', now: 'Сейчас приходит время собирать то, что посеяно. Награда ждёт терпеливых.', next: 'Дальше урожай: результаты твоей долгой работы. Всему своё время.', advice: 'Запиши три вещи, которые у тебя получились в этом году.' },
  { n: 13, glyph: 'ᛇ', slug: 'eihwaz', name: 'Эйваз', keyword: 'Стойкость', day: 'Сегодня важно держаться. Ты крепче, чем кажется, и выдержишь то, что сейчас непросто.', past: 'Раньше ты выстоял в трудное время. Это дало тебе опору.', now: 'Сейчас нужна выдержка. Не сдавайся на полпути.', next: 'Дальше ты окажешься на том берегу. Помогут терпение и спокойствие.', advice: 'Разбей большую задачу на маленькие шаги и сделай первый.' },
  { n: 14, glyph: 'ᛈ', slug: 'perthro', name: 'Перт', keyword: 'Неизвестность', day: 'Сегодня не всё ясно, и это нормально. Бывают дни, когда лучше доверять случаю.', past: 'Раньше ты полагался на случай и иногда выигрывал.', now: 'Сейчас много неясного. Не всё нужно знать заранее.', next: 'Дальше тайное станет явным, и ты узнаешь то, чего пока не видно.', advice: 'Оставь место для сюрприза и не пытайся всё просчитать.' },
  { n: 15, glyph: 'ᛉ', slug: 'algiz', name: 'Альгиз', keyword: 'Защита', day: 'Сегодня ты под защитой. Прислушайся к чутью: оно предупредит, где лучше быть осторожным.', past: 'Раньше тебя что-то уберегло, и ты не сразу понял, от чего.', now: 'Сейчас хорошо защитить своё: время, границы, людей, которые тебе дороги.', next: 'Дальше поддержка придёт оттуда, откуда не ждал.', advice: 'Скажи «нет» тому, что тебя истощает.' },
  { n: 16, glyph: 'ᛋ', slug: 'sowilo', name: 'Совило', keyword: 'Успех', day: 'Сегодня светлый день и хорошая энергия. Время действовать и показывать себя.', past: 'Раньше ты был на подъёме, и всё получалось. Помни, как это было.', now: 'Сейчас у тебя есть ясность и силы для нужного дела. Начинай смело.', next: 'Дальше победа и признание, если продолжать идти к цели.', advice: 'Выйди на улицу на солнце хотя бы на пятнадцать минут.' },
  { n: 17, glyph: 'ᛏ', slug: 'tiwaz', name: 'Тейваз', keyword: 'Честь и победа', day: 'Сегодня важно поступить по совести. Прямота и честность окажутся сильнее хитрости.', past: 'Раньше ты отстаивал своё и поступал честно. Этим можно гордиться.', now: 'Сейчас нужна смелость сказать как есть. Справедливость на твоей стороне.', next: 'Дальше победа, если оставаться честным и держать слово.', advice: 'Скажи прямо о том, что для тебя важно, спокойным тоном.' },
  { n: 18, glyph: 'ᛒ', slug: 'berkano', name: 'Беркана', keyword: 'Рост и забота', day: 'Сегодня хорошо заботиться о том, что только растёт: о деле, отношениях, себе.', past: 'Раньше ты вырастил что-то хорошее: дело, привычку, отношения.', now: 'Сейчас то, что ты начал, нуждается в заботе и времени. Рост не любит спешки.', next: 'Дальше обновление и новое тепло в жизни, например в семье.', advice: 'Удели внимание тому, что растёт, но не тормози его контролем.' },
  { n: 19, glyph: 'ᛖ', slug: 'ehwaz', name: 'Эваз', keyword: 'Движение вместе', day: 'Сегодня хорошо двигаться вместе с кем-то. Договорённость и доверие ускорят дело.', past: 'Раньше ты шёл вперёд с надёжным человеком, и это сильно помогло.', now: 'Сейчас важно не идти в одиночку. Перемены лучше принимать вместе.', next: 'Дальше постепенный и верный рост в паре или в команде.', advice: 'Попроси помощи у того, кому доверяешь.' },
  { n: 20, glyph: 'ᛗ', slug: 'mannaz', name: 'Манназ', keyword: 'Люди', day: 'Сегодня важны люди рядом. Тепло и участие помогают лучше, чем одиночные усилия.', past: 'Раньше тебя поддерживали люди, и ты узнал, насколько это важно.', now: 'Сейчас хорошо быть среди своих и помнить, что ты часть большого круга.', next: 'Дальше новые знакомства или укрепление важных связей.', advice: 'Напиши человеку, о котором давно думаешь.' },
  { n: 21, glyph: 'ᛚ', slug: 'laguz', name: 'Лагуз', keyword: 'Чувства', day: 'Сегодня чувства звучат громче обычного. Они могут подсказать то, что ум пока не понимает.', past: 'Раньше интуиция вела тебя лучше расчёта. Это осталось с тобой.', now: 'Сейчас доверься потоку и не сопротивляйся чувствам, они подскажут направление.', next: 'Дальше эмоциональное обновление, особенно рядом с водой и тишиной.', advice: 'Выпей воды, постой у окна и прислушайся к себе.' },
  { n: 22, glyph: 'ᛜ', slug: 'ingwaz', name: 'Ингуз', keyword: 'Завершение', day: 'Сегодня заканчивается важный этап. Можно выдохнуть и начать собирать силы для нового.', past: 'Раньше ты завершил то, что вынашивал, и освободил место для нового.', now: 'Сейчас дозревает идея или дело. Не торопи, дай ему закончиться самому.', next: 'Дальше новое начало, выросшее из завершённого.', advice: 'Закрой одно давнее дело, даже небольшое.' },
  { n: 23, glyph: 'ᛞ', slug: 'dagaz', name: 'Дагаз', keyword: 'Рассвет', day: 'Сегодня что-то меняется к лучшему, как будто наступает утро после долгой ночи.', past: 'Раньше случился поворот, после которого стало светлее.', now: 'Сейчас на пороге прорыв: ты видишь то, что не видел раньше.', next: 'Дальше перемена к лучшему и ясность, которой тебе не хватало.', advice: 'Начни день с одного действия, которое давно откладывал.' },
  { n: 24, glyph: 'ᛟ', slug: 'othala', name: 'Отал', keyword: 'Дом', day: 'Сегодня важны дом, семья и то, что досталось тебе от близких. Опора идёт от родных стен.', past: 'Раньше у тебя была крепкая опора: дом, семья, привычные традиции.', now: 'Сейчас хорошо уделить внимание дому и родным. Своё место силы нужно беречь.', next: 'Дальше укрепление дома и семьи, возможно, переезд или обустройство.', advice: 'Наведи порядок в одном уголке дома и сделай его уютнее.' },
];

function hashString(text: string): number {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** The rune of the day: the same for one person all day, different from day to day. */
export function runeOfTheDay(userId: string, dayKey: string): Rune {
  return RUNES[hashString(`rune:${userId}:${dayKey}`) % RUNES.length];
}

/** Three different runes taken from the bag. */
export function drawRunes(random: () => number = Math.random): [Rune, Rune, Rune] {
  const bag = [...RUNES];
  for (let index = bag.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [bag[index], bag[swap]] = [bag[swap], bag[index]];
  }
  return [bag[0], bag[1], bag[2]];
}

export const RUNE_QUESTIONS: readonly string[] = [
  'Что мне сейчас важно понять?',
  'На что направить силы в ближайшие дни?',
  'Что мне поможет в этой ситуации?',
];

export const RUNE_BAG_LABEL = 'Старший Футарк (24 руны)';
export const RUNE_BAG_DETAILS =
  'Полная точная цифровая копия классического мешочка из 24 рун Старшего Футарка. Честная раздача с проверкой SHA-256 работает и в «Руне дня» (3 закрытых камня), и во всех раскладах (9 камней на столе). Руны перемешиваются и запечатываются кодом ещё до твоего выбора - никакого обмана и подтасовок. После открытия можно посмотреть все соседние камни и сверить код. Текст под руной - толкование Астролога-Таролога NEBO.';

export type RuneProof = {
  payload: string;
  hash: string;
  shortHash: string;
  salt: string;
};

/** Three distinct runes dealt face-down for the person today; whichever stone (0/1/2) they tap becomes their rune of the day. */
export function dayRuneTrio(userId: string, dayKey: string): [Rune, Rune, Rune] {
  const n = RUNES.length;
  const i0 = hashString(`rune:${userId}:${dayKey}:0`) % n;
  let i1 = hashString(`rune:${userId}:${dayKey}:1`) % n;
  while (i1 === i0) i1 = (i1 + 1) % n;
  let i2 = hashString(`rune:${userId}:${dayKey}:2`) % n;
  while (i2 === i0 || i2 === i1) i2 = (i2 + 1) % n;
  return [RUNES[i0], RUNES[i1], RUNES[i2]];
}

/** Provably-fair SHA-256 commitment for the 3 face-down daily rune stones before the user picks one. */
export function buildDayRuneProof(
  runes: readonly { name: string }[],
  dayKey: string,
  saltSeed: string,
): RuneProof {
  const salt = sha256Hex(`nebo-rune-salt:${saltSeed}:${dayKey}`).slice(0, 8);
  const r0 = runes[0]?.name ?? '';
  const r1 = runes[1]?.name ?? '';
  const r2 = runes[2]?.name ?? '';
  const payload = `NEBO Руна дня | ${dayKey} | 1: ${r0} | 2: ${r1} | 3: ${r2} | ключ: ${salt}`;
  const hash = sha256Hex(payload);
  return { payload, hash, shortHash: `#${hash.slice(0, 10)}`, salt };
}

export type RuneSpreadId = 'three' | 'money' | 'one';

export type RuneSpreadDef = {
  id: RuneSpreadId;
  count: number;
  title: string;
  sub: string;
  price: string;
  slots: readonly string[];
};

export const RUNE_SPREAD_DEFS: readonly RuneSpreadDef[] = [
  { id: 'three', count: 3, title: 'Три руны', sub: 'Что было, что сейчас, что дальше', price: '49 ₽', slots: ['Что было', 'Что сейчас', 'Что дальше'] },
  { id: 'money', count: 3, title: 'Деньги и дело', sub: 'Опора, преграда и итог', price: '49 ₽', slots: ['Опора', 'Преграда', 'Итог'] },
  { id: 'one', count: 1, title: 'Да или нет', sub: 'Один камень, быстрый ответ', price: '49 ₽', slots: ['Ответ'] },
];

export function getRuneSpreadDef(spreadId?: string): RuneSpreadDef {
  return RUNE_SPREAD_DEFS.find((item) => item.id === spreadId) ?? RUNE_SPREAD_DEFS[0];
}

export type SealedRuneBag = {
  spreadId: RuneSpreadId;
  spreadName: string;
  dateKey: string;
  salt: string;
  stones: Rune[];
  payload: string;
  hash: string;
  shortHash: string;
};

/** Deals 9 face-down stones from the full 24-rune Elder Futhark pouch and seals all 9 positions with SHA-256 BEFORE the user picks. */
export function dealRuneBag(
  dateKey: string,
  bagSize = 9,
  customRandom?: () => number,
  spreadId: string = 'three',
): SealedRuneBag {
  const def = getRuneSpreadDef(spreadId);
  const bag = [...RUNES];
  for (let i = bag.length - 1; i > 0; i -= 1) {
    const j = Math.floor(cryptoRandomFloat(customRandom) * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  const stones = bag.slice(0, Math.max(def.count, Math.min(bagSize, bag.length)));
  const salt = cryptoRandomSalt8(customRandom);
  const list = stones.map((rune, idx) => `${idx + 1}: ${rune.name}`).join(' | ');
  const payload = `NEBO Руны расклад | ${def.title} | ${dateKey} | ${list} | ключ: ${salt}`;
  const hash = sha256Hex(payload);
  return {
    spreadId: def.id,
    spreadName: def.title,
    dateKey,
    salt,
    stones,
    payload,
    hash,
    shortHash: `#${hash.slice(0, 10)}`,
  };
}

export type ResolvedRuneSpread = {
  spreadId: RuneSpreadId;
  spreadName: string;
  cast: Array<[string, string, string]>;
  meaning: string;
  advice: string;
  pickedIndices: number[];
};

/** Resolves the exact runes the user tapped from a pre-sealed rune bag. */
export function resolveRuneSpread(
  sealed: SealedRuneBag,
  pickedIndices: readonly number[],
): ResolvedRuneSpread {
  const def = getRuneSpreadDef(sealed.spreadId);
  const valid = pickedIndices
    .filter((idx, pos, arr) => Number.isInteger(idx) && idx >= 0 && idx < sealed.stones.length && arr.indexOf(idx) === pos)
    .slice(0, def.count);
  const indices = valid.length === def.count ? valid : Array.from({ length: def.count }, (_, idx) => idx);
  const picked = indices.map((idx) => sealed.stones[idx]);
  const cast: Array<[string, string, string]> = picked.map((rune, slotIdx) => {
    const text = def.count === 1
      ? `${rune.day} ${rune.now}`
      : slotIdx === 0 ? rune.past : slotIdx === 1 ? rune.now : rune.next;
    return [def.slots[slotIdx] ?? `Руна ${slotIdx + 1}`, rune.slug, text];
  });
  const anchor = picked[Math.floor(picked.length / 2)] ?? picked[0];
  const last = picked[picked.length - 1] ?? picked[0];
  return {
    spreadId: def.id,
    spreadName: def.title,
    cast,
    meaning: anchor.day,
    advice: last.advice,
    pickedIndices: indices,
  };
}
