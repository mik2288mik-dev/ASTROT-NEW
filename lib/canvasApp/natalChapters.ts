import { isCanonicalNatalChart } from '../natalCalculationProof';
import type { NatalChartDataV2 } from '../natalChartV2Types';
import { buildNatalInterpretation } from '../natalInterpretation';
import type { NatalUnifiedReading } from '../natalReading/unifiedReading';
import type { NatalChartData } from '../../types';

export type CanvasChapter = { title: string; sub: string; locked: boolean; paras: string[]; why?: string };

const readingTimeLabel = (paras: string[]): string => {
  const words = paras.join(' ').trim().split(/\s+/u).filter(Boolean).length;
  const mins = Math.max(1, Math.round(words / 135));
  return `${mins} мин`;
};

const STORY_TOPIC_TITLES: Record<string, string> = {
  character: 'Твой характер и ритм',
  emotions: 'Как ты чувствуешь',
  communication: 'Мысли и разговоры',
  relationships: 'Чувства и близость',
  work: 'Дела и способ действовать',
  money: 'Опора и отношение к ресурсам',
  home: 'Дом и личное пространство',
  learning: 'Взгляд на новое и рост',
  rest: 'Как ты восстанавливаешь силы',
};

const STORY_FALLBACK_TITLES = [
  'Главное о тебе',
  'Твой характер и ритм',
  'В людях и в делах',
  'Что даёт опору',
  'Куда ты растёшь',
];

function cleanTechnicalFact(raw: string): string {
  return raw
    .replace(/\s*·\s*\d+(?:[.,]\d+)?°/gu, '')
    .replace(/\s*·\s*/gu, ' · ')
    .trim();
}

function buildChapterWhy(
  meaningIds: readonly string[],
  meaningById: Map<string, { technicalText: string; semanticKey: string }>,
): string {
  const ranked = [...new Set(meaningIds)]
    .map((id) => meaningById.get(id))
    .filter((item): item is { technicalText: string; semanticKey: string } => Boolean(item?.technicalText))
    .sort((a, b) => {
      const rank = (key: string) => (key.startsWith('body-sign:') ? 3 : key.startsWith('angle-sign:') ? 2 : key.startsWith('aspect:') ? 1 : 0);
      return rank(b.semanticKey) - rank(a.semanticKey);
    });
  const facts: string[] = [];
  for (const item of ranked) {
    const label = cleanTechnicalFact(item.technicalText);
    if (label && !facts.includes(label)) facts.push(label);
    if (facts.length >= 4) break;
  }
  return facts.length ? `В твоей карте это опирается на: ${facts.join('; ')}.` : '';
}

function pickStoryChapterTitle(
  idx: number,
  chunk: readonly { meaningIds?: string[]; title?: string }[],
  meaningById: Map<string, { topics: readonly string[] }>,
  usedTitles: Set<string>,
): string {
  const explicit = chunk[0]?.title?.trim();
  if (explicit) {
    usedTitles.add(explicit);
    return explicit;
  }
  if (idx === 0) {
    usedTitles.add('Главное о тебе');
    return 'Главное о тебе';
  }
  const scores = new Map<string, number>();
  for (const block of chunk) {
    for (const id of block.meaningIds ?? []) {
      const meaning = meaningById.get(id);
      if (!meaning) continue;
      meaning.topics.forEach((topic, topicPos) => {
        if (!STORY_TOPIC_TITLES[topic]) return;
        scores.set(topic, (scores.get(topic) ?? 0) + (topicPos === 0 ? 2 : 1));
      });
    }
  }
  const rankedTopics = [...scores.entries()].sort((a, b) => b[1] - a[1]);
  for (const [topic] of rankedTopics) {
    const candidate = STORY_TOPIC_TITLES[topic];
    if (candidate && !usedTitles.has(candidate)) {
      usedTitles.add(candidate);
      return candidate;
    }
  }
  for (const fallback of STORY_FALLBACK_TITLES) {
    if (!usedTitles.has(fallback)) {
      usedTitles.add(fallback);
      return fallback;
    }
  }
  return `Глава ${idx + 1}`;
}

function partitionStoryBlocks<T>(blocks: readonly T[]): T[][] {
  if (blocks.length <= 3) return [blocks.slice()];
  const chapterCount = Math.min(4, Math.max(2, Math.round(blocks.length / 2.5)));
  const out: T[][] = [];
  let cursor = 0;
  for (let i = 0; i < chapterCount; i += 1) {
    const remainingItems = blocks.length - cursor;
    const remainingChapters = chapterCount - i;
    const size = Math.ceil(remainingItems / remainingChapters);
    out.push(blocks.slice(cursor, cursor + size));
    cursor += size;
  }
  return out.filter((chunk) => chunk.length > 0);
}

/** The story list of the natal screen from the saved reading; closed topics stay visible with a lock. */
export function buildCanvasChapters(
  chart: NatalChartData | null,
  reading: NatalUnifiedReading | null,
  isPremium: boolean,
): { story: CanvasChapter[]; topics: CanvasChapter[] } | null {
  const canonical = chart && isCanonicalNatalChart(chart) ? (chart as unknown as NatalChartDataV2) : null;
  if (!canonical) return null;
  const interpretation = buildNatalInterpretation(canonical, 'ru');
  const meaningById = new Map(interpretation.meanings.map((meaning) => [meaning.id, meaning]));
  const topicPlanByKey = new Map(interpretation.topics.map((topic) => [topic.key, topic]));
  const locked: CanvasChapter[] = interpretation.topics.map((topic) => ({ title: topic.title, sub: '', locked: true, paras: [] }));
  const storyChapters: CanvasChapter[] = (() => {
    const blocks = reading?.story ?? [];
    if (!blocks.length) {
      return [{ title: 'Главное о тебе', sub: 'Скоро будет готово', locked: false, paras: ['Твой личный разбор ещё пишется. Загляни сюда чуть позже.'] }];
    }
    const groups = partitionStoryBlocks(blocks);
    const usedTitles = new Set<string>();
    return groups.map((chunk, idx) => {
      const paras = chunk.map((b) => b.text).filter(Boolean);
      const title = pickStoryChapterTitle(idx, chunk as readonly { meaningIds?: string[]; title?: string }[], meaningById, usedTitles);
      const meaningIds = chunk.flatMap((b) => b.meaningIds ?? []);
      const why = buildChapterWhy(meaningIds, meaningById);
      return { title, sub: readingTimeLabel(paras), locked: !isPremium && idx >= 1, paras, ...(why ? { why } : {}) };
    });
  })();
  const topics: CanvasChapter[] = isPremium && reading?.topics.length
    ? reading.topics.map((topic) => {
        const paras = topic.blocks.map((block) => block.text).filter(Boolean);
        const blockMeaningIds = topic.blocks.flatMap((block) => block.meaningIds ?? []);
        const fallbackMeaningIds = topicPlanByKey.get(topic.key)?.meaningIds ?? [];
        const why = buildChapterWhy(blockMeaningIds.length ? blockMeaningIds : fallbackMeaningIds, meaningById);
        return { title: topic.title, sub: readingTimeLabel(paras), locked: false, paras, ...(why ? { why } : {}) };
      })
    : locked;
  return { story: isPremium ? storyChapters : [storyChapters[0], ...locked], topics };
}
