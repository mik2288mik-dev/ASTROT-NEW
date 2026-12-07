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
    keyword: "Лёгкость и счастливый случай",
    day: "Шут - карта свежего ветра, лёгкого сердца и приятных неожиданностей. Сегодня жизнь сама подкидывает интересные повороты, если не держать всё в жёстких рамках и не бояться пойти новым маршрутом.",
    past: "Всё началось с живого любопытства и смелости шагнуть в новое без лишних страхов. Именно эта открытость и запустила перемены.",
    now: "Перед тобой открытая дорога и много свободы. Не усложняй - иногда самый простой и лёгкий шаг оказывается самым удачным.",
    next: "Впереди неожиданное знакомство, поездка или свежий опыт, который подарит настоящее вдохновение.",
    advice: "Скажи «да» чему-то непривычному - даже маленькая перемена маршрута или планов поднимет настроение.",
  },

  {
    n: 1, roman: 'I', slug: 'magician', name: 'Маг',
    keyword: "Твой день и твоя сила",
    day: "Маг - карта уверенности, таланта и ясности. Сегодня всё складывается в твоих руках удивительно ладно: нужные слова находятся сами, люди прислушиваются, а задумки получают зелёный свет.",
    past: "Ты уже не раз находил выход из непростых ситуаций благодаря смекалке и характеру. Этот опыт снова работает на тебя.",
    now: "У тебя уже есть всё, чтобы повернуть ситуацию в свою пользу. Не сомневайся в себе - твоё слово сейчас имеет особый вес.",
    next: "Первый смелый шаг быстро даст ощутимый отклик и откроет ещё больше возможностей.",
    advice: "Верь в себя и смело проявляй инициативу - сегодня мир охотно идёт тебе навстречу.",
  },

  {
    n: 2, roman: 'II', slug: 'priestess', name: 'Верховная Жрица',
    keyword: "Тонкое чутьё и тайный знак",
    day: "Верховная Жрица - карта глубокой интуиции и скрытого смысла. Сегодня ты чувствуешь людей и события тоньше обычного: не торопись верить первым словам, прислушайся к своему внутреннему голосу - он не подведёт.",
    past: "В этой истории многое осталось между строк. Твоё самое первое тихое ощущение тогда оказалось точнее чужих обещаний.",
    now: "Сейчас лучше не торопить события и не раскрывать все свои карты сразу. Спокойное наблюдение даст тебе больше ответов, чем расспросы.",
    next: "Очень скоро откроется важная подробность, и всё, что казалось туманным, станет кристально ясным.",
    advice: "Доверяй первому внутреннему ощущению и не спеши давать быстрых обещаний - ответ придёт сам.",
  },

  {
    n: 3, roman: 'III', slug: 'empress', name: 'Императрица',
    keyword: "Тепло, красота и изобилие",
    day: "Императрица - одна из самых тёплых и щедрых карт колоды. Сегодня день красоты, уюта и приятных плодов: всё, во что ты вкладываешь любовь и душу, расцветает и возвращается к тебе добром.",
    past: "То хорошее, что окружает тебя сейчас, выросло из твоей искренней заботы и щедрости сердца.",
    now: "Вокруг тебя живая, плодородная энергия. Позволь себе наслаждаться моментом - красотой, вкусом, теплом близких.",
    next: "Впереди время достатка, уюта и радостных новостей, особенно в семье и любви.",
    advice: "Порадуй себя и любимых чем-то по-настоящему приятным - вкусным ужином, цветами или тёплым объятием.",
  },

  {
    n: 4, roman: 'IV', slug: 'emperor', name: 'Император',
    keyword: "Надёжность и уверенная опора",
    day: "Император - карта крепкой опоры, достоинства и защиты. Сегодня ты твёрдо стоишь на ногах: рядом чувствуется стабильность, а спокойное и уверенное слово быстро наводит ясность вокруг.",
    past: "Твоя твёрдость и умение держать слово помогли выстоять и сохранить то, что тебе по-настоящему дорого.",
    now: "Ситуация в твоих руках. Спокойная уверенность и чёткие границы сейчас работают лучше любых споров.",
    next: "Впереди крепкий и надёжный период, когда можно спокойно опираться на то, что ты построил.",
    advice: "Опирайся на здравый смысл и не позволяй чужим капризам сбивать твой спокойный настрой.",
  },

  {
    n: 5, roman: 'V', slug: 'hierophant', name: 'Иерофант',
    keyword: "Мудрый совет и добрая традиция",
    day: "Иерофант - карта житейской мудрости, наставничества и душевного доверия. Сегодня рядом окажется человек с добрым и точным взглядом, а проверенный временем путь принесёт спокойствие и уверенность.",
    past: "Важную роль сыграл чей-то мудрый совет, семейная поддержка или жизненный урок, который до сих пор тебя выручает.",
    now: "Не нужно всё нести на себе в одиночку - тёплый разговор с тем, кому ты доверяешь, снимет половину сомнений.",
    next: "Впереди период согласия, уважения и новых знаний, которые пригодятся надолго.",
    advice: "Поговори по душам с человеком, чьё мнение ты ценишь - одно его слово может многое расставить по местам.",
  },

  {
    n: 6, roman: 'VI', slug: 'lovers', name: 'Влюблённые',
    keyword: "Выбор по сердцу и близость",
    day: "Влюблённые - карта искренних чувств, притяжения и честного выбора по душе. Сегодня особенно тепло в общении с близкими, а если стоишь перед выбором - выбирай то, от чего по-настоящему радуется сердце.",
    past: "Поворотным моментом стало решение, принятое по любви и велению сердца, а не из чужих ожиданий.",
    now: "Время искренности без масок и недомолвок. Когда говоришь от души, люди сразу отвечают тем же теплом.",
    next: "Впереди сближение, тёплое признание и чувство, что рядом действительно твой человек.",
    advice: "Скажи близкому человеку что-то тёплое и настоящее - искренность сегодня творит чудеса.",
  },

  {
    n: 7, roman: 'VII', slug: 'chariot', name: 'Колесница',
    keyword: "Победа и попутный ветер",
    day: "Колесница - карта яркого движения вперёд, куража и победы. Сегодня у тебя попутный ветер: обстоятельства складываются удачно, а смелость и решительность приносят быстрый и красивый результат.",
    past: "Ты уже не раз показывал, что умеешь держать руль крепко, даже на крутых поворотах. Именно это вывело тебя вперёд.",
    now: "Дорога открыта - смело иди туда, куда давно тянет, и не оглядывайся на чужие сомнения.",
    next: "Впереди заметный рывок, удачная поездка или победа, которой ты будешь по-настоящему гордиться.",
    advice: "Действуй смело и с удовольствием - сегодня удача любит тех, кто не сомневается в себе.",
  },

  {
    n: 8, roman: 'VIII', slug: 'strength', name: 'Сила',
    keyword: "Мягкая мощь и доброе сердце",
    day: "Сила - карта внутреннего благородства, тепла и невероятной выдержки. Сегодня твоё спокойствие и доброжелательность сильнее любого напора: мягким словом ты добьёшься того, чего другие не пробьют криком.",
    past: "Ты прошёл через непростой момент с достоинством и мягкостью - именно это сделало тебя ещё сильнее.",
    now: "Твоя главная суперсила сейчас - тёплое сердце и ровный тон. Перед искренней добротой тает даже самое упрямое сопротивление.",
    next: "Терпение и мягкость приведут к красивой победе и глубокому уважению окружающих.",
    advice: "Отвечай теплом и достоинством - спокойная улыбка сегодня откроет больше дверей, чем любой спор.",
  },

  {
    n: 9, roman: 'IX', slug: 'hermit', name: 'Отшельник',
    keyword: "Время услышать себя",
    day: "Отшельник - карта внутренней мудрости и честного разговора с собой. Сегодня не нужно оглядываться на чужие мнения и пытаться всем угодить: правильный ответ уже есть у тебя внутри, просто в обычной беготне его легко пропустить.",
    past: "Спокойное время наедине с собой помогло тебе увидеть суть вещей и понять, что действительно важно.",
    now: "Сейчас лучше не слушать десяток чужих советов. Доверься собственному опыту и внутреннему фонарику - ты сам всё чувствуешь точнее других.",
    next: "Внутри появится редкое спокойствие и ясность, с которыми легко идти дальше своим путём.",
    advice: "Побудь немного в своём собственном ритме и сделай то, чего хочется именно тебе, без чужих подсказок.",
  },

  {
    n: 10, roman: 'X', slug: 'wheel', name: 'Колесо Фортуны',
    keyword: "Удачный поворот судьбы",
    day: "Колесо Фортуны - карта счастливого случая и перемен к лучшему. Сегодня судьба может подбросить приятное совпадение, неожиданную встречу или удачный шанс - лови волну с лёгким сердцем.",
    past: "Обстоятельства резко развернулись, но именно этот поворот вывел тебя туда, где открылись новые двери.",
    now: "Колесо уже повернулось в твою сторону - не держись за старый сценарий, если жизнь предлагает вариант получше.",
    next: "Впереди полоса везения и приятных перемен, которые придут сами собой, как по волшебству.",
    advice: "Присматривайся к случайным совпадениям и неожиданным предложениям - среди них может оказаться твой счастливый билет.",
  },

  {
    n: 11, roman: 'XI', slug: 'justice', name: 'Справедливость',
    keyword: "Честный баланс и ясность",
    day: "Справедливость - карта правды, равновесия и честного итога. Сегодня всё встаёт на свои места: спорные моменты проясняются, а честный и прямой разговор приносит облегчение обеим сторонам.",
    past: "Всё, что происходит сейчас, - честный отклик на твои прежние поступки и верность себе.",
    now: "Смотри на вещи прямо и без иллюзий: правда сейчас на твоей стороне и защищает тебя лучше любых хитростей.",
    next: "Справедливое решение принесёт долгожданное спокойствие и вернёт чувство гармонии.",
    advice: "Будь честен с собой и с другими - сегодня искренность и прямой взгляд работают безотказно.",
  },

  {
    n: 12, roman: 'XII', slug: 'hanged', name: 'Повешенный',
    keyword: "Новый взгляд на привычное",
    day: "Повешенный - карта неожиданного озарения. Если что-то сегодня не складывается по старому сценарию, не переживай: стоит посмотреть на ситуацию под другим углом - и сразу откроется простое и красивое решение.",
    past: "Небольшая заминка в прошлом уберегла тебя от лишней ошибки и позволила заметить то, чего ты раньше не видел.",
    now: "Не нужно ломиться в закрытую дверь - чуть смени угол зрения, и рядом сразу окажется открытый проход.",
    next: "Как только отпустишь напряжение, всё сдвинется само собой - мягко и намного удачнее, чем ты загадывал.",
    advice: "Посмотри на волнующий вопрос глазами стороннего наблюдателя - свежее решение окажется на удивление простым.",
  },

  {
    n: 13, roman: 'XIII', slug: 'death', name: 'Смерть',
    keyword: "Обновление и чистый лист",
    day: "В Таро это не страшная карта, а знак большого обновления. Старая страница мягко закрывается, уходит всё отжившее и тяжелое - и на освободившееся место уже спешит свежий, светлый период.",
    past: "Один непростой этап уже позади, и вместе с ним ушло то, что давно отнимало у тебя радость.",
    now: "Не жалей о том, что естественно заканчивается - впереди ждёт куда более живая и радостная глава.",
    next: "Начинается заметное обновление: почувствуешь, будто распахнули окно и в комнату вошёл свежий воздух.",
    advice: "Отпусти с благодарностью то, что давно себя изжило - сразу станет легче и светлее на душе.",
  },

  {
    n: 14, roman: 'XIV', slug: 'temperance', name: 'Умеренность',
    keyword: "Гармония и душевный покой",
    day: "Умеренность - карта редкого внутреннего покоя и золотой середины. Сегодня всё складывается мягко и без надрыва: люди легко находят общий язык, а на душе царит приятное чувство равновесия.",
    past: "Твоё умение сгладить острые углы и не рубить сгоряча сохранило мир и добрые отношения.",
    now: "Всё созревает в своё идеальное время. Не торопи события - гармония уже рядом и бережёт тебя.",
    next: "Впереди ровный, светлый и очень спокойный период, когда всё встаёт на свои места.",
    advice: "Береги своё хорошее настроение и не бросайся в крайности - сегодня золотая середина дарит больше всего радости.",
  },

  {
    n: 15, roman: 'XV', slug: 'devil', name: 'Дьявол',
    keyword: "Свобода от лишних соблазнов",
    day: "Дьявол - карта сильных желаний, азарта и проверки на свободу. Сегодня легко поддаться сиюминутному порыву или чужому влиянию - но стоит улыбнуться и заметить эту ловушку, как ты снова хозяин положения.",
    past: "Когда-то сильное увлечение или привычка затянули сильнее, чем хотелось, зато дали отличный жизненный опыт.",
    now: "Замечай, где ты действуешь по-настоящему от души, а где просто идёшь на поводу у мимолётного соблазна.",
    next: "Стоит один раз легко сказать «нет» лишнему - и почувствуешь невероятный прилив свободы и лёгкости.",
    advice: "Выбирай сегодня то, о чём завтра вспомнишь с улыбкой, а не с сожалением - твоя свобода дороже сиюминутных порывов.",
  },

  {
    n: 16, roman: 'XVI', slug: 'tower', name: 'Башня',
    keyword: "Свежий ветер перемен",
    day: "Башня - карта внезапного прозрения и освобождения. Если сегодня что-то пойдёт не по плану или откроется неожиданная правда - не пугайся: уходит только лишнее и непрочное, расчищая дорогу к лучшему.",
    past: "Неожиданный поворот однажды встряхнул привычный уклад, но в итоге открыл перед тобой гораздо более честную дорогу.",
    now: "Не держись за то, что само просится на выход. Когда пыль уляжется, ты увидишь, сколько света освободилось вокруг.",
    next: "После короткой встряски наступит поразительная ясность и начнётся гораздо более крепкий и счастливый этап.",
    advice: "Встречай неожиданности спокойно и с юмором - за резкой переменой часто прячется очень удачный подарок судьбы.",
  },

  {
    n: 17, roman: 'XVII', slug: 'star', name: 'Звезда',
    keyword: "Надежда, вдохновение и свет",
    day: "Звезда - одна из самых светлых и нежных карт колоды. Она приносит вдохновение, светлую надежду и тихую уверенность, что всё обязательно сложится хорошо - ты на верной дороге, и небо тебя бережёт.",
    past: "Даже в непростые минуты тебя согревала мечта и тихая вера, что впереди обязательно станет светлее.",
    now: "В сердце возвращается лёгкость и вдохновение. Позволь себе мечтать смелее - сейчас твои желания слышны особенно ясно.",
    next: "Впереди светлая полоса, душевное обновление и исполнение того, о чём ты давно по-доброму мечтал.",
    advice: "Подумай о том, что искренне тебя вдохновляет, и позволь себе сегодня хоть чуть-чуть приблизиться к своей мечте.",
  },

  {
    n: 18, roman: 'XVIII', slug: 'moon', name: 'Луна',
    keyword: "Тонкие чувства и сны",
    day: "Луна - карта глубоких чувств, богатого воображения и вещих снов. Сегодня настроение может быть чуть более чутким, чем обычно: не верь тревожным догадкам - в реальности всё гораздо добрее, чем рисует фантазия.",
    past: "Когда не хватало ясности, воображение дорисовывало лишнее, хотя на деле всё оказалось намного проще.",
    now: "Отделяй реальные факты от вечерних сомнений. Твоя чуткость прекрасна для творчества и любви, а тревоги скоро рассеются.",
    next: "Туман быстро уйдёт, и на смену сомнениям придёт спокойная, тёплая ясность.",
    advice: "Если в голову закрались сомнения - не додумывай худшее, а просто по-доброму спроси и улыбнись.",
  },

  {
    n: 19, roman: 'XIX', slug: 'sun', name: 'Солнце',
    keyword: "Радость, удача и тепло",
    day: "Солнце - самая счастливая и лучистая карта Таро. Сегодня день искренней радости, удачи и тёплого общения: тебя хорошо понимают, рядом светлые люди, а хорошие новости приходят легко и вовремя.",
    past: "У тебя уже был светлый момент, когда всё получалось само собой и рядом были искренние, тёплые люди.",
    now: "Время радоваться жизни открыто и от души. Не прячь свои таланты и улыбку - сегодня ты буквально светишься.",
    next: "Впереди счастливые события, тёплые встречи и отличный результат, который принесёт настоящую радость.",
    advice: "Поделись хорошим настроением с близкими и позволь себе радоваться дню без всяких оговорок.",
  },

  {
    n: 20, roman: 'XX', slug: 'judgement', name: 'Суд',
    keyword: "Пробуждение и важный зов",
    day: "Суд - карта обновления, освобождения и нового дыхания. Сегодня может прийти важная новость, тёплый привет из прошлого или ясное понимание, как перевернуть старую страницу и начать жить ещё полнее.",
    past: "Прошлый опыт сделал тебя мудрее и помог понять, что для тебя действительно ценно.",
    now: "Пришло время простить старые мелочи - и себе, и другим - и шагнуть вперёд с лёгким сердцем.",
    next: "Тебя ждёт приятное обновление и чувство, будто открылось второе дыхание.",
    advice: "Отпусти старые сомнения с лёгкой душой - сейчас отличный момент услышать то, куда тебя давно зовёт сердце.",
  },

  {
    n: 21, roman: 'XXI', slug: 'world', name: 'Мир',
    keyword: "Счастливый итог и полнота жизни",
    day: "Мир - карта гармонии, благодарности и красивого завершения. Всё складывается в цельную и радостную картину: сегодня чувствуешь, что ты на своём месте, а перед тобой открыт весь большой и добрый мир.",
    past: "Ты прошёл большой путь и собрал богатый опыт, которым по праву можно гордиться.",
    now: "Время ощутить полноту жизни и порадоваться тому хорошему, что уже есть рядом с тобой.",
    next: "Впереди открытые горизонты, приятные путешествия, тёплые встречи и новый счастливый виток.",
    advice: "Поблагодари себя и судьбу за всё хорошее, что уже есть - сегодня мир особенно щедр на добрые знаки.",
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
    'Сила показывает, сколько терпения и мягкой выдержки у тебя уже есть - и как бережно ты умеешь проходить непростые повороты.',
    'Звезда возвращает простой вопрос: от чего у тебя снова загорятся глаза и вернётся лёгкость на душе?',
    'Колесо Фортуны обещает скорый добрый поворот. Не отмахивайся от новых вариантов - удачный шанс уже близко.',
  ],
  meaning: 'Карты не призывают резко всё ломать. Они показывают, что пора перестать терпеть через силу: впереди намечается очень светлый поворот, если пойдёшь навстречу ему с лёгким сердцем.',
  advice: 'Вспомни две-три простые радости, от которых тебе правда становится легче и теплее жить, и подари себе одну из них уже на этой неделе.',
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
