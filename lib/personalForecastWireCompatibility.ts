import {
  PERSONAL_FORECAST_CONTRACT_VERSION,
  PERSONAL_FORECAST_PROMPT_VERSION,
  buildForecastLockedPreview,
  type ForecastSection,
  type PersonalForecastAccessPayload,
  type PersonalForecastPackage,
} from './personalForecastContract';

/** Bundled in the released RuStore 1.0.0/vc2 and 1.0.2/vc5 clients. */
export const LEGACY_PERSONAL_FORECAST_CONTRACT_VERSION = 'personal-forecast-feed-v25-reference-four-part';

/** Bundled in the released RuStore 1.0.3/vc6 and 1.0.4/vc7 clients. */
export const RELEASED_PERSONAL_FORECAST_CONTRACT_VERSION = 'personal-forecast-feed-v29-period-horoscope';

/** Bundled in the 1.0.4/vc8 Android artifact. Its reader checks these versions exactly. */
export const DIRECT_PROSE_ANDROID_CONTRACT_VERSION = 'personal-forecast-feed-v33-direct-prose';
const DIRECT_PROSE_ANDROID_PROMPT_VERSION = 'personal-forecast-feed.v56-direct-day+week-month+forecast-voice.16';

/** Frozen identities from the bundled validators, independent of the writer. */
const DIRECT_PROSE_READING_PROMPTS: Readonly<Record<string, readonly string[]>> = {
  [DIRECT_PROSE_ANDROID_CONTRACT_VERSION]: [DIRECT_PROSE_ANDROID_PROMPT_VERSION],
  'personal-forecast-feed-v34-direct-prose': [
    'personal-forecast-feed.v57-grounded-today+week-month+forecast-voice.16',
    'personal-forecast-feed.v58-spoken-today+week-month+forecast-voice.16',
    'personal-forecast-feed.v59-pleasant-today+week-month+forecast-voice.16',
    'personal-forecast-feed.v66-concise-warm-no-filler+forecast-voice.16',
    'personal-forecast-feed.v75-dated-natal-horoscope-astrologer-tips-v32+forecast-voice.16',
    'personal-forecast-feed.v76-dated-natal-horoscope-no-soft-cliche-v33+forecast-voice.16',
  ],
};

export function resolvePersonalForecastWirePromptVersion(wireVersion: string, value?: unknown): string | null {
  const supported = DIRECT_PROSE_READING_PROMPTS[wireVersion];
  if (value === undefined) return supported?.[0]
    ?? (wireVersion === PERSONAL_FORECAST_CONTRACT_VERSION ? PERSONAL_FORECAST_PROMPT_VERSION : RELEASED_READING_PROMPTS[wireVersion])
    ?? (wireVersion === LEGACY_PERSONAL_FORECAST_CONTRACT_VERSION ? 'personal-forecast-feed.v42-reference-four-part+forecast-voice.9' : null);
  if (typeof value !== 'string') return null;
  const prompt = value.trim();
  if (wireVersion === PERSONAL_FORECAST_CONTRACT_VERSION && prompt === PERSONAL_FORECAST_PROMPT_VERSION) return prompt;
  return supported?.includes(prompt) ? prompt : null;
}

// These readers share the current prose structure, but validate every identity
// field exactly. Keep their wire identities independent of the generator cache.
const RELEASED_READING_PROMPTS: Readonly<Record<string, string>> = {
  [RELEASED_PERSONAL_FORECAST_CONTRACT_VERSION]: 'personal-forecast-feed.v47-period-horoscope+forecast-voice.16',
  'personal-forecast-feed-v30-nebo-human-voice': 'personal-forecast-feed.v48-nebo-human-voice+forecast-voice.16',
};

export function resolvePersonalForecastWireVersion(value: unknown): string | null {
  const normalized = typeof value === 'string' ? value.trim() : '';
  if (value === undefined) return LEGACY_PERSONAL_FORECAST_CONTRACT_VERSION;
  if (!normalized) return null;
  const baseVersion = normalized.split('+')[0].trim();
  const normalizedVersion = baseVersion.split('#')[0].trim();

  if (normalizedVersion === PERSONAL_FORECAST_CONTRACT_VERSION
    || Object.hasOwn(DIRECT_PROSE_READING_PROMPTS, normalizedVersion)
    || normalizedVersion === LEGACY_PERSONAL_FORECAST_CONTRACT_VERSION
    || normalizedVersion === RELEASED_PERSONAL_FORECAST_CONTRACT_VERSION) {
    return normalizedVersion;
  }
  return Object.hasOwn(RELEASED_READING_PROMPTS, normalizedVersion) ? normalizedVersion : null;
}

type CurrentGenerationIdentity = Pick<PersonalForecastPackage['meta'],
  'contractVersion' | 'semanticVersion' | 'promptVersion' | 'voiceVersion'
  | 'calculationVersion' | 'generationAttempts'>;

type ReleasedReadingAccessPayload = Omit<PersonalForecastAccessPayload, 'forecast'> & {
  forecast: Omit<PersonalForecastPackage, 'meta'> & {
    meta: PersonalForecastPackage['meta'] & { currentGeneration: CurrentGenerationIdentity };
  };
};

function generationIdentity(forecast: PersonalForecastPackage): CurrentGenerationIdentity {
  return {
    contractVersion: forecast.meta.contractVersion,
    semanticVersion: forecast.meta.semanticVersion,
    promptVersion: forecast.meta.promptVersion,
    voiceVersion: forecast.meta.voiceVersion,
    calculationVersion: forecast.meta.calculationVersion,
    generationAttempts: forecast.meta.generationAttempts,
  };
}

type LegacyForecastPackage = Omit<PersonalForecastPackage, 'meta'> & {
  meta: Omit<PersonalForecastPackage['meta'], 'astrologerBrief' | 'semanticSignature'> & {
    astrologerBrief: {
      tone: PersonalForecastPackage['meta']['astrologerBrief']['tone'];
      coreForecast: string;
      secondaryForecast: string | null;
      distinctiveDetail: string;
      opportunity: string | null;
      friction: string | null;
      likelyResult: string;
      briefSignature: string;
    };
    semanticSignature: {
      coreForecast: string;
      secondaryForecast: string | null;
      title: string;
      punchline: string;
      forecast: string;
      closing: string;
    };
    currentGeneration: CurrentGenerationIdentity;
  };
};

type LegacyForecastAccessPayload = Omit<PersonalForecastAccessPayload, 'forecast'> & {
  forecast: LegacyForecastPackage;
};

// Old installed readers require nonempty closing/section fields even when the
// writer returns only one word. This invisible separator fills the wire slot;
// it is not forecast text and does not invent or duplicate the reader's copy.
const EMPTY_WIRE_SLOT = '\u2060';
const SHORT_READING_WIRE_OBSERVATIONS = [
  'wire compatibility metadata placeholder slot one empty detail',
  'wire compatibility metadata placeholder slot two empty detail',
];

function legacySection(
  source: ForecastSection,
  text: string,
  id: string,
  importance: number,
): ForecastSection {
  const overview = id === 'overview';
  return {
    ...source,
    id,
    kind: overview ? 'overview' : 'dynamic',
    title: overview ? source.title : undefined,
    sourceTopicKey: overview ? 'overview' : undefined,
    fixedKey: undefined,
    presentationStyle: undefined,
    text,
    contentBlocks: [{ ...source.contentBlocks[0], id: `${id}:wire`, text }],
    semanticFingerprint: `${source.semanticFingerprint}:wire-v25:${id}`,
    importance,
    lockedPreview: buildForecastLockedPreview(text, source.premiumTeaser),
  };
}

/** Shape-only slots: both released Today readers omit locked sections entirely. */
function closedLegacySlot(source: ForecastSection, id: string): ForecastSection {
  return {
    ...legacySection(source, '', id, 0),
    contentBlocks: [],
    semanticFactIds: [],
    semanticFingerprint: '',
    explanationAnchors: [],
    visualCue: null,
    premiumTeaser: 'NEBO',
    lockedPreview: { lead: 'NEBO', blurred: '', teaser: 'NEBO' },
  };
}

/** Adapt the already authorized response, never generate or persist another forecast. */
function sectionedReading(original: PersonalForecastPackage): PersonalForecastPackage {
  if (original.sections.length) return original;
  const sentences = original.overview.text.trim().split(/(?<=[.!?…])\s+/u);
  const ending = sentences.length > 1 ? sentences.pop()! : EMPTY_WIRE_SLOT;
  const overview = legacySection(original.overview, sentences.join(' '), 'overview', 100);
  const closing = legacySection(original.overview, ending, 'semantic:legacy-ending', 90);
  closing.contentBlocks[0].role = 'action';
  const words = original.overview.text.trim().split(/\s+/u).slice(0, 180);
  const chunkSize = Math.max(8, Math.ceil(words.length / Math.min(4, Math.max(2, Math.ceil(words.length / 45)))));
  const derivedObservations = Array.from({ length: Math.ceil(words.length / chunkSize) }, (_, index) => words.slice(index * chunkSize, (index + 1) * chunkSize).join(' '));
  const observations = derivedObservations.length >= 2
    && derivedObservations.every((value) => value.split(/\s+/u).length >= 8)
    && new Set(derivedObservations.map((value) => value.toLocaleLowerCase())).size === derivedObservations.length
    ? derivedObservations : SHORT_READING_WIRE_OBSERVATIONS;
  return { ...original, overview, sections: [closing], visual: { sectionAssetIds: { overview: null, [closing.id]: null } },
    meta: { ...original.meta,
      astrologerBrief: { tone: 'mixed', observations, briefSignature: 'direct-prose-wire-adapter' },
      semanticSignature: { ...original.meta.semanticSignature, closing: ending },
      freeSelection: original.period === 'day' ? { strongestSectionId: closing.id, rotatedSectionId: null, sectionIds: [closing.id] } : original.meta.freeSelection,
    } };
}

export function projectPersonalForecastForWire(
  payload: PersonalForecastAccessPayload,
  wireVersion: string,
  promptVersion = resolvePersonalForecastWirePromptVersion(wireVersion),
): PersonalForecastAccessPayload | LegacyForecastAccessPayload | ReleasedReadingAccessPayload {
  if (payload.periodLocked || (payload.accessTier === 'free' && payload.forecast.period !== 'day')) {
    throw new Error('PERSONAL_FORECAST_PREMIUM_REQUIRED');
  }
  if (!promptVersion) throw new Error('PERSONAL_FORECAST_CONTRACT_UNSUPPORTED');
  if (wireVersion === PERSONAL_FORECAST_CONTRACT_VERSION && promptVersion === payload.forecast.meta.promptVersion) return payload;
  if (Object.hasOwn(DIRECT_PROSE_READING_PROMPTS, wireVersion) || wireVersion === PERSONAL_FORECAST_CONTRACT_VERSION) {
    return {
      ...payload,
      forecast: {
        ...payload.forecast,
        meta: {
          ...payload.forecast.meta,
          contractVersion: wireVersion,
          semanticVersion: wireVersion,
          promptVersion,
          voiceVersion: '16',
          calculationVersion: 'personal-forecast-swiss-dated-natal-v17',
          currentGeneration: generationIdentity(payload.forecast),
        },
      },
    };
  }
  if (Object.hasOwn(RELEASED_READING_PROMPTS, wireVersion)) {
    const compatible = sectionedReading(payload.forecast);
    return {
      ...payload,
      forecast: {
        ...compatible,
        meta: {
          ...compatible.meta,
          contractVersion: wireVersion,
          semanticVersion: wireVersion,
          promptVersion: RELEASED_READING_PROMPTS[wireVersion],
          voiceVersion: '16',
          calculationVersion: 'personal-forecast-luna-raw-profile-brief-v12',
          currentGeneration: generationIdentity(payload.forecast),
        },
      },
    };
  }
  if (wireVersion !== LEGACY_PERSONAL_FORECAST_CONTRACT_VERSION) {
    throw new Error('PERSONAL_FORECAST_CONTRACT_UNSUPPORTED');
  }

  const original = sectionedReading(payload.forecast);
  const brief = original.meta.astrologerBrief;
  const signature = original.meta.semanticSignature;
  const closing = original.sections[0];
  let overview = legacySection(original.overview, original.overview.text, 'overview', 100);
  let sections = [legacySection(closing, closing.text, closing.id, 90)];
  let lockedSectionIds = [...payload.lockedSectionIds];
  let freeSelection = original.meta.freeSelection;
  if (original.period === 'day') {
    const maintenanceClosing = 'Приносим извинения за неудобства.';
    const maintenanceEnd = original.overview.text.indexOf(maintenanceClosing);
    const hasMaintenanceNotice = original.overview.text.startsWith('Техническое сообщение')
      && maintenanceEnd >= 0;
    const maintenanceText = hasMaintenanceNotice
      ? original.overview.text.slice(0, maintenanceEnd + maintenanceClosing.length).trim()
      : null;
    const readingText = hasMaintenanceNotice
      ? original.overview.text.slice(maintenanceEnd + maintenanceClosing.length).trim()
      : original.overview.text.trim();

    if (payload.accessTier === 'free') {
      if (maintenanceText && readingText) {
        // Older released readers collapse whitespace inside one slot. Put the
        // notice and the horoscope in different slots so the UI creates a real
        // vertical break between them.
        overview = legacySection(original.overview, maintenanceText, 'overview', 100);
        const fullReading = [readingText, closing.text.trim()].filter(Boolean).join(' ');
        sections = [
          legacySection(closing, fullReading, closing.id, 90),
          closedLegacySlot(original.overview, 'semantic:legacy-slot:1'),
          closedLegacySlot(original.overview, 'semantic:legacy-slot:2'),
        ];
        lockedSectionIds = sections.slice(1).map((section) => section.id);
        freeSelection = { strongestSectionId: closing.id, rotatedSectionId: null, sectionIds: [closing.id] };
      } else {
        // The whole free reading remains visible. The old validator requires
        // three trailing sections, but accepts at most two free section IDs.
        sections.push(
          closedLegacySlot(original.overview, 'semantic:legacy-slot:1'),
          closedLegacySlot(original.overview, 'semantic:legacy-slot:2'),
        );
        lockedSectionIds = sections.slice(1).map((section) => section.id);
        freeSelection = { strongestSectionId: closing.id, rotatedSectionId: null, sectionIds: [closing.id] };
      }
    } else {
      // Keep existing sentences once and in order in the older four-slot reader.
      const sentences = readingText.split(/(?<=[.!?…][»”"')\]]*)\s+/u).filter(Boolean);
      if (maintenanceText && sentences.length >= 2) {
        overview = legacySection(original.overview, maintenanceText, 'overview', 100);
        sections = [
          legacySection(original.overview, sentences[0], 'semantic:legacy-body:1', 90),
          legacySection(original.overview, sentences.slice(1).join(' '), 'semantic:legacy-body:2', 70),
          legacySection(closing, closing.text, closing.id, 80),
        ];
      } else {
        const fallbackSentences = original.overview.text.trim().split(/(?<=[.!?…][»”"')\]]*)\s+/u);
        if (fallbackSentences.length < 3) {
          // Keep the short reading in one visible slot; fill mandatory old
          // Premium slots invisibly instead of splitting or inventing words.
          overview = legacySection(original.overview, original.overview.text, 'overview', 100);
          sections = [
            legacySection(original.overview, EMPTY_WIRE_SLOT, 'semantic:legacy-body:1', 90),
            legacySection(original.overview, EMPTY_WIRE_SLOT, 'semantic:legacy-body:2', 70),
            legacySection(closing, closing.text, closing.id, 80),
          ];
        } else {
          overview = legacySection(original.overview, fallbackSentences[0], 'overview', 100);
          sections = [
            legacySection(original.overview, fallbackSentences[1], 'semantic:legacy-body:1', 90),
            legacySection(original.overview, fallbackSentences.slice(2).join(' '), 'semantic:legacy-body:2', 70),
            legacySection(closing, closing.text, closing.id, 80),
          ];
        }
      }
      freeSelection = {
        strongestSectionId: sections[0].id,
        rotatedSectionId: closing.id,
        sectionIds: [sections[0].id, closing.id],
      };
    }
  }

  return {
    ...payload,
    lockedSectionIds,
    forecast: {
      ...original,
      overview,
      sections,
      visual: {
        sectionAssetIds: Object.fromEntries(Object.entries(original.visual.sectionAssetIds)
          .filter(([id]) => id === overview.id || sections.some((section) => section.id === id))),
      },
      meta: {
        ...original.meta,
        contractVersion: LEGACY_PERSONAL_FORECAST_CONTRACT_VERSION,
        semanticVersion: LEGACY_PERSONAL_FORECAST_CONTRACT_VERSION,
        promptVersion: 'personal-forecast-feed.v42-reference-four-part+forecast-voice.9',
        voiceVersion: '9',
        calculationVersion: 'personal-forecast-luna-raw-profile-brief-v7',
        generationAttempts: Math.min(2, original.meta.generationAttempts) as 0 | 1 | 2,
        currentGeneration: generationIdentity(original),
        astrologerBrief: {
          tone: brief.tone,
          coreForecast: brief.observations[0] || original.overview.text,
          secondaryForecast: brief.observations[1] || null,
          distinctiveDetail: brief.observations.at(-1) || closing.text,
          opportunity: null,
          friction: null,
          likelyResult: signature.outcome,
          briefSignature: brief.briefSignature,
        },
        semanticSignature: {
          coreForecast: signature.situation,
          secondaryForecast: signature.turn || null,
          title: signature.title,
          punchline: signature.title,
          forecast: signature.forecast,
          closing: signature.closing,
        },
        freeSelection,
      },
    },
  };
}
