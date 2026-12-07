export type ForecastSeason = 'winter' | 'spring' | 'summer' | 'autumn';

export type ForecastCover = {
  id: string;
  url: string;
  scene: string;
  moods: readonly string[];
  topics: readonly string[];
  fits: readonly string[];
  seasons: readonly ForecastSeason[];
  focus: readonly [number, number];
  altRu: string;
  width: number;
  height: number;
};

export const FORECAST_COVERS: readonly ForecastCover[] = [
  // Winter & cozy all-cold-season covers
  {
    id: 'fc-calm-snowy-walk-01',
    url: '/assets/forecast-covers/fc-calm-snowy-walk-01.webp',
    scene: 'Тихая прогулка по заснеженной дорожке',
    topics: ['снег', 'прогулка', 'зима'],
    moods: ['воодушевление', 'довольство'],
    fits: ['хочется спокойно пройтись по свежему воздуху', 'тихий зимний день для себя'],
    seasons: ['winter'],
    focus: [0.62, 0.5],
    altRu: 'Тихая прогулка по заснеженной дорожке',
    width: 1440,
    height: 810,
  },
  {
    id: 'fc-calm-tram-snow-01',
    url: '/assets/forecast-covers/fc-calm-tram-snow-01.webp',
    scene: 'Тёплый свет трамвая в снежном городе',
    topics: ['трамвай', 'дорога', 'город', 'снег'],
    moods: ['воодушевление', 'любопытство'],
    fits: ['приятная поездка по городу', 'день в спокойном движении'],
    seasons: ['winter'],
    focus: [0.64, 0.5],
    altRu: 'Тёплый свет трамвая в снежном городе',
    width: 1440,
    height: 810,
  },
  {
    id: 'fc-joy-snowball-toss-01',
    url: '/assets/forecast-covers/fc-joy-snowball-toss-01.webp',
    scene: 'Снежок в руках на ясном зимнем воздухе',
    topics: ['снежки', 'игра', 'движение'],
    moods: ['радость', 'игривость'],
    fits: ['хочется бодрости, азарта и весёлого движения', 'живой и лёгкий день'],
    seasons: ['winter'],
    focus: [0.64, 0.5],
    altRu: 'Снежок в руках на ясном зимнем воздухе',
    width: 1440,
    height: 810,
  },
  {
    id: 'fc-joy-hot-chocolate-share-01',
    url: '/assets/forecast-covers/fc-joy-hot-chocolate-share-01.webp',
    scene: 'Две чашки горячего шоколада в тёплом месте',
    topics: ['горячий шоколад', 'встреча', 'уют'],
    moods: ['радость', 'дружелюбие', 'довольство'],
    fits: ['приятная встреча за тёплым напитком', 'хорошее настроение в компании'],
    seasons: ['winter', 'autumn'],
    focus: [0.62, 0.52],
    altRu: 'Две чашки горячего шоколада в тёплом месте',
    width: 1440,
    height: 810,
  },
  {
    id: 'fc-playfulness-snow-track-01',
    url: '/assets/forecast-covers/fc-playfulness-snow-track-01.webp',
    scene: 'Свежие следы на чистом зимнем снегу',
    topics: ['следы на снегу', 'новизна', 'прогулка'],
    moods: ['игривость', 'удивление'],
    fits: ['хороший день попробовать новый маршрут', 'лёгкий азарт и свежие идеи'],
    seasons: ['winter'],
    focus: [0.64, 0.52],
    altRu: 'Свежие следы на чистом зимнем снегу',
    width: 1440,
    height: 810,
  },
  {
    id: 'fc-contentment-finish-scarf-01',
    url: '/assets/forecast-covers/fc-contentment-finish-scarf-01.webp',
    scene: 'Мягкий вязаный шарф и домашнее тепло',
    topics: ['шарф', 'дом', 'уют'],
    moods: ['довольство', 'нежность'],
    fits: ['хочется уюта, тепла и спокойных радостей', 'приятное чувство завершённого дела'],
    seasons: ['winter', 'autumn'],
    focus: [0.64, 0.5],
    altRu: 'Мягкий вязаный шарф и домашнее тепло',
    width: 1440,
    height: 810,
  },
  {
    id: 'fc-patience-pour-filter-coffee-01',
    url: '/assets/forecast-covers/fc-patience-pour-filter-coffee-01.webp',
    scene: 'Ароматный кофе наливается в кружку утром',
    topics: ['кофе', 'утро', 'дела'],
    moods: ['довольство', 'радость'],
    fits: ['спокойное бодрое утро', 'всё складывается в своём ритме'],
    seasons: ['winter', 'autumn', 'spring'],
    focus: [0.64, 0.5],
    altRu: 'Ароматный кофе наливается в кружку утром',
    width: 1440,
    height: 810,
  },
  {
    id: 'fc-patience-tea-steep-01',
    url: '/assets/forecast-covers/fc-patience-tea-steep-01.webp',
    scene: 'Тёплый чай заваривается в прозрачной чашке',
    topics: ['чай', 'пауза', 'тишина'],
    moods: ['довольство', 'нежность'],
    fits: ['хорошо никуда не спешить и поберечь настроение', 'уютный вечер дома'],
    seasons: ['winter', 'autumn', 'spring'],
    focus: [0.64, 0.52],
    altRu: 'Тёплый чай заваривается в прозрачной чашке',
    width: 1440,
    height: 810,
  },
  {
    id: 'fc-dreaminess-train-window-01',
    url: '/assets/forecast-covers/fc-dreaminess-train-window-01.webp',
    scene: 'Вид из окна поезда на спокойный пейзаж',
    topics: ['поезд', 'окно', 'дорога'],
    moods: ['воодушевление', 'удивление'],
    fits: ['тянет сменить картинку и посмотреть вперёд', 'хорошие мысли в пути'],
    seasons: ['winter', 'autumn', 'spring'],
    focus: [0.64, 0.5],
    altRu: 'Вид из окна поезда на спокойный пейзаж',
    width: 1440,
    height: 810,
  },
  {
    id: 'fc-dreaminess-draw-window-01',
    url: '/assets/forecast-covers/fc-dreaminess-draw-window-01.webp',
    scene: 'Лёгкий рисунок на прохладном зимнем стекле',
    topics: ['окно', 'мечты', 'творчество'],
    moods: ['игривость', 'любопытство'],
    fits: ['день для фантазии и неожиданных задумок', 'тёплое настроение дома'],
    seasons: ['winter'],
    focus: [0.64, 0.5],
    altRu: 'Лёгкий рисунок на прохладном зимнем стекле',
    width: 1440,
    height: 810,
  },
  {
    id: 'fc-surprise-scarf-wind-01',
    url: '/assets/forecast-covers/fc-surprise-scarf-wind-01.webp',
    scene: 'Шарф развевается на свежем зимнем ветру',
    topics: ['ветер', 'шарф', 'сюрприз'],
    moods: ['удивление', 'воодушевление'],
    fits: ['свежий поворот в планах', 'приятное оживление'],
    seasons: ['winter', 'autumn'],
    focus: [0.64, 0.5],
    altRu: 'Шарф развевается на свежем зимнем ветру',
    width: 1440,
    height: 810,
  },
  {
    id: 'fc-curiosity-browse-books-01',
    url: '/assets/forecast-covers/fc-curiosity-browse-books-01.webp',
    scene: 'Тёплый свет среди книжных полок',
    topics: ['книги', 'интерес', 'идеи'],
    moods: ['любопытство'],
    fits: ['хочется узнать что-то новое и интересное', 'удачная находка или свежая мысль'],
    seasons: ['winter', 'autumn', 'spring'],
    focus: [0.64, 0.5],
    altRu: 'Тёплый свет среди книжных полок',
    width: 1440,
    height: 810,
  },
  {
    id: 'fc-friendliness-pass-book-01',
    url: '/assets/forecast-covers/fc-friendliness-pass-book-01.webp',
    scene: 'Друзья делятся интересной книгой',
    topics: ['общение', 'друзья', 'книга'],
    moods: ['дружелюбие', 'любопытство'],
    fits: ['тёплый разговор с близким по духу человеком', 'легко договориться'],
    seasons: ['winter', 'autumn', 'spring'],
    focus: [0.64, 0.5],
    altRu: 'Друзья делятся интересной книгой',
    width: 1440,
    height: 810,
  },
  {
    id: 'fc-tenderness-scarf-child-01',
    url: '/assets/forecast-covers/fc-tenderness-scarf-child-01.webp',
    scene: 'Тёплый шарф и бережная забота в холодный день',
    topics: ['забота', 'близкие', 'тепло'],
    moods: ['нежность', 'дружелюбие'],
    fits: ['хочется порадовать близких и побыть рядом', 'день про тепло и внимание'],
    seasons: ['winter', 'autumn'],
    focus: [0.64, 0.5],
    altRu: 'Тёплый шарф и бережная забота в холодный день',
    width: 1440,
    height: 810,
  },
  // Warm-season covers (never shown in winter)
  {
    id: 'fc-enthusiasm-flying-kite-01',
    url: '/assets/forecast-covers/fc-enthusiasm-flying-kite-01.webp',
    scene: 'Воздушный змей поднялся над полем',
    topics: ['запуск воздушного змея', 'прогулка на ветру'],
    moods: ['воодушевление'],
    fits: ['получилось запустить змея', 'хочется выйти на свежий воздух'],
    seasons: ['spring', 'summer', 'autumn'],
    focus: [0.68, 0.5],
    altRu: 'Воздушный змей поднялся над полем',
    width: 1440,
    height: 810,
  },
  {
    id: 'fc-joy-bouncing-ball-01',
    url: '/assets/forecast-covers/fc-joy-bouncing-ball-01.webp',
    scene: 'Красный мяч подпрыгнул на площадке',
    topics: ['игра с мячом', 'движение'],
    moods: ['радость'],
    fits: ['появилось желание поиграть', 'хочется активно провести время'],
    seasons: ['spring', 'summer', 'autumn'],
    focus: [0.68, 0.5],
    altRu: 'Красный мяч подпрыгнул на площадке',
    width: 1440,
    height: 810,
  },
  {
    id: 'fc-contentment-bitten-peach-01',
    url: '/assets/forecast-covers/fc-contentment-bitten-peach-01.webp',
    scene: 'Надкушенный персик на столе под открытым небом',
    topics: ['персик', 'перекус'],
    moods: ['довольство'],
    fits: ['удалось насладиться вкусным перекусом', 'хочется неспешно поесть на свежем воздухе'],
    seasons: ['summer'],
    focus: [0.68, 0.5],
    altRu: 'Надкушенный персик на столе под открытым небом',
    width: 1440,
    height: 810,
  },
  {
    id: 'fc-tenderness-holding-seedling-01',
    url: '/assets/forecast-covers/fc-tenderness-holding-seedling-01.webp',
    scene: 'Руки бережно держат молодой росток',
    topics: ['росток', 'забота о растении'],
    moods: ['нежность'],
    fits: ['хочется позаботиться о растении', 'удалось вырастить молодой росток'],
    seasons: ['spring', 'summer'],
    focus: [0.68, 0.5],
    altRu: 'Руки бережно держат молодой росток',
    width: 1440,
    height: 810,
  },
  {
    id: 'fc-friendship-two-bicycles-01',
    url: '/assets/forecast-covers/fc-friendship-two-bicycles-01.webp',
    scene: 'Два велосипеда стоят рядом у скамейки',
    topics: ['велосипеды', 'совместная прогулка'],
    moods: ['дружелюбие'],
    fits: ['намечается совместная велопрогулка', 'друзья остановились отдохнуть'],
    seasons: ['spring', 'summer'],
    focus: [0.68, 0.5],
    altRu: 'Два велосипеда стоят рядом у скамейки',
    width: 1440,
    height: 810,
  },
  {
    id: 'fc-curiosity-magnifying-leaf-01',
    url: '/assets/forecast-covers/fc-curiosity-magnifying-leaf-01.webp',
    scene: 'Лупа увеличивает прожилки зелёного листа',
    topics: ['лист', 'наблюдение'],
    moods: ['любопытство'],
    fits: ['захотелось рассмотреть деталь поближе', 'интересно изучить растение'],
    seasons: ['spring', 'summer'],
    focus: [0.68, 0.5],
    altRu: 'Лупа увеличивает прожилки зелёного листа',
    width: 1440,
    height: 810,
  },
  {
    id: 'fc-surprise-paper-boat-01',
    url: '/assets/forecast-covers/fc-surprise-paper-boat-01.webp',
    scene: 'Бумажный кораблик плывёт в луже рядом с листом',
    topics: ['бумажный кораблик', 'лужа'],
    moods: ['удивление'],
    fits: ['удалось заметить кораблик в луже', 'после дождя нашлось неожиданное развлечение'],
    seasons: ['spring', 'summer', 'autumn'],
    focus: [0.68, 0.5],
    altRu: 'Бумажный кораблик плывёт в луже рядом с листом',
    width: 1440,
    height: 810,
  },
  {
    id: 'fc-playfulness-soap-bubble-01',
    url: '/assets/forecast-covers/fc-playfulness-soap-bubble-01.webp',
    scene: 'Мыльный пузырь парит над протянутой ладонью',
    topics: ['мыльный пузырь', 'игра'],
    moods: ['игривость'],
    fits: ['захотелось пускать мыльные пузыри', 'удалось поймать момент игры'],
    seasons: ['spring', 'summer'],
    focus: [0.68, 0.5],
    altRu: 'Мыльный пузырь парит над протянутой ладонью',
    width: 1440,
    height: 810,
  },
];

const HINT_TO_MOOD: ReadonlyArray<[RegExp, string]> = [
  [/воодуш|вдохнов|подъ[её]м|свобод|ветер|travel|дорог|поездк|энерг/u, 'воодушевление'],
  [/радост|движен|актив|бодр|праздн|спорт|work|дел|азарт/u, 'радость'],
  [/доволь|уют|спокой|вкус|отдых|rest|home|дом|money|деньг|комфорт/u, 'довольство'],
  [/нежн|забот|любов|тепл|берег|love|сердц|чувств/u, 'нежность'],
  [/друж|вмест|встреч|общени|разговор|договор|friends|talk|близк/u, 'дружелюбие'],
  [/любопыт|изуч|детал|вниман|мысл|уч[её]б|study|self|понять/u, 'любопытство'],
  [/удивл|неожид|перемен|открыт|сюрприз|нов/u, 'удивление'],
  [/игрив|легк|шут|творч|фантаз|игр/u, 'игривость'],
];

function hashSeed(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function resolveForecastSeason(seed?: string): ForecastSeason {
  const match = (seed ?? '').match(/\b\d{4}-(\d{2})-\d{2}\b/);
  let month = match ? Number(match[1]) : 0;
  if (!(month >= 1 && month <= 12)) {
    try {
      const moscowMonth = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Europe/Moscow',
        month: 'numeric',
      }).format(new Date());
      month = Number(moscowMonth) || (new Date().getMonth() + 1);
    } catch {
      month = new Date().getMonth() + 1;
    }
  }
  if (month === 12 || month === 1 || month === 2) return 'winter';
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  return 'autumn';
}

export function forecastCoverObjectPosition(cover: Pick<ForecastCover, 'focus'>): string {
  const [x, y] = cover.focus;
  return `${Math.round(x * 100)}% ${Math.round(y * 100)}%`;
}

/**
 * Picks the best matching daily forecast cover for the active season:
 * 1) Filters to covers appropriate for the date's season (never summer leaves in winter!)
 * 2) Mood / topic match against `moodHint` (including NEBO theme keys & Russian mood words)
 * 3) Deterministic fallback by `seed` so each day gets a fresh seasonal cover.
 */
export function pickForecastCover(seed: string, moodHint?: string): ForecastCover {
  const season = resolveForecastSeason(seed);
  const seasonalPool = FORECAST_COVERS.filter((cover) => cover.seasons.includes(season));
  const pool = seasonalPool.length > 0 ? seasonalPool : FORECAST_COVERS;

  const normalizedHint = (moodHint ?? '').trim().toLowerCase();
  if (normalizedHint) {
    const directMatches = pool.filter((cover) =>
      cover.moods.some((mood) => normalizedHint.includes(mood.toLowerCase()) || mood.toLowerCase().includes(normalizedHint))
      || cover.topics.some((topic) => normalizedHint.includes(topic.toLowerCase()))
      || cover.id.toLowerCase().includes(normalizedHint),
    );
    if (directMatches.length > 0) {
      return directMatches[hashSeed(seed) % directMatches.length];
    }

    const mappedMoods = HINT_TO_MOOD
      .filter(([pattern]) => pattern.test(normalizedHint))
      .map(([, mood]) => mood);
    if (mappedMoods.length > 0) {
      const moodMatches = pool.filter((cover) =>
        cover.moods.some((mood) => mappedMoods.includes(mood)),
      );
      if (moodMatches.length > 0) {
        return moodMatches[hashSeed(seed) % moodMatches.length];
      }
    }
  }

  return pool[hashSeed(seed || 'nebo-today') % pool.length];
}
