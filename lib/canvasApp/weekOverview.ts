import type * as Astronomy from 'astronomy-engine';
import { aspectsAt, shiftCalendarDay, type Factor, type PersonalPoints } from './monthCalendar';

export const spheres = ['Любовь', 'Деньги', 'Работа', 'Запас сил', 'Общение'] as const;
export type Sphere = typeof spheres[number];
export const sphereLabel = (sphere: Sphere) => sphere === 'Запас сил' ? 'Запас сил / энергия' : sphere;

const themes: Record<Sphere, { planets: Factor['planet'][]; points: Factor['point'][] }> = {
  Любовь: { planets: ['Venus', 'Mars'], points: ['venus', 'moon'] },
  Деньги: { planets: ['Jupiter', 'Venus', 'Saturn'], points: ['venus', 'sun'] },
  Работа: { planets: ['Saturn', 'Mars', 'Sun'], points: ['sun', 'mars', 'mercury'] },
  'Запас сил': { planets: ['Mars', 'Sun'], points: ['mars', 'sun', 'moon'] },
  Общение: { planets: ['Mercury', 'Venus'], points: ['mercury', 'moon', 'ascendant'] },
};
export const dayLabel = (key: string) => new Date(key + 'T12:00Z').toLocaleDateString('ru-RU', { timeZone: 'UTC', day: 'numeric', month: 'long' });

function affinity(sphere: Sphere, f: Factor) {
  const { planets, points } = themes[sphere];
  const a = planets.indexOf(f.planet), b = points.indexOf(f.point);
  if (a < 0 && b < 0) return 0;
  return (a < 0 ? 0 : a === 0 ? 1 : .65) + (b < 0 ? 0 : b === 0 ? .7 : .45);
}

function headline(sphere: Sphere, f: Factor) {
  const good = f.tone === 'good';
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

function observation(sphere: Sphere, f: Factor, afterPeak = false) {
  const good = f.tone === 'good';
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

export function buildWeekOverview(engine: typeof Astronomy, natal: PersonalPoints, monday: string) {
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
    return { sphere, days, lead: lead.key, text: factor && Math.abs(lead.score) >= .15 ? observation(sphere, factor, afterPeak) : null };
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
    highlights.push({ sphere: item.sphere, title: headline(item.sphere, f), text: observation(item.sphere, f), factor: f,
      key: item.key, from: start === -60 ? null : shiftCalendarDay(monday, start), to: end === 66 ? null : shiftCalendarDay(monday, end) });
    if (highlights.length === 3) break;
  }
  const main = highlights[0];
  const title = main?.title || 'Спокойная неделя без лишней тряски';
  // Pick the clearest change between the start of the week and the weekend.
  const shifts = series.filter(s => !main || main.sphere === s.sphere).map(({ sphere, days }) => ({
    sphere, start: (days[0].score + days[1].score) / 2, end: (days[5].score + days[6].score) / 2,
  })).sort((a,b) => Math.abs(b.end - b.start) - Math.abs(a.end - a.start));
  const move = shifts[0];
  const themes = {
    Любовь: 'найти общий язык с близкими и говорить о чувствах',
    Деньги: 'решать денежные вопросы и выходить в плюс',
    Работа: 'сдвинуть важные дела и закрыть задачи',
    'Запас сил': 'держать бодрый темп без усталости',
    Общение: 'договариваться с людьми и находить поддержку',
  }[move.sphere];
  const summary = move.sphere === 'Запас сил' && Math.abs(move.start - move.end) > .35
    ? move.end > move.start
      ? 'В начале недели сил чуть меньше, зато к выходным придёт бодрость и настроение на свои планы.'
      : 'Начало недели самое бодрое - пользуйся этим для важных дел, а на выходные оставь спокойный отдых.'
    : move.end - move.start > .35
    ? 'Ближе к выходным тебе будет проще ' + themes + ', чем в начале недели.'
    : move.start - move.end > .35 ? 'В начале недели тебе будет проще ' + themes + ', чем к выходным.' : null;
  highlights.sort((a,b) => a.key.localeCompare(b.key));
  return { monday, keys, series, title, summary, highlights };
}
export type WeekOverview = ReturnType<typeof buildWeekOverview>;
