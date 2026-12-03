/** Historical cache contract identifier for Luna content. */
export const OPENAI_LUNA_MODEL = 'gpt-6-luna' as const;

/** Primary OpenAI model (2.5M free tokens/day Build tier sharing quota, reset 00:00 UTC / 03:00 MSK). */
export const OPENAI_LUNA_PRIMARY_MODEL = 'gpt-5.6-luna' as const;

/** Overflow OpenAI model once daily free quota safety cap is reached (separate 250K/day free quota + cheaper paid rate). */
export const OPENAI_LUNA_FALLBACK_MODEL = 'gpt-6-luna' as const;

/** Safe daily threshold (100K buffer below 2.5M so a single request never spills over and bills in full). */
export const OPENAI_LUNA_PRIMARY_DAILY_LIMIT = 2_400_000;

/**
 * Legacy per-surface model selection has been removed. Zodiac has its own
 * dedicated DeepSeek route and never appears in this OpenAI-only list.
 */
export const INTERPRETATION_MODEL_OPTIONS: Array<{ id: string; label: string }> = [
  { id: OPENAI_LUNA_PRIMARY_MODEL, label: 'OpenAI Luna 5.6 (2.5M free/day)' },
  { id: OPENAI_LUNA_FALLBACK_MODEL, label: 'OpenAI Luna 6 (overflow)' },
];

const ALLOWED_IDS = new Set(INTERPRETATION_MODEL_OPTIONS.map((model) => model.id));

export function normalizeInterpretationModelId(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const model = raw.trim();
  return model && ALLOWED_IDS.has(model) ? model : null;
}
