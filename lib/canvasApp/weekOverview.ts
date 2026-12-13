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
      if (f.point === 'moon') return good ? 'Хочется побыть вдвоём' : 'Хочется чуть больше внимания';
      if (f.planet === 'Mars') return good ? 'Легче сделать первый шаг' : 'Хочется ясности прямо сейчас';
      return good ? 'Проще сказать о симпатии' : 'Намёк легко пропустить';
    case 'Деньги':
      if (f.planet === 'Jupiter') return good ? 'Проще назвать свою цену' : 'Легко потратить больше, чем хотелось';
      return good ? 'Яснее, что стоит своих денег' : 'Скидка сбивает с толку';
    case 'Работа': return good ? 'Легче довести дело до конца' : 'На дело может уйти больше времени';
    case 'Запас сил': return good ? 'Появляется второе дыхание' : 'Хочется успеть всё сразу';
    case 'Общение':
      if (f.point === 'ascendant') return good ? 'Легче начать разговор' : 'Первое впечатление может обмануть';
      return good ? 'Легче найти общий язык' : 'Слова могут звучать резче';
  }
}

function observation(sphere: Sphere, f: Factor, afterPeak = false) {
  const good = f.tone === 'good';
  switch (sphere) {
    case 'Любовь':
      if (f.point === 'ascendant') return good ? 'Когда тебе кто-то нравится, это видно по тому, как ты улыбаешься. Порой так проще дать понять, что хочется увидеться снова.' : 'Твоё смущение могут принять за равнодушие. В переписке это особенно легко перепутать.';
      if (f.point === 'moon') return good ? 'Особенно приятно, когда близкий человек помнит мелочи. Например, как ты любишь пить кофе.' : 'Даже если у близкого человека просто много дел, его молчание может задеть сильнее обычного.';
      if (f.planet === 'Mars') return good ? 'Если тебе кто-то нравится, позвать этого человека на встречу чуть проще.' : 'Хочется определённости. Даже короткая пауза в переписке может показаться отказом.';
      return good ? 'Даже если обычно ты пишешь «как дела?», в этот раз хочется прямо сказать «я по тебе скучаю».' : 'Ты ждёшь, что близкий человек сам догадается, чего тебе хочется. Если этого не случится, легко обидеться.';
    case 'Деньги':
      if (f.planet === 'Jupiter' && afterPeak && !good) return 'Легко согласиться на вариант подороже, пока разница в цене кажется пустяком. Особенно если платить нужно только потом.';
      if (f.planet === 'Jupiter') return good ? 'Тебе проще назвать цену за свою работу и объяснить, что в неё входит.' : 'По отдельности покупки кажутся небольшими. А вот общая сумма может удивить.';
      if (f.planet === 'Saturn') return good ? 'Становится проще отличить нужную покупку от той, что просто давно в списке.' : 'После нескольких покупок подряд тебе может стать жалко денег даже на то, что давно хотелось.';
      return good ? 'При выборе между двумя похожими вещами тебе проще понять, за что стоит доплатить.' : 'Когда видишь скидку, так и хочется взять сразу две вещи, хотя ещё минуту назад хватало одной.';
    case 'Работа':
      if (f.point === 'mercury') return good ? 'Если долго не удавалось подступиться к большой задаче, тебе будет проще понять, с чего начать.' : 'Когда тебе пишут сразу в трёх чатах, легко перепутать, с кем о чём договорились.';
      if (f.planet === 'Saturn') return good ? 'В долгом деле наконец виден следующий шаг. Даже скучные мелочи проще разобрать за один присест.' : 'Задание, которое казалось простым, может занять больше времени из-за мелочей.';
      return good ? 'Легче взяться за дело, которое долго откладывалось. Особенно если результат можно увидеть в тот же день.' : 'Хочется поскорее поставить галочку. Так и тянет отправить работу, даже если ещё остались вопросы.';
    case 'Запас сил':
      if (f.point === 'mars') return good ? 'Стоит увидеть, что дело пошло, и у тебя открывается второе дыхание.' : 'Хочется действовать быстро. Любая заминка может утомлять сильнее самой работы.';
      if (f.point === 'venus') return good ? 'На то, что тебе по душе, неожиданно легко находятся силы.' : 'Даже после хорошей встречи может захотеться отменить вторую и спокойно побыть дома.';
      return good ? 'После первых минут за делом сил может оказаться больше, чем казалось с утра.' : 'С утра кажется, что успеешь и поработать, и встретиться с друзьями. К вечеру даже на прогулку может не остаться сил.';
    case 'Общение':
      if (f.point === 'ascendant' && good && f.weight >= .9) return 'Даже в новой компании тебе легче начать разговор. Вместо долгих раздумий о том, как подойти к человеку, хочется просто познакомиться.';
      if (f.point === 'ascendant') return good ? 'Тебе легче заметить, что интересно вам обоим. Бывает, перекинулись парой слов и уже полчаса болтаете.' : 'По первым словам трудно понять, как к тебе относятся. Сдержанность легко принять за холодность.';
      if (f.planet === 'Mercury' && f.point === 'venus') return good ? 'Легко сказать что-то приятное без неловкости. Даже короткая фраза звучит искренне.' : 'Тон сообщения может задеть сильнее, чем его смысл.';
      if (f.planet === 'Mercury' && f.point === 'mercury') return good ? 'Легче объяснить сложную мысль в паре предложений. Собеседнику проще тебя понять.' : 'Можно долго обсуждать одно и то же и только потом заметить, что под одним словом вы понимаете разные вещи.';
      if (f.planet === 'Mercury' && f.point === 'mars') return good ? 'Легче прямо спросить о том, что тебя интересует, и спокойно дождаться ответа.' : 'Если разговор пойдёт по кругу, может быть трудно удержаться от резкого ответа.';
      if (f.planet === 'Mercury') return good ? 'Легче подобрать слова для разговора, который всё время откладывался.' : 'В переписке легко услышать упрёк там, где человек просто ответил коротко.';
      return good ? 'Тебе проще заметить, где собеседник сомневается, и задать вопрос, который всё прояснит.' : 'Если мнения разойдутся, может захотеться ответить раньше, чем собеседник договорит.';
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
  const title = main?.title || 'Неделя без резких перемен';
  // Pick the clearest change between the start of the week and the weekend.
  const shifts = series.filter(s => !main || main.sphere === s.sphere).map(({ sphere, days }) => ({
    sphere, start: (days[0].score + days[1].score) / 2, end: (days[5].score + days[6].score) / 2,
  })).sort((a,b) => Math.abs(b.end - b.start) - Math.abs(a.end - a.start));
  const move = shifts[0];
  const themes = {
    Любовь: 'говорить о чувствах',
    Деньги: 'разобраться с тратами',
    Работа: 'сосредоточиться на делах',
    'Запас сил': 'справиться с привычной нагрузкой',
    Общение: 'договориться с другими',
  }[move.sphere];
  const summary = move.sphere === 'Запас сил' && Math.abs(move.start - move.end) > .35
    ? move.end > move.start
      ? 'В начале недели ты можешь уставать быстрее обычного. К выходным сил на свои планы станет больше.'
      : 'В начале недели сил хватит на многое. А в выходные тебе, скорее всего, захочется отдохнуть.'
    : move.end - move.start > .35
    ? 'Ближе к выходным тебе будет проще ' + themes + ', чем в начале недели.'
    : move.start - move.end > .35 ? 'В начале недели тебе будет проще ' + themes + ', чем в выходные.' : null;
  highlights.sort((a,b) => a.key.localeCompare(b.key));
  return { monday, keys, series, title, summary, highlights };
}
export type WeekOverview = ReturnType<typeof buildWeekOverview>;
