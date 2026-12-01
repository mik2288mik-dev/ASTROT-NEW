export type ForecastCover = {
  id: string;
  url: string;
  scene: string;
  moods: readonly string[];
  topics: readonly string[];
  fits: readonly string[];
  focus: readonly [number, number];
  altRu: string;
  width: number;
  height: number;
};

export const FORECAST_COVERS: readonly ForecastCover[] = [
  {
    id: 'fc-enthusiasm-flying-kite-01',
    url: '/assets/forecast-covers/fc-enthusiasm-flying-kite-01.webp',
    scene: 'Воздушный змей поднялся над полем',
    topics: ['запуск воздушного змея', 'прогулка на ветру'],
    moods: ['воодушевление'],
    fits: ['получилось запустить змея', 'хочется выйти на свежий воздух'],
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
    focus: [0.68, 0.5],
    altRu: 'Мыльный пузырь парит над протянутой ладонью',
    width: 1440,
    height: 810,
  },
];

const HINT_TO_MOOD: ReadonlyArray<[RegExp, string]> = [
  [/воодуш|вдохнов|подъ[её]м|свобод|ветер|travel|дорог|поездк|энерг/u, 'воодушевление'],
  [/радост|движен|актив|бодр|праздн|спорт|work|дел/u, 'радость'],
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

export function forecastCoverObjectPosition(cover: Pick<ForecastCover, 'focus'>): string {
  const [x, y] = cover.focus;
  return `${Math.round(x * 100)}% ${Math.round(y * 100)}%`;
}

/**
 * Picks the best matching daily forecast cover:
 * 1) Mood / topic match against `moodHint` (including NEBO theme keys & Russian mood words)
 * 2) Deterministic fallback by `seed` so each day gets a fresh real cover.
 */
export function pickForecastCover(seed: string, moodHint?: string): ForecastCover {
  const normalizedHint = (moodHint ?? '').trim().toLowerCase();
  if (normalizedHint) {
    const directMatches = FORECAST_COVERS.filter((cover) =>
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
      const moodMatches = FORECAST_COVERS.filter((cover) =>
        cover.moods.some((mood) => mappedMoods.includes(mood)),
      );
      if (moodMatches.length > 0) {
        return moodMatches[hashSeed(seed) % moodMatches.length];
      }
    }
  }

  return FORECAST_COVERS[hashSeed(seed || 'nebo-today') % FORECAST_COVERS.length];
}
