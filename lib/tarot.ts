/**
 * Tarot for «Моя карта → Таро»: the full Waite–Smith deck (78 cards), the card of the day and the
 * three-card spread «Прошлое, сейчас, дальше». All texts are local, warm, direct and grounded in NEBO’s voice.
 */
import { TAROT_MINOR_CARDS } from './tarotMinorArcana';

export type TarotCard = {
  n: number;
  roman: string;
  slug: string;
  name: string;
  keyword: string;
  day: string;
  past: string;
  now: string;
  next: string;
  advice: string;
};

export const TAROT_BACK = '/assets/tarot/back.webp';

/** Each card has its NEBO face in /assets/tarot/<slug>.webp. */
export const TAROT_FACE_DIR = '/assets/tarot';

export const TAROT_CARDS: readonly TarotCard[] = [
  {
    n: 0, roman: '0', slug: 'fool', name: 'Шут',
    keyword: "Лёгкий старт и новый опыт",
    day: "Хороший день, чтобы попробовать что-то новое без лишних страхов. Не жди идеального момента - сегодня проще всего сдвинуться с места, если отнестись к происходящему легче.",
    past: "Всё началось с простого интереса и желания рискнуть, не зная заранее, чем всё закончится. Именно эта лёгкость и сдвинула дело с места.",
    now: "Перед тобой свободный выбор и ничего лишнего не держит. Не усложняй: достаточно одного простого шага, который можно сделать прямо сейчас.",
    next: "Впереди неожиданный поворот и новый опыт. Не загадывай всё до мелочей - лучшее решение найдётся уже по дороге.",
    advice: "Попробуй новую идею в малом виде - просто чтобы на деле понять, твоё это или нет.",
  },

  {
    n: 1, roman: 'I', slug: 'magician', name: 'Маг',
    keyword: "Всё нужное уже у тебя есть",
    day: "Собранный и сильный день: у тебя хватает и головы, и умения, чтобы самому сдвинуть важное дело. Не жди, пока кто-то подтолкнёт - твоя инициатива сегодня сработает лучше всего.",
    past: "Ты уже не раз превращал обычную идею в живой результат своими руками. Тот опыт снова пригодится и сейчас.",
    now: "Всё, что нужно для дела, уже у тебя в руках. Не распыляйся на мелочи - выбери одно и переходи от мыслей к действию.",
    next: "Как только появится первый живой результат, всё сразу пойдёт бодрее. Даже простая первая проба откроет дорогу дальше.",
    advice: "Возьми дело, о котором давно думаешь, и сделай по нему первый конкретный шаг уже сегодня.",
  },

  {
    n: 2, roman: 'II', slug: 'priestess', name: 'Верховная Жрица',
    keyword: "Пауза и внимание к деталям",
    day: "Сегодня видно ещё не всё, поэтому лучше не спешить с выводами. Больше слушай, присматривайся и доверяй своему чутью - скоро всплывёт важная подробность.",
    past: "В этой истории многое осталось недосказанным. Твоё самое первое тихое ощущение тогда было точнее чужих громких слов.",
    now: "Сейчас не время давить и требовать быстрых ответов. Побудь немного в стороне и понаблюдай - скрытые детали скоро проявятся сами.",
    next: "То, что сейчас кажется непонятным, сложится в ясную картину, когда появятся недостающие факты. Ответ придёт вовремя.",
    advice: "Не давай быстрых обещаний прямо сейчас - спокойная пауза «подумаю и отвечу завтра» сбережёт нервы.",
  },

  {
    n: 3, roman: 'III', slug: 'empress', name: 'Императрица',
    keyword: "Тепло, забота и хороший плод",
    day: "Тёплый и щедрый день. Хорошо идут дела, в которые ты вкладываешь душу, забота о себе, доме и близких. То, чему ты сегодня уделишь внимание, быстро откликнется добром.",
    past: "То хорошее, что есть сейчас, выросло из твоей искренней заботы и терпения раньше.",
    now: "Сейчас лучше всего получается то, что делаешь спокойно и с теплом, а не через суету. Позаботься о себе и о том, что тебе правда дорого.",
    next: "Впереди приятная отдача, уют и заметный результат. Не подгоняй события - пусть всё созреет спокойно.",
    advice: "Порадуй себя или близкого простой приятной вещью - вкусным ужином, вниманием или добрым словом.",
  },

  {
    n: 4, roman: 'IV', slug: 'emperor', name: 'Император',
    keyword: "Порядок и понятные правила",
    day: "День про трезвую голову и порядок. Сегодня выигрывает не беготня, а простой план: разложи дела по полочкам, обозначь свои границы и реши, что действительно важно.",
    past: "Навести порядок раньше помогли понятные правила и твёрдость. Именно это не дало ситуации развалиться.",
    now: "Отдели то, на что ты реально влияешь, от чужой суеты. Спокойный расчёт и ясные договорённости сейчас работают лучше всего.",
    next: "Когда станет понятно, кто за что отвечает и в какие сроки, дело встанет на крепкие рельсы. Ты сможешь вести его спокойно.",
    advice: "Закрой один давний вопрос, в котором не хватало чётких правил или понятного срока.",
  },

  {
    n: 5, roman: 'V', slug: 'hierophant', name: 'Иерофант',
    keyword: "Хороший совет и проверенный путь",
    day: "Сегодня не нужно всё придумывать с нуля. Проверенный способ, чужой опыт или разговор с человеком, которому ты доверяешь, помогут разобраться в два раза быстрее.",
    past: "Важную роль сыграл чей-то совет, семейный опыт или разговор с умным человеком. Один из тех уроков до сих пор тебя выручает.",
    now: "Опирайся на то, что уже проверено делом, и не стесняйся спросить того, кто это уже проходил. Толковый совет сэкономит кучу времени.",
    next: "Учёба, обмен опытом и простые честные правила выведут ситуацию на новый уровень. Скоро уже у тебя будут спрашивать совета.",
    advice: "Поговори с человеком, который уже проходил похожую ситуацию - один его взгляд многое прояснит.",
  },

  {
    n: 6, roman: 'VI', slug: 'lovers', name: 'Влюблённые',
    keyword: "Честность с собой и важный выбор",
    day: "День про искренность и близость. Если приходится выбирать между «так надо» и тем, к чему правда лежит душа, прислушайся к себе - там самый честный ответ.",
    past: "Ситуацию во многом повернул выбор по душе - решение, которое ты принял ради близкого человека или важной для себя вещи.",
    now: "Пора честно поговорить с собой и с тем, кто рядом. Скажи прямо, чего ты хочешь на самом деле, без намёков и полутонов.",
    next: "Откровенность сблизит и снимет лишние сомнения. Когда выбираешь по совести и по душе, внутри сразу становится спокойнее.",
    advice: "Скажи близкому человеку прямо о том, что для тебя сейчас важно - спокойно, без обид и угадаек.",
  },

  {
    n: 7, roman: 'VII', slug: 'chariot', name: 'Колесница',
    keyword: "Уверенный ход вперёд",
    day: "Бодрый день, когда дела реально сдвигаются с места. Главное - не хвататься сразу за пять вещей: выбери одно главное дело и держи темп.",
    past: "Ты уже доказал себе, что умеешь держать руль, даже когда вокруг всё шатается. Упорство и вывело тебя в нынешнюю точку.",
    now: "Выбери одну главную цель и не отвлекайся на мелочи. Когда понимаешь, куда идёшь, лишние преграды уходят быстро.",
    next: "Дело заметно ускорится и пойдёт к понятному результату. Главное - не метаться из стороны в сторону.",
    advice: "Не разрывайся сразу на пять сторон - выбери сейчас одно самое важное для тебя и спокойно двигайся туда.",
  },

  {
    n: 8, roman: 'VIII', slug: 'strength', name: 'Сила',
    keyword: "Спокойствие сильнее давления",
    day: "Сегодня выигрывают мягкость и выдержка. Там, где напор только вызовет злость и упрямство, спокойный тон и терпение решат вопрос намного быстрее.",
    past: "Ты прошёл через непростой момент за счёт выдержки, а не крика. Спокойствие тогда сработало лучше любого давления.",
    now: "Оставайся твёрдым в главном, но говори по-доброму. Ровный тон сейчас поможет пройти даже самый сложный разговор.",
    next: "Терпение и мягкая настойчивость дадут то, чего невозможно было выбить рывком. Ты выйдешь из этого ещё увереннее.",
    advice: "Если кто-то выводит из себя, возьми паузу на минуту - спокойный ответ сейчас сильнее любого спора.",
  },

  {
    n: 9, roman: 'IX', slug: 'hermit', name: 'Отшельник',
    keyword: "Спокойно подумать наедине с собой",
    day: "Сегодня полезно немного сбавить обороты и отдохнуть от лишней суеты. Когда никто не дёргает, мысли быстро встают на место и становится понятно, что нужно именно тебе.",
    past: "Время наедине с собой помогло разглядеть главное, что было трудно увидеть в общей беготне.",
    now: "Сейчас лучше не слушать десяток чужих советов. Побудь немного один и спокойно разберись сам - ты уже чувствуешь правильный ответ.",
    next: "Когда лишний шум утихнет, станет ясно, какой шаг действительно твой. Дальше пойдёшь без спешки и без лишних сомнений.",
    advice: "Выдели хотя бы 20 минут только для себя - обычная прогулка или чай без телефона быстро вернут ясность в голове.",
  },

  {
    n: 10, roman: 'X', slug: 'wheel', name: 'Колесо Фортуны',
    keyword: "Удачный поворот и перемены",
    day: "День неожиданных совпадений и перемен к лучшему. То, что долго стояло на месте, может сдвинуться само - не держись мёртвой хваткой за старый план.",
    past: "Обстоятельства резко поменялись без предупреждения, но ты сумел быстро перестроиться и не растерялся.",
    now: "Ситуация сдвинулась с мёртвой точки, и старый расклад уже меняется. Смотри по сторонам и подстраивайся под новые условия.",
    next: "Впереди хороший поворот и удачный шанс. Выиграет тот, кто вовремя его заметит и не испугается перемен.",
    advice: "Если планы вдруг поменяются или появится неожиданное предложение - не отмахивайся сразу, присмотрись.",
  },

  {
    n: 11, roman: 'XI', slug: 'justice', name: 'Справедливость',
    keyword: "Факты и честный расклад",
    day: "День про трезвую голову и честные договорённости. Всё встанет на свои места быстрее, если смотреть на реальные факты, а не на догадки.",
    past: "То, что происходит сейчас, прямо связано с прежним решением или данным словом. Всё вернулось ровно так, как было заложено.",
    now: "Посмотри на факты без лишних эмоций и проверь, чтобы условия были честными для всех - и для тебя в первую очередь.",
    next: "Прозрачные договорённости закроют старые споры и вернут спокойствие. Честная позиция окажется самой надёжной.",
    advice: "Прежде чем делать вывод или соглашаться на что-то, спокойно перепроверь факты и детали.",
  },

  {
    n: 12, roman: 'XII', slug: 'hanged', name: 'Повешенный',
    keyword: "Пауза и другой взгляд",
    day: "Если какое-то дело сегодня упёрлось и не идёт - не дави на него силой. Лучше остановиться на чуть-чуть и посмотреть с другой стороны: решение окажется проще.",
    past: "Вынужденная пауза сбила привычный темп, но заставила заметить то, мимо чего ты раньше проходил.",
    now: "Не пытайся пробить стену лбом - остановись и посмотри на всё с другой стороны. Иногда достаточно сменить взгляд, и тупик исчезает сам.",
    next: "Как только изменится сам взгляд на ситуацию, дело сдвинется легко и без лишней борьбы.",
    advice: "Отложи упрямый вопрос до завтра или представь, как бы на него посмотрел сторонний человек.",
  },

  {
    n: 13, roman: 'XIII', slug: 'death', name: 'Смерть',
    keyword: "Отпустить старое ради нового",
    day: "В Таро это не страшная карта, а знак обновления. Что-то старое уже отжило своё - как только спокойно это отпустишь, сразу станет легче и появится место для нового.",
    past: "Один важный этап уже закончился, и это освободило тебя от того, что давно тянуло назад.",
    now: "Пора честно отпустить то, что держится только по привычке. Не цепляйся за отжившее - без него дышать станет проще.",
    next: "После завершения старой истории начнётся заметное обновление. Не торопись сразу заполнять пустоту чем попало - скоро придёт твоё.",
    advice: "Закрой одно давнее дело или откажись от мелочи, которая давно забирает силы и не радует.",
  },

  {
    n: 14, roman: 'XIV', slug: 'temperance', name: 'Умеренность',
    keyword: "Спокойный ритм без крайностей",
    day: "Ровный и спокойный день. Лучше всего сегодня получается то, что делаешь без спешки и надрыва - найди нормальную середину между делами и отдыхом.",
    past: "Ситуацию выручило твоё умение сгладить острые углы и договориться без резких движений.",
    now: "Не бросайся из крайности в крайность - правь детали понемногу. Спокойный темп сейчас принесёт лучший результат.",
    next: "Всё постепенно выровняется и войдёт в нормальную колею. Впереди спокойный и понятный отрезок.",
    advice: "Не загоняй себя: делай дела в своём спокойном темпе и вовремя остановись передохнуть.",
  },

  {
    n: 15, roman: 'XV', slug: 'devil', name: 'Дьявол',
    keyword: "Не ведись на лишние ловушки",
    day: "Карта напоминает о вещах, которые незаметно затягивают: импульсивные поступки, чужое давление, споры на нервах или вредные привычки. Как только замечаешь это - снова держишь себя в руках.",
    past: "В какой-то момент сработал соблазн пойти лёгким путём или привязанность, которая забрала много сил.",
    now: "Присмотрись, где ты действуешь на автомате, из страха или чтобы кому-то угодить. Как только увидишь это честно, оно потеряет власть.",
    next: "Стоит один раз спокойно сказать «нет» старой ловушке - и сразу вернётся ощущение свободы.",
    advice: "Поймай момент, когда делаешь что-то на автомате или назло, и остановись на секунду раньше.",
  },

  {
    n: 16, roman: 'XVI', slug: 'tower', name: 'Башня',
    keyword: "Резкая перемена убирает лишнее",
    day: "Планы сегодня могут резко поменяться или всплывёт правда, которую долго обходили стороной. Не пугайся: сыплется только то, что и так держалось на честном слове.",
    past: "Неожиданное событие встряхнуло привычный порядок и сразу показало, где было слабое место.",
    now: "Не трать силы на то, чтобы склеить уже треснувшее. Спокойно посмотри, что осталось целым - на этом и строй дальше.",
    next: "Когда первая суета уляжется, дышать станет намного легче. На чистом месте получится выстроить что-то по-настоящему крепкое.",
    advice: "Если всё пошло не так, как ты рассчитывал, не дёргайся на эмоциях - выдохни и сделай один самый простой понятный шаг.",
  },

  {
    n: 17, roman: 'XVII', slug: 'star', name: 'Звезда',
    keyword: "Надежда и свет впереди",
    day: "Очень светлый и спокойный день. Возвращается вера в себя, появляются хорошие мысли и чувство, что ты идёшь в верную сторону - пусть даже путь ещё не закончен.",
    past: "В непростое время тебя удержала мечта и простая вера, что дальше обязательно станет легче.",
    now: "Сил становится больше - возвращайся к тому, от чего у тебя правда загораются глаза. Ты идёшь правильно.",
    next: "Впереди спокойное восстановление и ясное понимание, куда двигаться. Небольшие шаги к своей цели скоро дадут заметный результат.",
    advice: "Сделай сегодня один маленький шаг к тому, о чём давно мечтаешь и что тебя по-настоящему радует.",
  },

  {
    n: 18, roman: 'XVIII', slug: 'moon', name: 'Луна',
    keyword: "Не накручивай себя заранее",
    day: "День, когда легко додумать лишнего из-за короткого ответа или чужого тона. Не принимай тревожные догадки за правду - скоро всё прояснится само.",
    past: "Раньше не хватало ясности, и пустые места приходилось заполнять догадками и лишними переживаниями.",
    now: "Усталость и эмоции сгущают краски сильнее, чем есть на самом деле. Отдели реальные факты от того, что дорисовала тревога.",
    next: "Туман скоро разойдётся, и вместо страшных мыслей останутся обычные понятные вещи. Главное - не рубить сгоряча.",
    advice: "Если что-то тревожит - просто спокойно спроси и уточни, вместо того чтобы накручивать себя.",
  },

  {
    n: 19, roman: 'XIX', slug: 'sun', name: 'Солнце',
    keyword: "Ясность, удача и поддержка",
    day: "Одна из самых тёплых карт колоды. Сегодня тебя хорошо слышат, дела складываются открыто и понятно, а от людей больше искренней поддержки.",
    past: "В этой истории уже был светлый период, когда всё давалось легко и рядом были свои люди.",
    now: "Всё становится понятным и открытым: не прячь свои успехи и радуйся хорошему. Тепло, которое ты отдаёшь, вернётся обратно.",
    next: "Впереди ясность, хороший итог и искренняя радость. Можно смело говорить о себе и делиться результатом.",
    advice: "Не скромничай: расскажи о своей идее вслух или поделись хорошей новостью с близкими.",
  },

  {
    n: 20, roman: 'XX', slug: 'judgement', name: 'Суд',
    keyword: "Время принять важное решение",
    day: "Может напомнить о себе старый вопрос или дело из прошлого - но теперь ты смотришь на него взрослее. Хороший момент закрыть сомнения и решить, куда идти дальше.",
    past: "Прошлый опыт стал хорошей проверкой и показал, как сильно ты вырос за это время.",
    now: "Пришло время честно определиться и перестать откладывать решение, которое давно созрело.",
    next: "Как только ты назовёшь свой выбор вслух, станет заметно легче и откроется новый, свободный этап.",
    advice: "Ответь честно на вопрос, который давно откладывал - после этого сразу снимет камень с души.",
  },

  {
    n: 21, roman: 'XXI', slug: 'world', name: 'Мир',
    keyword: "Хороший итог и завершённость",
    day: "День хорошего итога и спокойной гордости за себя. Что-то важное наконец складывается в цельную картину - оглянись назад и порадуйся, сколько уже пройдено.",
    past: "Большой отрезок уже сложился в крепкий опыт, на который теперь можно уверенно опираться.",
    now: "Пазл сошёлся: ты дошёл до красивого рубежа и по праву можешь быть доволен собой.",
    next: "Завершив это дело, ты перейдёшь на новый этап с лёгкой головой. Впереди хороший простор для выбора.",
    advice: "Похвали себя за то, что уже получилось, и не беги сразу в новую гонку - выдохни и отметь итог.",
  },
  ...TAROT_MINOR_CARDS,
];

export const TAROT_DECK_LABEL = `Уэйт - Смит · ${TAROT_CARDS.length} карт`;
export const TAROT_DECK_DETAILS = 'Полная точная цифровая копия классической колоды: 22 старших и 56 младших арканов. Честная раздача с проверкой SHA-256.';

export const TAROT_QUESTIONS: readonly string[] = [
  'Что мне сейчас важно понять?',
  'Куда мне двигаться в ближайший месяц?',
  'Что происходит в моих отношениях?',
  'На что мне сейчас направить силы?',
];

export const TAROT_EXAMPLE = {
  who: '',
  question: 'Что сейчас главное для моего пути и спокойствия?',
  keys: ['strength', 'star', 'wheel'],
  texts: [
    'Сила показывает, сколько терпения у тебя уже ушло на то, чтобы держать лицо и тянуть всё на себе.',
    'Звезда возвращает простой вопрос: от какого дела и какого ритма у тебя снова загорятся глаза?',
    'Колесо Фортуны обещает скорый поворот. Не отмахивайся от новых вариантов - удачный шанс уже близко.',
  ],
  meaning: 'Карты не призывают резко всё бросать. Они показывают, что старый режим «терпеть до последнего» уже не работает, а впереди намечается хороший поворот, если ты спокойно к нему подготовишься.',
  advice: 'Выпиши для себя две-три вещи, от которых тебе правда становится легче и интереснее жить, и начни с самой простой уже на этой неделе.',
} as const;

export type SpreadPosition = 'past' | 'now' | 'next';
export const SPREAD_POSITIONS: ReadonlyArray<{ id: SpreadPosition; label: string; verb: string }> = [
  { id: 'past', label: 'Прошлое', verb: 'Что было' },
  { id: 'now', label: 'Сейчас', verb: 'Что есть' },
  { id: 'next', label: 'Дальше', verb: 'К чему идёт' },
];

// ───────────── Draws ─────────────

function hashString(text: string): number {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** The card of the day: the same for one person for the whole day, different from day to day. */
export function cardOfTheDay(userId: string, dayKey: string): TarotCard {
  return TAROT_CARDS[hashString(`tarot:${userId}:${dayKey}`) % TAROT_CARDS.length];
}

/** Three distinct cards dealt face-down for the person today; whichever slot (0/1/2) they draw becomes their card of the day. */
export function dayCardTrio(userId: string, dayKey: string): [TarotCard, TarotCard, TarotCard] {
  const n = TAROT_CARDS.length;
  const i0 = hashString(`tarot:${userId}:${dayKey}:0`) % n;
  let i1 = hashString(`tarot:${userId}:${dayKey}:1`) % n;
  while (i1 === i0) i1 = (i1 + 1) % n;
  let i2 = hashString(`tarot:${userId}:${dayKey}:2`) % n;
  while (i2 === i0 || i2 === i1) i2 = (i2 + 1) % n;
  return [TAROT_CARDS[i0], TAROT_CARDS[i1], TAROT_CARDS[i2]];
}

/** Three different cards, taken from the positions the person tapped on a shuffled deck. */
export function drawSpread(random: () => number = Math.random): [TarotCard, TarotCard, TarotCard] {
  const deck = [...TAROT_CARDS];
  for (let index = deck.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [deck[index], deck[swap]] = [deck[swap], deck[index]];
  }
  return [deck[0], deck[1], deck[2]];
}

export function spreadText(card: TarotCard, position: SpreadPosition): string {
  return card[position];
}

/** Monday of the week as a key, so the free spread renews every week. */
export function weekKeyOf(date: Date): string {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const shift = (monday.getDay() + 6) % 7;
  monday.setDate(monday.getDate() - shift);
  return `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, '0')}-${String(monday.getDate()).padStart(2, '0')}`;
}

export function cardImage(card: TarotCard): string | null {
  return `${TAROT_FACE_DIR}/${card.slug}.webp`;
}

export function tarotCardLabel(card: TarotCard): string {
  return card.roman ? `${card.roman} · ${card.name}` : card.name;
}

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function utf8Bytes(str: string): Uint8Array {
  if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(str);
  const out: number[] = [];
  for (let i = 0; i < str.length; i += 1) {
    let code = str.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff && i + 1 < str.length) {
      const low = str.charCodeAt(i + 1);
      if (low >= 0xdc00 && low <= 0xdfff) {
        code = 0x10000 + ((code - 0xd800) << 10) + (low - 0xdc00);
        i += 1;
      }
    }
    if (code < 0x80) out.push(code);
    else if (code < 0x800) out.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    else if (code < 0x10000) out.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    else out.push(0xf0 | (code >> 18), 0x80 | ((code >> 12) & 0x3f), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
  }
  return new Uint8Array(out);
}

/** Standard FIPS 180-4 SHA-256 hex digest (UTF-8), verifiable in any external SHA-256 calculator. */
export function sha256Hex(message: string): string {
  const bytes = utf8Bytes(message);
  const bitLenHi = Math.floor((bytes.length * 8) / 0x100000000);
  const bitLenLo = (bytes.length * 8) >>> 0;
  const paddedLen = (((bytes.length + 9 + 63) >> 6) << 6);
  const buf = new Uint8Array(paddedLen);
  buf.set(bytes);
  buf[bytes.length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(paddedLen - 8, bitLenHi, false);
  view.setUint32(paddedLen - 4, bitLenLo, false);

  let h0 = 0x6a09e667; let h1 = 0xbb67ae85; let h2 = 0x3c6ef372; let h3 = 0xa54ff53a;
  let h4 = 0x510e527f; let h5 = 0x9b05688c; let h6 = 0x1f83d9ab; let h7 = 0x5be0cd19;
  const w = new Uint32Array(64);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i += 1) w[i] = view.getUint32(offset + i * 4, false);
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let a = h0; let b = h1; let c = h2; let d = h3;
    let e = h4; let f = h5; let g = h6; let h = h7;
    for (let i = 0; i < 64; i += 1) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }
  return [h0, h1, h2, h3, h4, h5, h6, h7].map((v) => v.toString(16).padStart(8, '0')).join('');
}

export type DayCardProof = {
  payload: string;
  hash: string;
  shortHash: string;
  salt: string;
};

/** Provably-fair SHA-256 commitment for the 3 face-down daily cards before the user picks one. */
export function buildDayCardProof(
  cards: readonly { name: string }[],
  dayKey: string,
  saltSeed: string,
): DayCardProof {
  const salt = sha256Hex(`nebo-salt:${saltSeed}:${dayKey}`).slice(0, 8);
  const c0 = cards[0]?.name ?? '';
  const c1 = cards[1]?.name ?? '';
  const c2 = cards[2]?.name ?? '';
  const payload = `NEBO Таро | ${dayKey} | 1: ${c0} | 2: ${c1} | 3: ${c2} | ключ: ${salt}`;
  const hash = sha256Hex(payload);
  return { payload, hash, shortHash: `#${hash.slice(0, 10)}`, salt };
}

export type TarotSpreadId = 'three' | 'money' | 'one' | 'love' | 'feelings' | 'choice' | 'week';

export type TarotSpreadDef = {
  id: TarotSpreadId;
  count: number;
  title: string;
  sub: string;
  price: string;
  slots: readonly string[];
};

export const TAROT_SPREAD_DEFS: readonly TarotSpreadDef[] = [
  { id: 'three', count: 3, title: 'Прошлое, сейчас, дальше', sub: 'Три карты на любой вопрос', price: '49 ₽', slots: ['Прошлое', 'Сейчас', 'Дальше'] },
  { id: 'money', count: 4, title: 'Деньги и работа', sub: 'Четыре карты про доход и дело', price: '49 ₽', slots: ['Твой ресурс', 'Что тормозит', 'Откуда шанс', 'Главный шаг'] },
  { id: 'one', count: 1, title: 'Да или нет', sub: 'Одна карта, быстрый ответ', price: '49 ₽', slots: ['Ответ'] },
  { id: 'love', count: 5, title: 'Что будет с отношениями', sub: 'Пять карт про пару', price: '49 ₽', slots: ['Ты сейчас', 'Партнёр', 'Между вами', 'Препятствие', 'К чему идёт'] },
  { id: 'feelings', count: 3, title: 'Что он/она ко мне чувствует', sub: 'Мысли, чувства и намерения', price: '49 ₽', slots: ['Мысли о тебе', 'Чувства', 'Намерения'] },
  { id: 'choice', count: 6, title: 'Выбор из двух', sub: 'Если не можешь решить', price: '49 ₽', slots: ['Путь 1 · плюсы', 'Путь 1 · риски', 'Путь 2 · плюсы', 'Путь 2 · риски', 'Скрытое', 'Совет'] },
  { id: 'week', count: 7, title: 'Неделя вперёд', sub: 'Карта на каждый день', price: '49 ₽', slots: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'] },
];

export type SealedTarotFan = {
  spreadId: TarotSpreadId;
  spreadName: string;
  dateKey: string;
  salt: string;
  fan: TarotCard[];
  payload: string;
  hash: string;
  shortHash: string;
};

export function cryptoRandomFloat(customRandom?: () => number): number {
  if (customRandom) return customRandom();
  try {
    if (typeof globalThis !== 'undefined' && globalThis.crypto && typeof globalThis.crypto.getRandomValues === 'function') {
      const arr = new Uint32Array(1);
      globalThis.crypto.getRandomValues(arr);
      return arr[0] / 0x100000000;
    }
  } catch { /* fall back to Math.random */ }
  return Math.random();
}

export function cryptoRandomSalt8(customRandom?: () => number): string {
  let out = '';
  for (let i = 0; i < 8; i += 1) {
    out += Math.floor(cryptoRandomFloat(customRandom) * 16).toString(16);
  }
  return out;
}

export function getTarotSpreadDef(spreadId?: string): TarotSpreadDef {
  return TAROT_SPREAD_DEFS.find((item) => item.id === spreadId) ?? TAROT_SPREAD_DEFS[0];
}

/**
 * Deals a fresh 13-card face-down fan from the full 78-card Rider-Waite-Smith deck and
 * seals all 13 positions with SHA-256 BEFORE the user chooses any card.
 */
export function dealTarotFan(
  spreadId: string,
  dateKey: string,
  fanSize = 13,
  customRandom?: () => number,
): SealedTarotFan {
  const def = getTarotSpreadDef(spreadId);
  const deck = [...TAROT_CARDS];
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(cryptoRandomFloat(customRandom) * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  const fan = deck.slice(0, Math.max(def.count, Math.min(fanSize, deck.length)));
  const salt = cryptoRandomSalt8(customRandom);
  const list = fan.map((card, idx) => `${idx + 1}: ${tarotCardLabel(card)}`).join(' | ');
  const payload = `NEBO Таро расклад | ${def.title} | ${dateKey} | ${list} | ключ: ${salt}`;
  const hash = sha256Hex(payload);
  return {
    spreadId: def.id,
    spreadName: def.title,
    dateKey,
    salt,
    fan,
    payload,
    hash,
    shortHash: `#${hash.slice(0, 10)}`,
  };
}

function tarotReadingTextForSlot(card: TarotCard, spreadId: TarotSpreadId, slotIndex: number): string {
  if (spreadId === 'one') return `${card.day} ${card.now}`;
  if (spreadId === 'three') return slotIndex === 0 ? card.past : slotIndex === 1 ? card.now : card.next;
  if (spreadId === 'money') {
    if (slotIndex === 0) return card.day;
    if (slotIndex === 1) return card.past;
    if (slotIndex === 2) return card.next;
    return card.advice;
  }
  if (spreadId === 'feelings') {
    if (slotIndex === 0) return card.now;
    if (slotIndex === 1) return card.day;
    return card.next;
  }
  if (spreadId === 'love') {
    if (slotIndex === 0) return card.now;
    if (slotIndex === 1) return card.day;
    if (slotIndex === 2) return card.past;
    if (slotIndex === 3) return card.advice;
    return card.next;
  }
  if (spreadId === 'choice') {
    if (slotIndex === 0 || slotIndex === 2) return card.day;
    if (slotIndex === 1 || slotIndex === 3) return card.past;
    if (slotIndex === 4) return card.now;
    return card.advice;
  }
  return card.day;
}

export type ResolvedTarotSpread = {
  spreadId: TarotSpreadId;
  spreadName: string;
  cards: Array<{ label: string; name: string; fullName: string; img: string; fanIndex: number }>;
  reading: Array<[string, string, string]>;
  meaning: string;
  advice: string;
};

function suitClosingHint(card: TarotCard): string {
  if (card.n <= 21) return 'Здесь задета важная для тебя тема - не спеши и прими решение спокойно.';
  if (card.n <= 35) return 'Карты советуют не сидеть сложа руки: живой шаг сейчас даст больше, чем долгие раздумья.';
  if (card.n <= 49) return 'В этом вопросе главную роль играют чувства и честность с собой - слушай, от чего тебе спокойно.';
  if (card.n <= 63) return 'Сейчас лучше опираться на ясные факты и трезвую голову, а не на догадки.';
  return 'Результат придёт не рывком, а через простые, спокойные и понятные шаги.';
}

/** Resolves the exact cards the user tapped from a pre-sealed fan. */
export function resolveTarotSpread(
  sealed: SealedTarotFan,
  pickedIndices: readonly number[],
  question?: string,
): ResolvedTarotSpread {
  const def = getTarotSpreadDef(sealed.spreadId);
  const validIndices = pickedIndices
    .filter((idx, pos, arr) => Number.isInteger(idx) && idx >= 0 && idx < sealed.fan.length && arr.indexOf(idx) === pos)
    .slice(0, def.count);
  const indices = validIndices.length === def.count
    ? validIndices
    : Array.from({ length: def.count }, (_, idx) => idx);
  const pickedCards = indices.map((fanIndex) => ({ fanIndex, card: sealed.fan[fanIndex] }));
  const cards = pickedCards.map(({ fanIndex, card }, slotIndex) => ({
    label: def.slots[slotIndex] ?? `Карта ${slotIndex + 1}`,
    name: card.name,
    fullName: tarotCardLabel(card),
    img: cardImage(card) ?? `/assets/tarot/${card.slug}.webp`,
    fanIndex,
  }));
  const reading: Array<[string, string, string]> = pickedCards.map(({ card }, slotIndex) => [
    def.slots[slotIndex] ?? `Карта ${slotIndex + 1}`,
    tarotCardLabel(card),
    tarotReadingTextForSlot(card, def.id, slotIndex),
  ]);
  const firstCard = pickedCards[0].card;
  const anchor = pickedCards[Math.floor(pickedCards.length / 2)]?.card ?? firstCard;
  const finalCard = pickedCards[pickedCards.length - 1].card;
  const cleanQ = (question || '').trim();
  const lead = cleanQ ? 'Если собрать весь расклад по твоему вопросу' : 'Если собрать весь расклад вместе';
  const meaning = def.id === 'one'
    ? `Короткий ответ карты «${anchor.name}»: ${anchor.keyword.toLowerCase()}. ${suitClosingHint(anchor)}`
    : `${lead}: в основе лежит тема «${firstCard.keyword.toLowerCase()}», сейчас главное - «${anchor.keyword.toLowerCase()}», а ведёт всё к «${finalCard.keyword.toLowerCase()}». ${suitClosingHint(finalCard)}`;
  const advice = finalCard.advice;
  return {
    spreadId: def.id,
    spreadName: def.title,
    cards,
    reading,
    meaning,
    advice,
  };
}
