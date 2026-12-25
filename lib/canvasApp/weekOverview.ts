import type * as Astronomy from 'astronomy-engine';
import { aspectsAt, shiftCalendarDay, type Factor, type PersonalPoints } from './monthCalendar';
import { normalizeRequestLanguage, type RequestLanguage } from '../requestLanguage';

export const spheres = ['Любовь', 'Деньги', 'Работа', 'Запас сил', 'Общение'] as const;
export type Sphere = typeof spheres[number];

const SPHERE_LABELS: Record<RequestLanguage, Record<Sphere, string>> = {
  ru: {
    Любовь: 'Любовь',
    Деньги: 'Деньги',
    Работа: 'Работа',
    'Запас сил': 'Запас сил / энергия',
    Общение: 'Общение',
  },
  en: {
    Любовь: 'Love',
    Деньги: 'Money',
    Работа: 'Work',
    'Запас сил': 'Energy',
    Общение: 'Communication',
  },
  es: {
    Любовь: 'Amor',
    Деньги: 'Dinero',
    Работа: 'Trabajo',
    'Запас сил': 'Energía',
    Общение: 'Comunicación',
  },
};

export const sphereLabel = (sphere: Sphere, language: RequestLanguage = 'ru') =>
  SPHERE_LABELS[normalizeRequestLanguage(language) ?? 'ru'][sphere];

const themes: Record<Sphere, { planets: Factor['planet'][]; points: Factor['point'][] }> = {
  Любовь: { planets: ['Venus', 'Mars'], points: ['venus', 'moon'] },
  Деньги: { planets: ['Jupiter', 'Venus', 'Saturn'], points: ['venus', 'sun'] },
  Работа: { planets: ['Saturn', 'Mars', 'Sun'], points: ['sun', 'mars', 'mercury'] },
  'Запас сил': { planets: ['Mars', 'Sun'], points: ['mars', 'sun', 'moon'] },
  Общение: { planets: ['Mercury', 'Venus'], points: ['mercury', 'moon', 'ascendant'] },
};

const DATE_LOCALE: Record<RequestLanguage, string> = { ru: 'ru-RU', en: 'en-US', es: 'es-ES' };
export const dayLabel = (key: string, language: RequestLanguage = 'ru') =>
  new Date(key + 'T12:00Z').toLocaleDateString(DATE_LOCALE[normalizeRequestLanguage(language) ?? 'ru'], { timeZone: 'UTC', day: 'numeric', month: 'long' });

function affinity(sphere: Sphere, f: Factor) {
  const { planets, points } = themes[sphere];
  const a = planets.indexOf(f.planet), b = points.indexOf(f.point);
  if (a < 0 && b < 0) return 0;
  return (a < 0 ? 0 : a === 0 ? 1 : .65) + (b < 0 ? 0 : b === 0 ? .7 : .45);
}

function headline(sphere: Sphere, f: Factor, language: RequestLanguage = 'ru') {
  const good = f.tone === 'good';
  if (language === 'en') {
    switch (sphere) {
      case 'Любовь':
        if (f.point === 'moon') return good ? 'Warm time with people close to you' : 'Do not read too much into silence';
        if (f.planet === 'Mars') return good ? 'Good moment to make the first move' : 'Do not rush feelings or answers';
        return good ? 'Easy to speak from the heart' : 'Say it plainly instead of hinting';
      case 'Деньги':
        if (f.planet === 'Jupiter') return good ? 'Strong day for money and deals' : 'Keep a closer eye on your wallet';
        if (f.planet === 'Saturn') return good ? 'Good for agreements and numbers' : 'Take your time with money decisions';
        return good ? 'Good moment for income or smart buys' : 'Easy to overspend on impulse';
      case 'Работа':
        if (f.planet === 'Saturn') return good ? 'Work moves cleanly and steadily' : 'Do not take on extra load';
        return good ? 'Easy to move an important task forward' : 'Tasks ask for a bit more patience';
      case 'Запас сил':
        return good ? 'Bright day with plenty of drive' : 'Pace yourself and leave room to rest';
      case 'Общение':
        if (f.point === 'ascendant') return good ? 'People listen and remember what you say' : 'Do not judge by the first sentence';
        return good ? 'Easy to find common ground' : 'Keep your tone gentle in messages';
    }
  }
  if (language === 'es') {
    switch (sphere) {
      case 'Любовь':
        if (f.point === 'moon') return good ? 'Momento cálido con tu gente cercana' : 'No saques conclusiones de un silencio';
        if (f.planet === 'Mars') return good ? 'Buen momento para dar el primer paso' : 'No apresures sentimientos ni respuestas';
        return good ? 'Fácil hablar claro de lo que sientes' : 'Mejor decirlo directo, sin indirectas';
      case 'Деньги':
        if (f.planet === 'Jupiter') return good ? 'Día muy favorable para el dinero' : 'Mejor cuidar el bolsillo hoy';
        if (f.planet === 'Saturn') return good ? 'Bueno para acuerdos y cuentas claras' : 'Con el dinero, mejor sin prisa';
        return good ? 'Buen momento para ingresos o compras' : 'Fácil gastar de más por impulso';
      case 'Работа':
        if (f.planet === 'Saturn') return good ? 'El trabajo avanza firme y con resultado' : 'No te cargues con tareas de más';
        return good ? 'Fácil mover ese asunto importante' : 'Las tareas piden un poco más de paciencia';
      case 'Запас сил':
        return good ? 'Día con buen ritmo y ganas de hacer' : 'No te exijas de más y guarda descanso';
      case 'Общение':
        if (f.point === 'ascendant') return good ? 'Te escuchan bien y dejas buena huella' : 'No juzgues por la primera frase';
        return good ? 'Fácil ponerte de acuerdo con cualquiera' : 'Cuida el tono en los mensajes escritos';
    }
  }
  switch (sphere) {
    case 'Любовь':
      if (f.point === 'moon') return good ? 'Тёплое время для близких' : 'Не додумывай лишнего за других';
      if (f.planet === 'Mars') return good ? 'Хороший момент сделать первый шаг' : 'Не торопи чувства и ответы';
      return good ? 'Легко говорить о чувствах' : 'Лучше сказать прямо, без намёков';
    case 'Деньги':
      if (f.planet === 'Jupiter') return good ? 'Удачный денежный день' : 'Кошелёк лучше придержать';
      if (f.planet === 'Saturn') return good ? 'Хорошо для сделок и расчётов' : 'С деньгами лучше без спешки';
      return good ? 'Хороший момент для дохода и покупок' : 'Легко потратить лишнее';
    case 'Работа':
      if (f.planet === 'Saturn') return good ? 'Дела идут чётко и в плюс' : 'Не бери на себя лишнего';
      return good ? 'Легко сдвинуть важное дело' : 'Дела потребуют чуть больше терпения';
    case 'Запас сил':
      return good ? 'Бодрый день, сил хватает на многое' : 'Не загоняй себя, оставь время на отдых';
    case 'Общение':
      if (f.point === 'ascendant') return good ? 'Тебя отлично слышат и запоминают' : 'Не спеши судить по первому слову';
      return good ? 'Легко договориться с кем угодно' : 'В переписке лучше выбирать мягкий тон';
  }
}

function observation(sphere: Sphere, f: Factor, afterPeak = false, language: RequestLanguage = 'ru') {
  const good = f.tone === 'good';
  if (language === 'en') {
    switch (sphere) {
      case 'Любовь':
        if (f.point === 'ascendant') return good
          ? 'You come across as especially warm and magnetic today: people naturally lean in, and interest is easy to sense. Great day for a date or a new connection.'
          : 'Reserve can easily be misread as distance today. If someone matters to you, send a short warm note without making them guess.';
        if (f.point === 'moon') return good
          ? 'Time with people close to you feels calm and genuinely comforting today. A simple evening together beats a noisy crowd.'
          : 'Feelings run closer to the surface than usual: a brief pause or a clipped message can sting more than intended.';
        if (f.planet === 'Mars') return good
          ? 'Take the lead with confidence: inviting someone out, showing interest, or suggesting a spontaneous evening lands naturally today.'
          : 'You want clarity right away, yet pushing only tightens things up. Give the other person a little room and the talk softens by evening.';
        return good
          ? 'A warm day for flirting, making up, and honest words. What felt awkward to say earlier sounds natural and welcome now.'
          : 'Do not expect someone close to read your mind. Saying calmly what you want clears half the friction right away.';
      case 'Деньги':
        if (f.planet === 'Jupiter' && afterPeak && !good) {
          return 'Money slips out easily on big promises and overpriced options right now. Check the terms twice before committing.';
        }
        if (f.planet === 'Jupiter') return good
          ? 'One of the strongest money days of the week: a good offer, a pleasant bonus, or a confident price negotiation can go your way.'
          : 'More of a spending day than an earning day: small purchases add up fast, so save big buys for a steadier moment.';
        if (f.planet === 'Saturn') return good
          ? 'Clear-headed and practical for finances: good for confirming terms, sorting payments, and buying solid things that last.'
          : 'An unexpected expense or a payment delay can pop up. Stay calm, skip lending money, and avoid financial choices in a rush.';
        return good
          ? 'A helpful money day: you can spot a worthwhile purchase or agree on better terms, a discount, or a solid collaboration.'
          : 'The urge to spend on mood is higher today. If a purchase is not urgent, sleep on it and keep both your money and peace of mind.';
      case 'Работа':
        if (f.point === 'mercury') return good
          ? 'Your head is sharp: it is easy to untangle a tricky task, clear your inbox, and explain next steps cleanly to coworkers or clients.'
          : 'Work chats can get muddled fast. Put key agreements in writing in a few clear lines so nothing has to be redone.';
        if (f.planet === 'Saturn') return good
          ? 'Strong working rhythm: something that dragged on finally moves and starts showing clear, concrete results.'
          : 'A simple-looking task may take extra time due to small revisions. Stay steady without rushing and it will land better.';
        return good
          ? 'Good day to take initiative: people notice your work, back your ideas, and tasks you kept postponing go much faster.'
          : 'Do not try to finish everything in one sprint - rushing makes small details easy to miss. Handle the main thing calmly first.';
      case 'Запас сил':
        if (f.point === 'mars') return good
          ? 'Lively, active day: once you start moving or dive into something you enjoy, a second wind kicks in. Great for a walk, sport, or active plans.'
          : 'You want to get everything done at once, so any delay drains you quickly. Take brief breaks and do not fight what cannot be sped up.';
        if (f.point === 'venus') return good
          ? 'You have plenty of energy for what actually brings joy: good company, walks, hobbies, and fresh impressions recharge you fast.'
          : 'Your battery dips earlier than usual by evening. Drop optional plans without guilt and give yourself real rest.';
        return good
          ? 'Steady stamina through the day: routine tasks feel lighter, leaving room in the evening for a walk or pleasant company.'
          : 'Morning may feel full of momentum while fatigue hits abruptly later. Avoid overbooking your day and protect your sleep.';
      case 'Общение':
        if (f.point === 'ascendant') return good
          ? 'People enjoy listening to you today: conversations flow easily even in new company, and you leave a warm, lasting impression.'
          : 'First impressions can mislead today - give a person more than two short sentences before making up your mind.';
        if (f.planet === 'Mercury') return good
          ? 'The right words come easily, even for a conversation you have been putting off. Useful news and replies arrive on time.'
          : 'A plain message can sound sharper than intended today. For sensitive topics, a quick call beats short texts.';
        return good
          ? 'People are open and well-disposed today: easy to find allies, hear a helpful tip, and enjoy good conversation.'
          : 'If opinions split, avoid talking over each other - a calm exchange gets much further than a sharp debate.';
    }
  }
  if (language === 'es') {
    switch (sphere) {
      case 'Любовь':
        if (f.point === 'ascendant') return good
          ? 'Hoy transmites cercanía y atractivo natural: la gente busca conversar contigo y la simpatía se nota al instante. Buen día para una cita o conocer a alguien.'
          : 'Hoy tu reserva puede confundirse con frialdad. Si esa persona te importa, escribe algo cálido y claro sin dejarlo en misterio.';
        if (f.point === 'moon') return good
          ? 'Con tus personas cercanas el ambiente es especialmente cálido y tranquilo. Un plan sencillo en pareja o una charla sincera rinde más que el ruido.'
          : 'El ánimo está algo más sensible de lo habitual: una pausa corta o un mensaje seco puede doler más de lo que merece.';
        if (f.planet === 'Mars') return good
          ? 'Anímate a tomar la iniciativa: invitar a salir, mostrar interés o proponer un plan espontáneo sale natural y bien recibido hoy.'
          : 'Quisieras claridad al instante, pero presionar solo complica las cosas. Dale un poco de aire a la otra persona y por la tarde todo fluirá mejor.';
        return good
          ? 'Buen día para coquetear, reconciliarte y hablar con sinceridad. Lo que antes costaba decir en voz alta hoy suena cercano y oportuno.'
          : 'No esperes que la otra persona adivine lo que piensas. Decir con calma lo que deseas ahorra la mitad de los malentendidos.';
      case 'Деньги':
        if (f.planet === 'Jupiter' && afterPeak && !good) {
          return 'El dinero se escapa con facilidad ante promesas llamativas u opciones caras. Revisa dos veces las condiciones antes de aceptar.';
        }
        if (f.planet === 'Jupiter') return good
          ? 'Uno de los mejores días de la semana para el dinero: puede llegar un ingreso extra, una buena propuesta o un acuerdo favorable al negociar.'
          : 'Día más dado a gastos que a ganancias: las compras pequeñas se acumulan rápido, así que deja las grandes para otro momento.';
        if (f.planet === 'Saturn') return good
          ? 'Día práctico y claro para tus finanzas: bueno para cerrar acuerdos, ordenar pagos y comprar cosas duraderas que valen la pena.'
          : 'Puede aparecer un gasto imprevisto o un retraso en un pago. Mantén la calma, no prestes dinero ni decidas compras con prisa.';
        return good
          ? 'Buen clima financiero: puedes encontrar una compra acertada o acordar mejores condiciones, un descuento o una colaboración útil.'
          : 'Hoy cuesta más resistir una compra impulsiva. Si no es urgente, espera hasta mañana y cuidarás tanto tu bolsillo como tu tranquilidad.';
      case 'Работа':
        if (f.point === 'mercury') return good
          ? 'Tienes la mente despejada: resulta fácil resolver una tarea compleja, poner orden en correos y explicar con claridad lo que hace falta.'
          : 'En los chats de trabajo es fácil liarse o pasar algo por alto. Deja los acuerdos clave por escrito para no repetir trabajo.';
        if (f.planet === 'Saturn') return good
          ? 'Muy buen ritmo laboral: un asunto que llevaba tiempo atascado por fin avanza y empieza a dar un resultado claro y concreto.'
          : 'Una tarea sencilla puede llevar más tiempo por pequeños ajustes. No te frustres con las demoras: ir con paso firme funciona mejor.';
        return good
          ? 'Buen día para tomar la iniciativa: notan tu esfuerzo, apoyan tus ideas y las tareas pendientes avanzan con ganas.'
          : 'No intentes resolverlo todo de golpe porque la prisa hace olvidar detalles clave. Saca adelante lo principal con calma.';
      case 'Запас сил':
        if (f.point === 'mars') return good
          ? 'Día activo y con empuje: en cuanto empiezas a moverte o te dedicas a algo que disfrutas, te sobra ánimo. Ideal para caminar o hacer deporte.'
          : 'Quisieras abarcar todo a la vez y cualquier retraso te agota rápido. Haz pausas cortas y no pelees con lo que no puedes acelerar.';
        if (f.point === 'venus') return good
          ? 'Tienes ganas de sobra para lo que te alegra: encuentros, paseos, aficiones y planes vivos hoy te recargan mejor que nada.'
          : 'Hacia la noche el cansancio llega antes de lo normal. Cancela planes prescindibles sin culpa y regálate un buen descanso.';
        return good
          ? 'Buen nivel de ánimo durante todo el día: lo cotidiano sale ligero y al final todavía te quedan ganas para un paseo o una buena charla.'
          : 'Por la mañana parece que puedes con todo, pero al caer la tarde el cansancio llega de golpe. No llenes la agenda hasta el borde.';
      case 'Общение':
        if (f.point === 'ascendant') return good
          ? 'Hoy da gusto escucharte: la charla fluye incluso en ambientes nuevos y dejas una impresión muy cálida y cercana.'
          : 'La primera impresión puede engañar hoy: no juzgues a alguien por un par de frases secas y dale un poco más de margen a la charla.';
        if (f.planet === 'Mercury') return good
          ? 'Encuentras las palabras justas incluso para una conversación que venías postergando. Las respuestas y noticias llegan en buen momento.'
          : 'El tono escrito hoy se lee más brusco de lo que parece. Si el tema es delicado, conviene llamar o hablar en persona.';
        return good
          ? 'La gente está abierta y bien dispuesta hoy: es fácil encontrar aliados, recibir un buen consejo y disfrutar de una buena compañía.'
          : 'Si hay diferencias de opinión, no interrumpas ni cortes en seco: una charla tranquila logra mucho más que una discusión.';
    }
  }
  switch (sphere) {
    case 'Любовь':
      if (f.point === 'ascendant') return good
        ? 'Ты сейчас особенно притягателен: люди сами тянутся к общению, а симпатия считывается с полуслова. Хороший день для свидания или нового знакомства.'
        : 'Сдержанность сегодня легко принять за холодность. Если человек тебе правда важен, просто напиши что-нибудь тёплое без загадок.';
      if (f.point === 'moon') return good
        ? 'Рядом с близкими сегодня особенно тепло и спокойно. Самый простой вечер вдвоём или душевный разговор дадут больше радости, чем шумная компания.'
        : 'Настроение чуть острее обычного: даже короткая пауза или сухое сообщение от близкого может задеть сильнее, чем оно того стоит.';
      if (f.planet === 'Mars') return good
        ? 'Смело проявляй инициативу: позвать на встречу, признаться в симпатии или предложить спонтанный вечер сегодня получится легко и красиво.'
        : 'Хочется ясности прямо здесь и сейчас, но давление только всё испортит. Дай человеку чуть больше воздуха - к вечеру разговор пойдёт мягче.';
      return good
        ? 'Хороший день для флирта, примирения и искренних слов. То, что раньше было неловко сказать вслух, сегодня прозвучит тепло и вовремя.'
        : 'Не жди, что близкий человек угадает твои мысли сам. Спокойно скажи, чего хочется, и сразу уйдёт половина ненужных обид.';
    case 'Деньги':
      if (f.planet === 'Jupiter' && afterPeak && !good) {
        return 'Деньги сейчас легко утекают на громкие обещания и варианты подороже. Проверяй условия дважды и не вкладывайся в то, что не до конца понятно.';
      }
      if (f.planet === 'Jupiter') return good
        ? 'Один из самых денежных дней недели: может прийти приятный плюс, выгодное предложение или получится уверенно назвать свою цену и выиграть в переговорах.'
        : 'День скорее про расходы, чем про прибыль: мелкие траты быстро набегают в приличную сумму, а крупные покупки лучше отложить на более сильный день.';
      if (f.planet === 'Saturn') return good
        ? 'Трезвый и выгодный день для денег: хорошо подписывать договорённости, наводить ясность с оплатой и покупать добротные вещи, которые прослужат долго.'
        : 'Могут всплыть незапланированные расходы или задержка с деньгами. Не нервничай - просто не давай в долг и не принимай финансовых решений на бегу.';
      return good
        ? 'Приятный денежный фон: можно и удачную покупку поймать, и договориться о доплате, скидке или выгодном сотрудничестве без лишних споров.'
        : 'Соблазн потратиться на эмоциях сегодня выше обычного. Если покупка не срочная, подожди до завтра - сбережёшь и деньги, и настроение.';
    case 'Работа':
      if (f.point === 'mercury') return good
        ? 'Голова работает ясно: легко разобраться в сложной задаче, навести порядок в письмах и быстро объяснить коллегам или клиентам, что нужно делать.'
        : 'В рабочих чатах легко запутаться и что-то упустить. Важные договорённости лучше коротко фиксировать письменно, чтобы не переделывать дважды.';
      if (f.planet === 'Saturn') return good
        ? 'Отличный рабочий темп: дело, которое давно тянулось, наконец сдвигается с места и начинает приносить понятный, ощутимый результат.'
        : 'Простая на вид задача может занять больше времени из-за мелких правок. Не злись на задержки - спокойный шаг без спешки сработает лучше.';
      return good
        ? 'Хороший день для инициативы: тебя замечают, идеи поддерживают, а за дела, которые давно откладывались, сегодня берёшься легко и с азартом.'
        : 'Не пытайся закрыть всё за один присест - из-за спешки легко пропустить важную деталь. Сделай главное спокойно, а остальное подождёт.';
    case 'Запас сил':
      if (f.point === 'mars') return good
        ? 'Бодрый, энергичный день: стоит только начать движение или любимое дело, как открывается второе дыхание. Отлично для спорта, прогулки и активных планов.'
        : 'Хочется успеть всё и сразу, но любые задержки быстро выматывают. Делай короткие передышки и не спорь с тем, что не можешь ускорить.';
      if (f.point === 'venus') return good
        ? 'Сил неожиданно много на всё, что приносит удовольствие: встречи, прогулки, хобби и живые впечатления сегодня заряжают лучше любого отдыха.'
        : 'К вечеру батарейка садится быстрее обычного. Не геройствуй - спокойно отмени лишние планы и подари себе нормальный сон и отдых.';
      return good
        ? 'Хороший запас бодрости на весь день: привычные дела идут легко, и к вечеру ещё останутся силы на себя, прогулку или приятную встречу.'
        : 'С утра может казаться, что свернёшь горы, но к вечеру усталость накроет резко. Не забивай день под завязку и побереги режим сна.';
    case 'Общение':
      if (f.point === 'ascendant' && good && f.weight >= .9) {
        return 'Тебя сегодня легко и приятно слушать: даже в новой компании разговор завязывается сам собой, а люди быстро проникаются к тебе доверием.';
      }
      if (f.point === 'ascendant') return good
        ? 'Удачный день для знакомств, встреч и переговоров: быстро находишь общие темы и оставляешь очень тёплое впечатление.'
        : 'Первое впечатление сегодня может обмануть - не спеши с выводами о человеке по паре сухих фраз, дай разговору чуть больше времени.';
      if (f.planet === 'Mercury' && f.point === 'venus') return good
        ? 'Слова сами ложатся мягко и красиво: легко сделать комплимент, помириться или договориться так, чтобы все остались довольны.'
        : 'Тон переписки сегодня читается острее смысла. Если тема тонкая, лучше созвониться или обсудить её вживую, а не короткими сообщениями.';
      if (f.planet === 'Mercury' && f.point === 'mercury') return good
        ? 'Ты сегодня объясняешь сложное в двух словах - отличный момент для важных переговоров, созвонов и обсуждения совместных планов.'
        : 'Можно долго спорить и только в конце понять, что вы имели в виду разное. Переспрашивай проще и не додумывай за собеседника.';
      if (f.planet === 'Mercury' && f.point === 'mars') return good
        ? 'Хороший день для прямого и честного разговора: смело задавай вопросы, которые давно волнуют, и спокойно получишь ясный ответ.'
        : 'В споре сегодня легко завестись с пол-оборота. Если чувствуешь, что разговор ходит по кругу, сделай паузу - сбережёшь нервы.';
      if (f.planet === 'Mercury') return good
        ? 'Легко подобрать верные слова даже для разговора, который давно откладывался. Новости и ответы сегодня приходят вовремя.'
        : 'В обычной фразе легко услышать упрёк, которого там не было. Не спеши обижаться на короткий ответ - человек может быть просто занят.';
      return good
        ? 'Люди сегодня настроены открыто и доброжелательно: легко найти союзников, получить хороший совет и приятно провести время в компании.'
        : 'Если мнения разошлись, не перебивай и не руби с плеча - спокойный разговор принесёт гораздо больше толку, чем спор.';
  }
}

function weekShiftSummary(sphere: Sphere, start: number, end: number, language: RequestLanguage): string | null {
  if (language === 'en') {
    const theme = {
      Любовь: 'connect warmly with close people and talk openly about feelings',
      Деньги: 'handle money questions and come out ahead',
      Работа: 'move important tasks forward and finish what matters',
      'Запас сил': 'keep a lively pace without wearing yourself out',
      Общение: 'agree with people and find genuine support',
    }[sphere];
    if (sphere === 'Запас сил' && Math.abs(start - end) > .35) {
      return end > start
        ? 'Energy starts a bit lower early in the week, then picks up by the weekend for your own plans.'
        : 'The start of the week brings the most momentum - use it for key tasks and save the weekend for easy rest.';
    }
    if (end - start > .35) return `Closer to the weekend it will feel easier to ${theme} than at the start of the week.`;
    if (start - end > .35) return `Early in the week it will feel easier to ${theme} than toward the weekend.`;
    return null;
  }
  if (language === 'es') {
    const theme = {
      Любовь: 'entenderte con tu gente cercana y hablar de lo que sientes',
      Деньги: 'resolver asuntos de dinero y salir ganando',
      Работа: 'avanzar en tareas importantes y cerrar pendientes',
      'Запас сил': 'mantener un buen ritmo sin cansarte de más',
      Общение: 'ponerte de acuerdo con otros y encontrar apoyo',
    }[sphere];
    if (sphere === 'Запас сил' && Math.abs(start - end) > .35) {
      return end > start
        ? 'Al principio de la semana tendrás algo menos de impulso, pero hacia el fin de semana vuelven las ganas para tus planes.'
        : 'El inicio de la semana trae tu mejor empuje - aprovéchalo para lo importante y deja el fin de semana para descansar.';
    }
    if (end - start > .35) return `Hacia el fin de semana te será más fácil ${theme} que al comienzo de la semana.`;
    if (start - end > .35) return `Al comienzo de la semana te será más fácil ${theme} que hacia el fin de semana.`;
    return null;
  }
  const theme = {
    Любовь: 'найти общий язык с близкими и говорить о чувствах',
    Деньги: 'решать денежные вопросы и выходить в плюс',
    Работа: 'сдвинуть важные дела и закрыть задачи',
    'Запас сил': 'держать бодрый темп без усталости',
    Общение: 'договариваться с людьми и находить поддержку',
  }[sphere];
  if (sphere === 'Запас сил' && Math.abs(start - end) > .35) {
    return end > start
      ? 'В начале недели сил чуть меньше, зато к выходным придёт бодрость и настроение на свои планы.'
      : 'Начало недели самое бодрое - пользуйся этим для важных дел, а на выходные оставь спокойный отдых.';
  }
  if (end - start > .35) return 'Ближе к выходным тебе будет проще ' + theme + ', чем в начале недели.';
  if (start - end > .35) return 'В начале недели тебе будет проще ' + theme + ', чем к выходным.';
  return null;
}

export function buildWeekOverview(engine: typeof Astronomy, natal: PersonalPoints, monday: string, language: RequestLanguage = 'ru') {
  const lang = normalizeRequestLanguage(language) ?? 'ru';
  const cache = new Map<number, Factor[]>();
  const factors = (index: number) => {
    if (!cache.has(index)) cache.set(index, aspectsAt(engine, natal, shiftCalendarDay(monday, index)));
    return cache.get(index)!;
  };
  const keys = Array.from({ length: 7 }, (_, i) => shiftCalendarDay(monday, i));
  const series = spheres.map(sphere => {
    const days = keys.map((key, index) => {
      const ranked = factors(index).map(f => ({ f, value: affinity(sphere, f) * f.weight }))
        .filter(item => item.value > .08).sort((a, b) => b.value - a.value);
      const balance = ranked.reduce((s, item) => s + (item.f.tone === 'good' ? item.value : -item.value), 0);
      const dominant = ranked.find(item => (item.f.tone === 'good') === (balance > 0));
      return { key, score: Math.tanh(balance / 1.65), factor: dominant?.f ?? null, strength: dominant?.value || 0 };
    });
    const lead = [...days].sort((a,b) => Math.abs(b.score) - Math.abs(a.score))[0];
    const factor = lead.factor;
    const previous = factor && factors(days.indexOf(lead) - 1).find(item => item.id === factor.id);
    const afterPeak = !!previous && !!factor && previous.weight > factor.weight;
    return {
      sphere,
      label: sphereLabel(sphere, lang),
      days,
      lead: lead.key,
      text: factor && Math.abs(lead.score) >= .15 ? observation(sphere, factor, afterPeak, lang) : null,
    };
  });
  const candidates = series.flatMap(({ sphere, days }) => days.map((d, index) => ({ ...d, sphere, index })))
    .filter(d => d.factor && Math.abs(d.score) >= .15 && d.strength >= .6 && d.factor.weight >= .5)
    .sort((a,b) => b.strength - a.strength);
  const seen = new Set<string>();
  const highlights = [];
  for (const item of candidates) {
    const f = item.factor!;
    if (seen.has(f.id) || seen.has(item.sphere) || seen.has(item.key)) continue;
    const at = (i: number) => factors(i).find(a => a.id === f.id);
    // Keep only a real local maximum, never a peak clipped to Sunday.
    if ((at(item.index - 1)?.weight ?? 0) > f.weight || (at(item.index + 1)?.weight ?? 0) > f.weight) continue;
    let start = item.index, end = item.index;
    while (start > -60 && at(start - 1)) start--;
    while (end < 66 && at(end + 1)) end++;
    seen.add(f.id); seen.add(item.sphere); seen.add(item.key);
    highlights.push({
      sphere: item.sphere,
      sphereLabel: sphereLabel(item.sphere, lang),
      title: headline(item.sphere, f, lang),
      text: observation(item.sphere, f, false, lang),
      factor: f,
      key: item.key,
      from: start === -60 ? null : shiftCalendarDay(monday, start),
      to: end === 66 ? null : shiftCalendarDay(monday, end),
    });
    if (highlights.length === 3) break;
  }
  const main = highlights[0];
  const fallbackTitle = lang === 'en'
    ? 'A calm week with steady footing'
    : lang === 'es'
      ? 'Una semana tranquila y sin sobresaltos'
      : 'Спокойная неделя без лишней тряски';
  const title = main?.title || fallbackTitle;
  // Pick the clearest change between the start of the week and the weekend.
  const shifts = series.filter(s => !main || main.sphere === s.sphere).map(({ sphere, days }) => ({
    sphere, start: (days[0].score + days[1].score) / 2, end: (days[5].score + days[6].score) / 2,
  })).sort((a,b) => Math.abs(b.end - b.start) - Math.abs(a.end - a.start));
  const move = shifts[0];
  const summary = weekShiftSummary(move.sphere, move.start, move.end, lang);
  highlights.sort((a,b) => a.key.localeCompare(b.key));
  return { monday, language: lang, keys, series, title, summary, highlights };
}
export type WeekOverview = ReturnType<typeof buildWeekOverview>;
