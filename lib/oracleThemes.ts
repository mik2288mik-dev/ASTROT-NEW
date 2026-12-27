export type OracleThemeId =
  | 'luck'
  | 'love'
  | 'money'
  | 'strength'
  | 'change'
  | 'clarity'
  | 'calm'
  | 'caution';

export type OracleThemeLang = 'ru' | 'en' | 'es';

export type OracleThemeVisual = {
  id: OracleThemeId;
  label: string;
  bg: string;
  border: string;
  fg: string;
  dot: string;
  cardBg: string;
  cardBorder: string;
};

type ThemePalette = {
  tarot: Record<OracleThemeLang, string>;
  rune: Record<OracleThemeLang, string>;
  bg: string;
  border: string;
  fg: string;
  dot: string;
  cardBg: string;
  cardBorder: string;
};

export const ORACLE_THEME_PALETTES: Record<OracleThemeId, ThemePalette> = {
  luck: {
    tarot: { ru: 'Карта удачи', en: 'Card of luck', es: 'Carta de suerte' },
    rune: { ru: 'Руна удачи', en: 'Rune of luck', es: 'Runa de suerte' },
    bg: 'rgba(250, 204, 21, 0.22)',
    border: 'rgba(253, 224, 71, 0.72)',
    fg: '#FEF08A',
    dot: '#FACC15',
    cardBg: 'rgba(250, 204, 21, 0.11)',
    cardBorder: 'rgba(253, 224, 71, 0.34)',
  },
  love: {
    tarot: { ru: 'Карта любви', en: 'Card of love', es: 'Carta de amor' },
    rune: { ru: 'Руна любви', en: 'Rune of love', es: 'Runa de amor' },
    bg: 'rgba(244, 114, 182, 0.24)',
    border: 'rgba(249, 168, 212, 0.74)',
    fg: '#FBCFE8',
    dot: '#F472B6',
    cardBg: 'rgba(244, 114, 182, 0.12)',
    cardBorder: 'rgba(249, 168, 212, 0.36)',
  },
  money: {
    tarot: { ru: 'Карта денег', en: 'Card of money', es: 'Carta de dinero' },
    rune: { ru: 'Руна достатка', en: 'Rune of wealth', es: 'Runa de abundancia' },
    bg: 'rgba(52, 211, 153, 0.22)',
    border: 'rgba(110, 231, 183, 0.72)',
    fg: '#A7F3D0',
    dot: '#34D399',
    cardBg: 'rgba(52, 211, 153, 0.11)',
    cardBorder: 'rgba(110, 231, 183, 0.34)',
  },
  strength: {
    tarot: { ru: 'Карта силы', en: 'Card of strength', es: 'Carta de fuerza' },
    rune: { ru: 'Руна силы', en: 'Rune of strength', es: 'Runa de fuerza' },
    bg: 'rgba(251, 146, 60, 0.24)',
    border: 'rgba(253, 186, 116, 0.74)',
    fg: '#FED7AA',
    dot: '#FB923C',
    cardBg: 'rgba(251, 146, 60, 0.12)',
    cardBorder: 'rgba(253, 186, 116, 0.36)',
  },
  change: {
    tarot: { ru: 'Карта перемен', en: 'Card of change', es: 'Carta de cambio' },
    rune: { ru: 'Руна перемен', en: 'Rune of change', es: 'Runa de cambio' },
    bg: 'rgba(167, 139, 250, 0.24)',
    border: 'rgba(196, 181, 253, 0.74)',
    fg: '#DDD6FE',
    dot: '#A78BFA',
    cardBg: 'rgba(167, 139, 250, 0.12)',
    cardBorder: 'rgba(196, 181, 253, 0.36)',
  },
  clarity: {
    tarot: { ru: 'Карта ясности', en: 'Card of clarity', es: 'Carta de claridad' },
    rune: { ru: 'Руна ясности', en: 'Rune of clarity', es: 'Runa de claridad' },
    bg: 'rgba(96, 165, 250, 0.24)',
    border: 'rgba(147, 197, 253, 0.74)',
    fg: '#BFDBFE',
    dot: '#60A5FA',
    cardBg: 'rgba(96, 165, 250, 0.12)',
    cardBorder: 'rgba(147, 197, 253, 0.36)',
  },
  calm: {
    tarot: { ru: 'Карта покоя', en: 'Card of calm', es: 'Carta de calma' },
    rune: { ru: 'Руна покоя', en: 'Rune of calm', es: 'Runa de calma' },
    bg: 'rgba(45, 212, 191, 0.22)',
    border: 'rgba(94, 234, 212, 0.72)',
    fg: '#99F6E4',
    dot: '#2DD4BF',
    cardBg: 'rgba(45, 212, 191, 0.11)',
    cardBorder: 'rgba(94, 234, 212, 0.34)',
  },
  caution: {
    tarot: { ru: 'Карта осторожности', en: 'Card of caution', es: 'Carta de cautela' },
    rune: { ru: 'Руна осторожности', en: 'Rune of caution', es: 'Runa de cautela' },
    bg: 'rgba(248, 113, 113, 0.26)',
    border: 'rgba(252, 165, 165, 0.78)',
    fg: '#FECACA',
    dot: '#F87171',
    cardBg: 'rgba(248, 113, 113, 0.13)',
    cardBorder: 'rgba(252, 165, 165, 0.40)',
  },
};

/** Explicit classification of all 78 Waite-Smith Tarot cards. */
export const TAROT_CARD_THEME: Record<string, OracleThemeId> = {
  // Major Arcana (22)
  fool: 'change',
  magician: 'strength',
  priestess: 'clarity',
  empress: 'love',
  emperor: 'strength',
  hierophant: 'clarity',
  lovers: 'love',
  chariot: 'strength',
  strength: 'strength',
  hermit: 'calm',
  wheel: 'luck',
  justice: 'clarity',
  hanged: 'calm',
  death: 'change',
  temperance: 'calm',
  devil: 'caution',
  tower: 'caution',
  star: 'luck',
  moon: 'calm',
  sun: 'luck',
  judgement: 'change',
  world: 'luck',

  // Wands (14)
  'wands-ace': 'strength',
  'wands-two': 'clarity',
  'wands-three': 'luck',
  'wands-four': 'love',
  'wands-five': 'caution',
  'wands-six': 'luck',
  'wands-seven': 'strength',
  'wands-eight': 'luck',
  'wands-nine': 'caution',
  'wands-ten': 'caution',
  'wands-page': 'luck',
  'wands-knight': 'strength',
  'wands-queen': 'strength',
  'wands-king': 'strength',

  // Cups (14)
  'cups-ace': 'love',
  'cups-two': 'love',
  'cups-three': 'love',
  'cups-four': 'calm',
  'cups-five': 'caution',
  'cups-six': 'love',
  'cups-seven': 'clarity',
  'cups-eight': 'change',
  'cups-nine': 'luck',
  'cups-ten': 'love',
  'cups-page': 'love',
  'cups-knight': 'love',
  'cups-queen': 'love',
  'cups-king': 'calm',

  // Swords (14)
  'swords-ace': 'clarity',
  'swords-two': 'clarity',
  'swords-three': 'caution',
  'swords-four': 'calm',
  'swords-five': 'caution',
  'swords-six': 'change',
  'swords-seven': 'caution',
  'swords-eight': 'caution',
  'swords-nine': 'caution',
  'swords-ten': 'caution',
  'swords-page': 'clarity',
  'swords-knight': 'strength',
  'swords-queen': 'clarity',
  'swords-king': 'clarity',

  // Pentacles (14)
  'pentacles-ace': 'money',
  'pentacles-two': 'change',
  'pentacles-three': 'money',
  'pentacles-four': 'money',
  'pentacles-five': 'caution',
  'pentacles-six': 'money',
  'pentacles-seven': 'money',
  'pentacles-eight': 'money',
  'pentacles-nine': 'money',
  'pentacles-ten': 'money',
  'pentacles-page': 'money',
  'pentacles-knight': 'money',
  'pentacles-queen': 'love',
  'pentacles-king': 'money',
};

/** Explicit classification of all 24 Elder Futhark runes. */
export const RUNE_THEME: Record<string, OracleThemeId> = {
  fehu: 'money',
  uruz: 'strength',
  thurisaz: 'caution',
  ansuz: 'clarity',
  raidho: 'change',
  kenaz: 'clarity',
  gebo: 'love',
  wunjo: 'luck',
  hagalaz: 'change',
  nauthiz: 'caution',
  isa: 'calm',
  jera: 'money',
  eihwaz: 'strength',
  perthro: 'luck',
  algiz: 'calm',
  sowilo: 'luck',
  tiwaz: 'strength',
  berkano: 'love',
  ehwaz: 'love',
  mannaz: 'love',
  laguz: 'calm',
  ingwaz: 'change',
  dagaz: 'luck',
  othala: 'love',
};

function normLang(lang: string | null | undefined): OracleThemeLang {
  if (lang === 'en' || lang === 'es') return lang;
  return 'ru';
}

export function getTarotDayTheme(slug: string | null | undefined, lang: string = 'ru'): OracleThemeVisual {
  const key = String(slug || '').trim().toLowerCase();
  const id: OracleThemeId = TAROT_CARD_THEME[key] || 'clarity';
  const p = ORACLE_THEME_PALETTES[id];
  const l = normLang(lang);
  return {
    id,
    label: p.tarot[l],
    bg: p.bg,
    border: p.border,
    fg: p.fg,
    dot: p.dot,
    cardBg: p.cardBg,
    cardBorder: p.cardBorder,
  };
}

export function getRuneDayTheme(slug: string | null | undefined, lang: string = 'ru'): OracleThemeVisual {
  const key = String(slug || '').trim().toLowerCase();
  const id: OracleThemeId = RUNE_THEME[key] || 'clarity';
  const p = ORACLE_THEME_PALETTES[id];
  const l = normLang(lang);
  return {
    id,
    label: p.rune[l],
    bg: p.bg,
    border: p.border,
    fg: p.fg,
    dot: p.dot,
    cardBg: p.cardBg,
    cardBorder: p.cardBorder,
  };
}
