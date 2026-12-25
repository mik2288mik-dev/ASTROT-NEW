import type { NatalChartDataV2 } from '../natalChartV2Types';
import { buildNatalInterpretation, type NatalInterpretation, type NatalMeaning } from '../natalInterpretation';
import { getNatalStorySystemPrompt } from '../voice/contracts/natal';
import { hasCoreVoiceViolation } from '../voice/validators';
import { natalPlainLanguageError } from '../natalInterpretation/plainLanguage';
import { createLunaStructuredResponse, type StrictJsonSchema } from '../openaiResponses';
import { normalizeRequestLanguage, type RequestLanguage } from '../requestLanguage';
import {
  NATAL_UNIFIED_READING_CONTRACT_VERSION,
  NATAL_COPY_REVISION,
  type NatalUnifiedReading,
  type NatalUnifiedReadingTier,
  type NatalUnifiedStoryBlock,
  type NatalUnifiedTopicSection,
  type NatalUnifiedWriterPlan,
  type NatalUnifiedWriterPlanBlock,
} from './unifiedReading';

const STORY_CHUNK_SIZE = 2;
const TOPIC_CHUNK_SIZE = 2;
export const NATAL_MAX_BLOCK_REPAIRS = 3;

type RawBlock = { id?: unknown; text?: unknown; meaning_ids?: unknown };
type RawTopic = { key?: unknown; title?: unknown; blocks?: RawBlock[] };
type RawPayload = { story?: RawBlock[]; topics?: RawTopic[] };

export type NatalWriterProgress = {
  writerStarted?: boolean;
  recoveryRevision?: string;
  raw?: RawPayload;
  repairs: number;
  repairRevision?: string;
  reading?: NatalUnifiedReading;
};

const WRITER_SCHEMA: StrictJsonSchema = {
  type: 'object',
  properties: {
    story: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          text: { type: 'string' },
          meaning_ids: { type: 'array', items: { type: 'string' } },
        },
        required: ['id', 'text', 'meaning_ids'],
        additionalProperties: false,
      },
    },
    topics: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          key: { type: 'string' },
          title: { type: 'string' },
          blocks: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                text: { type: 'string' },
                meaning_ids: { type: 'array', items: { type: 'string' } },
              },
              required: ['id', 'text', 'meaning_ids'],
              additionalProperties: false,
            },
          },
        },
        required: ['key', 'title', 'blocks'],
        additionalProperties: false,
      },
    },
  },
  required: ['story', 'topics'],
  additionalProperties: false,
};
type RawSemanticCheck = { id?: unknown; issues?: { kind?: unknown; detail?: unknown }[] };
type RawSemanticReview = { checks?: RawSemanticCheck[] };

const SEMANTIC_REVIEW_SCHEMA: StrictJsonSchema = {
  type: 'object',
  properties: {
    checks: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          issues: { type: 'array', items: {
            type: 'object', properties: {
              kind: { type: 'string', enum: ['missing_detail', 'unsupported_claim', 'contradiction', 'scope_strengthening', 'advice'] },
              detail: { type: 'string' },
            }, required: ['kind', 'detail'], additionalProperties: false,
          } },
        },
        required: ['id', 'issues'],
        additionalProperties: false,
      },
    },
  },
  required: ['checks'],
  additionalProperties: false,
};


function chunks(values: readonly string[], size: number, joinLast = false): string[][] {
  const out: string[][] = [];
  for (let index = 0; index < values.length; index += size) {
    out.push(values.slice(index, index + size));
  }
  // Do not demand a separate last paragraph for one leftover observation.
  if (joinLast && out.length > 1 && out[out.length - 1].length === 1) {
    out[out.length - 2].push(...out.pop()!);
  }
  return out;
}

export function buildNatalUnifiedWriterPlan(
  interpretation: NatalInterpretation,
  tier: NatalUnifiedReadingTier,
): NatalUnifiedWriterPlan {
  const story = chunks(interpretation.storyMeaningIds, STORY_CHUNK_SIZE, true).map(
    (meaningIds, index): NatalUnifiedWriterPlanBlock => ({
      id: `story:${index + 1}`,
      // One complete story, with suggested anchors for each paragraph.
      meaningIds: [...interpretation.storyMeaningIds],
      focusMeaningIds: meaningIds,
    }),
  );
  const topics = tier === 'premium'
    ? interpretation.topics.map((topic) => ({
        key: topic.key,
        title: topic.title,
        blocks: chunks(topic.meaningIds, TOPIC_CHUNK_SIZE, true).map((meaningIds, index) => ({
          id: `topic:${topic.key}:${index + 1}`,
          meaningIds: [...topic.meaningIds],
          focusMeaningIds: meaningIds,
        })),
      }))
    : [];
  return { story, topics };
}

function meaningMap(interpretation: NatalInterpretation): Map<string, NatalMeaning> {
  return new Map(interpretation.meanings.map((meaning) => [meaning.id, meaning]));
}

function promptPlan(
  interpretation: NatalInterpretation,
  plan: NatalUnifiedWriterPlan,
  tier: NatalUnifiedReadingTier,
  language: RequestLanguage,
  errors: readonly string[] = [],
  current?: RawPayload,
): string {
  const byId = meaningMap(interpretation);
  const hydrate = (block: NatalUnifiedWriterPlanBlock, surface: string) => ({
    id: block.id,
    surface,
    meaning_ids: block.meaningIds,
    paragraph_focus: block.focusMeaningIds || block.meaningIds,
    ...(errors.length && current ? { rejected_candidate: surface === 'story'
      ? current.story?.find(candidate => candidate.id === block.id)
      : current.topics?.find(topic => topic.key === surface.slice(6))?.blocks?.find(candidate => candidate.id === block.id) } : {}),
    allowed_meanings: block.meaningIds.map((id) => {
      const meaning = byId.get(id)!;
      return {
        id: meaning.id,
        scope: meaning.scope,
        evidence_ids: meaning.evidenceIds,
        meaning: surface.startsWith('topic:')
          ? meaning.topicText?.[surface.slice(6) as keyof NonNullable<NatalMeaning['topicText']>] || meaning.text
          : meaning.text,
        ...(meaning.area ? { area: meaning.area } : {}),
      };
    }),
  });
  const payload = {
    tier,
    story: plan.story.map((block) => hydrate(block, 'story')),
    topics: plan.topics.map((topic) => ({
      key: topic.key,
      title: topic.title,
      blocks: topic.blocks.map((block) => hydrate(block, `topic:${topic.key}`)),
    })),
    ...(current ? { preserved_context: {
      story: current.story?.filter(block => !plan.story.some(item => item.id === block.id))
        .map(block => ({ text: block.text, meaning_ids: block.meaning_ids })),
      topics: current.topics?.map(topic => ({ key: topic.key,
        paragraphs: topic.blocks?.filter(block => !plan.topics.some(item => item.blocks.some(entry => entry.id === block.id)))
          .map(block => ({ text: block.text, meaning_ids: block.meaning_ids })),
      })),
    } } : {}),
  };

  const rules = language === 'ru'
    ? `ЗАДАЧА:
Перепиши уже готовые смыслы ниже обычным человеческим русским языком для NEBO.

ЖЁСТКИЕ ПРАВИЛА:
- Ты только редактор. allowed_meanings уже содержат весь разрешённый смысл.
- Выбери главное из allowed_meanings. Объединяй близкие наблюдения; необязательно перечислять каждую деталь. Нельзя добавлять новый смысл.
- Не додумывай характер, причины поведения, прошлое, отношения, страхи, травмы, диагнозы, профессию, деньги, события или мысли других людей.
- Пиши простыми словами. Без психологических ярлыков, терапевтической лексики, коучинга и абстрактной шелухи.
- Не пиши служебным языком вроде «в этой теме», «это проявляется», «динамика», «сфера», «функция», «карта показывает», «астрологическая трактовка».
- Не давай советы и инструкции человеку. Не используй «тебе нужно», «тебе стоит», «тебе следует», «попробуй», «старайся», «помни», «сохраняй», «держи», «не бойся»: описывай, как обычно бывает, а не что делать.
- Не делай обязательный конфликт, проблему, плюс, минус или вдохновляющий финал.
- background, только фоновая поправка. Не превращай её в сильное утверждение о характере.
- structural, описание устройства конкретной области, а не психологический диагноз.
- В основном тексте не должно быть планет, знаков, домов, аспектов, градусов, орбов или ретроградности.
- Заголовки тем уже заданы. Не переименовывай их и не придумывай новые разделы.
- Рассказ, цельный живой портрет человека: как разные черты сцепляются между собой, как он реагирует, выбирает и держит свой ритм. В темах не пересказывай рассказ другими словами и не копируй его абзацы — раскрывай, как подтверждённые наблюдения работают именно в названной области жизни.
- Сначала продумай и напиши весь рассказ целиком, затем раздели его на заданные абзацы story. paragraph_focus, ориентир для последовательности, а не отдельное задание написать мини-разбор. Все абзацы продолжают один текст; соседние абзацы не начинают рассказ заново.
- Темы, глубокий разбор конкретной сферы с отдельного угла. Опирайся на подходящие наблюдения, их area и уточнения; не пересказывай весь рассказ и не повторяй одну и ту же формулировку в соседних темах. Если тема имеет несколько блоков, они последовательно раскрывают разные грани одной главы.
- Обычная речь: называй конкретно, что человек говорит, замечает, выбирает или делает. Не заменяй объяснение словами «надёжный результат», «складываются договорённости», «потребность в близости», «сочетание настойчивости и чувствительности».
- Не начинай подряд предложения с «ты», «тебе», «для тебя». Меняй построение фразы естественно; не заменяй местоимения словами «человек», «личность» или «пользователь».
- Не придумывай связь между соседними наблюдениями ради плавного перехода. Если два смысла близки, объясни их вместе и укажи оба ID.
- Каждый следующий абзац рассказа или одной главы добавляет хотя бы одно ещё не использованное наблюдение. Можно сослаться на предыдущее для перехода, но нельзя написать ещё один абзац только о нём.
- preserved_context, уже написанные соседние абзацы. Учитывай их, чтобы исправленный абзац продолжал текст и не повторял его. Не возвращай и не изменяй эти абзацы.
- area уточняет, где относится наблюдение. Используй её, если это помогает объяснению, без перечисления сфер.
- Сохрани id. В meaning_ids укажи только использованные ID из allowed_meanings; каждый вывод должен иметь основание.
- Каждый абзац должен быть полноценным и содержательным (обычно 3–5 связных предложений, около 65–135 слов, когда материал позволяет): раскрывай подтверждённые наблюдения подробно и человечески, не сжимай абзац до двух сухих фраз, но и не добавляй выдуманных фактов или воды. Не более 220 слов в абзаце.
- Верни только JSON.`
    : `TASK:
Rewrite the approved meanings below into plain, everyday NEBO English.

STRICT RULES:
- You are only an editor. allowed_meanings already contain the complete allowed interpretation.
- Select the relevant observations. Combine related observations and explain them clearly. Add no new meaning.
- Do not invent personality claims, causes, biography, relationship history, fears, trauma, diagnosis, profession, income, events, or other people's thoughts.
- Use ordinary language. No therapy jargon, coaching language, pseudo-psychology, or abstract filler.
- Do not use process/report language such as "this theme", "this manifests", "dynamic", "sphere", "function", "the chart shows", or "astrological interpretation".
- Give no advice or instructions. Do not use "you should", "you need to", "try to", "remember to" or "make sure to": describe how things usually go, not what to do.
- Do not force conflict, problems, positivity, negativity, or a motivational ending.
- Keep background meanings as background modifiers. Do not inflate them into strong personality claims.
- Structural meanings describe a life area, not a psychological diagnosis.
- No visible astrology terminology in the main copy.
- Topic titles are fixed. Do not rename them or invent new sections.
- Story is a connected whole-person portrait showing how traits fit together. Topics take a distinct angle focused strictly on the named life area; never copy or paraphrase Story paragraphs into Topics.
- Compose the whole story before splitting it into the supplied paragraphs. paragraph_focus suggests progression, not separate mini-reports. Topic blocks build one rich chapter from complementary angles.
- Vary sentence openings naturally; do not begin consecutive sentences with "you" or "for you". Do not invent transitions or repeat a trait throughout every topic.
- Each next paragraph in the story or a single chapter adds at least one unused observation. Previous observations may connect paragraphs but must not be the only basis for another paragraph.
- preserved_context contains neighbouring paragraphs for continuity only. Do not return or rewrite them.
- Use area to explain where an observation belongs when helpful.
- Keep id unchanged. In meaning_ids cite only the supplied IDs actually used. Every claim needs an approved basis.
- Write substantive, well-developed paragraphs (typically 3-5 connected sentences, around 65-135 words when the approved material supports it) instead of compressed two-sentence summaries. Stay within 220 words per paragraph and never invent facts or filler.
- Return JSON only.`;
  const finalRules = language === 'es'
    ? `TAREA:
Reescribe los significados aprobados en español cercano, claro y cotidiano al estilo NEBO, tuteando al lector.

REGLAS ESTRICTAS:
- Eres solo editor. allowed_meanings ya contienen toda la interpretación permitida. No añadas significados nuevos.
- No inventes rasgos de carácter, causas, biografía, pasado, relaciones, miedos, traumas, diagnósticos, profesión, ingresos ni pensamientos de otras personas.
- Usa lenguaje cotidiano. Nada de jerga terapéutica, coaching ni relleno abstracto.
- No uses lenguaje de informe ("este tema", "esto se manifiesta", "dinámica", "esfera", "función", "la carta muestra").
- No des consejos ni instrucciones ("debes", "necesitas", "intenta", "recuerda", "asegúrate de"): describe cómo suelen darse las cosas, no qué hacer.
- Sin términos astrológicos visibles en el texto principal (sin planetas, signos, casas, aspectos, grados, orbes ni retrogradación).
- Nunca uses raya larga; usa solo coma, dos puntos, punto o guion corto (-).
- Conserva intactos los títulos de temas y los id. En meaning_ids cita solo los IDs usados de allowed_meanings.
- Escribe párrafos sustanciosos (3-5 frases conectadas, unas 65-135 palabras cuando el material lo respalde), máximo 220 palabras por párrafo.
- Devuelve solo JSON.`
    : rules;

  return `${finalRules}

INPUT:
${JSON.stringify(payload, null, 2)}${errors.length ? `

PREVIOUS OUTPUT WAS REJECTED:
${errors.join('\n')}${errors.some(error => error.endsWith(': advice/instruction language')) ? `
${NATAL_ADVICE_REPAIR_HINT}` : ''}
Edit rejected_candidate only as much as necessary to fix the listed issues. Keep its grounded sentences and neighbouring continuity. Remove unsupported causes, conditions or claims instead of replacing them with new explanations. Do not introduce new claims while repairing. Use only supplied meaning IDs.` : ''}`;
}

const NATAL_ADVICE_REPAIR_HINT = 'advice/instruction language: rewrite those sentences as a description of how things usually go. Remove every one of these phrases: «тебе нужно», «тебе стоит», «тебе следует», «попробуй», «старайся», «помни», «сохраняй», «держи», «не бойся», "you should", "you need to", "try to", "remember to", "make sure to".';

const VISIBLE_ASTROLOGY = /(?:солнц\p{L}*|лун\p{L}*|меркур\p{L}*|венер\p{L}*|марс\p{L}*|юпитер\p{L}*|сатурн\p{L}*|уран\p{L}*|нептун\p{L}*|плутон\p{L}*|хирон\p{L}*|узел\p{L}*|асцендент|десцендент|\bMC\b|\bIC\b|аспект\p{L}*|трин\p{L}*|секстил\p{L}*|квадрат\p{L}*|оппозиц\p{L}*|соединени\p{L}*|\d{1,2}\s+дом\p{L}*|орб\p{L}*|ретроград\p{L}*|\b(?:sun|moon|mercury|venus|mars|jupiter|saturn|uranus|neptune|pluto|chiron|ascendant|descendant|aspect|trine|sextile|square|opposition|conjunction|retrograde)\b)/iu;

const NATAL_PSEUDO_PSYCHOLOGY = /(?:осознанн\p{L}*|ресурс\p{L}*|потенциал\p{L}*|трансформац\p{L}*|проработ\p{L}*|точк\p{L}*\s+рост\p{L}*|личн\p{L}*\s+границ\p{L}*|паттерн\p{L}*|сценари\p{L}*|триггер\p{L}*|травм\p{L}*|субличност\p{L}*|архетип\p{L}*|подсозн\p{L}*|самооценк\p{L}*|самосаботаж\p{L}*|тенев\p{L}*\s+сторон\p{L}*|защитн\p{L}*\s+механизм\p{L}*|внутренн\p{L}*\s+(?:опор\p{L}*|реб[её]н\p{L}*|мир\p{L}*|ресурс\p{L}*|конфликт\p{L}*)|глубинн\p{L}*\s+(?:страх\p{L}*|потребност\p{L}*|мотив\p{L}*)|эмоциональн\p{L}*\s+зрел\p{L}*|\b(?:inner\s+child|growth\s+point|personal\s+boundar\w*|trauma|trigger|healing|transformation|potential|archetype|shadow\s+self|self[- ]sabotage)\b)/iu;
const NATAL_META_LANGUAGE = /(?:карта\s+(?:показывает|говорит|подсказывает)|астрологическ\p{L}*\s+трактовк\p{L}*|в\s+этой\s+тем\p{L}*|эта\s+тем\p{L}*|может\s+проявляться|проявля\p{L}*\s+как|внутренн\p{L}*\s+динамик\p{L}*|психологическ\p{L}*\s+портрет\p{L}*|\b(?:the\s+chart\s+shows|this\s+theme|may\s+manifest|inner\s+dynamic|astrological\s+interpretation)\b)/iu;
const NATAL_ADVICE_LANGUAGE = /(?:тебе\s+(?:нужно|стоит|следует)|(?:попробуй|старайся|помни|сохраняй|держи|не\s+бойся|позволь\s+себе)(?!\p{L})|\b(?:you\s+should|you\s+need\s+to|try\s+to|remember\s+to|make\s+sure\s+to)\b)/iu;
const NATAL_ABSOLUTE_LANGUAGE = /(?:ты\s+(?:всегда|никогда|точно)\b|у\s+тебя\s+точно\b|на\s+самом\s+деле\s+ты\b|\byou\s+(?:always|never|definitely)\b)/iu;

function approvedIds(raw: unknown, expected: readonly string[]): raw is string[] {
  return Array.isArray(raw)
    && raw.length > 0
    && new Set(raw).size === raw.length
    && raw.every(value => typeof value === 'string' && expected.includes(value));
}

function wordCount(value: string): number {
  return value.match(/[\p{L}\p{N}]+/gu)?.length || 0;
}

function validateCopy(
  value: string,
  meaningIds: readonly string[],
  byId: Map<string, NatalMeaning>,
): string | null {
  const text = value.trim();
  if (text.length < 24) return 'copy is too short';
  if (text.length > 2200) return 'copy is too long';
  if (VISIBLE_ASTROLOGY.test(text)) return 'visible astrology leaked into main copy';
  if (hasCoreVoiceViolation(text)) return 'core NEBO voice violation';
  if (NATAL_PSEUDO_PSYCHOLOGY.test(text)) return 'pseudo-psychology/coaching language';
  if (NATAL_META_LANGUAGE.test(text)) return 'meta/report language';
  if (NATAL_ADVICE_LANGUAGE.test(text)) return 'advice/instruction language';
  if (NATAL_ABSOLUTE_LANGUAGE.test(text)) return 'unsupported absolute claim';
  const plainError = natalPlainLanguageError(text);
  if (plainError) return plainError;

  const sourceWords = meaningIds.reduce((total, id) => {
    const meaning = byId.get(id);
    return total + (meaning ? wordCount(meaning.text) : 0);
  }, 0);
  const maxWords = Math.min(220, Math.max(115, Math.ceil(sourceWords * 2.8)));
  if (wordCount(text) > maxWords) return 'copy padded beyond approved material';

  return null;
}

export function materializeNatalUnifiedReading(input: {
  raw: RawPayload;
  interpretation: NatalInterpretation;
  tier: NatalUnifiedReadingTier;
  plan: NatalUnifiedWriterPlan;
}): { reading: NatalUnifiedReading | null; errors: string[] } {
  const errors: string[] = [];
  const byId = meaningMap(input.interpretation);
  const storyRaw = Array.isArray(input.raw.story) ? input.raw.story : [];
  if (storyRaw.length !== input.plan.story.length) {
    errors.push('story block count changed');
  }

  const story: NatalUnifiedStoryBlock[] = [];
  for (const [index, expected] of input.plan.story.entries()) {
    const raw = storyRaw[index];
    const text = typeof raw?.text === 'string' ? raw.text.trim() : '';
    if (raw?.id !== expected.id) errors.push(`${expected.id}: id changed`);
    if (!approvedIds(raw?.meaning_ids, expected.meaningIds)) {
      errors.push(`${expected.id}: meaning ids changed`);
    }
    const copyError = validateCopy(text, approvedIds(raw?.meaning_ids, expected.meaningIds) ? raw.meaning_ids : [], byId);
    if (copyError) errors.push(`${expected.id}: ${copyError}`);
    if (
      raw?.id === expected.id
      && approvedIds(raw?.meaning_ids, expected.meaningIds)
      && !copyError
    ) {
      story.push({ id: expected.id, text, meaningIds: [...raw.meaning_ids] });
    }
  }

  const rawTopics = Array.isArray(input.raw.topics) ? input.raw.topics : [];
  if (rawTopics.length !== input.plan.topics.length) {
    errors.push('topic count changed');
  }
  const topics: NatalUnifiedTopicSection[] = [];
  for (const [topicIndex, expectedTopic] of input.plan.topics.entries()) {
    const rawTopic = rawTopics[topicIndex];
    if (rawTopic?.key !== expectedTopic.key) errors.push(`${expectedTopic.key}: topic key changed`);
    if (rawTopic?.title !== expectedTopic.title) errors.push(`${expectedTopic.key}: topic title changed`);
    const rawBlocks = Array.isArray(rawTopic?.blocks) ? rawTopic!.blocks! : [];
    if (rawBlocks.length !== expectedTopic.blocks.length) {
      errors.push(`${expectedTopic.key}: block count changed`);
    }
    const blocks: NatalUnifiedStoryBlock[] = [];
    for (const [blockIndex, expected] of expectedTopic.blocks.entries()) {
      const raw = rawBlocks[blockIndex];
      const text = typeof raw?.text === 'string' ? raw.text.trim() : '';
      if (raw?.id !== expected.id) errors.push(`${expected.id}: id changed`);
      if (!approvedIds(raw?.meaning_ids, expected.meaningIds)) errors.push(`${expected.id}: meaning ids changed`);
      const copyError = validateCopy(text, approvedIds(raw?.meaning_ids, expected.meaningIds) ? raw.meaning_ids : [], byId);
      if (copyError) errors.push(`${expected.id}: ${copyError}`);
      if (
        raw?.id === expected.id
        && approvedIds(raw?.meaning_ids, expected.meaningIds)
        && !copyError
      ) {
        blocks.push({ id: expected.id, text, meaningIds: [...raw.meaning_ids] });
      }
    }
    if (
      rawTopic?.key === expectedTopic.key
      && rawTopic?.title === expectedTopic.title
      && blocks.length === expectedTopic.blocks.length
    ) {
      topics.push({ key: expectedTopic.key, title: expectedTopic.title, blocks });
    }
  }

  // The author may cover the chapter's whole material in its first paragraph.
  // A continuation that adds no observation is unnecessary even when minor
  // source details were omitted. Retained paragraphs still undergo review.
  for (const section of [story, ...topics.map(topic => topic.blocks)]) {
    const used = new Set<string>();
    for (let index = 0; index < section.length; index += 1) {
      const block = section[index];
      if (block.meaningIds.every(id => used.has(id))) {
        section.splice(index--, 1);
        continue;
      }
      block.meaningIds.forEach(id => used.add(id));
    }
  }
  const seen = new Set<string>();
  for (const block of [...story, ...topics.flatMap(topic => topic.blocks)]) {
    const normalized = block.text.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    if (seen.has(normalized)) errors.push(`${block.id}: repeated paragraph`);
    seen.add(normalized);
  }
  if (errors.length) return { reading: null, errors };

  return {
    errors: [],
    reading: {
      schemaVersion: 'natal-unified-reading-v1',
      contractVersion: NATAL_UNIFIED_READING_CONTRACT_VERSION,
      interpretationVersion: input.interpretation.schemaVersion,
      tier: input.tier,
      copyRevision: NATAL_COPY_REVISION,
      story,
      topics,
      meaningIds: [...new Set([...story, ...topics.flatMap(topic => topic.blocks)].flatMap(block => block.meaningIds))],
      evidenceIds: [...new Set([...story, ...topics.flatMap(topic => topic.blocks)].flatMap(block => block.meaningIds.flatMap(id => byId.get(id)!.evidenceIds)))],
    },
  };
}

async function validateSemanticFidelity(
  reading: NatalUnifiedReading,
  interpretation: NatalInterpretation,
  language: RequestLanguage,
): Promise<string[]> {
  const byId = meaningMap(interpretation);
  const candidates = [
    ...reading.story.map((block) => ({ surface: 'story', block })),
    ...reading.topics.flatMap((topic) => topic.blocks.map((block) => ({
      surface: `topic:${topic.key}`,
      block,
    }))),
  ];
  const payload = candidates.map(({ surface, block }) => ({
    id: block.id,
    surface,
    allowed_meanings: block.meaningIds.map((id) => {
      const meaning = byId.get(id)!;
      const topic = surface.startsWith('topic:') ? surface.slice(6) as keyof NonNullable<NatalMeaning['topicText']> : null;
      return { id, scope: meaning.scope, meaning: topic ? meaning.topicText?.[topic] || meaning.text : meaning.text, ...(meaning.area ? { area: meaning.area } : {}) };
    }),
    candidate: block.text,
  }));

  const instructions = language === 'ru'
    ? `Ты проверяешь только соответствие готового текста уже утверждённым смыслам.
Не трактуй астрологию и не добавляй собственных выводов.
Для каждого блока проверь:
1) текст сохраняет смысл allowed_meanings; сжатие, перефразирование и неполное перечисление деталей допустимы;
2) нет нового утверждения, причины, мотива, биографии, события или психологического ярлыка;
3) background не усилен до твёрдого личного свойства;
4) structural не превращён в диагноз характера;
5) описание не превращено в совет.
Не отклоняй текст за отсутствующую деталь или другое словоупотребление.
allowed_meanings вместе с area, полное основание: область из area допустимо назвать в тексте.
Проверяй новые факты, а не совпадение слов. Обычные синонимы, смена порядка слов и разговорная формулировка того же наблюдения не являются unsupported_claim.
Не считай слова «приятно», «особенно» или переход между абзацами новым личным свойством сами по себе. Отклоняй лишь конкретное добавленное утверждение, которого нет ни в смыслах, ни в area.
Причина поведения, новый мотив, постоянная привычка или биографический факт требуют явного основания. Связка не должна превращать два независимых наблюдения в причину и следствие.
scope_strengthening относится к усилению background или structural до уверенного личного свойства; это не проверка буквального совпадения обычных личных описаний.
Замечания о полноте перечисляй только с kind=missing_detail.
kind=unsupported_claim, конкретное новое утверждение; contradiction, противоречие;
scope_strengthening, усиление фонового смысла; advice, совет вместо описания.
Стиль и красоту не оценивай. Верни проверку для каждого id.`
    : `Check only whether each candidate is semantically faithful to its approved meanings.
Do not interpret astrology and do not add your own conclusions.
Condensing, paraphrasing and omitting details are acceptable. Completeness notes must use kind=missing_detail.
Other kinds: unsupported_claim for a specific new assertion, contradiction, scope_strengthening, and advice.
The supplied area is part of the approved basis. Naming that area is allowed.
Check added facts, not word matching. Ordinary synonyms, word order, and conversational paraphrases of the same observation are not unsupported claims.
A new motive, cause, lasting habit, or biographical fact must have an explicit basis. Do not turn unrelated observations into cause and effect.
scope_strengthening means inflating background or structural material into a confident personal trait.
Do not judge style. Return one check for every id.`;

  const response = await createLunaStructuredResponse({
    instructions,
    input: JSON.stringify({ blocks: payload }),
    maxOutputTokens: Math.min(3200, Math.max(1000, candidates.length * 110)),
    reasoningEffort: 'low',
    verbosity: 'low',
    store: false,
    schemaName: 'natal_unified_semantic_review',
    schema: SEMANTIC_REVIEW_SCHEMA,
  });

  let raw: RawSemanticReview;
  try {
    raw = JSON.parse(response.content) as RawSemanticReview;
  } catch {
    return ['semantic review returned invalid JSON'];
  }
  const checks = Array.isArray(raw.checks) ? raw.checks : [];
  const expectedIds = candidates.map(({ block }) => block.id);
  const actualIds = checks.map((check) => typeof check.id === 'string' ? check.id : '');
  if (actualIds.length !== expectedIds.length || actualIds.some((id, index) => id !== expectedIds[index])) return ['semantic review changed block ids'];

  const blockingKinds = ['unsupported_claim', 'contradiction', 'scope_strengthening', 'advice'];
  const errors: string[] = [];
  for (const check of checks) {
    if (!Array.isArray(check.issues)) return ['semantic review returned invalid issues'];
    for (const issue of check.issues) {
      if (issue.kind === 'missing_detail') continue;
      if (!blockingKinds.includes(String(issue.kind)) || typeof issue.detail !== 'string') {
        return ['semantic review returned invalid issue kind'];
      }
      errors.push(`${String(check.id)}: ${issue.detail}`);
    }
  }
  return errors;
}

function alignRaw(raw: RawPayload, plan: NatalUnifiedWriterPlan): RawPayload {
  const find = (blocks: RawBlock[] | undefined, expected: NatalUnifiedWriterPlanBlock): RawBlock => {
    const matches = (blocks || []).filter((block) => block.id === expected.id);
    return matches.length === 1 ? matches[0] : { id: expected.id };
  };
  return {
    story: plan.story.map((block) => find(raw.story, block)),
    topics: plan.topics.map((topic) => ({
      key: topic.key,
      title: topic.title,
      blocks: topic.blocks.map((block) => find(
        raw.topics?.find((candidate) => candidate.key === topic.key)?.blocks, block,
      )),
    })),
  };
}

function repairPlan(plan: NatalUnifiedWriterPlan, errors: string[]): NatalUnifiedWriterPlan {
  const rejected = (block: NatalUnifiedWriterPlanBlock) => errors.some((error) => error.startsWith(`${block.id}:`));
  return {
    story: plan.story.filter(rejected),
    topics: plan.topics.map((topic) => ({ ...topic, blocks: topic.blocks.filter(rejected) }))
      .filter((topic) => topic.blocks.length > 0),
  };
}

function mergeRepairs(raw: RawPayload, replacement: RawPayload): RawPayload {
  const replace = (blocks: RawBlock[] = [], next: RawBlock[] = []) => blocks.map(
    (block) => next.find((candidate) => candidate.id === block.id) || block,
  );
  return {
    story: replace(raw.story, replacement.story),
    topics: raw.topics?.map((topic) => ({
      ...topic,
      blocks: replace(topic.blocks, replacement.topics?.find((next) => next.key === topic.key)?.blocks),
    })),
  };
}

export async function generateNatalUnifiedReading(input: {
  chart: NatalChartDataV2;
  language?: RequestLanguage;
  tier: NatalUnifiedReadingTier;
  progress?: NatalWriterProgress;
  onProgress?: (progress: NatalWriterProgress) => Promise<void>;
}): Promise<NatalUnifiedReading> {
  const language: RequestLanguage = normalizeRequestLanguage(input.language) ?? 'ru';
  const interpretation = buildNatalInterpretation(input.chart, language);
  const plan = buildNatalUnifiedWriterPlan(interpretation, input.tier);
  const progress: NatalWriterProgress = { ...input.progress, repairs: input.progress?.repairs || 0 };
  if (progress.reading) return progress.reading;
  const checkpoint = async () => { await input.onProgress?.(progress); };
  // A previous editorial revision's spent repairs do not consume this revision's
  // finite block-edit budget. Persist the revision before any AI request so a
  // restart cannot replenish that budget. The original writer is never repeated.
  if (progress.repairRevision !== NATAL_COPY_REVISION) {
    progress.repairs = 0;
    progress.repairRevision = NATAL_COPY_REVISION;
    await checkpoint();
  }
  // A topic source correction can change its paragraph plan. Resume the saved
  // text by stable block IDs; only missing or invalid blocks need editing.
  if (progress.raw) progress.raw = alignRaw(progress.raw, plan);
  if (!progress.raw) {
    if (progress.writerStarted) {
      throw Object.assign(new Error('Natal draft was not returned; full writing will not be repeated automatically'), { code: 'NATAL_WRITER_REJECTED' });
    }
    progress.writerStarted = true;
    await checkpoint();
    let response: Awaited<ReturnType<typeof createLunaStructuredResponse>>;
    try {
      response = await createLunaStructuredResponse({
        instructions: getNatalStorySystemPrompt(language),
        input: promptPlan(interpretation, plan, input.tier, language),
        maxOutputTokens: input.tier === 'premium' ? 6500 : 3500,
        reasoningEffort: 'medium',
        verbosity: 'medium',
        store: false,
        schemaName: 'natal_unified_reading',
        schema: WRITER_SCHEMA,
      });
    } catch (error) {
      // An HTTP error status means the provider refused the request and wrote
      // no draft, so the job's next attempt may write. A timeout stays final.
      if (typeof (error as { status?: unknown })?.status === 'number') {
        progress.writerStarted = false;
        await checkpoint().catch(() => undefined);
      }
      throw error;
    }
    try {
      progress.raw = alignRaw(JSON.parse(response.content) as RawPayload, plan);
    } catch {
      throw Object.assign(new Error('Natal writer returned invalid JSON'), { code: 'NATAL_WRITER_REJECTED' });
    }
    // Keep the expensive draft across a review failure, DB failure or restart.
    await checkpoint();
  }
  const repair = async (errors: string[]) => {
    const partial = repairPlan(plan, errors);
    if (progress.repairs >= NATAL_MAX_BLOCK_REPAIRS || (!partial.story.length && !partial.topics.length)) {
      throw Object.assign(new Error(`Natal writer rejected blocks: ${errors.join('; ')}`), { code: 'NATAL_WRITER_REJECTED' });
    }
    progress.repairs += 1;
    await checkpoint();
    const response = await createLunaStructuredResponse({
      instructions: getNatalStorySystemPrompt(language),
      input: promptPlan(interpretation, partial, input.tier, language, errors, progress.raw),
      maxOutputTokens: Math.min(6500, Math.max(1000,
        (partial.story.length + partial.topics.reduce((sum, topic) => sum + topic.blocks.length, 0)) * 500)),
      reasoningEffort: 'low', verbosity: 'low', store: false,
      schemaName: 'natal_unified_block_repair', schema: WRITER_SCHEMA,
    });
    progress.raw = mergeRepairs(progress.raw!, JSON.parse(response.content) as RawPayload);
    await checkpoint();
  };
  const approved = new Set<string>();
  // Both validation stages share the same persisted repair budget. A failed
  // repair can use the remaining slot without ordering another full report.
  while (true) {
    const materialized = materializeNatalUnifiedReading({
      raw: progress.raw!, interpretation, tier: input.tier, plan,
    });
    if (!materialized.reading) {
      const partial = repairPlan(plan, materialized.errors);
      [...partial.story, ...partial.topics.flatMap(topic => topic.blocks)]
        .forEach(block => approved.delete(block.id));
      await repair(materialized.errors);
      continue;
    }
    const pendingReview = {
      ...materialized.reading,
      story: materialized.reading.story.filter(block => !approved.has(block.id)),
      topics: materialized.reading.topics.map(topic => ({ ...topic,
        blocks: topic.blocks.filter(block => !approved.has(block.id)),
      })).filter(topic => topic.blocks.length > 0),
    };
    const errors = await validateSemanticFidelity(pendingReview, interpretation, language);
    if (errors.length) {
      const partial = repairPlan(plan, errors);
      const rejected = new Set([...partial.story, ...partial.topics.flatMap(topic => topic.blocks)]
        .map(block => block.id));
      [...pendingReview.story, ...pendingReview.topics.flatMap(topic => topic.blocks)]
        .filter(block => !rejected.has(block.id)).forEach(block => approved.add(block.id));
      await repair(errors);
      continue;
    }
    progress.reading = materialized.reading;
    await checkpoint();
    return materialized.reading;
  }
}
