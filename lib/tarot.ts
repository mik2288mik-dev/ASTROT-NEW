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
    day: "Хороший день, чтобы попробовать что-то непривычное без страха ошибиться. Не жди идеального плана - сегодня удача на стороне тех, кто делает первый шаг налегке.",
    past: "Всё началось с живого любопытства и решения рискнуть, не зная всех ответов заранее. Именно эта лёгкость и сдвинула историю с места.",
    now: "Перед тобой открытое поле и полная свобода выбора. Не усложняй: достаточно простого шага, который легко сделать уже сейчас.",
    next: "История готовит неожиданный поворот и свежий опыт. Оставь себе пространство для манёвра - лучшее решение откроется прямо в пути.",
    advice: "Попробуй одну новую идею в маленьком масштабе - просто чтобы проверить, твоё ли это.",
  },

  {
    n: 1, roman: 'I', slug: 'magician', name: 'Маг',
    keyword: "Всё нужное уже у тебя в руках",
    day: "Сильный, собранный день: у тебя хватает и ума, и навыков, чтобы сдвинуть важное дело самому. Не жди подсказок со стороны - твоя инициатива сегодня сработает лучше всего.",
    past: "У тебя уже получалось превратить идею в реальный результат своими руками. Один из тех приёмов снова сработает и сейчас.",
    now: "Все нужные инструменты и знания уже у тебя есть. Собери фокус в одну точку и переходи от мыслей к действию.",
    next: "Как только появится первый живой результат, дело быстро наберёт обороты. Даже черновик уже откроет нужные двери.",
    advice: "Возьми дело, которое давно крутится в голове, и сделай первый рабочий шаг уже сегодня.",
  },

  {
    n: 2, roman: 'II', slug: 'priestess', name: 'Верховная Жрица',
    keyword: "Пауза и внимание к деталям",
    day: "Часть картины сегодня ещё скрыта, поэтому лучше не рубить с плеча. Больше слушай, наблюдай и доверяй своему тихому внутреннему ощущению - скоро всплывёт важная деталь.",
    past: "В этой истории многое осталось между строк. Твоё первое тихое ощущение тогда было точнее, чем громкие слова вокруг.",
    now: "Сейчас не время форсировать события и требовать быстрых ответов. Побудь в роли наблюдателя - скрытые детали скоро проявятся сами.",
    next: "То, что сейчас кажется туманным, сложится в ясную картину, как только появятся недостающие факты. Ответ придёт спокойно и вовремя.",
    advice: "Не давай быстрых обещаний до вечера - пауза «подумаю и отвечу завтра» сэкономит силы.",
  },

  {
    n: 3, roman: 'III', slug: 'empress', name: 'Императрица',
    keyword: "Тепло, уют и хороший результат",
    day: "Тёплый и щедрый день. Хорошо идут дела, в которые ты вкладываешь душу, забота о себе, доме и близких. Всё, чему ты сегодня уделишь внимание, быстро откликнется добром.",
    past: "То, что радует тебя сегодня, выросло из твоей искренней заботы и терпеливого внимания в прошлом.",
    now: "Сейчас особенно хорошо растёт всё, во что ты вкладываешь тепло, а не суету. Позаботься о своём комфорте и о деле, которое тебе по душе.",
    next: "Впереди ощутимая отдача, уют и плоды твоих усилий. Дай хорошим вещам созреть спокойно, без спешки.",
    advice: "Порадуй себя или близкого простой приятной мелочью - вкусным ужином, заботой или тёплым словом.",
  },

  {
    n: 4, roman: 'IV', slug: 'emperor', name: 'Император',
    keyword: "Ясный порядок и опора",
    day: "День про чёткость и здравый смысл. Сейчас выигрывает не суета, а спокойный план: разложи дела по полочкам, обозначь границы и реши, что сегодня действительно главное.",
    past: "Навести порядок раньше помогли чёткие правила и твёрдость. Именно дисциплина удержала ситуацию от хаоса.",
    now: "Отдели то, на что ты реально влияешь, от чужой суеты. Спокойный расчёт и ясные границы сейчас дают максимальную опору.",
    next: "Когда распределятся роли и сроки, дело встанет на крепкие рельсы. Ты сможешь управлять процессом спокойно и уверенно.",
    advice: "Закрой один рабочий или бытовой вопрос, в котором давно не хватало понятных правил или сроков.",
  },

  {
    n: 5, roman: 'V', slug: 'hierophant', name: 'Иерофант',
    keyword: "Мудрый совет и проверенный путь",
    day: "Сегодня не нужно изобретать велосипед. Проверенный способ, чужой опыт или разговор с человеком, которому ты доверяешь, помогут решить задачу в два раза быстрее.",
    past: "Важную роль сыграл чей-то опыт, традиция или разговор с наставником. Один из тех уроков до сих пор работает на тебя.",
    now: "Опирайся на проверенные методы и не стесняйся спросить того, кто уже проходил этот путь. Мудрый совет сэкономит недели.",
    next: "Обучение, обмен опытом и надёжные принципы выведут дело на новый уровень. Скоро и твои знания пригодятся другим.",
    advice: "Спроси совета у того, кто уже проходил похожую ситуацию - одно его наблюдение многое прояснит.",
  },

  {
    n: 6, roman: 'VI', slug: 'lovers', name: 'Влюблённые',
    keyword: "Искренность и важный выбор",
    day: "День про честность с собой и близость с людьми. Если нужно выбрать между «надо» и тем, к чему правда лежит душа, прислушайся к сердцу - там самый точный ответ.",
    past: "Ситуацию во многом определил выбор сердцем - решение, принятое ради близкого человека или по-настоящему важной ценности.",
    now: "Настал момент честного разговора с собой и с тем, кто рядом. Назови прямо, чего ты хочешь на самом деле, без полутонов.",
    next: "Искренность сблизит и снимет лишние сомнения. Выбор, сделанный в согласии с собой, принесёт спокойствие и тепло.",
    advice: "Скажи близкому человеку прямо о том, что для тебя важно, без намёков и обид.",
  },

  {
    n: 7, roman: 'VII', slug: 'chariot', name: 'Колесница',
    keyword: "Уверенный ход вперёд",
    day: "Энергичный день, когда дела реально сдвигаются с места. Главное - не распыляться сразу на пять задач: выбери одно приоритетное направление и держи темп.",
    past: "Ты уже доказал, что умеешь держать руль, когда вокруг штормит. Упорство и собранность вывели тебя в нынешнюю точку.",
    now: "Пора выбрать одну главную цель и не размениваться на отвлекающие мелочи. Когда фокус собран, преграды уходят быстро.",
    next: "Скорость заметно вырастет, и дело уверенно пойдёт к результату. Главное - держать курс и не дёргаться из стороны в сторону.",
    advice: "Выбери одну главную задачу дня и доведи её до результата, не отвлекаясь на мелочи.",
  },

  {
    n: 8, roman: 'VIII', slug: 'strength', name: 'Сила',
    keyword: "Спокойная выдержка сильнее напора",
    day: "Сегодня побеждает мягкость и внутреннее спокойствие. Там, где давление только вызовет сопротивление, спокойный тон и терпение откроют любые двери.",
    past: "Ты прошёл через непростой момент благодаря выдержке, а не крику. Спокойное достоинство тогда сработало лучше любого давления.",
    now: "Будь твёрдым в главном и бережным в подаче. Спокойная уверенность сейчас приручит любую сложную эмоцию и любой трудный разговор.",
    next: "Терпение и мягкая настойчивость принесут то, чего невозможно было добиться рывком. Ты выйдешь из ситуации ещё крепче.",
    advice: "Если кто-то выводит из себя, сделай паузу на минуту - спокойная реакция сегодня сильнее спора.",
  },

  {
    n: 9, roman: 'IX', slug: 'hermit', name: 'Отшельник',
    keyword: "Тишина помогает найти ответ",
    day: "Сегодня полезно чуть сбавить темп и отдохнуть от лишнего шума. В тишине мысли быстро выстроятся в порядок, и ты поймёшь, что тебе действительно нужно, а что навязано извне.",
    past: "Время наедине с собой помогло тебе увидеть суть, которую невозможно было разглядеть в общей суете.",
    now: "Дай себе немного тишины и отложи чужие мнения. Твой собственный внутренний компас сейчас видит путь гораздо точнее.",
    next: "Когда шум уляжется, станет ясно, какой шаг по-настоящему твой. Дальше ты пойдёшь без спешки, но безошибочно.",
    advice: "Выдели хотя бы 20 минут только для себя - прогулка или чашка чая без телефона вернут ясность.",
  },

  {
    n: 10, roman: 'X', slug: 'wheel', name: 'Колесо Фортуны',
    keyword: "Удачный поворот и перемены",
    day: "День неожиданных совпадений и перемен к лучшему. То, что стояло на месте, может сдвинуться само собой - оставайся гибким и не держись жёстко за старый сценарий.",
    past: "Обстоятельства резко поменялись без предупреждения, но ты сумел перестроиться и не потерял равновесие.",
    now: "Колесо снова пришло в движение, и старый сценарий уже меняется. Смотри по сторонам и подстраивай план под новые вводные.",
    next: "Впереди свежий поворот и удачное стечение обстоятельств. Кто готов быстро поймать волну, выиграет больше всех.",
    advice: "Если сегодня поступит неожиданное предложение или поменяются планы - присмотрись, в этом может быть удачный шанс.",
  },

  {
    n: 11, roman: 'XI', slug: 'justice', name: 'Справедливость',
    keyword: "Факты, честность и баланс",
    day: "День требует трезвой головы и честных договорённостей. Хорошо разбираться с документами, цифрами и спорными вопросами - всё встанет на свои места, если опираться на факты.",
    past: "То, что происходит сейчас, напрямую выросло из прежнего решения или данного слова. Всё встало ровно по заслугам.",
    now: "Взвесь факты без эмоций и проверь, чтобы условия были честными для всех сторон - и в первую очередь для тебя.",
    next: "Прозрачные договорённости закроют старые споры и дадут крепкий баланс. Честная позиция окажется самой выгодной.",
    advice: "Прежде чем делать вывод или подписывать что-то, спокойно проверь цифры и детали.",
  },

  {
    n: 12, roman: 'XII', slug: 'hanged', name: 'Повешенный',
    keyword: "Пауза и свежий взгляд",
    day: "Если какое-то дело сегодня буксует - не дави на него силой. Это знак взять короткую паузу и посмотреть на ситуацию под другим углом: решение окажется проще, чем казалось.",
    past: "Вынужденная остановка в прошлом сбила привычный ритм, но заставила увидеть то, мимо чего ты раньше пробегал.",
    now: "Не пытайся пробить стену лбом - остановись и переверни картинку. Стоит сменить угол зрения, и тупик окажется входом.",
    next: "Как только изменится сам взгляд на задачу, сдвиг пойдёт легко и без лишней борьбы.",
    advice: "Отложи упрямый вопрос до завтра или спроси себя: как бы на это посмотрел другой человек?",
  },

  {
    n: 13, roman: 'XIII', slug: 'death', name: 'Смерть',
    keyword: "Завершение старого ради нового",
    day: "В Таро это не страшная карта, а карта обновления. Один этап или старая привычка уже отжили своё - как только ты спокойно их отпустишь, сразу появится лёгкость и место для нового.",
    past: "Одна глава уже закрылась, и именно это освободило тебя от того, что давно тянуло назад.",
    now: "Пора честно отпустить то, что держится только по привычке. Чем спокойнее ты закроешь старую дверь, тем быстрее вернётся энергия.",
    next: "После завершения старого этапа наступит заметное обновление. Не спеши заполнять паузу чем попало - скоро придёт твоё.",
    advice: "Закрой одно дело или откажись от одной мелочи, которая давно тянет силы, но уже не приносит радости.",
  },

  {
    n: 14, roman: 'XIV', slug: 'temperance', name: 'Умеренность',
    keyword: "Спокойный ритм без крайностей",
    day: "Ровный, гармоничный день. Лучше всего сегодня получается то, что делается без спешки и надрыва - найди золотую середину между делами и отдыхом.",
    past: "Ситуацию вытянуло твоё умение сглаживать углы и соединять разные подходы без резких движений.",
    now: "Не бросайся из крайности в крайность - делай мягкие, точные настройки. Спокойный ритм сейчас даёт лучший результат.",
    next: "Всё постепенно придёт в равновесие, и нужная пропорция найдётся сама. Впереди ровный и устойчивый отрезок.",
    advice: "Не бросайся в крайности: делай дела в своём спокойном темпе и вовремя остановись отдохнуть.",
  },

  {
    n: 15, roman: 'XV', slug: 'devil', name: 'Дьявол',
    keyword: "Не ведись на лишние соблазны",
    day: "Карта предупреждает о том, что легко затягивает: импульсивные траты, лишний скроллинг, чужие манипуляции или споры на эмоциях. Как только ты это замечаешь - ты снова главный.",
    past: "В какой-то момент сработал соблазн быстрого облегчения или привязанность, которая незаметно забрала много сил.",
    now: "Присмотрись, где ты действуешь на автомате, из страха или ради чужого одобрения. Осознанность сразу снимает эти цепи.",
    next: "Стоит один раз сказать «нет» старой ловушке - и она потеряет власть над тобой. Ты вернёшь себе свободу выбора.",
    advice: "Поймай момент, когда делаешь что-то на автомате или «назло», и остановись на секунду раньше.",
  },

  {
    n: 16, roman: 'XVI', slug: 'tower', name: 'Башня',
    keyword: "Резкая перемена очищает путь",
    day: "Планы сегодня могут неожиданно поменяться, или вскроется правда, которую долго обходили стороной. Не пугайся: рушится только то, что и так держалось на честном слове.",
    past: "Резкое событие встряхнуло старый порядок и мгновенно показало, где конструкция была хрупкой.",
    now: "Не трать силы на попытки склеить то, что уже треснуло. Спокойно оцени, что осталось целым - на этом и будешь строить дальше.",
    next: "Когда пыль осядет, дышать станет намного легче. На чистом месте получится выстроить что-то по-настоящему крепкое.",
    advice: "Если что-то пошло не по плану, не паникуй - выдохни и займись одной самой понятной задачей.",
  },

  {
    n: 17, roman: 'XVII', slug: 'star', name: 'Звезда',
    keyword: "Светлая надежда и вдохновение",
    day: "Очень мягкий, обнадёживающий день. Возвращается вера в себя, приходят хорошие идеи и ощущение, что ты движешься в правильную сторону - даже если путь ещё впереди.",
    past: "В непростое время тебя удержала светлая мечта и вера в то, что впереди обязательно станет легче.",
    now: "Сил и воздуха становится больше - возвращайся к тому, от чего у тебя загораются глаза. Ты на верной дороге.",
    next: "Впереди спокойное восстановление и ясный ориентир. Маленькие шаги в сторону мечты скоро дадут заметный свет.",
    advice: "Сделай сегодня один небольшой шаг к мечте или делу, от которого у тебя загораются глаза.",
  },

  {
    n: 18, roman: 'XVIII', slug: 'moon', name: 'Луна',
    keyword: "Не додумывай лишнего",
    day: "День повышенной чувствительности: легко накрутить себя из-за короткого сообщения или неясного тона. Не принимай тревожные догадки за факты - скоро всё прояснится.",
    past: "В прошлом не хватало ясности, и пустые места приходилось заполнять догадками и лишними переживаниями.",
    now: "Эмоции и усталость сгущают краски сильнее, чем нужно. Отдели реальные факты от того, что дорисовала тревога.",
    next: "Туман скоро рассеется, и вместо страшных сценариев останутся простые, понятные вещи. Главное - не рубить сгоряча.",
    advice: "Если что-то тревожит - просто спокойно уточни, вместо того чтобы додумывать худшее.",
  },

  {
    n: 19, roman: 'XIX', slug: 'sun', name: 'Солнце',
    keyword: "Ясный день, удача и поддержка",
    day: "Одна из самых светлых карт колоды. Сегодня тебя хорошо слышат, дела складываются ясно и открыто, а в общении больше тепла и искренней поддержки.",
    past: "В этой истории уже был тёплый, светлый период, когда всё давалось легко и рядом были свои люди.",
    now: "Всё выходит на свет: время радоваться, быть открытым и не прятать свои успехи. Тепло, которое ты отдаёшь, вернётся вдвойне.",
    next: "Впереди ясность, удачный итог и искренняя радость. Можно смело заявлять о себе и делиться результатом.",
    advice: "Не скромничай: скажи вслух о своей идее или поделись хорошей новостью с близкими.",
  },

  {
    n: 20, roman: 'XX', slug: 'judgement', name: 'Суд',
    keyword: "Время важного решения",
    day: "Может напомнить о себе старый вопрос или дело из прошлого - но теперь ты смотришь на него мудрее. Хороший момент поставить точку в сомнениях и выбрать, куда идти дальше.",
    past: "Прошлый опыт стал для тебя важной проверкой и показал, как сильно ты вырос за это время.",
    now: "Пришло время честно подвести черту и перестать откладывать решение, которое давно созрело внутри.",
    next: "Как только ты назовёшь свой выбор вслух, откроется новая, гораздо более свободная глава.",
    advice: "Ответь честно на вопрос, который давно откладывал - после этого сразу станет легче дышать.",
  },

  {
    n: 21, roman: 'XXI', slug: 'world', name: 'Мир',
    keyword: "Красивый итог и чувство опоры",
    day: "День завершённости и благодарности себе. Что-то важное складывается в цельную картину - самое время оглянуться, заметить свой путь и позволить себе порадоваться результату.",
    past: "Большой и важный цикл уже сложился в цельный опыт, который стал твоим надёжным фундаментом.",
    now: "Пазл сошёлся: ты дошёл до красивого рубежа и имеешь полное право гордиться проделанной дорогой.",
    next: "Завершив это дело, ты выйдешь на новый уровень с лёгким сердцем. Впереди широкий горизонт и свобода выбора.",
    advice: "Поблагодари себя за то, что уже получилось, и не беги сразу в новую гонку - выдохни и отметь результат.",
  },
  ...TAROT_MINOR_CARDS,
];

export const TAROT_DECK_LABEL = `Уэйт - Смит · ${TAROT_CARDS.length} карт`;
export const TAROT_DECK_DETAILS = 'Полная точная цифровая копия классической колоды: 22 старших и 56 младших арканов. Честная раздача с проверкой SHA-256.';

export const TAROT_QUESTIONS: readonly string[] = [
  'Что мне сейчас важно понять?',
  'Стоит ли мне менять работу в ближайшее время?',
  'Что происходит в моих отношениях?',
  'На что мне сейчас направить силы?',
];

export const TAROT_EXAMPLE = {
  who: 'Кати',
  question: 'Стоит ли мне менять работу в ближайшее время?',
  keys: ['strength', 'star', 'wheel'],
  texts: [
    'Сила показывает, сколько выдержки у тебя уже ушло на то, чтобы держать лицо и тянуть текущую работу на себе.',
    'Звезда возвращает главный вопрос: от какого дела у тебя снова загорятся глаза и появится вкус к дню?',
    'Колесо Фортуны открывает окно для перемен. Не закрывайся от новых вариантов - удачный поворот уже близко.',
  ],
  meaning: 'Расклад про то, что ты уже переросла прежний ритм и готова спокойно присмотреться к новому месту - без резких рывков, но с ясной верой в себя.',
  advice: 'Открой пару интересных вакансий и выпиши три вещи, которые тебе важны в новой работе - это сразу задаст верный вектор.',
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

/** Resolves the exact cards the user tapped from a pre-sealed fan. */
export function resolveTarotSpread(
  sealed: SealedTarotFan,
  pickedIndices: readonly number[],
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
  const anchor = pickedCards[Math.floor(pickedCards.length / 2)]?.card ?? pickedCards[0].card;
  const finalCard = pickedCards[pickedCards.length - 1].card;
  const meaning = def.id === 'one'
    ? `${anchor.keyword}. ${anchor.day}`
    : `Центральная тема расклада - ${anchor.name} (${anchor.keyword.toLowerCase()}). ${anchor.now}`;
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
