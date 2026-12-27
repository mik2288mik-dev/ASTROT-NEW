import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TAROT_CARDS } from '../../lib/tarot';
import {
  TAROT_BACK_THEMES,
  TAROT_CLOTH_THEMES,
  TAROT_GUIDE_CHAPTERS,
  TAROT_TABLE_TEMPLATES,
  analyzeTableCards,
  buildExternalSha256Url,
  cutSealedDeck,
  dealFullTarotDeck,
  deleteTarotJournalEntry,
  getBottomOfDeck,
  getCardFaceUrl,
  getCardMeta,
  getCutDeckOrder,
  loadTarotJournal,
  loadTarotReaderMemory,
  saveTarotJournalEntry,
  saveTarotReaderMemory,
  updateTarotJournalNote,
  type SealedFullTarotDeck,
  type TableCardItem,
  type TarotBackId,
  type TarotClothId,
  type TarotJournalEntry,
  type TarotTableTemplateId,
  type TemplateSlot,
} from '../../lib/tarotFreeTable';
import { tarotFeedback } from '../../lib/tarotSensory';
import { apiFetch } from '../../services/apiClient';
import { useUiLanguage } from '../../lib/i18n/useUiLanguage';
import type { UiLanguage } from '../../lib/i18n';

export type TarotFreeTableUserContext = {
  hasChart: boolean;
  name?: string;
  sunSign?: string;
  moonSign?: string;
  ascSign?: string;
};

export type TarotFreeTableProps = {
  open: boolean;
  isPremium: boolean;
  aiReadingsLeft?: number;
  aiReadingsTotal?: number;
  userContext?: TarotFreeTableUserContext;
  initialQuestion?: string;
  onClose: () => void;
  onOpenPremium: () => void;
  onConsumeAiSpread?: () => boolean;
};

type ActivePanel =
  | null
  | 'templates'
  | 'guide'
  | 'style'
  | 'proof'
  | 'analysis'
  | 'journal'
  | 'cut';

type AiReadingState = {
  loading: boolean;
  error: string | null;
  items: string[];
  meaning: string;
  advice: string;
  followUpQuestion?: string;
  followUpAnswer?: string;
  personalized?: boolean;
  cardNames: string[];
  questionAsked?: string;
};

type DragState = {
  uid: string;
  pointerId: number;
  startX: number;
  startY: number;
  origXPct: number;
  origYPct: number;
  moved: boolean;
  longPressed?: boolean;
};

type FlyingOrigin = {
  dx: number;
  dy: number;
  rot: number;
};

const SNAP_RADIUS_PCT = 10.5;

const STAR_POINTS: ReadonlyArray<[number, number, number, number]> = [
  [8, 12, 1.4, 0.55], [19, 28, 1.1, 0.4], [31, 9, 1.6, 0.65], [44, 21, 1.0, 0.35],
  [58, 14, 1.5, 0.5], [73, 25, 1.2, 0.45], [88, 11, 1.7, 0.6], [92, 34, 1.1, 0.4],
  [12, 52, 1.3, 0.45], [26, 68, 1.0, 0.35], [41, 45, 1.5, 0.4], [64, 58, 1.2, 0.45],
  [79, 49, 1.6, 0.55], [89, 71, 1.3, 0.45], [17, 84, 1.4, 0.5], [52, 82, 1.1, 0.35],
  [71, 88, 1.5, 0.5], [35, 76, 1.2, 0.4],
];

const CLOTH_SHORT_NAMES_BY_LANG: Record<UiLanguage, Record<TarotClothId, string>> = {
  ru: { night: 'NEBO', emerald: 'Изумруд', burgundy: 'Бордо', linen: 'Лён' },
  en: { night: 'NEBO', emerald: 'Emerald', burgundy: 'Burgundy', linen: 'Linen' },
  es: { night: 'NEBO', emerald: 'Esmeralda', burgundy: 'Burdeos', linen: 'Lino' },
};

const BACK_SHORT_NAMES_BY_LANG: Record<UiLanguage, Record<TarotBackId, string>> = {
  ru: { classic: 'Звёздная', gold: 'Изумруд', obsidian: 'Обсидиан' },
  en: { classic: 'Starry', gold: 'Emerald', obsidian: 'Obsidian' },
  es: { classic: 'Estrellada', gold: 'Esmeralda', obsidian: 'Obsidiana' },
};

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

const formatCardsCount = (n: number, lang: UiLanguage = 'ru'): string => {
  if (lang === 'en') {
    if (n <= 0) return 'Free';
    return n === 1 ? '1 card' : `${n} cards`;
  }
  if (lang === 'es') {
    if (n <= 0) return 'Libre';
    return n === 1 ? '1 carta' : `${n} cartas`;
  }
  if (n <= 0) return 'Свободно';
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} карта`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} карты`;
  return `${n} карт`;
};

function NeboSwitch({
  checked,
  onChange,
  ariaLabel,
  isLight,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  ariaLabel: string;
  isLight: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      style={{
        position: 'relative',
        width: 48,
        height: 28,
        padding: 0,
        border: checked ? '1px solid rgba(255,236,178,0.55)' : `1px solid ${isLight ? 'rgba(35,26,15,0.22)' : 'rgba(255,255,255,0.22)'}`,
        borderRadius: 999,
        background: checked
          ? 'linear-gradient(135deg, #FFE699 0%, #F7C948 58%, #EAB32E 100%)'
          : (isLight ? 'rgba(35,26,15,0.14)' : 'rgba(255,255,255,0.14)'),
        cursor: 'pointer',
        flex: 'none',
        transition: 'background 0.24s cubic-bezier(.22,1,.36,1), border-color 0.2s ease',
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: 2,
          left: 2,
          width: 22,
          height: 22,
          borderRadius: '50%',
          background: '#FFFFFF',
          boxShadow: '0 2px 6px rgba(10, 6, 30, 0.36)',
          transform: checked ? 'translateX(20px)' : 'translateX(0)',
          transition: 'transform 0.24s cubic-bezier(.22,1,.36,1)',
        }}
      />
    </button>
  );
}

const formatShortDate = (ts: number, lang: UiLanguage = 'ru') => {
  try {
    const locale = lang === 'en' ? 'en-US' : lang === 'es' ? 'es-ES' : 'ru-RU';
    return new Date(ts).toLocaleDateString(locale, {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
};

export default function TarotFreeTable({
  open,
  isPremium,
  aiReadingsLeft,
  aiReadingsTotal,
  userContext,
  initialQuestion = '',
  onClose,
  onOpenPremium,
  onConsumeAiSpread,
}: TarotFreeTableProps) {
  const [uiLang] = useUiLanguage();
  const L = useCallback((ru: string, en: string, es: string) => (uiLang === 'en' ? en : uiLang === 'es' ? es : ru), [uiLang]);
  const clothShortNames = CLOTH_SHORT_NAMES_BY_LANG[uiLang];
  const backShortNames = BACK_SHORT_NAMES_BY_LANG[uiLang];
  const [allowReversed, setAllowReversed] = useState(false);
  const [deck, setDeck] = useState<SealedFullTarotDeck>(() => dealFullTarotDeck(false));
  const [cards, setCards] = useState<TableCardItem[]>([]);
  const [templateId, setTemplateId] = useState<TarotTableTemplateId>('free');
  const [clothId, setClothId] = useState<TarotClothId>('night');
  const [backId, setBackId] = useState<TarotBackId>('classic');
  const [hapticOn, setHapticOn] = useState(true);
  const [soundOn, setSoundOn] = useState(true);
  const [cleanMode, setCleanMode] = useState(false);
  const [moreActionsOpen, setMoreActionsOpen] = useState(false);
  const [cardScale, setCardScale] = useState<'normal' | 'large'>('normal');
  const [deckView, setDeckView] = useState<'fan' | 'stack' | 'hidden'>('stack');
  const [fanHoveredIdx, setFanHoveredIdx] = useState<number | null>(null);
  const [question, setQuestion] = useState(initialQuestion);
  const [questionNeed, setQuestionNeed] = useState(false);
  const questionInputRef = useRef<HTMLInputElement | null>(null);
  const [shuffling, setShuffling] = useState(false);
  const [panel, setPanel] = useState<ActivePanel>(null);
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [slotTip, setSlotTip] = useState<TemplateSlot | null>(null);
  const [bottomShown, setBottomShown] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [cutDraft, setCutDraft] = useState(39);
  const [journal, setJournal] = useState<TarotJournalEntry[]>([]);
  const [aiReading, setAiReading] = useState<AiReadingState | null>(null);
  const [draggingUid, setDraggingUid] = useState<string | null>(null);
  const [hoverSlotN, setHoverSlotN] = useState<number | null>(null);
  const [deckDrag, setDeckDrag] = useState<{ x: number; y: number; xPct: number; yPct: number; active: boolean; fanGlobalIdx?: number } | null>(null);
  const [tableSize, setTableSize] = useState({ w: 390, h: 480 });
  const [dealOriginByUid, setDealOriginByUid] = useState<Record<string, FlyingOrigin>>({});
  const [flippingUids, setFlippingUids] = useState<Record<string, number>>({});
  const [stackFlick, setStackFlick] = useState(0);
  const [fullscreenCard, setFullscreenCard] = useState<TableCardItem | null>(null);
  const [fsSpinY, setFsSpinY] = useState(0);
  const [fsTiltX, setFsTiltX] = useState(0);
  const [fsScale, setFsScale] = useState(1);
  const [fsSnapping, setFsSnapping] = useState(false);
  const fsDragRef = useRef<{
    pts: Map<number, { x: number; y: number }>;
    startX: number;
    startY: number;
    baseY: number;
    pinchStartDist: number;
  }>({ pts: new Map(), startX: 0, startY: 0, baseY: 0, pinchStartDist: 0 });

  const tableRef = useRef<HTMLDivElement | null>(null);
  const stackRef = useRef<HTMLButtonElement | null>(null);
  const stackSwipeRef = useRef<{ pointerId: number; startX: number; startY: number; dragging: boolean } | null>(null);
  const fanDragRef = useRef<{
    globalIdx: number;
    deg: number;
    el: HTMLButtonElement | null;
    pointerId: number;
    startX: number;
    startY: number;
    dragging: boolean;
  } | null>(null);
  const longPressRef = useRef<number | null>(null);
  const zTopRef = useRef(10);
  const dragRef = useRef<DragState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const sensory = useMemo(() => ({ haptic: hapticOn, sound: soundOn }), [hapticOn, soundOn]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2100);
  }, []);

  useEffect(() => {
    if (!open) return;
    setJournal(loadTarotJournal());
    if (initialQuestion && !question && !/менять работу/i.test(initialQuestion)) {
      setQuestion(initialQuestion);
    }
  }, [open, initialQuestion, question]);

  useEffect(() => {
    if (!open) return;
    const measure = () => {
      const el = tableRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) setTableSize({ w: r.width, h: r.height });
    };
    measure();
    window.addEventListener('resize', measure);
    const id = window.setTimeout(measure, 100);
    return () => {
      window.removeEventListener('resize', measure);
      window.clearTimeout(id);
    };
  }, [open, panel, deckView, cleanMode]);

  const activeTemplate = useMemo(
    () => TAROT_TABLE_TEMPLATES.find((t) => t.id === templateId) || TAROT_TABLE_TEMPLATES[0],
    [templateId],
  );
  const cloth = useMemo(
    () => TAROT_CLOTH_THEMES.find((c) => c.id === clothId) || TAROT_CLOTH_THEMES[0],
    [clothId],
  );
  const backTheme = useMemo(
    () => TAROT_BACK_THEMES.find((b) => b.id === backId) || TAROT_BACK_THEMES[0],
    [backId],
  );

  const cutOrder = useMemo(() => getCutDeckOrder(deck), [deck]);
  const drawnSealedSet = useMemo(() => new Set(cards.map((c) => c.sealedIndex - 1)), [cards]);
  const remainingEntries = useMemo(
    () => cutOrder.filter((e) => !drawnSealedSet.has(e.index)),
    [cutOrder, drawnSealedSet],
  );
  const bottomEntry = useMemo(
    () => getBottomOfDeck(deck, drawnSealedSet),
    [deck, drawnSealedSet],
  );
  const analysis = useMemo(() => analyzeTableCards(cards), [cards]);

  const selectedCard = useMemo(
    () => (selectedUid ? cards.find((c) => c.uid === selectedUid) || null : null),
    [cards, selectedUid],
  );

  const isWide = tableSize.w >= 680;
  // User-selectable card scale: normal vs +25% large
  const cardWidth = useMemo(() => {
    const count = activeTemplate.slots.length;
    const scaleMul = cardScale === 'large' ? 1.25 : 1;
    const base = Math.round((isWide ? 102 : tableSize.w * 0.198) * scaleMul);
    if (count >= 10) return clamp(Math.round(base * (isWide ? 0.74 : 0.68)), 52, 108);
    if (count >= 7) return clamp(Math.round(base * (isWide ? 0.82 : 0.76)), 60, 118);
    return clamp(base, 68, 142);
  }, [tableSize.w, isWide, activeTemplate.slots.length, cardScale]);
  const cardHeight = Math.round(cardWidth * 1.5);

  // Exact dynamic table boundaries so a card NEVER clips outside any edge of the velvet table
  const halfWPct = useMemo(
    () => Math.min(44, ((cardWidth / 2 + 6) / Math.max(180, tableSize.w)) * 100),
    [cardWidth, tableSize.w],
  );
  const halfHPct = useMemo(
    () => Math.min(44, ((cardHeight / 2 + 6) / Math.max(180, tableSize.h)) * 100),
    [cardHeight, tableSize.h],
  );
  const clampCardPos = useCallback(
    (xPct: number, yPct: number) => ({
      xPct: clamp(xPct, halfWPct, 100 - halfWPct),
      yPct: clamp(yPct, halfHPct, 100 - halfHPct),
    }),
    [halfWPct, halfHPct],
  );

  const handleShuffle = useCallback(
    (nextAllowReversed?: boolean) => {
      const rev = typeof nextAllowReversed === 'boolean' ? nextAllowReversed : allowReversed;
      tarotFeedback('shuffle', sensory);
      setShuffling(true);
      const fresh = dealFullTarotDeck(rev);
      setDeck(fresh);
      setCards([]);
      setSelectedUid(null);
      setSlotTip(null);
      setBottomShown(false);
      setAiReading(null);
      setCutDraft(39);
      window.setTimeout(() => setShuffling(false), 820);
      showToast(L('Колода из 78 карт перетасована', '78-card deck shuffled', 'Baraja de 78 cartas barajada'));
    },
    [L, allowReversed, sensory, showToast],
  );

  const handleApplyCut = useCallback(() => {
    if (cards.length > 0) {
      showToast(L('Срезку делают до снятия первой карты', 'Cut the deck before drawing the first card', 'Corta la baraja antes de sacar la primera carta'));
      return;
    }
    tarotFeedback('cut', sensory);
    setDeck((prev) => cutSealedDeck(prev, cutDraft));
    setPanel(null);
    showToast(L(`Колода срезана на ${cutDraft}-й карте`, `Deck cut at card #${cutDraft}`, `Baraja cortada en la carta ${cutDraft}`));
  }, [L, cards.length, cutDraft, sensory, showToast]);

  const drawSpecificEntry = useCallback(
    (
      remainingIdx: number,
      opts?: {
        clarifierOf?: TableCardItem;
        sourceEl?: HTMLElement | null;
        sourceRot?: number;
        dropAtPct?: { xPct: number; yPct: number };
      },
    ) => {
      const entry = remainingEntries[remainingIdx];
      if (!entry) {
        showToast(L('Все 78 карт уже на столе', 'All 78 cards are already on the table', 'Las 78 cartas ya están sobre la mesa'));
        return;
      }

      zTopRef.current += 1;
      const occupiedSlots = new Set(cards.map((c) => c.slotId).filter((s): s is number => typeof s === 'number'));
      const nextFreeSlot = !opts?.clarifierOf && !opts?.dropAtPct
        ? activeTemplate.slots.find((sl) => !occupiedSlots.has(sl.n))
        : undefined;

      let xPct = 50;
      let yPct = 48;
      let rotDeg = ((entry.index % 5) - 2) * 1.1;
      let slotId: number | undefined;
      let slotLabel: string | undefined;

      if (opts?.dropAtPct) {
        // User manually dragged card off the deck -> snap to nearest empty template slot if close, else land exactly where dropped!
        let snapSlot: TemplateSlot | null = null;
        let bestDist = SNAP_RADIUS_PCT + 3;
        for (const sl of activeTemplate.slots) {
          if (occupiedSlots.has(sl.n)) continue;
          const dist = Math.hypot(opts.dropAtPct.xPct - sl.xPct, opts.dropAtPct.yPct - sl.yPct);
          if (dist <= bestDist) {
            bestDist = dist;
            snapSlot = sl;
          }
        }
        if (snapSlot) {
          xPct = snapSlot.xPct;
          yPct = snapSlot.yPct;
          rotDeg = snapSlot.rotDeg ?? 0;
          slotId = snapSlot.n;
          slotLabel = snapSlot.label;
        } else {
          const safe = clampCardPos(opts.dropAtPct.xPct, opts.dropAtPct.yPct);
          xPct = safe.xPct;
          yPct = safe.yPct;
        }
      } else if (opts?.clarifierOf) {
        const safe = clampCardPos(opts.clarifierOf.xPct + 7, opts.clarifierOf.yPct + 6);
        xPct = safe.xPct;
        yPct = safe.yPct;
        rotDeg = 6;
        slotLabel = L(`Доп к «${opts.clarifierOf.card.name}»`, `Clarifier for ${opts.clarifierOf.card.name}`, `Aclaración para ${opts.clarifierOf.card.name}`);
      } else if (nextFreeSlot) {
        xPct = nextFreeSlot.xPct;
        yPct = nextFreeSlot.yPct;
        rotDeg = nextFreeSlot.rotDeg ?? 0;
        slotId = nextFreeSlot.n;
        slotLabel = nextFreeSlot.label;
      } else {
        const idx = cards.length;
        const cols = isWide ? 5 : cardScale === 'large' ? 3 : 4;
        const col = idx % cols;
        const row = Math.floor(idx / cols) % 3;
        const layer = Math.floor(idx / (cols * 3));
        const xMin = halfWPct + 2;
        const xMax = 100 - halfWPct - 2;
        const yMin = halfHPct + 2;
        const yMax = 100 - halfHPct - 2;
        const xSpan = Math.max(0, xMax - xMin);
        const ySpan = Math.max(0, yMax - yMin);
        const rawX = cols > 1 ? xMin + (col / (cols - 1)) * xSpan + layer * 1.8 : 50;
        const rawY = yMin + (row / 2) * ySpan + layer * 2;
        const safe = clampCardPos(rawX, rawY);
        xPct = safe.xPct;
        yPct = safe.yPct;
      }

      const uid = `${deck.salt}-${entry.index}-${Date.now()}`;

      // Measure exact flight vector ONLY when auto-dealt (tap), never when user manually dragged card to destination
      if (!opts?.dropAtPct) {
        const tableEl = tableRef.current;
        const srcEl = opts?.sourceEl ?? stackRef.current;
        if (tableEl && srcEl) {
          const tRect = tableEl.getBoundingClientRect();
          const sRect = srcEl.getBoundingClientRect();
          if (tRect.width > 0 && tRect.height > 0 && sRect.width > 0) {
            const destX = tRect.left + (xPct / 100) * tRect.width;
            const destY = tRect.top + (yPct / 100) * tRect.height;
            const srcX = sRect.left + sRect.width / 2;
            const srcY = sRect.top + sRect.height / 2;
            const origin: FlyingOrigin = {
              dx: Math.round(srcX - destX),
              dy: Math.round(srcY - destY),
              rot: opts?.sourceRot ?? -9,
            };
            setDealOriginByUid((prev) => ({ ...prev, [uid]: origin }));
            window.setTimeout(() => {
              setDealOriginByUid((prev) => {
                if (!prev[uid]) return prev;
                const copy = { ...prev };
                delete copy[uid];
                return copy;
              });
            }, 480);
          }
        }
      }

      if (!opts?.sourceEl && !opts?.dropAtPct) {
        setStackFlick((k) => k + 1);
      }

      const item: TableCardItem = {
        uid,
        deckOrder: cutOrder.findIndex((e) => e.index === entry.index),
        sealedIndex: entry.index + 1,
        card: entry.card,
        reversed: entry.reversed,
        xPct,
        yPct,
        rotDeg,
        faceUp: false,
        zIndex: zTopRef.current,
        slotId,
        slotLabel,
        isClarifier: !!opts?.clarifierOf,
      };

      tarotFeedback(slotId ? 'snap' : opts?.dropAtPct ? 'drop' : 'pick', sensory);
      setCards((prev) => [...prev, item]);
      setSlotTip(null);
    },
    [activeTemplate.slots, cardScale, cards, clampCardPos, cutOrder, deck.salt, halfHPct, halfWPct, isWide, remainingEntries, sensory, showToast],
  );

  const triggerFlipEffects = useCallback((uid: string) => {
    const token = Date.now() + Math.random();
    setFlippingUids((prev) => ({ ...prev, [uid]: token }));
    window.setTimeout(() => {
      setFlippingUids((prev) => {
        if (prev[uid] !== token) return prev;
        const copy = { ...prev };
        delete copy[uid];
        return copy;
      });
    }, 1350);
  }, []);

  const flipCard = useCallback(
    (uid: string) => {
      tarotFeedback('flip', sensory);
      setCards((prev) =>
        prev.map((c) => {
          if (c.uid !== uid) return c;
          zTopRef.current += 1;
          const nextFaceUp = !c.faceUp;
          if (nextFaceUp) triggerFlipEffects(uid);
          return { ...c, faceUp: nextFaceUp, zIndex: zTopRef.current };
        }),
      );
    },
    [sensory, triggerFlipEffects],
  );

  const revealAllCards = useCallback(() => {
    const closed = cards.filter((c) => !c.faceUp);
    if (closed.length === 0) {
      showToast(cards.length
        ? L('Все карты уже открыты', 'All cards are already revealed', 'Todas las cartas ya están descubiertas')
        : L('Вытяни карты из веера сверху', 'Draw cards from the deck above', 'Saca cartas de la baraja de arriba'));
      return;
    }
    closed.forEach((c, idx) => {
      window.setTimeout(() => {
        tarotFeedback('flip', sensory);
        triggerFlipEffects(c.uid);
        setCards((prev) => prev.map((it) => (it.uid === c.uid ? { ...it, faceUp: true } : it)));
      }, idx * 140);
    });
  }, [cards, sensory, showToast, triggerFlipEffects]);

  const rotateCard90 = useCallback(
    (uid: string) => {
      tarotFeedback('tap', sensory);
      setCards((prev) =>
        prev.map((c) => (c.uid === uid ? { ...c, rotDeg: Math.abs(c.rotDeg) > 45 ? 0 : 90 } : c)),
      );
    },
    [sensory],
  );

  const toggleCardReversed = useCallback(
    (uid: string) => {
      tarotFeedback('tap', sensory);
      setCards((prev) => prev.map((c) => (c.uid === uid ? { ...c, reversed: !c.reversed } : c)));
    },
    [sensory],
  );

  const removeCardFromTable = useCallback(
    (uid: string) => {
      tarotFeedback('drop', sensory);
      setCards((prev) => prev.filter((c) => c.uid !== uid));
      setSelectedUid((cur) => (cur === uid ? null : cur));
      showToast(L('Карта вернулась в колоду', 'Card returned to the deck', 'Carta devuelta a la baraja'));
    },
    [L, sensory, showToast],
  );

  const returnLastCardToDeck = useCallback(() => {
    setCards((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setSelectedUid((cur) => (cur === last.uid ? null : cur));
      return prev.slice(0, -1);
    });
    tarotFeedback('drop', sensory);
    showToast(L('Последняя карта вернулась в колоду', 'Last card returned to the deck', 'Última carta devuelta a la baraja'));
  }, [L, sensory, showToast]);

  const findNearestSlot = useCallback(
    (xPct: number, yPct: number, ignoreUid: string): TemplateSlot | null => {
      if (activeTemplate.slots.length === 0) return null;
      const occupied = new Set(
        cards.filter((c) => c.uid !== ignoreUid && typeof c.slotId === 'number').map((c) => c.slotId as number),
      );
      let best: TemplateSlot | null = null;
      let bestDist = SNAP_RADIUS_PCT;
      for (const sl of activeTemplate.slots) {
        if (occupied.has(sl.n)) continue;
        const dist = Math.hypot(xPct - sl.xPct, yPct - sl.yPct);
        if (dist <= bestDist) {
          bestDist = dist;
          best = sl;
        }
      }
      return best;
    },
    [activeTemplate.slots, cards],
  );

  const onCardPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>, cardItem: TableCardItem) => {
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch { /* ignore */ }
    zTopRef.current += 1;
    const topZ = zTopRef.current;
    setCards((prev) => prev.map((c) => (c.uid === cardItem.uid ? { ...c, zIndex: topZ } : c)));
    setDraggingUid(cardItem.uid);
    if (longPressRef.current) {
      window.clearTimeout(longPressRef.current);
      longPressRef.current = null;
    }
    dragRef.current = {
      uid: cardItem.uid,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origXPct: cardItem.xPct,
      origYPct: cardItem.yPct,
      moved: false,
      longPressed: false,
    };
    longPressRef.current = window.setTimeout(() => {
      const dr = dragRef.current;
      if (dr && dr.uid === cardItem.uid && !dr.moved) {
        dr.longPressed = true;
        setDraggingUid(null);
        tarotFeedback('tap', sensory);
        setSelectedUid(cardItem.uid);
        setSlotTip(null);
      }
      longPressRef.current = null;
    }, 420);
  }, [sensory]);

  const onCardPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const dr = dragRef.current;
      if (!dr || dr.pointerId !== e.pointerId || dr.longPressed) return;
      const dx = e.clientX - dr.startX;
      const dy = e.clientY - dr.startY;
      if (!dr.moved && Math.hypot(dx, dy) < 6) return;
      if (longPressRef.current) {
        window.clearTimeout(longPressRef.current);
        longPressRef.current = null;
      }
      if (!dr.moved) {
        dr.moved = true;
        tarotFeedback('pick', sensory);
      }
      const rect = tableRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0 || rect.height <= 0) return;

      const safe = clampCardPos(
        dr.origXPct + (dx / rect.width) * 100,
        dr.origYPct + (dy / rect.height) * 100,
      );
      const nextX = safe.xPct;
      const nextY = safe.yPct;
      const nearest = findNearestSlot(nextX, nextY, dr.uid);
      setHoverSlotN(nearest ? nearest.n : null);

      setCards((prev) => prev.map((c) => (c.uid === dr.uid ? { ...c, xPct: nextX, yPct: nextY } : c)));
    },
    [clampCardPos, findNearestSlot, sensory],
  );

  const onCardPointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>, cardItem: TableCardItem) => {
      if (longPressRef.current) {
        window.clearTimeout(longPressRef.current);
        longPressRef.current = null;
      }
      const dr = dragRef.current;
      if (!dr || dr.pointerId !== e.pointerId) return;
      dragRef.current = null;
      setDraggingUid(null);
      setHoverSlotN(null);

      if (dr.longPressed) return;

      if (!dr.moved) {
        if (!cardItem.faceUp) {
          flipCard(cardItem.uid);
        } else {
          tarotFeedback('tap', sensory);
          setSelectedUid(cardItem.uid);
          setSlotTip(null);
        }
        return;
      }

      const current = cards.find((c) => c.uid === dr.uid);
      if (!current) return;
      const snap = findNearestSlot(current.xPct, current.yPct, dr.uid);
      if (snap) {
        tarotFeedback('snap', sensory);
        setCards((prev) =>
          prev.map((c) =>
            c.uid === dr.uid
              ? {
                  ...c,
                  xPct: snap.xPct,
                  yPct: snap.yPct,
                  rotDeg: snap.rotDeg ?? 0,
                  slotId: snap.n,
                  slotLabel: snap.label,
                }
              : c,
          ),
        );
      } else {
        tarotFeedback('drop', sensory);
        setCards((prev) =>
          prev.map((c) =>
            c.uid === dr.uid
              ? { ...c, slotId: undefined, slotLabel: c.isClarifier ? c.slotLabel : undefined }
              : c,
          ),
        );
      }
    },
    [cards, findNearestSlot, flipCard, sensory],
  );

  const handlePickTemplate = useCallback(
    (tplId: TarotTableTemplateId) => {
      const tpl = TAROT_TABLE_TEMPLATES.find((t) => t.id === tplId);
      if (!tpl) return;
      if (tpl.premium && !isPremium) {
        tarotFeedback('tap', sensory);
        onOpenPremium();
        return;
      }
      tarotFeedback('snap', sensory);
      setTemplateId(tplId);
      if (tpl.slots.length > 0) {
        setCards((prev) =>
          prev.map((c, idx) => {
            const sl = tpl.slots[idx];
            if (!sl) return { ...c, slotId: undefined };
            return {
              ...c,
              xPct: sl.xPct,
              yPct: sl.yPct,
              rotDeg: sl.rotDeg ?? 0,
              slotId: sl.n,
              slotLabel: sl.label,
            };
          }),
        );
      } else {
        setCards((prev) => prev.map((c) => ({ ...c, slotId: undefined })));
      }
      setPanel(null);
      showToast(L(`Схема: ${tpl.shortTitle}`, `Spread: ${tpl.shortTitle}`, `Tirada: ${tpl.shortTitle}`));
    },
    [L, isPremium, onOpenPremium, sensory, showToast],
  );

  const handleSaveToJournal = useCallback(() => {
    if (cards.length === 0) {
      showToast(L('Выложи хотя бы одну карту на стол', 'Place at least one card on the table', 'Coloca al menos una carta sobre la mesa'));
      return;
    }
    const entry: TarotJournalEntry = {
      id: `tbl-${Date.now()}`,
      createdAt: Date.now(),
      dateLabel: formatShortDate(Date.now(), uiLang),
      question: question.trim() || activeTemplate.title,
      templateId,
      templateTitle: activeTemplate.title,
      shortHash: deck.shortHash,
      note: '',
      cards: cards.map((c) => ({
        slug: c.card.slug,
        name: c.card.name,
        reversed: c.reversed,
        slotLabel: c.slotLabel,
        xPct: c.xPct,
        yPct: c.yPct,
        rotDeg: c.rotDeg,
      })),
      bottomCardSlug: bottomShown && bottomEntry ? bottomEntry.card.slug : undefined,
    };
    const next = saveTarotJournalEntry(entry);
    setJournal(next);
    tarotFeedback('snap', sensory);
    showToast(L('Расклад сохранён в дневник', 'Spread saved to journal', 'Tirada guardada en el diario'));
  }, [L, activeTemplate.title, bottomEntry, bottomShown, cards, deck.shortHash, question, sensory, showToast, templateId, uiLang]);

  const handleLoadJournalEntry = useCallback(
    (entry: TarotJournalEntry) => {
      const restored: TableCardItem[] = [];
      entry.cards.forEach((sc, idx) => {
        const cardObj = TAROT_CARDS.find((t) => t.slug === sc.slug);
        if (!cardObj) return;
        restored.push({
          uid: `restored-${entry.id}-${idx}`,
          deckOrder: idx,
          sealedIndex: idx + 1,
          card: cardObj,
          reversed: sc.reversed,
          xPct: sc.xPct,
          yPct: sc.yPct,
          rotDeg: sc.rotDeg,
          faceUp: true,
          zIndex: 10 + idx,
          slotLabel: sc.slotLabel,
        });
      });
      setTemplateId(entry.templateId);
      setQuestion(entry.question);
      setCards(restored);
      setPanel(null);
      tarotFeedback('flip', sensory);
      showToast(L('Расклад загружен на стол', 'Spread loaded onto the table', 'Tirada cargada en la mesa'));
    },
    [L, sensory, showToast],
  );

  const handleExportTableSnapshot = useCallback(async () => {
    if (cards.length === 0) {
      showToast(L('Сначала выложи карты на стол', 'Place cards on the table first', 'Primero coloca cartas sobre la mesa'));
      return;
    }
    tarotFeedback('tap', sensory);
    try {
      const W = 1080;
      const H = 1620;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const bgGrad = ctx.createLinearGradient(0, 0, W * 0.25, H);
      if (clothId === 'emerald') {
        bgGrad.addColorStop(0, '#16483B');
        bgGrad.addColorStop(1, '#061A15');
      } else if (clothId === 'burgundy') {
        bgGrad.addColorStop(0, '#531B2E');
        bgGrad.addColorStop(1, '#1B060E');
      } else if (clothId === 'linen') {
        bgGrad.addColorStop(0, '#F2E9DA');
        bgGrad.addColorStop(1, '#D3C1A3');
      } else {
        bgGrad.addColorStop(0, '#120D33');
        bgGrad.addColorStop(0.52, '#24186A');
        bgGrad.addColorStop(1, '#43208F');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      const fg = clothId === 'linen' ? '#231A0F' : '#FFFFFF';
      const muted = clothId === 'linen' ? 'rgba(58,43,24,0.72)' : 'rgba(226,232,255,0.78)';

      ctx.fillStyle = cloth.accent;
      ctx.font = '700 28px Onest, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(L('NEBO · СВОБОДНАЯ КОЛОДА ТАРО 78 КАРТ', 'NEBO · FREE 78-CARD TAROT TABLE', 'NEBO · MESA LIBRE DE TAROT 78 CARTAS'), W / 2, 78);

      ctx.fillStyle = fg;
      ctx.font = '700 40px Onest, sans-serif';
      ctx.fillText((question.trim() || activeTemplate.title).slice(0, 44), W / 2, 134);

      ctx.fillStyle = muted;
      ctx.font = '500 24px Onest, sans-serif';
      ctx.fillText(`${activeTemplate.title} · ${deck.dateKey}`, W / 2, 178);

      const loadImage = (src: string) =>
        new Promise<HTMLImageElement | null>((resolve) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => resolve(img);
          img.onerror = () => resolve(null);
          img.src = src;
        });

      const tableTop = 230;
      const tableH = 1100;
      const cW = cards.length >= 9 ? 164 : 206;
      const cH = Math.round(cW * 1.56);

      const sorted = [...cards].sort((a, b) => a.zIndex - b.zIndex);
      for (const item of sorted) {
        const cx = (item.xPct / 100) * (W - 120) + 60;
        const cy = tableTop + (item.yPct / 100) * tableH;
        const imgSrc = item.faceUp ? getCardFaceUrl(item.card) : backTheme.image;
        const img = await loadImage(imgSrc);

        ctx.save();
        ctx.translate(cx, cy);
        const totalDeg = item.rotDeg + (item.faceUp && item.reversed ? 180 : 0);
        ctx.rotate((totalDeg * Math.PI) / 180);

        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 24;
        ctx.shadowOffsetY = 12;

        ctx.fillStyle = '#1E1458';
        ctx.beginPath();
        ctx.roundRect(-cW / 2, -cH / 2, cW, cH, 16);
        ctx.fill();

        if (img) {
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(-cW / 2, -cH / 2, cW, cH, 16);
          ctx.clip();
          ctx.drawImage(img, -cW / 2, -cH / 2, cW, cH);
          ctx.restore();
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-cW / 2, -cH / 2, cW, cH, 16);
        ctx.stroke();
        ctx.restore();
      }

      ctx.fillStyle = fg;
      ctx.font = '600 26px Onest, sans-serif';
      const quintLine = analysis.quint
        ? L(
          `Квинтэссенция: ${analysis.quint.roman ? `${analysis.quint.roman} ` : ''}${analysis.quint.name}`,
          `Quintessence: ${analysis.quint.roman ? `${analysis.quint.roman} ` : ''}${analysis.quint.name}`,
          `Quintaesencia: ${analysis.quint.roman ? `${analysis.quint.roman} ` : ''}${analysis.quint.name}`,
        )
        : L(`Выложено карт: ${cards.length}`, `Cards drawn: ${cards.length}`, `Cartas sacadas: ${cards.length}`);
      ctx.fillText(quintLine, W / 2, 1455);

      ctx.fillStyle = muted;
      ctx.font = '500 22px Onest, sans-serif';
      ctx.fillText(
        L(
          `Таро Уэйта - Смит · Проверено SHA-256 ${deck.shortHash}`,
          `Waite-Smith Tarot · SHA-256 Verified ${deck.shortHash}`,
          `Tarot Waite-Smith · Verificado SHA-256 ${deck.shortHash}`,
        ),
        W / 2,
        1506,
      );

      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) return;

      const file = new File([blob], `nebo-tarot-${deck.dateKey}.png`, { type: 'image/png' });
      const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
      if (typeof nav.share === 'function' && (!nav.canShare || nav.canShare({ files: [file] }))) {
        await nav.share({
          title: L('Мой расклад Таро в NEBO', 'My NEBO Tarot spread', 'Mi tirada de Tarot en NEBO'),
          text: `${question.trim() || activeTemplate.title}`,
          files: [file],
        });
        showToast(L('Снимок стола отправлен', 'Table snapshot shared', 'Foto de la mesa compartida'));
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `nebo-tarot-${deck.dateKey}.png`;
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1500);
        showToast(L('Снимок стола сохранён в PNG', 'Table snapshot saved as PNG', 'Foto de la mesa guardada en PNG'));
      }
    } catch {
      showToast(L('Не удалось сохранить снимок', 'Could not save snapshot', 'No se pudo guardar la foto'));
    }
  }, [L, activeTemplate.title, analysis.quint, backTheme.image, cards, cloth.accent, clothId, deck.dateKey, deck.shortHash, question, sensory, showToast]);

  const handleAiInterpret = useCallback(async () => {
    const cleanQ = question.trim();
    if (!cleanQ) {
      setQuestionNeed(true);
      setCleanMode(false);
      setPanel(null);
      tarotFeedback('tap', sensory);
      showToast(L(
        'Сначала напиши свой вопрос сверху - так Астролог-Таролог даст точный разбор',
        'Write your question at the top first so the Tarot Astrologer can give a precise reading',
        'Escribe primero tu pregunta arriba para que el Astrólogo-Tarotista haga una lectura precisa',
      ));
      setTimeout(() => questionInputRef.current?.focus(), 60);
      return;
    }
    const opened = cards.filter((c) => c.faceUp);
    if (opened.length === 0) {
      showToast(L('Сначала переверни хотя бы 1 карту', 'Flip at least 1 card first', 'Voltea primero al menos 1 carta'));
      return;
    }
    if (onConsumeAiSpread && !onConsumeAiSpread()) {
      onOpenPremium();
      return;
    }

    tarotFeedback('tap', sensory);
    setPanel('analysis');
    const itemsPayload = opened.slice(0, 12).map((c, idx) => ({
      slot: c.slotLabel || `Карта ${idx + 1}`,
      name: `${c.card.name}${c.reversed ? ' (перевёрнутая)' : ''}`,
      keyword: c.card.keyword,
    }));
    if (bottomShown && bottomEntry && itemsPayload.length < 14) {
      itemsPayload.push({
        slot: 'Дно колоды (скрытый фон)',
        name: `${bottomEntry.card.name}${bottomEntry.reversed ? ' (перевёрнутая)' : ''}`,
        keyword: bottomEntry.card.keyword,
      });
    }

    setAiReading({
      loading: true,
      error: null,
      items: [],
      meaning: '',
      advice: '',
      cardNames: itemsPayload.map((x) => `${x.slot}: ${x.name}`),
      questionAsked: cleanQ,
    });

    try {
      const recentMemory = loadTarotReaderMemory().slice(0, 5).map((m) => ({
        question: m.question,
        followUp: m.followUp,
        answer: m.answer,
      }));
      const resp = await apiFetch('/api/content/oracle/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'tarot',
          spreadId: templateId,
          spreadTitle: activeTemplate.title,
          question: cleanQ,
          items: itemsPayload,
          lang: 'ru',
          userContext: {
            hasChart: Boolean(userContext?.hasChart),
            name: userContext?.name || '',
            sunSign: userContext?.sunSign || '',
            moonSign: userContext?.moonSign || '',
            ascSign: userContext?.ascSign || '',
            memory: recentMemory,
          },
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !Array.isArray(data.items)) {
        throw new Error(data.error || L(
          'Астролог-Таролог сейчас занят - попробуй через минуту',
          'The Tarot Astrologer is busy right now. Try again in a minute.',
          'El Astrólogo-Tarotista está ocupado ahora. Inténtalo en un minuto.',
        ));
      }
      const fq = typeof data.followUpQuestion === 'string' ? data.followUpQuestion.trim() : '';
      saveTarotReaderMemory({
        id: `m-${Date.now()}`,
        at: Date.now(),
        question: cleanQ,
        followUp: fq || undefined,
      });
      setAiReading({
        loading: false,
        error: null,
        items: data.items,
        meaning: String(data.meaning || ''),
        advice: String(data.advice || ''),
        followUpQuestion: fq || undefined,
        personalized: Boolean(data.personalized),
        cardNames: itemsPayload.map((x) => `${x.slot}: ${x.name}`),
        questionAsked: cleanQ,
      });
    } catch (err) {
      setAiReading((prev) => ({
        loading: false,
        error: err instanceof Error ? err.message : L('Нет связи с сервером', 'No connection to the server', 'Sin conexión con el servidor'),
        items: [],
        meaning: '',
        advice: '',
        cardNames: prev?.cardNames || [],
      }));
    }
  }, [L, activeTemplate.title, bottomEntry, bottomShown, cards, onConsumeAiSpread, onOpenPremium, question, sensory, showToast, templateId]);

  const copyText = useCallback(
    async (text: string, label: string) => {
      try {
        await navigator.clipboard.writeText(text);
        tarotFeedback('tap', sensory);
        showToast(label);
      } catch {
        showToast(L('Не удалось скопировать', 'Could not copy', 'No se pudo copiar'));
      }
    },
    [L, sensory, showToast],
  );

  if (!open) return null;

  const selectedMeta = selectedCard ? getCardMeta(selectedCard.card) : null;
  const isLightCloth = clothId === 'linen';
  const glassBg = isLightCloth ? 'rgba(35, 26, 15, 0.1)' : 'rgba(255, 255, 255, 0.13)';
  const glassBorder = isLightCloth ? 'rgba(35, 26, 15, 0.18)' : 'rgba(255, 255, 255, 0.22)';
  const sheetBg = isLightCloth ? 'rgba(250, 244, 234, 0.98)' : 'rgba(22, 16, 58, 0.96)';

  const fanCardW = isWide ? 66 : 52;
  const fanCardH = Math.round(fanCardW * 1.5);
  const stackLayers = Math.max(1, Math.min(8, Math.ceil(remainingEntries.length / 10)));
  const fanSplit = Math.ceil(remainingEntries.length / 2);
  const fanTopRow = remainingEntries.slice(0, fanSplit);
  const fanBottomRow = remainingEntries.slice(fanSplit);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={L('Свободная колода Таро 78 карт', 'Free 78-card Tarot table', 'Mesa libre de Tarot de 78 cartas')}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9990,
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: cloth.bg,
        color: cloth.text,
        fontFamily: 'Onest, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        overflow: 'hidden',
        userSelect: 'none',
        WebkitUserSelect: 'none',
      }}
    >
      <style>{`
        @keyframes nbFtShuf0 { 0%,100%{transform:translate(0,0) rotate(0deg)} 38%{transform:translate(-108px,-58px) rotate(-32deg) scale(1.06)} 68%{transform:translate(56px,26px) rotate(14deg) scale(1.03)} }
        @keyframes nbFtShuf1 { 0%,100%{transform:translate(0,0) rotate(0deg)} 38%{transform:translate(106px,-54px) rotate(30deg) scale(1.06)} 68%{transform:translate(-52px,30px) rotate(-16deg) scale(1.03)} }
        @keyframes nbFtShuf2 { 0%,100%{transform:translate(0,0) rotate(0deg)} 38%{transform:translate(-118px,32px) rotate(-40deg) scale(1.06)} 68%{transform:translate(62px,-28px) rotate(18deg) scale(1.03)} }
        @keyframes nbFtShuf3 { 0%,100%{transform:translate(0,0) rotate(0deg)} 38%{transform:translate(116px,28px) rotate(38deg) scale(1.06)} 68%{transform:translate(-64px,-24px) rotate(-18deg) scale(1.03)} }
        @keyframes nbFtShuf4 { 0%,100%{transform:translate(0,0) rotate(0deg)} 38%{transform:translate(-62px,78px) rotate(24deg) scale(1.05)} 68%{transform:translate(38px,-48px) rotate(-12deg) scale(1.02)} }
        @keyframes nbFtShuf5 { 0%,100%{transform:translate(0,0) rotate(0deg)} 38%{transform:translate(66px,76px) rotate(-26deg) scale(1.05)} 68%{transform:translate(-40px,-46px) rotate(12deg) scale(1.02)} }
        @keyframes nbFtShuf6 { 0%,100%{transform:translate(0,0) rotate(0deg)} 38%{transform:translate(-26px,-86px) rotate(-18deg) scale(1.06)} 68%{transform:translate(18px,54px) rotate(10deg) scale(1.02)} }
        @keyframes nbFtShuf7 { 0%,100%{transform:translate(0,0) rotate(0deg)} 38%{transform:translate(32px,86px) rotate(20deg) scale(1.06)} 68%{transform:translate(-20px,-52px) rotate(-10deg) scale(1.02)} }
        @keyframes nbFtSlotPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(255,226,154,0.18), inset 0 0 12px rgba(255,226,154,0.12); }
          50% { box-shadow: 0 0 18px 2px rgba(255,226,154,0.42), inset 0 0 16px rgba(255,226,154,0.24); }
        }
        @keyframes nbFtFlyFromDeck {
          0% {
            opacity: 0.96;
            transform: translate(calc(-50% + var(--deal-dx, 0px)), calc(-50% + var(--deal-dy, -120px))) rotate(var(--deal-rot, -10deg)) scale(1.06);
          }
          42% {
            opacity: 1;
            transform: translate(calc(-50% + var(--deal-dx, 0px) * 0.36), calc(-50% + var(--deal-dy, -120px) * 0.36 - 16px)) rotate(calc(var(--deal-rot, -10deg) * 0.4)) scale(1.1);
          }
          100% {
            opacity: 1;
            transform: translate(-50%, -50%) rotate(var(--card-rot, 0deg)) scale(1);
          }
        }
        @keyframes nbFtStackFlick {
          0% { transform: translate(0px, 0px) rotate(0deg); }
          35% { transform: translate(4px, 7px) rotate(3deg); }
          100% { transform: translate(0px, 0px) rotate(0deg); }
        }
        @keyframes nbFtFlipOpen {
          0% { transform: rotateY(0deg) translateY(0px) scale(1); }
          45% { transform: rotateY(92deg) translateY(-16px) scale(1.18); }
          100% { transform: rotateY(180deg) translateY(0px) scale(1); }
        }
        @keyframes nbFtSheenSweep {
          0% { transform: translateX(-160%) skewX(-22deg); opacity: 0; }
          22% { opacity: 0.95; }
          100% { transform: translateX(260%) skewX(-22deg); opacity: 0; }
        }
        @keyframes nbFtSheetUp {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes nbFtToastIn {
          from { opacity: 0; transform: translate(-50%, 8px); }
          to { opacity: 1; transform: translate(-50%, 0); }
        }
        .nb-ft-card-inner {
          position: relative;
          width: 100%;
          height: 100%;
          transform-style: preserve-3d;
          transition: transform 0.54s cubic-bezier(.22, 1, .36, 1);
        }
        .nb-ft-card-face {
          position: absolute;
          inset: 0;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          border-radius: 10px;
          overflow: hidden;
        }
        .nb-ft-btn {
          transition: transform .14s cubic-bezier(.22,1,.36,1), background-color .16s ease, border-color .16s ease;
        }
        .nb-ft-btn:active {
          transform: scale(0.96);
        }
        .nb-ft-scroll-hide {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .nb-ft-scroll-hide::-webkit-scrollbar { display: none; }
        .nb-ft-slider {
          -webkit-appearance: none;
          appearance: none;
          width: 100%;
          height: 6px;
          border-radius: 999px;
          background: rgba(255,255,255,0.18);
          outline: none;
        }
        .nb-ft-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: linear-gradient(135deg, #FFE699 0%, #F7C948 60%, #EAB32E 100%);
          border: 2px solid #FFFFFF;
          box-shadow: 0 4px 12px rgba(0,0,0,0.45);
          cursor: pointer;
        }
        .nb-ft-slider::-moz-range-thumb {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: linear-gradient(135deg, #FFE699 0%, #F7C948 60%, #EAB32E 100%);
          border: 2px solid #FFFFFF;
          box-shadow: 0 4px 12px rgba(0,0,0,0.45);
          cursor: pointer;
        }
      `}</style>

      {/* Native NEBO Ambient Warm Glow + Starfield */}
      {!isLightCloth && (
        <>
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: '50%',
              top: '34%',
              width: 520,
              height: 520,
              marginLeft: -260,
              marginTop: -180,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255,226,154,.2), rgba(255,226,154,0) 62%)',
              pointerEvents: 'none',
              zIndex: 0,
            }}
          />
          <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
            {STAR_POINTS.map(([x, y, sz, op], idx) => (
              <span
                key={idx}
                style={{
                  position: 'absolute',
                  left: `${x}%`,
                  top: `${y}%`,
                  width: sz,
                  height: sz,
                  borderRadius: '50%',
                  background: '#FFFFFF',
                  opacity: op,
                }}
              />
            ))}
          </div>
        </>
      )}

      {/* Top Bar - Hidden in Clean Mode */}
      {!cleanMode && (
      <header
        style={{
          position: 'relative',
          zIndex: 25,
          flex: 'none',
          display: 'flex',
          alignItems: 'center',
          gap: 7,
          padding: 'max(26px, env(safe-area-inset-top)) 12px 8px',
        }}
      >
        <button
          type="button"
          className="nb-ft-btn"
          onClick={onClose}
          aria-label={L('Назад', 'Back', 'Atrás')}
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            border: `1px solid ${glassBorder}`,
            background: glassBg,
            backdropFilter: 'blur(12px)',
            color: cloth.text,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flex: 'none',
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        <button
          type="button"
          className="nb-ft-btn"
          onClick={() => {
            tarotFeedback('tap', sensory);
            setPanel((p) => (p === 'templates' ? null : 'templates'));
          }}
          style={{
            flex: 1,
            minWidth: 0,
            height: 36,
            padding: '0 12px',
            borderRadius: 18,
            border: `1px solid ${panel === 'templates' ? cloth.accent : glassBorder}`,
            background: glassBg,
            backdropFilter: 'blur(12px)',
            color: cloth.text,
            font: 'inherit',
            fontSize: 13.5,
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 6,
          }}
        >
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {activeTemplate.shortTitle}
          </span>
          <span style={{ opacity: 0.78, fontSize: 11, flex: 'none' }}>▾</span>
        </button>

        <button
          type="button"
          className="nb-ft-btn"
          onClick={() => {
            tarotFeedback('tap', sensory);
            setPanel((p) => (p === 'guide' ? null : 'guide'));
          }}
          style={{
            height: 36,
            padding: '0 12px',
            borderRadius: 18,
            border: `1px solid ${panel === 'guide' ? cloth.accent : glassBorder}`,
            background: panel === 'guide' ? 'rgba(255,226,154,0.2)' : glassBg,
            backdropFilter: 'blur(12px)',
            color: cloth.text,
            font: 'inherit',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            flex: 'none',
          }}
        >
          {L('Книга Таро', 'Tarot Book', 'Libro de Tarot')}
        </button>

        <button
          type="button"
          className="nb-ft-btn"
          onClick={() => {
            tarotFeedback('tap', sensory);
            setPanel((p) => (p === 'style' ? null : 'style'));
          }}
          aria-label={L('Настройки стола, сукна и рубашек', 'Table, cloth, and card back settings', 'Ajustes de mesa, tapete y reversos')}
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            border: `1px solid ${panel === 'style' ? cloth.accent : glassBorder}`,
            background: panel === 'style' ? 'rgba(255,226,154,0.2)' : glassBg,
            backdropFilter: 'blur(12px)',
            color: cloth.text,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flex: 'none',
          }}
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="4" y1="6" x2="20" y2="6" />
            <circle cx="9" cy="6" r="2" fill="currentColor" />
            <line x1="4" y1="12" x2="20" y2="12" />
            <circle cx="15" cy="12" r="2" fill="currentColor" />
            <line x1="4" y1="18" x2="20" y2="18" />
            <circle cx="11" cy="18" r="2" fill="currentColor" />
          </svg>
        </button>
      </header>
      )}

      {/* Clean full-width Question Input */}
      {!cleanMode && (
        <div style={{ position: 'relative', zIndex: 25, flex: 'none', padding: '0 12px 6px' }}>
          <input
            ref={questionInputRef}
            type="text"
            value={question}
            onChange={(e) => {
              setQuestion(e.target.value);
              if (questionNeed) setQuestionNeed(false);
            }}
            placeholder={L('Напиши свой вопрос...', 'Write your question...', 'Escribe tu pregunta...')}
            style={{
              width: '100%',
              boxSizing: 'border-box',
              height: 34,
              padding: '0 14px',
              borderRadius: 17,
              border: questionNeed ? '1.5px solid #FF9A8B' : `1px solid ${glassBorder}`,
              background: questionNeed
                ? 'rgba(255, 112, 96, 0.16)'
                : isLightCloth
                  ? 'rgba(255,255,255,0.62)'
                  : 'rgba(12, 8, 38, 0.34)',
              color: cloth.text,
              font: 'inherit',
              fontSize: 13.5,
              outline: 'none',
              userSelect: 'text',
              WebkitUserSelect: 'text',
            }}
          />
        </div>
      )}

      {/* Telegram-style Deck Mode Switcher: Hidden in Clean Mode */}
      {!cleanMode && (
      <div style={{ position: 'relative', zIndex: 24, flex: 'none', display: 'flex', justifyContent: 'center', padding: '0 12px 4px' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 2,
            padding: 3,
            borderRadius: 999,
            border: `1px solid ${glassBorder}`,
            background: isLightCloth ? 'rgba(35,26,15,0.08)' : 'rgba(12, 8, 40, 0.56)',
            backdropFilter: 'blur(12px)',
          }}
        >
          {([
            ['stack', L(`Стопка · ${remainingEntries.length}`, `Stack · ${remainingEntries.length}`, `Mazo · ${remainingEntries.length}`)],
            ['fan', L(`Веер · ${remainingEntries.length}`, `Fan · ${remainingEntries.length}`, `Abanico · ${remainingEntries.length}`)],
            ['hidden', L('Свернуть', 'Hide', 'Ocultar')],
          ] as const).map(([modeKey, label]) => {
            const active = deckView === modeKey;
            return (
              <button
                key={modeKey}
                type="button"
                className="nb-ft-btn"
                onClick={() => {
                  tarotFeedback('tap', sensory);
                  setDeckView(modeKey);
                }}
                style={{
                  height: 26,
                  padding: '0 11px',
                  borderRadius: 999,
                  border: 0,
                  background: active
                    ? 'linear-gradient(135deg, #FFE699 0%, #F7C948 60%, #EAB32E 100%)'
                    : 'transparent',
                  color: active ? '#2B1D05' : cloth.muted,
                  font: 'inherit',
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
      )}

      {/* Physical 3D 78-Card Deck Stack OR Lush Unclipped Curved Fan */}
      {deckView === 'stack' && (
        <div
          style={{
            position: 'relative',
            zIndex: 20,
            flex: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 16,
            padding: '6px 16px 8px',
          }}
        >
          <button
            ref={stackRef}
            type="button"
            disabled={remainingEntries.length === 0}
            onPointerDown={(e) => {
              if (remainingEntries.length === 0) return;
              try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
              stackSwipeRef.current = { pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, dragging: false };
            }}
            onPointerMove={(e) => {
              const sw = stackSwipeRef.current;
              if (!sw || sw.pointerId !== e.pointerId) return;
              const dist = Math.hypot(e.clientX - sw.startX, e.clientY - sw.startY);
              if (!sw.dragging && dist > 9) {
                sw.dragging = true;
                tarotFeedback('pick', sensory);
              }
              if (sw.dragging) {
                const tRect = tableRef.current?.getBoundingClientRect();
                const rawX = tRect && tRect.width > 0 ? ((e.clientX - tRect.left) / tRect.width) * 100 : 50;
                const rawY = tRect && tRect.height > 0 ? ((e.clientY - tRect.top) / tRect.height) * 100 : 35;
                const safe = clampCardPos(rawX, rawY);
                setDeckDrag({ x: e.clientX, y: e.clientY, xPct: safe.xPct, yPct: safe.yPct, active: true });
                const nearest = findNearestSlot(safe.xPct, safe.yPct, '__deck__');
                setHoverSlotN(nearest ? nearest.n : null);
              }
            }}
            onPointerUp={(e) => {
              const sw = stackSwipeRef.current;
              stackSwipeRef.current = null;
              setHoverSlotN(null);
              if (!sw) return;
              if (sw.dragging) {
                const tRect = tableRef.current?.getBoundingClientRect();
                const rawX = tRect && tRect.width > 0 ? ((e.clientX - tRect.left) / tRect.width) * 100 : 50;
                const rawY = tRect && tRect.height > 0 ? ((e.clientY - tRect.top) / tRect.height) * 100 : 35;
                const safe = clampCardPos(rawX, rawY);
                setDeckDrag(null);
                drawSpecificEntry(0, { dropAtPct: safe });
              } else {
                drawSpecificEntry(0, { sourceEl: stackRef.current, sourceRot: -10 });
              }
            }}
            onPointerCancel={() => {
              stackSwipeRef.current = null;
              setDeckDrag(null);
              setHoverSlotN(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                drawSpecificEntry(0, { sourceEl: stackRef.current, sourceRot: -10 });
              }
            }}
            aria-label={L('Снять или перетащить верхнюю карту из стопки', 'Draw or drag the top card from the stack', 'Sacar o arrastrar la carta superior del mazo')}
            style={{
              position: 'relative',
              width: isWide ? 82 : 72,
              height: isWide ? 123 : 108,
              padding: 0,
              border: 0,
              background: 'none',
              cursor: remainingEntries.length ? 'grab' : 'default',
              flex: 'none',
              touchAction: 'none',
            }}
          >
            {/* Visible stacked card layers showing real 78-card deck thickness */}
            {Array.from({ length: stackLayers }, (_, idx) => {
              const depth = stackLayers - 1 - idx;
              const isTop = idx === stackLayers - 1;
              return (
                <span
                  key={isTop ? `top-${stackFlick}` : `layer-${idx}`}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: 10,
                    transform: `translate(${depth * 1.4}px, ${depth * 1.5}px)`,
                    border: `1px solid ${isTop ? backTheme.border : 'rgba(255,226,154,0.28)'}`,
                    background: isTop
                      ? `${backTheme.bg} url(${backTheme.image}) center / 100% 100% no-repeat`
                      : backTheme.edgeColor,
                    boxShadow: isTop
                      ? 'inset 0 1px 1px rgba(255,255,255,0.3), 0 14px 26px -10px rgba(4,2,20,0.85)'
                      : '0 2px 4px rgba(0,0,0,0.35)',
                    animation: isTop && stackFlick > 0 ? 'nbFtStackFlick 0.22s cubic-bezier(.22,1,.36,1)' : 'none',
                  }}
                />
              );
            })}
          </button>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxWidth: 195 }}>
            <div style={{ fontSize: 14.5, fontWeight: 700, color: cloth.text }}>
              {L(`Колода · ${remainingEntries.length} из 78`, `Deck · ${remainingEntries.length} of 78`, `Baraja · ${remainingEntries.length} de 78`)}
            </div>
            <div style={{ fontSize: 12, lineHeight: 1.35, color: cloth.muted }}>
              {L('Тап - выложить, зажми - перетащи сам', 'Tap to deal, hold to drag', 'Toca para sacar, mantén para arrastrar')}
            </div>
            {cards.length > 0 && (
              <button
                type="button"
                className="nb-ft-btn"
                onClick={returnLastCardToDeck}
                style={{
                  alignSelf: 'flex-start',
                  marginTop: 2,
                  height: 26,
                  padding: '0 10px',
                  borderRadius: 13,
                  border: `1px solid ${glassBorder}`,
                  background: glassBg,
                  color: cloth.text,
                  font: 'inherit',
                  fontSize: 11.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                  {L('Вернуть карту', 'Return card', 'Devolver carta')}
                </button>
            )}
          </div>
        </div>
      )}

      {deckView === 'fan' && (
        <div
          style={{
            position: 'relative',
            zIndex: 20,
            flex: 'none',
            height: isWide ? 196 : 166,
            overflow: 'visible',
          }}
        >
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
            }}
          >
            {/* Double-Arc Full 78-Card Fan: ALL remaining cards visible at once */}
            {[
              { row: fanTopRow, offset: 0, topPx: 8, radiusPx: isWide ? 560 : 410, maxSpan: isWide ? 24 : 21.5 },
              { row: fanBottomRow, offset: fanSplit, topPx: isWide ? 58 : 48, radiusPx: isWide ? 520 : 380, maxSpan: isWide ? 25 : 22.5 },
            ].map(({ row, offset, topPx, radiusPx, maxSpan }, rowIdx) =>
              row.map((entry, i) => {
                const count = row.length;
                const mid = (count - 1) / 2;
                const span = Math.min(maxSpan, Math.max(4, count * 0.62));
                const step = count > 1 ? (span * 2) / (count - 1) : 0;
                const deg = (i - mid) * step;
                const globalIdx = offset + i;
                const isHover = fanHoveredIdx === globalIdx;
                const isDraggingThis = deckDrag?.active && deckDrag.fanGlobalIdx === globalIdx;
                return (
                  <button
                    key={entry.index}
                    type="button"
                    aria-label={L(
                      `Вытянуть или перетащить карту ${globalIdx + 1} из ${remainingEntries.length}`,
                      `Draw or drag card ${globalIdx + 1} of ${remainingEntries.length}`,
                      `Sacar o arrastrar la carta ${globalIdx + 1} de ${remainingEntries.length}`,
                    )}
                    onPointerEnter={() => setFanHoveredIdx(globalIdx)}
                    onPointerLeave={() => setFanHoveredIdx((cur) => (cur === globalIdx ? null : cur))}
                    onPointerDown={(e) => {
                      if (e.button === 2) return;
                      try {
                        e.currentTarget.setPointerCapture(e.pointerId);
                      } catch { /* ignore */ }
                      setFanHoveredIdx(globalIdx);
                      fanDragRef.current = {
                        globalIdx,
                        deg,
                        el: e.currentTarget,
                        pointerId: e.pointerId,
                        startX: e.clientX,
                        startY: e.clientY,
                        dragging: false,
                      };
                    }}
                    onPointerMove={(e) => {
                      const fd = fanDragRef.current;
                      if (!fd || fd.pointerId !== e.pointerId || fd.globalIdx !== globalIdx) return;
                      const dist = Math.hypot(e.clientX - fd.startX, e.clientY - fd.startY);
                      if (!fd.dragging && dist >= 8) {
                        fd.dragging = true;
                        tarotFeedback('pick', sensory);
                      }
                      if (fd.dragging) {
                        const tRect = tableRef.current?.getBoundingClientRect();
                        const rawX = tRect && tRect.width > 0 ? ((e.clientX - tRect.left) / tRect.width) * 100 : 50;
                        const rawY = tRect && tRect.height > 0 ? ((e.clientY - tRect.top) / tRect.height) * 100 : 35;
                        const safe = clampCardPos(rawX, rawY);
                        setDeckDrag({ x: e.clientX, y: e.clientY, xPct: safe.xPct, yPct: safe.yPct, active: true, fanGlobalIdx: globalIdx });
                        const nearest = findNearestSlot(safe.xPct, safe.yPct, '__deck__');
                        setHoverSlotN(nearest ? nearest.n : null);
                      }
                    }}
                    onPointerUp={(e) => {
                      const fd = fanDragRef.current;
                      if (!fd || fd.pointerId !== e.pointerId || fd.globalIdx !== globalIdx) return;
                      fanDragRef.current = null;
                      setHoverSlotN(null);
                      setFanHoveredIdx(null);
                      if (fd.dragging) {
                        const tRect = tableRef.current?.getBoundingClientRect();
                        const rawX = tRect && tRect.width > 0 ? ((e.clientX - tRect.left) / tRect.width) * 100 : 50;
                        const rawY = tRect && tRect.height > 0 ? ((e.clientY - tRect.top) / tRect.height) * 100 : 35;
                        const safe = clampCardPos(rawX, rawY);
                        setDeckDrag(null);
                        drawSpecificEntry(globalIdx, { dropAtPct: safe });
                      } else {
                        drawSpecificEntry(globalIdx, { sourceEl: fd.el, sourceRot: deg });
                      }
                    }}
                    onPointerCancel={() => {
                      fanDragRef.current = null;
                      setDeckDrag(null);
                      setHoverSlotN(null);
                      setFanHoveredIdx(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        drawSpecificEntry(globalIdx, { sourceEl: e.currentTarget, sourceRot: deg });
                      }
                    }}
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: topPx,
                      width: fanCardW,
                      height: fanCardH,
                      marginLeft: -fanCardW / 2,
                      padding: 0,
                      border: 0,
                      background: 'none',
                      transformOrigin: `50% ${radiusPx}px`,
                      transform: `rotate(${deg.toFixed(2)}deg) translateY(${isHover ? -13 : 0}px) scale(${isHover ? 1.08 : 1})`,
                      opacity: isDraggingThis ? 0 : 1,
                      transition: isDraggingThis ? 'none' : 'transform 0.2s cubic-bezier(.22,1,.36,1)',
                      cursor: 'grab',
                      touchAction: 'none',
                      zIndex: isHover ? 95 : rowIdx * 42 + i + 1,
                    }}
                  >
                    <span
                      style={{
                        display: 'block',
                        width: '100%',
                        height: '100%',
                        borderRadius: 8,
                        border: `1px solid ${isHover ? '#FFE29A' : backTheme.border}`,
                        background: `${backTheme.bg} url(${backTheme.image}) center / 100% 100% no-repeat`,
                        boxShadow: isHover
                          ? 'inset 0 1px 1px rgba(255,255,255,0.35), 0 14px 26px -6px rgba(255,226,154,0.58)'
                          : 'inset 0 1px 0 rgba(255,255,255,0.22), 0 6px 14px -8px rgba(4,2,20,0.88)',
                      }}
                    />
                  </button>
                );
              }),
            )}

            <div
              style={{
                position: 'absolute',
                left: '50%',
                bottom: 0,
                transform: 'translateX(-50%)',
                zIndex: 98,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <span
                style={{
                  padding: '2px 11px',
                  borderRadius: 999,
                  border: `1px solid ${glassBorder}`,
                  background: isLightCloth ? 'rgba(255,250,240,0.92)' : 'rgba(16, 11, 46, 0.86)',
                  color: cloth.muted,
                  fontSize: 11,
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  pointerEvents: 'none',
                }}
              >
                {L(`${remainingEntries.length} карт · тап или тяни пальцем`, `${formatCardsCount(remainingEntries.length, 'en')} · tap or drag`, `${formatCardsCount(remainingEntries.length, 'es')} · toca o arrastra`)}
              </span>
              {cards.length > 0 && (
                <button
                  type="button"
                  className="nb-ft-btn"
                  onClick={returnLastCardToDeck}
                  style={{
                    height: 22,
                    padding: '0 9px',
                    borderRadius: 999,
                    border: `1px solid ${glassBorder}`,
                    background: isLightCloth ? 'rgba(255,250,240,0.94)' : 'rgba(255,255,255,0.14)',
                    color: cloth.text,
                    font: 'inherit',
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {L('Вернуть карту', 'Return card', 'Devolver carta')}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ISOLATED Velvet Table Surface - cards can NEVER escape above modals/dock */}
      <div
        ref={tableRef}
        onClick={() => {
          setSelectedUid(null);
          setSlotTip(null);
        }}
        style={{
          position: 'relative',
          isolation: 'isolate',
          zIndex: 5,
          flex: 1,
          minHeight: 0,
          width: '100%',
          overflow: 'hidden',
          touchAction: 'none',
        }}
      >
        {/* Dynamic Scatter-and-Gather Hand Shuffle Animation (explicit GPU keyframes, 100% browser-safe) */}
        {shuffling && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '46%',
              width: 78,
              height: 117,
              transform: 'translate(-50%, -50%)',
              zIndex: 5000,
              pointerEvents: 'none',
            }}
          >
            {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
              <span
                key={idx}
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 10,
                  border: `1px solid ${backTheme.border}`,
                  background: `${backTheme.bg} url(${backTheme.image}) center / 100% 100% no-repeat`,
                  boxShadow: '0 14px 26px -10px rgba(0,0,20,0.85)',
                  animation: `nbFtShuf${idx} 0.78s ${idx * 0.022}s cubic-bezier(.32,.08,.24,1) both`,
                  willChange: 'transform',
                }}
              />
            ))}
          </div>
        )}

        {/* Empty Table Prompt (in native NEBO voice) */}
        {!shuffling && cards.length === 0 && activeTemplate.slots.length === 0 && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '48%',
              transform: 'translate(-50%, -50%)',
              textAlign: 'center',
              maxWidth: 290,
              padding: '0 16px',
              pointerEvents: 'none',
            }}
          >
            <div style={{ fontSize: 16, fontWeight: 600, color: cloth.text }}>
              {L('Снимай карты со стопки или из веера', 'Draw cards from the stack or fan', 'Saca cartas del mazo o del abanico')}
            </div>
            <div style={{ marginTop: 6, fontSize: 13, lineHeight: 1.45, color: cloth.muted }}>
              {L(
                'Двигай карты пальцем по столу, тап - переворот. Схемы раскладов в меню сверху.',
                'Drag cards freely across the table, tap to flip. Spread layouts are in the top menu.',
                'Mueve las cartas por la mesa y tócalas para girarlas. Los esquemas de tirada están en el menú superior.',
              )}
            </div>
          </div>
        )}

        {/* Magnetic Template Slots - gently glow when user drags a card */}
        {activeTemplate.slots.map((slot) => {
          const isHovered = hoverSlotN === slot.n;
          const isAnyDrag = Boolean(draggingUid || deckDrag?.active);
          const isOccupied = cards.some((c) => c.slotId === slot.n);
          const showMicroGlow = isAnyDrag && !isOccupied;
          return (
            <button
              key={slot.n}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                tarotFeedback('tap', sensory);
                setSlotTip(slot);
                setSelectedUid(null);
              }}
              style={{
                position: 'absolute',
                left: `${slot.xPct}%`,
                top: `${slot.yPct}%`,
                width: cardWidth,
                height: cardHeight,
                transform: `translate(-50%, -50%) rotate(${slot.rotDeg ?? 0}deg)`,
                borderRadius: 11,
                border: `1.5px dashed ${isHovered ? '#FFE29A' : showMicroGlow ? 'rgba(255,226,154,0.72)' : cloth.slotBorder}`,
                background: isHovered ? 'rgba(255, 226, 154, 0.22)' : showMicroGlow ? 'rgba(255, 226, 154, 0.08)' : 'rgba(255, 255, 255, 0.03)',
                boxShadow: isHovered ? '0 0 22px 4px rgba(255,226,154,0.48)' : 'none',
                animation: showMicroGlow && !isHovered ? 'nbFtSlotPulse 1.5s ease-in-out infinite' : 'none',
                color: cloth.text,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 3,
                padding: 4,
                cursor: 'pointer',
                zIndex: 1,
                transition: 'border-color .16s ease, background .16s ease, box-shadow .16s ease',
              }}
            >
              <span
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  background: isHovered ? cloth.accent : 'rgba(255,255,255,0.12)',
                  color: isHovered ? '#1E1506' : cloth.accent,
                  fontSize: 11,
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {slot.n}
              </span>
              {!cleanMode && (
                <span
                  style={{
                    fontSize: cardWidth < 68 ? 9 : 10,
                    lineHeight: 1.15,
                    fontWeight: 600,
                    color: cloth.muted,
                    textAlign: 'center',
                    maxWidth: '100%',
                    overflow: 'hidden',
                  }}
                >
                  {slot.label}
                </span>
              )}
            </button>
          );
        })}

        {/* Placed Draggable & Flippable Tarot Cards */}
        {cards.map((item) => {
          const isDragging = draggingUid === item.uid;
          const isSelected = selectedUid === item.uid;
          const isFlipping = Boolean(flippingUids[item.uid]);
          const dealOrigin = dealOriginByUid[item.uid];
          const cardStyle: React.CSSProperties & Record<string, string | number> = {
            position: 'absolute',
            left: `${item.xPct}%`,
            top: `${item.yPct}%`,
            width: cardWidth,
            height: cardHeight,
            zIndex: isDragging ? 9000 : item.zIndex,
            transform: `translate(-50%, -50%) rotate(${item.rotDeg}deg) scale(${isDragging ? 1.07 : 1})`,
            transition: isDragging ? 'none' : 'transform 0.22s cubic-bezier(.22,1,.36,1)',
            perspective: 900,
            cursor: isDragging ? 'grabbing' : 'grab',
            touchAction: 'none',
            '--card-rot': `${item.rotDeg}deg`,
          };
          if (dealOrigin) {
            cardStyle['--deal-dx'] = `${dealOrigin.dx}px`;
            cardStyle['--deal-dy'] = `${dealOrigin.dy}px`;
            cardStyle['--deal-rot'] = `${dealOrigin.rot}deg`;
            cardStyle.animation = 'nbFtFlyFromDeck 0.4s cubic-bezier(0.2, 0.9, 0.24, 1) both';
          }
          return (
            <div
              key={item.uid}
              onPointerDown={(e) => onCardPointerDown(e, item)}
              onPointerMove={onCardPointerMove}
              onPointerUp={(e) => onCardPointerUp(e, item)}
              onPointerCancel={(e) => onCardPointerUp(e, item)}
              onContextMenu={(e) => {
                e.preventDefault();
                e.stopPropagation();
                tarotFeedback('tap', sensory);
                setSelectedUid(item.uid);
                setSlotTip(null);
              }}
              style={cardStyle}
            >
              <div
                className="nb-ft-card-inner"
                style={{
                  transform: item.faceUp ? 'rotateY(180deg)' : 'rotateY(0deg)',
                  animation: isFlipping && item.faceUp ? 'nbFtFlipOpen 0.78s cubic-bezier(.26,.72,.28,1) both' : 'none',
                  boxShadow: isDragging
                    ? '0 26px 40px -12px rgba(0,0,0,0.75)'
                    : isSelected
                      ? `0 0 0 2.5px ${cloth.accent}, 0 18px 30px -12px rgba(0,0,0,0.68)`
                      : isFlipping
                        ? '0 22px 38px -10px rgba(255,226,154,0.45), 0 14px 26px -12px rgba(4,2,20,0.8)'
                        : '0 14px 26px -12px rgba(4,2,20,0.72)',
                  borderRadius: 10,
                }}
              >
                {/* Back Face - crisp seamless volumetric cardstock, zero double-edge */}
                <div
                  className="nb-ft-card-face"
                  style={{
                    background: `${backTheme.bg} url(${backTheme.image}) center / 100% 100% no-repeat`,
                    border: `1px solid ${backTheme.border}`,
                    boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.34), inset 0 -1px 2px rgba(6, 3, 24, 0.5)',
                  }}
                />

                {/* Front Face */}
                <div
                  className="nb-ft-card-face"
                  style={{
                    inset: item.faceUp || isFlipping ? 0 : 1,
                    transform: 'rotateY(180deg)',
                    background: '#161233',
                    border: `1px solid ${isSelected ? cloth.accent : 'rgba(255,232,178,0.72)'}`,
                    boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.28)',
                  }}
                >
                  <img
                    src={getCardFaceUrl(item.card)}
                    alt={item.card.name}
                    draggable={false}
                    style={{
                      display: 'block',
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      transform: item.reversed ? 'rotate(180deg)' : 'none',
                    }}
                  />
                  {isFlipping && item.faceUp && (
                    <span
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        top: '-18%',
                        bottom: '-18%',
                        left: 0,
                        width: '48%',
                        background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,244,205,0.68), rgba(255,255,255,0))',
                        animation: 'nbFtSheenSweep 0.9s 0.42s ease-out both',
                        pointerEvents: 'none',
                      }}
                    />
                  )}
                  {item.reversed && (
                    <span
                      style={{
                        position: 'absolute',
                        left: 4,
                        bottom: 4,
                        padding: '1px 5px',
                        borderRadius: 6,
                        background: 'rgba(14, 10, 40, 0.84)',
                        color: '#FFE29A',
                        fontSize: 9,
                        fontWeight: 700,
                      }}
                    >
                      {L('перев.', 'rev.', 'inv.')}
                    </span>
                  )}
                </div>
              </div>

              {!cleanMode && item.slotLabel && !isDragging && (
                <div
                  style={{
                    position: 'absolute',
                    left: '50%',
                    top: '100%',
                    transform: 'translate(-50%, 3px)',
                    padding: '1px 6px',
                    borderRadius: 8,
                    background: isLightCloth ? 'rgba(35,26,15,0.78)' : 'rgba(14,10,44,0.82)',
                    color: '#FFFFFF',
                    fontSize: 9.5,
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                    pointerEvents: 'none',
                    maxWidth: cardWidth + 28,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {item.slotLabel}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Floating Overlays ABOVE isolated table (zIndex: 45-50) -> NEVER covered by cards! */}
      {bottomShown && bottomEntry && (
        <div
          style={{
            position: 'fixed',
            left: 12,
            right: 12,
            top: 'max(60px, env(safe-area-inset-top))',
            maxWidth: 420,
            margin: '0 auto',
            zIndex: 48,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '10px 12px',
            borderRadius: 18,
            border: `1px solid ${cloth.accent}`,
            background: sheetBg,
            backdropFilter: 'blur(16px)',
            boxShadow: '0 18px 38px -14px rgba(0,0,0,0.75)',
            animation: 'nbFtSheetUp .2s ease-out both',
          }}
        >
          <img
            src={getCardFaceUrl(bottomEntry.card)}
            alt={bottomEntry.card.name}
            style={{
              width: 40,
              height: 62,
              borderRadius: 7,
              objectFit: 'cover',
              transform: bottomEntry.reversed ? 'rotate(180deg)' : 'none',
              flex: 'none',
            }}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: cloth.accent }}>
              {L('Дно колоды · скрытый фон', 'Bottom of the deck · hidden context', 'Fondo de la baraja · contexto oculto')}
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: cloth.text, marginTop: 2 }}>
              {bottomEntry.card.name}{bottomEntry.reversed ? L(' (перев.)', ' (rev.)', ' (inv.)') : ''}
            </div>
            <div style={{ fontSize: 12, color: cloth.muted, lineHeight: 1.35, marginTop: 2 }}>
              {bottomEntry.card.keyword}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setBottomShown(false)}
            aria-label={L('Закрыть дно колоды', 'Close bottom card', 'Cerrar carta del fondo')}
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              border: 0,
              background: glassBg,
              color: cloth.text,
              fontSize: 16,
              cursor: 'pointer',
              flex: 'none',
            }}
          >
            ×
          </button>
        </div>
      )}

      {slotTip && (
        <div
          style={{
            position: 'fixed',
            left: 12,
            right: 12,
            bottom: 136,
            maxWidth: 460,
            margin: '0 auto',
            zIndex: 48,
            padding: '12px 14px',
            borderRadius: 18,
            border: `1px solid ${cloth.accent}`,
            background: sheetBg,
            backdropFilter: 'blur(16px)',
            boxShadow: '0 18px 38px -14px rgba(0,0,0,0.75)',
            animation: 'nbFtSheetUp .2s ease-out both',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <strong style={{ fontSize: 14, color: cloth.accent }}>
              {L(`Позиция ${slotTip.n} · ${slotTip.label}`, `Position ${slotTip.n} · ${slotTip.label}`, `Posición ${slotTip.n} · ${slotTip.label}`)}
            </strong>
            <button
              type="button"
              onClick={() => setSlotTip(null)}
              style={{ border: 0, background: 'transparent', color: cloth.muted, fontSize: 18, cursor: 'pointer' }}
            >
              ×
            </button>
          </div>
          <p style={{ margin: '4px 0 0', fontSize: 13, lineHeight: 1.45, color: cloth.text }}>
            {slotTip.tip}
          </p>
        </div>
      )}

      {selectedCard && selectedMeta && (
        <div
          onClick={() => setSelectedUid(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 82,
            background: 'rgba(6, 4, 18, 0.42)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            animation: 'nbFtIn .16s ease both',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 520,
              padding: '10px 18px max(22px, env(safe-area-inset-bottom))',
              borderRadius: '26px 26px 0 0',
              borderTop: `1px solid ${isLightCloth ? 'rgba(35,26,15,0.12)' : 'rgba(255,255,255,0.16)'}`,
              background: isLightCloth ? 'rgba(249, 244, 234, 0.98)' : 'rgba(22, 18, 52, 0.96)',
              backdropFilter: 'blur(26px)',
              WebkitBackdropFilter: 'blur(26px)',
              boxShadow: '0 -18px 48px rgba(0, 0, 0, 0.52)',
              animation: 'nbFtSheetUp .22s cubic-bezier(.22,1,.36,1) both',
            }}
          >
            {/* Apple drag handle */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
              <span
                style={{
                  width: 36,
                  height: 4,
                  borderRadius: 2,
                  background: isLightCloth ? 'rgba(35,26,15,0.18)' : 'rgba(255,255,255,0.22)',
                }}
              />
            </div>

            {!selectedCard.faceUp ? (
              <>
                {/* Unopened face-down card sheet - ZERO spoilers, easy return to deck */}
                <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                  <div
                    style={{
                      width: 52,
                      height: 78,
                      borderRadius: 8,
                      flex: 'none',
                      border: `1px solid ${backTheme.border}`,
                      background: `${backTheme.bg} url(${backTheme.image}) center / 100% 100% no-repeat`,
                      boxShadow: '0 10px 20px -8px rgba(0,0,0,0.6)',
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <strong style={{ fontSize: 17, fontWeight: 700, color: cloth.text }}>{L('Закрытая карта', 'Face-down card', 'Carta boca abajo')}</strong>
                      <button
                        type="button"
                        onClick={() => setSelectedUid(null)}
                        aria-label={L('Закрыть', 'Close', 'Cerrar')}
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: '50%',
                          border: 0,
                          background: isLightCloth ? 'rgba(35,26,15,0.08)' : 'rgba(255,255,255,0.1)',
                          color: cloth.muted,
                          fontSize: 16,
                          cursor: 'pointer',
                        }}
                      >
                        ×
                      </button>
                    </div>
                    <p style={{ margin: '5px 0 0', fontSize: 13.5, lineHeight: 1.45, color: cloth.muted }}>
                      {L(
                        'Карта ещё не открыта. Можешь перевернуть её сейчас или вернуть обратно в колоду.',
                        'This card is still face down. Flip it now or return it to the deck.',
                        'Esta carta aún está boca abajo. Puedes girarla ahora o devolverla a la baraja.',
                      )}
                    </p>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 16 }}>
                  <button
                    type="button"
                    className="nb-ft-btn"
                    onClick={() => {
                      flipCard(selectedCard.uid);
                      setSelectedUid(null);
                    }}
                    style={{
                      height: 44,
                      borderRadius: 14,
                      border: 0,
                      background: 'linear-gradient(135deg, #FFE699 0%, #F7C948 55%, #EAB32E 100%)',
                      color: '#2B1D05',
                      font: 'inherit',
                      fontSize: 14,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {L('Открыть карту', 'Reveal card', 'Abrir carta')}
                  </button>
                  <button
                    type="button"
                    className="nb-ft-btn"
                    onClick={() => removeCardFromTable(selectedCard.uid)}
                    style={{
                      height: 44,
                      borderRadius: 14,
                      border: `1px solid ${glassBorder}`,
                      background: isLightCloth ? 'rgba(35,26,15,0.06)' : 'rgba(255,255,255,0.09)',
                      color: cloth.text,
                      font: 'inherit',
                      fontSize: 14,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {L('Вернуть в колоду', 'Return to deck', 'Devolver a la baraja')}
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* Opened face-up card Apple/Telegram inspector */}
                <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setFsSpinY(0);
                      setFsTiltX(0);
                      setFsScale(1);
                      setFsSnapping(false);
                      setFullscreenCard(selectedCard);
                    }}
                    aria-label={L('Открыть карту на весь экран', 'Open card full screen', 'Abrir carta en pantalla completa')}
                    title={L('Увеличить карту на весь экран', 'Enlarge card to full screen', 'Ampliar carta a pantalla completa')}
                    style={{
                      position: 'relative',
                      padding: 0,
                      border: 0,
                      background: 'transparent',
                      cursor: 'pointer',
                      flex: 'none',
                      borderRadius: 10,
                    }}
                  >
                    <img
                      src={getCardFaceUrl(selectedCard.card)}
                      alt={selectedCard.card.name}
                      style={{
                        display: 'block',
                        width: 66,
                        height: 100,
                        borderRadius: 10,
                        objectFit: 'cover',
                        border: `1px solid ${isLightCloth ? 'rgba(35,26,15,0.14)' : 'rgba(255,255,255,0.22)'}`,
                        boxShadow: '0 12px 24px -10px rgba(0,0,0,0.65)',
                        transform: selectedCard.reversed ? 'rotate(180deg)' : 'none',
                      }}
                    />
                    <span
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        right: 4,
                        bottom: 4,
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        background: 'rgba(12,10,36,0.72)',
                        color: '#FFE29A',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backdropFilter: 'blur(6px)',
                      }}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                      </svg>
                    </span>
                  </button>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <div>
                        <strong style={{ fontSize: 17.5, fontWeight: 700, color: cloth.text, letterSpacing: '-0.015em' }}>
                          {selectedCard.card.roman ? `${selectedCard.card.roman} · ` : ''}{selectedCard.card.name}
                        </strong>
                        <div style={{ fontSize: 12, color: cloth.accent, fontWeight: 600, marginTop: 2 }}>
                          {selectedMeta.suitLabel} · {selectedMeta.elementLabel}
                          {selectedCard.reversed ? L(' · перевёрнутая', ' · reversed', ' · invertida') : ''}
                          {selectedCard.slotLabel ? ` · ${selectedCard.slotLabel}` : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedUid(null)}
                        aria-label={L('Закрыть', 'Close', 'Cerrar')}
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: '50%',
                          border: 0,
                          flex: 'none',
                          background: isLightCloth ? 'rgba(35,26,15,0.08)' : 'rgba(255,255,255,0.1)',
                          color: cloth.muted,
                          fontSize: 16,
                          cursor: 'pointer',
                        }}
                      >
                        ×
                      </button>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: cloth.text, marginTop: 8 }}>
                      {selectedCard.card.keyword}
                    </div>
                  </div>
                </div>

                <p style={{ margin: '12px 0 0', fontSize: 14, lineHeight: 1.52, color: cloth.text }}>
                  {selectedCard.reversed ? selectedMeta.reversedMeaning : selectedCard.card.day}
                </p>

                <div
                  style={{
                    marginTop: 10,
                    padding: '10px 12px',
                    borderRadius: 14,
                    background: isLightCloth ? 'rgba(35,26,15,0.05)' : 'rgba(255,255,255,0.07)',
                  }}
                >
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: cloth.accent }}>
                    {L('Совет', 'Advice', 'Consejo')}
                  </div>
                  <div style={{ marginTop: 3, fontSize: 13.5, lineHeight: 1.46, color: cloth.text }}>
                    {selectedCard.card.advice}
                  </div>
                </div>

                {/* Symmetric Apple-style action grid */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: allowReversed ? 'repeat(3, minmax(0, 1fr))' : 'repeat(2, minmax(0, 1fr))',
                    gap: 8,
                    marginTop: 14,
                  }}
                >
                  <button
                    type="button"
                    className="nb-ft-btn"
                    onClick={() => rotateCard90(selectedCard.uid)}
                    style={{
                      height: 38,
                      padding: '0 8px',
                      borderRadius: 12,
                      border: `1px solid ${glassBorder}`,
                      background: isLightCloth ? 'rgba(35,26,15,0.05)' : 'rgba(255,255,255,0.08)',
                      color: cloth.text,
                      font: 'inherit',
                      fontSize: 12.5,
                      fontWeight: 600,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {L('Повернуть 90°', 'Rotate 90°', 'Girar 90°')}
                  </button>
                  {allowReversed && (
                    <button
                      type="button"
                      className="nb-ft-btn"
                      onClick={() => toggleCardReversed(selectedCard.uid)}
                      style={{
                        height: 38,
                        padding: '0 8px',
                        borderRadius: 12,
                        border: `1px solid ${glassBorder}`,
                        background: isLightCloth ? 'rgba(35,26,15,0.05)' : 'rgba(255,255,255,0.08)',
                        color: cloth.text,
                        font: 'inherit',
                        fontSize: 12.5,
                        fontWeight: 600,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {selectedCard.reversed ? L('Прямо', 'Upright', 'Derecha') : L('Перевернуть', 'Reverse', 'Invertir')}
                    </button>
                  )}
                  <button
                    type="button"
                    className="nb-ft-btn"
                    onClick={() => {
                      drawSpecificEntry(0, { clarifierOf: selectedCard });
                      setSelectedUid(null);
                    }}
                    style={{
                      height: 38,
                      padding: '0 8px',
                      borderRadius: 12,
                      border: `1px solid ${cloth.accent}`,
                      background: 'rgba(255,226,154,0.14)',
                      color: cloth.accent,
                      font: 'inherit',
                      fontSize: 12.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {L('+ Доп-карта', '+ Clarifier', '+ Carta extra')}
                  </button>
                </div>

                <button
                  type="button"
                  className="nb-ft-btn"
                  onClick={() => removeCardFromTable(selectedCard.uid)}
                  style={{
                    width: '100%',
                    height: 38,
                    marginTop: 8,
                    borderRadius: 12,
                    border: 0,
                    background: isLightCloth ? 'rgba(220,38,38,0.09)' : 'rgba(239,68,68,0.14)',
                    color: isLightCloth ? '#B91C1C' : '#FCA5A5',
                    font: 'inherit',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {L('Вернуть карту в колоду', 'Return card to deck', 'Devolver carta a la baraja')}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Fullscreen Pure 3D Spinning Card Viewer (face + back snap, pinch-to-zoom) */}
      {fullscreenCard && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={fullscreenCard.card.name}
          onClick={() => setFullscreenCard(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 96,
            background: 'linear-gradient(175deg,#120D33 0%,#231763 55%,#140F38 100%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: 'calc(env(safe-area-inset-top, 18px) + 14px) 18px 28px',
            boxSizing: 'border-box',
            overflow: 'hidden',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <strong style={{ fontSize: 17, fontWeight: 700, color: '#FFE29A' }}>
              {fullscreenCard.card.roman ? `${fullscreenCard.card.roman} · ` : ''}{fullscreenCard.card.name}
            </strong>
            <button
              type="button"
              onClick={() => setFullscreenCard(null)}
              aria-label={L('Закрыть', 'Close', 'Cerrar')}
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,0.22)',
                background: 'rgba(255,255,255,0.12)',
                color: '#FFFFFF',
                fontSize: 20,
                lineHeight: 1,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              ×
            </button>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => {
              const st = fsDragRef.current;
              try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
              st.pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
              setFsSnapping(false);
              if (st.pts.size === 1) {
                st.startX = e.clientX;
                st.startY = e.clientY;
                st.baseY = fsSpinY;
              } else if (st.pts.size === 2) {
                const [a, b] = Array.from(st.pts.values());
                st.pinchStartDist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
              }
            }}
            onPointerMove={(e) => {
              const st = fsDragRef.current;
              if (!st.pts.has(e.pointerId)) return;
              st.pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
              if (st.pts.size >= 2) {
                const [a, b] = Array.from(st.pts.values());
                const dist = Math.hypot(a.x - b.x, a.y - b.y);
                const nextScale = Math.max(1, Math.min(2.1, dist / Math.max(1, st.pinchStartDist)));
                setFsScale(nextScale);
              } else {
                const dx = e.clientX - st.startX;
                const dy = e.clientY - st.startY;
                setFsSpinY(st.baseY + dx * 0.85);
                setFsTiltX(Math.max(-16, Math.min(16, -dy * 0.1)));
              }
            }}
            onPointerUp={(e) => {
              const st = fsDragRef.current;
              st.pts.delete(e.pointerId);
              if (st.pts.size === 0) {
                setFsSnapping(true);
                setFsSpinY((cur) => Math.round(cur / 180) * 180);
                setFsTiltX(0);
                setFsScale(1);
              }
            }}
            onPointerCancel={(e) => {
              const st = fsDragRef.current;
              st.pts.delete(e.pointerId);
              if (st.pts.size === 0) {
                setFsSnapping(true);
                setFsSpinY((cur) => Math.round(cur / 180) * 180);
                setFsTiltX(0);
                setFsScale(1);
              }
            }}
            style={{
              flex: 1,
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              perspective: 1200,
              touchAction: 'none',
              cursor: 'grab',
            }}
          >
            <div
              style={{
                width: 'min(82vw, 316px)',
                aspectRatio: '108 / 172',
                position: 'relative',
                transformStyle: 'preserve-3d',
                transform: `scale(${fsScale}) rotateX(${fsTiltX}deg) rotateY(${fsSpinY}deg)`,
                transition: fsSnapping ? 'transform 0.42s cubic-bezier(.22,1.2,.36,1)' : 'none',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 20,
                  overflow: 'hidden',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  boxShadow: '0 28px 60px -16px rgba(0,0,0,0.82)',
                  border: '1.5px solid rgba(255,232,175,0.6)',
                }}
              >
                <img
                  src={getCardFaceUrl(fullscreenCard.card)}
                  alt={fullscreenCard.card.name}
                  draggable={false}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                    transform: fullscreenCard.reversed ? 'rotate(180deg)' : 'none',
                  }}
                />
              </div>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 20,
                  overflow: 'hidden',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                  boxShadow: '0 28px 60px -16px rgba(0,0,0,0.82)',
                  border: `1.5px solid ${backTheme.border}`,
                  background: `${backTheme.bg} url(${backTheme.image}) center / 100% 100% no-repeat`,
                }}
              />
            </div>
          </div>
          <div style={{ height: 12 }} />
        </div>
      )}

      {/* Live Floating Card Attached to Finger while Dragging Directly off the 3D Deck Stack */}
      {deckDrag?.active && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            left: deckDrag.x,
            top: deckDrag.y,
            width: cardWidth,
            height: cardHeight,
            transform: 'translate(-50%, -50%) scale(1.07) rotate(-3deg)',
            borderRadius: 10,
            border: `1px solid ${backTheme.border}`,
            background: `${backTheme.bg} url(${backTheme.image}) center / 100% 100% no-repeat`,
            boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.34), 0 26px 42px -12px rgba(0,0,0,0.78)',
            pointerEvents: 'none',
            zIndex: 75,
          }}
        />
      )}

      {/* Clean, Perfectly Spaced Bottom Dock OR Single-Line Collapsed Bar in Clean Mode */}
      {cleanMode ? (
        <footer
          style={{
            position: 'relative',
            zIndex: 25,
            flex: 'none',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 8,
            padding: '6px 12px max(12px, env(safe-area-inset-bottom))',
          }}
        >
          <button
            type="button"
            className="nb-ft-btn"
            onClick={() => {
              tarotFeedback('tap', sensory);
              setCleanMode(false);
            }}
            style={{
              height: 34,
              padding: '0 16px',
              borderRadius: 17,
              border: `1px solid ${glassBorder}`,
              background: isLightCloth ? 'rgba(255,250,240,0.88)' : 'rgba(16, 11, 46, 0.78)',
              backdropFilter: 'blur(12px)',
              color: cloth.text,
              font: 'inherit',
              fontSize: 12.5,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {L('Развернуть панель ▴', 'Expand panel ▴', 'Expandir panel ▴')}
          </button>
          <button
            type="button"
            className="nb-ft-btn"
            onClick={() => void handleExportTableSnapshot()}
            style={{
              height: 34,
              padding: '0 14px',
              borderRadius: 17,
              border: `1px solid ${cloth.accent}`,
              background: 'rgba(255,226,154,0.18)',
              backdropFilter: 'blur(12px)',
              color: cloth.accent,
              font: 'inherit',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {L('Фото стола', 'Snapshot', 'Foto')}
          </button>
        </footer>
      ) : (
      <footer
        style={{
          position: 'relative',
          zIndex: 25,
          flex: 'none',
          padding: '6px 12px max(14px, env(safe-area-inset-bottom))',
          background: isLightCloth
            ? 'linear-gradient(180deg, rgba(242,233,218,0) 0%, rgba(242,233,218,0.92) 22%)'
            : 'linear-gradient(180deg, rgba(20,14,54,0) 0%, rgba(16,11,46,0.88) 24%)',
        }}
      >
        <div style={{ maxWidth: 520, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 7 }}>
          {/* Optional inline expanded row when user taps Ещё (zero popups, no duplicate Очистить) */}
          {moreActionsOpen && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 6,
                animation: 'nbFtIn 160ms ease both',
              }}
            >
              <button
                type="button"
                className="nb-ft-btn"
                onClick={() => {
                  tarotFeedback('tap', sensory);
                  setPanel((p) => (p === 'cut' ? null : 'cut'));
                }}
                style={{
                  height: 32,
                  padding: '0 10px',
                  borderRadius: 16,
                  border: `1px solid ${glassBorder}`,
                  background: isLightCloth ? 'rgba(35,26,15,0.08)' : 'rgba(255,255,255,0.1)',
                  backdropFilter: 'blur(10px)',
                  color: cloth.text,
                  font: 'inherit',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {L('Срезать колоду', 'Cut deck', 'Cortar baraja')}
              </button>
              <button
                type="button"
                className="nb-ft-btn"
                onClick={() => {
                  tarotFeedback('flip', sensory);
                  setBottomShown((b) => !b);
                }}
                style={{
                  height: 32,
                  padding: '0 10px',
                  borderRadius: 16,
                  border: `1px solid ${bottomShown ? cloth.accent : glassBorder}`,
                  background: bottomShown ? 'rgba(255,226,154,0.22)' : (isLightCloth ? 'rgba(35,26,15,0.08)' : 'rgba(255,255,255,0.1)'),
                  backdropFilter: 'blur(10px)',
                  color: bottomShown ? cloth.accent : cloth.text,
                  font: 'inherit',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {bottomShown ? L('Скрыть дно', 'Hide bottom', 'Ocultar fondo') : L('Карта со дна', 'Bottom card', 'Carta del fondo')}
              </button>
            </div>
          )}

          {/* Row 1: 3 clear deck actions (Red Тасовать = clear & shuffle, Открыть все, Ещё) */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.15fr 0.85fr', gap: 6 }}>
            <button
              type="button"
              className="nb-ft-btn"
              onClick={() => handleShuffle()}
              style={{
                height: 34,
                padding: '0 10px',
                borderRadius: 17,
                border: `1px solid ${isLightCloth ? 'rgba(220,38,38,0.34)' : 'rgba(252,165,165,0.44)'}`,
                background: isLightCloth ? 'rgba(220,38,38,0.12)' : 'rgba(239,68,68,0.2)',
                backdropFilter: 'blur(10px)',
                color: isLightCloth ? '#B91C1C' : '#FFD4D4',
                font: 'inherit',
                fontSize: 12.5,
                fontWeight: 700,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {L('Тасовать', 'Shuffle', 'Barajar')}
            </button>
            <button
              type="button"
              className="nb-ft-btn"
              onClick={revealAllCards}
              style={{
                height: 34,
                padding: '0 10px',
                borderRadius: 17,
                border: `1px solid ${glassBorder}`,
                background: glassBg,
                backdropFilter: 'blur(10px)',
                color: cloth.text,
                font: 'inherit',
                fontSize: 12.5,
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {L('Открыть все', 'Reveal all', 'Abrir todas')}
            </button>
            <button
              type="button"
              className="nb-ft-btn"
              onClick={() => {
                tarotFeedback('tap', sensory);
                setMoreActionsOpen((v) => !v);
              }}
              style={{
                height: 34,
                padding: '0 10px',
                borderRadius: 17,
                border: `1px solid ${moreActionsOpen || bottomShown ? cloth.accent : glassBorder}`,
                background: moreActionsOpen || bottomShown ? 'rgba(255,226,154,0.16)' : glassBg,
                backdropFilter: 'blur(10px)',
                color: moreActionsOpen || bottomShown ? cloth.accent : cloth.text,
                font: 'inherit',
                fontSize: 12.5,
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {moreActionsOpen ? L('Ещё ▴', 'More ▴', 'Más ▴') : L('Ещё ▾', 'More ▾', 'Más ▾')}
            </button>
          </div>

          {/* Row 2: Distinct Gold-accented Reading Button (never merges with Тасовать) + Save + Snapshot */}
          {(() => {
            const effLeft = typeof aiReadingsLeft === 'number' ? aiReadingsLeft : (isPremium ? 15 : 0);
            const effTotal = typeof aiReadingsTotal === 'number' ? aiReadingsTotal : (isPremium ? 15 : 0);
            const hasQ = question.trim().length > 0;
            const hasOpened = cards.some((c) => c.faceUp);
            const hasQuota = effLeft > 0;
            const goldActive = hasQ && hasOpened && hasQuota;
            const readingBase = L('Разбор стола', 'Read table', 'Leer mesa');
            const readingLabel = effTotal > 0
              ? `${readingBase} · ${effLeft}/${effTotal}`
              : (effLeft > 0 ? `${readingBase} · ${effLeft}` : readingBase);
            return (
          <div style={{ display: 'grid', gridTemplateColumns: '1.52fr 0.96fr 0.96fr', gap: 6 }}>
            <button
              type="button"
              className="nb-ft-btn"
              onClick={() => {
                tarotFeedback('tap', sensory);
                if (!hasOpened) {
                  showToast(L('Выложи и переверни хотя бы 1 карту', 'Place and flip at least 1 card', 'Coloca y voltea al menos 1 carta'));
                  return;
                }
                setPanel((p) => (p === 'analysis' ? null : 'analysis'));
              }}
              style={{
                height: 38,
                padding: '0 10px',
                borderRadius: 19,
                border: goldActive ? 0 : '1px solid rgba(255, 226, 154, 0.42)',
                background: goldActive
                  ? 'linear-gradient(135deg, #FFE699 0%, #F7C948 55%, #EAB32E 100%)'
                  : 'rgba(255, 226, 154, 0.1)',
                boxShadow: goldActive ? '0 8px 20px -8px rgba(247,201,72,0.78)' : 'none',
                backdropFilter: goldActive ? undefined : 'blur(10px)',
                color: goldActive ? '#2B1D05' : '#FFE29A',
                font: 'inherit',
                fontSize: 12.5,
                fontWeight: 700,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                transition: 'background 220ms ease, box-shadow 220ms ease, color 220ms ease',
              }}
            >
              {readingLabel}
            </button>
            <button
              type="button"
              className="nb-ft-btn"
              onClick={handleSaveToJournal}
              style={{
                height: 38,
                padding: '0 8px',
                borderRadius: 19,
                border: `1px solid ${glassBorder}`,
                background: glassBg,
                backdropFilter: 'blur(10px)',
                color: cloth.text,
                font: 'inherit',
                fontSize: 12.5,
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {L('Сохранить', 'Save', 'Guardar')}
            </button>
            <button
              type="button"
              className="nb-ft-btn"
              onClick={() => void handleExportTableSnapshot()}
              style={{
                height: 38,
                padding: '0 8px',
                borderRadius: 19,
                border: `1px solid ${glassBorder}`,
                background: glassBg,
                backdropFilter: 'blur(10px)',
                color: cloth.text,
                font: 'inherit',
                fontSize: 12.5,
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {L('Фото стола', 'Snapshot', 'Foto')}
            </button>
          </div>
            );
          })()}

          {/* Row 3: Quiet native NEBO bottom pills (Проверка честности + Дневник) */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, paddingTop: 1 }}>
            <button
              type="button"
              className="nb-ft-btn"
              onClick={() => {
                tarotFeedback('tap', sensory);
                setPanel((p) => (p === 'proof' ? null : 'proof'));
              }}
              style={{
                height: 28,
                padding: '0 12px',
                borderRadius: 14,
                border: `1px solid ${isLightCloth ? 'rgba(35,26,15,0.16)' : 'rgba(255,255,255,0.16)'}`,
                background: isLightCloth ? 'rgba(35,26,15,0.06)' : 'rgba(14, 10, 44, 0.56)',
                color: cloth.muted,
                font: 'inherit',
                fontSize: 11.5,
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {L('Проверка честности · SHA-256 ▾', 'Fairness proof · SHA-256 ▾', 'Verificación justa · SHA-256 ▾')}
            </button>
            <button
              type="button"
              className="nb-ft-btn"
              onClick={() => {
                tarotFeedback('tap', sensory);
                setPanel((p) => (p === 'journal' ? null : 'journal'));
              }}
              style={{
                height: 28,
                padding: '0 12px',
                borderRadius: 14,
                border: `1px solid ${isLightCloth ? 'rgba(35,26,15,0.16)' : 'rgba(255,255,255,0.16)'}`,
                background: isLightCloth ? 'rgba(35,26,15,0.06)' : 'rgba(14, 10, 44, 0.56)',
                color: cloth.muted,
                font: 'inherit',
                fontSize: 11.5,
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {L('Дневник', 'Journal', 'Diario')}{journal.length > 0 ? ` (${journal.length})` : ''}
            </button>
          </div>
        </div>
      </footer>
      )}

      {/* Modal / Side Drawer Panels (zIndex: 80 -> GUARANTEED above isolated table!) */}
      {panel && (
        <div
          onClick={() => setPanel(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 80,
            background: 'rgba(8, 5, 24, 0.62)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            justifyContent: isWide ? 'flex-end' : 'center',
            alignItems: isWide ? 'stretch' : 'flex-end',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="nb-ft-scroll-hide"
            style={{
              width: isWide ? 420 : '100%',
              maxHeight: isWide ? '100%' : '82%',
              overflowY: 'auto',
              background: sheetBg,
              backdropFilter: 'blur(20px)',
              color: cloth.text,
              borderTopLeftRadius: 24,
              borderTopRightRadius: isWide ? 0 : 24,
              borderBottomLeftRadius: isWide ? 24 : 0,
              border: `1px solid ${glassBorder}`,
              padding: '10px 16px max(24px, env(safe-area-inset-bottom))',
              boxSizing: 'border-box',
              animation: 'nbFtSheetUp .22s cubic-bezier(.22,1,.36,1) both',
            }}
          >
            {/* Apple / Telegram Bottom Sheet Drag Handle */}
            {!isWide && (
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
                <span style={{ width: 38, height: 4, borderRadius: 999, background: isLightCloth ? 'rgba(35,26,15,0.22)' : 'rgba(255,255,255,0.28)' }} />
              </div>
            )}
            {/* 1) Templates Picker */}
            {panel === 'templates' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: cloth.text }}>{L('Схемы раскладов', 'Spread layouts', 'Esquemas de tirada')}</h2>
                  <button type="button" onClick={() => setPanel(null)} style={{ border: 0, background: 'transparent', color: cloth.muted, fontSize: 22, cursor: 'pointer' }}>×</button>
                </div>
                <p style={{ margin: '4px 0 12px', fontSize: 13, color: cloth.muted }}>
                  {L(
                    'На столе появятся пронумерованные слоты с подсказками по каждой позиции - карты сами магнитятся в контур.',
                    'Numbered slots with position tips appear on the table and cards snap right into place.',
                    'Aparecerán posiciones numeradas con consejos sobre la mesa y las cartas se ajustan solas.',
                  )}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {TAROT_TABLE_TEMPLATES.map((tpl) => {
                    const active = tpl.id === templateId;
                    const locked = tpl.premium && !isPremium;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => handlePickTemplate(tpl.id)}
                        style={{
                          textAlign: 'left',
                          padding: '12px 14px',
                          borderRadius: 16,
                          border: `1.5px solid ${active ? cloth.accent : glassBorder}`,
                          background: active ? 'rgba(255,226,154,0.14)' : glassBg,
                          color: cloth.text,
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                          <strong style={{ fontSize: 14.5, color: cloth.text }}>{tpl.title}</strong>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, flex: 'none' }}>
                            <span
                              style={{
                                fontSize: 11,
                                fontWeight: 600,
                                padding: '2px 8px',
                                borderRadius: 999,
                                background: glassBg,
                                color: cloth.muted,
                              }}
                            >
                              {formatCardsCount(tpl.cardCount, uiLang)}
                            </span>
                            {locked && (
                              <span
                                style={{
                                  fontSize: 10.5,
                                  fontWeight: 700,
                                  padding: '2px 8px',
                                  borderRadius: 999,
                                  background: 'rgba(255,226,154,0.22)',
                                  color: cloth.accent,
                                }}
                              >
                                Premium
                              </span>
                            )}
                          </div>
                        </div>
                        <div style={{ fontSize: 12.5, color: cloth.muted, marginTop: 3 }}>{tpl.subtitle}</div>
                        <div style={{ fontSize: 12, color: cloth.text, opacity: 0.88, marginTop: 6, lineHeight: 1.4 }}>
                          {tpl.readingTip}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2) Книга Таро раскладов */}
            {panel === 'guide' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: cloth.text }}>{L('Книга Таро и раскладов', 'Tarot & Spreads Guidebook', 'Libro de Tarot y tiradas')}</h2>
                  <button type="button" onClick={() => setPanel(null)} style={{ border: 0, background: 'transparent', color: cloth.muted, fontSize: 22, cursor: 'pointer' }}>×</button>
                </div>
                <p style={{ margin: '4px 0 12px', fontSize: 13, color: cloth.muted }}>
                  {L(
                    'Учебник и справочник раскладов NEBO - как задавать вопросы, читать сочетания и работать с колодой руками.',
                    'NEBO practical tarot handbook: how to ask questions, read card combinations, and work with the deck by hand.',
                    'Guía práctica de tarot de NEBO: cómo hacer preguntas, leer combinaciones y trabajar con la baraja.',
                  )}
                </p>

                {activeTemplate.slots.length > 0 && (
                  <div style={{ marginBottom: 14, padding: 12, borderRadius: 16, border: `1px solid ${cloth.accent}`, background: 'rgba(255,226,154,0.1)' }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: cloth.accent }}>
                      {L('Текущая схема:', 'Current layout:', 'Esquema actual:')} {activeTemplate.title}
                    </div>
                    <p style={{ margin: '4px 0 6px', fontSize: 12.5, lineHeight: 1.45, color: cloth.text }}>
                      {activeTemplate.whenToUse}
                    </p>
                    <p style={{ margin: 0, fontSize: 12, lineHeight: 1.4, color: cloth.muted }}>
                      {L('Совет:', 'Tip:', 'Consejo:')} {activeTemplate.readingTip}
                    </p>
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {TAROT_GUIDE_CHAPTERS.map((ch) => {
                    const locked = ch.premium && !isPremium;
                    return (
                      <div
                        key={ch.id}
                        style={{
                          padding: '12px 14px',
                          borderRadius: 16,
                          border: `1px solid ${glassBorder}`,
                          background: glassBg,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                          <strong style={{ fontSize: 14.5, color: cloth.text }}>{ch.title}</strong>
                          {locked && (
                            <button
                              type="button"
                              onClick={onOpenPremium}
                              style={{
                                border: 0,
                                borderRadius: 999,
                                padding: '3px 9px',
                                background: cloth.accent,
                                color: '#2B1D05',
                                fontSize: 11,
                                fontWeight: 800,
                                cursor: 'pointer',
                              }}
                            >
                              Premium
                            </button>
                          )}
                        </div>
                        <div style={{ fontSize: 12.5, color: cloth.muted, marginTop: 2 }}>{ch.subtitle}</div>
                        {!locked ? (
                          <>
                            <ul style={{ margin: '8px 0 0', paddingLeft: 16, fontSize: 13, lineHeight: 1.45, color: cloth.text }}>
                              {ch.bullets.map((b, i) => (
                                <li key={i} style={{ marginBottom: 4 }}>{b}</li>
                              ))}
                            </ul>
                            <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 12, background: 'rgba(255,226,154,0.12)', fontSize: 12.5, lineHeight: 1.4, color: cloth.accent }}>
                              {ch.proTip}
                            </div>
                          </>
                        ) : (
                          <div style={{ marginTop: 8, fontSize: 12.5, color: cloth.muted }}>
                            {L(
                              'Открой NEBO Premium, чтобы получить доступ ко всем главам Книги Таро и 6 профи-схемам раскладов.',
                              'Unlock NEBO Premium for all chapters of the Tarot Book and 6 pro spread layouts.',
                              'Abre NEBO Premium para acceder a todos los capítulos del Libro de Tarot y a 6 esquemas avanzados.',
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3) Table Style, Backs & Pro Settings - Restrained Apple / Telegram iOS Sheet (Zero Ellipsis, Zero Clutter) */}
            {panel === 'style' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <h2 style={{ margin: 0, fontSize: 19, fontWeight: 700, letterSpacing: '-0.02em', color: cloth.text }}>{L('Настройки стола', 'Table settings', 'Ajustes de la mesa')}</h2>
                  <button
                    type="button"
                    onClick={() => setPanel(null)}
                    aria-label={L('Закрыть настройки', 'Close settings', 'Cerrar ajustes')}
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: '50%',
                      border: 0,
                      background: isLightCloth ? 'rgba(35,26,15,0.08)' : 'rgba(255,255,255,0.1)',
                      color: cloth.muted,
                      fontSize: 18,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    ×
                  </button>
                </div>

                {/* Unified Borderless iOS Grouped List with Hairline Inset Dividers */}
                <div
                  style={{
                    borderRadius: 18,
                    background: isLightCloth ? 'rgba(255,255,255,0.68)' : 'rgba(255,255,255,0.065)',
                    overflow: 'hidden',
                  }}
                >
                  {/* Card Scale Segmented Control: Обычно | Крупно (+25%) */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                      padding: '12px 14px',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 14.5, fontWeight: 600, color: cloth.text }}>{L('Размер карт', 'Card size', 'Tamaño de cartas')}</div>
                      <div style={{ fontSize: 12, color: cloth.muted, marginTop: 1 }}>{L('Масштаб на столе', 'Scale on the table', 'Escala en la mesa')}</div>
                    </div>
                    <div
                      style={{
                        display: 'inline-flex',
                        padding: 2,
                        borderRadius: 10,
                        background: isLightCloth ? 'rgba(35,26,15,0.08)' : 'rgba(255,255,255,0.1)',
                        flex: 'none',
                      }}
                    >
                      {([
                        ['normal', L('Обычно', 'Regular', 'Normal')],
                        ['large', L('Крупно', 'Large', 'Grande')],
                      ] as const).map(([key, label]) => {
                        const active = cardScale === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => {
                              tarotFeedback('tap', sensory);
                              setCardScale(key);
                            }}
                            style={{
                              height: 28,
                              padding: '0 11px',
                              border: 0,
                              borderRadius: 8,
                              background: active ? (isLightCloth ? '#231A0F' : '#FFFFFF') : 'transparent',
                              color: active ? (isLightCloth ? '#FFFFFF' : '#181242') : cloth.muted,
                              font: 'inherit',
                              fontSize: 12,
                              fontWeight: 700,
                              cursor: 'pointer',
                              transition: 'background 0.18s ease, color 0.18s ease',
                            }}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {[
                    {
                      title: L('Перевёрнутые карты', 'Reversed cards', 'Cartas invertidas'),
                      sub: L('Добавлять перевёрнутые при тасовке', 'Include reversed cards when shuffling', 'Incluir cartas invertidas al barajar'),
                      checked: allowReversed,
                      onToggle: (next: boolean) => {
                        setAllowReversed(next);
                        handleShuffle(next);
                      },
                    },
                    {
                      title: L('Тактильный отклик', 'Haptic feedback', 'Respuesta táctil'),
                      sub: L('Мягкая вибрация при перевороте', 'Soft vibration when flipping', 'Vibración suave al voltear'),
                      checked: hapticOn,
                      onToggle: (next: boolean) => {
                        setHapticOn(next);
                        if (next) tarotFeedback('tap', { haptic: true, sound: false });
                      },
                    },
                    {
                      title: L('Шелест карт', 'Card sound', 'Sonido de cartas'),
                      sub: L('Тихий звук бумаги', 'Quiet paper rustle', 'Sonido suave de papel'),
                      checked: soundOn,
                      onToggle: (next: boolean) => {
                        setSoundOn(next);
                        if (next) tarotFeedback('tap', { haptic: false, sound: true });
                      },
                    },
                    {
                      title: L('Чистый стол', 'Clean table', 'Mesa limpia'),
                      sub: L('Свернуть все панели в одну полоску', 'Collapse all controls into one bar', 'Ocultar los paneles en una barra'),
                      checked: cleanMode,
                      onToggle: (next: boolean) => {
                        tarotFeedback('tap', sensory);
                        setCleanMode(next);
                        if (next) setPanel(null);
                      },
                    },
                  ].map((row) => (
                    <div
                      key={row.title}
                      style={{
                        position: 'relative',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 12,
                        padding: '12px 14px',
                      }}
                    >
                      <span
                        aria-hidden="true"
                        style={{
                          position: 'absolute',
                          left: 14,
                          right: 0,
                          top: 0,
                          height: '0.5px',
                          background: isLightCloth ? 'rgba(35,26,15,0.1)' : 'rgba(255,255,255,0.09)',
                        }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 14.5, fontWeight: 600, color: cloth.text }}>{row.title}</div>
                        <div style={{ fontSize: 12, color: cloth.muted, marginTop: 1 }}>{row.sub}</div>
                      </div>
                      <NeboSwitch
                        checked={row.checked}
                        onChange={row.onToggle}
                        ariaLabel={row.title}
                        isLight={isLightCloth}
                      />
                    </div>
                  ))}
                </div>

                {/* Velvet Surface Swatches - 4 clean visual tiles, zero truncation */}
                <div style={{ marginTop: 18 }}>
                  <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 10, paddingLeft: 2, color: cloth.muted }}>
                    {L('Стол', 'Table cloth', 'Tapete')}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 10 }}>
                    {TAROT_CLOTH_THEMES.map((th) => {
                      const locked = th.premium && !isPremium;
                      const active = th.id === clothId;
                      return (
                        <button
                          key={th.id}
                          type="button"
                          className="nb-ft-btn"
                          onClick={() => {
                            if (locked) {
                              onOpenPremium();
                              return;
                            }
                            tarotFeedback('tap', sensory);
                            setClothId(th.id);
                          }}
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 6,
                            padding: 0,
                            border: 0,
                            background: 'transparent',
                            color: cloth.text,
                            cursor: 'pointer',
                            font: 'inherit',
                          }}
                        >
                          <span
                            style={{
                              position: 'relative',
                              width: '100%',
                              height: 46,
                              borderRadius: 14,
                              background: th.swatch,
                              boxShadow: active
                                ? '0 0 0 2px #F7C948, 0 8px 18px -8px rgba(247,201,72,0.55)'
                                : 'inset 0 0 0 1px rgba(255,255,255,0.16)',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            {locked && (
                              <span style={{ padding: '1px 5px', borderRadius: 6, background: 'rgba(10,8,24,0.72)', color: '#FFE29A', fontSize: 9.5, fontWeight: 800 }}>
                                PRO
                              </span>
                            )}
                          </span>
                          <span style={{ fontSize: 12, fontWeight: active ? 700 : 500, color: active ? cloth.accent : cloth.muted }}>
                            {clothShortNames[th.id]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Card Back Miniatures - 3 clean luxury previews, zero truncation */}
                <div style={{ marginTop: 18 }}>
                  <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 10, paddingLeft: 2, color: cloth.muted }}>
                    {L('Рубашка колоды', 'Card back', 'Reverso de la baraja')}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>
                    {TAROT_BACK_THEMES.map((bk) => {
                      const locked = bk.premium && !isPremium;
                      const active = bk.id === backId;
                      return (
                        <button
                          key={bk.id}
                          type="button"
                          className="nb-ft-btn"
                          onClick={() => {
                            if (locked) {
                              onOpenPremium();
                              return;
                            }
                            tarotFeedback('tap', sensory);
                            setBackId(bk.id);
                          }}
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 7,
                            padding: '10px 6px 8px',
                            borderRadius: 16,
                            border: 0,
                            background: active
                              ? (isLightCloth ? 'rgba(139,90,18,0.1)' : 'rgba(255,255,255,0.1)')
                              : (isLightCloth ? 'rgba(255,255,255,0.52)' : 'rgba(255,255,255,0.04)'),
                            boxShadow: active ? 'inset 0 0 0 1.5px #F7C948' : 'none',
                            color: cloth.text,
                            cursor: 'pointer',
                            font: 'inherit',
                          }}
                        >
                          <span
                            style={{
                              width: 50,
                              height: 75,
                              borderRadius: 8,
                              border: `1px solid ${active ? '#FFE29A' : bk.border}`,
                              background: `${bk.bg} url(${bk.image}) center / 100% 100% no-repeat`,
                              boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.28), 0 10px 18px -8px rgba(0,0,0,0.72)',
                            }}
                          />
                          <span style={{ fontSize: 12, fontWeight: active ? 700 : 500, color: active ? cloth.accent : cloth.text }}>
                            {backShortNames[bk.id]}
                          </span>
                          {locked && <span style={{ fontSize: 10, fontWeight: 700, color: cloth.accent, marginTop: -4 }}>PRO</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* 4) Cut Deck Modal */}
            {panel === 'cut' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: cloth.text }}>{L('Срезать колоду', 'Cut the deck', 'Cortar la baraja')}</h2>
                  <button type="button" onClick={() => setPanel(null)} style={{ border: 0, background: 'transparent', color: cloth.muted, fontSize: 22, cursor: 'pointer' }}>×</button>
                </div>
                <p style={{ margin: '6px 0 14px', fontSize: 13, lineHeight: 1.45, color: cloth.muted }}>
                  {L(
                    `Выбери точку срезки: верхние ${cutDraft} карт переложатся вниз стопки, как в живых руках.`,
                    `Pick the cut point: the top ${cutDraft} cards move to the bottom of the stack, just like in your hands.`,
                    `Elige el punto de corte: las primeras ${cutDraft} cartas pasarán al fondo del mazo, como en tus manos.`,
                  )}
                </p>
                <input
                  type="range"
                  className="nb-ft-slider"
                  min={1}
                  max={77}
                  value={cutDraft}
                  onChange={(e) => {
                    setCutDraft(Number(e.target.value));
                    tarotFeedback('tap', { haptic: hapticOn, sound: false });
                  }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: cloth.muted, marginTop: 4 }}>
                  <span>{L('Карта 1', 'Card 1', 'Carta 1')}</span>
                  <strong style={{ color: cloth.accent }}>{L(`Срезка на ${cutDraft}-й карте`, `Cut at card ${cutDraft}`, `Corte en la carta ${cutDraft}`)}</strong>
                  <span>{L('Карта 77', 'Card 77', 'Carta 77')}</span>
                </div>
                <button
                  type="button"
                  onClick={handleApplyCut}
                  style={{
                    width: '100%',
                    height: 46,
                    marginTop: 16,
                    border: 0,
                    borderRadius: 23,
                    background: 'linear-gradient(135deg, #FFE699 0%, #F7C948 55%, #EAB32E 100%)',
                    color: '#2B1D05',
                    font: 'inherit',
                    fontSize: 15,
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  {L('Срезать колоду', 'Cut deck', 'Cortar baraja')}
                </button>
              </div>
            )}

            {/* 5) Pro Analysis: Quintessence, Suits, Insights & AI Reading */}
            {panel === 'analysis' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: cloth.text }}>{L('Разбор стола', 'Table reading', 'Lectura de la mesa')}</h2>
                  <button type="button" onClick={() => setPanel(null)} style={{ border: 0, background: 'transparent', color: cloth.muted, fontSize: 22, cursor: 'pointer' }}>×</button>
                </div>

                {analysis.openedCount === 0 ? (
                  <p style={{ marginTop: 10, fontSize: 13.5, color: cloth.muted }}>
                    {L(
                      'Выложи карты из веера и переверни их тапом - здесь сразу появятся Квинтэссенция, баланс стихий и кнопка разбора от Астролога-Таролога NEBO.',
                      'Deal cards from the deck and tap to flip them. Quintessence, elemental balance, and the NEBO Tarot Astrologer reading button will appear here.',
                      'Saca cartas y tócalas para girarlas. Aquí aparecerán la Quintaesencia, el equilibrio de elementos y el botón de lectura del Astrólogo-Tarotista NEBO.',
                    )}
                  </p>
                ) : (
                  <>
                    {analysis.quint && (
                      <div style={{ marginTop: 12, display: 'flex', gap: 12, padding: 12, borderRadius: 16, border: `1px solid ${glassBorder}`, background: isLightCloth ? 'rgba(35,26,15,0.04)' : 'rgba(255,255,255,0.06)' }}>
                        <img
                          src={getCardFaceUrl(analysis.quint)}
                          alt={analysis.quint.name}
                          style={{ width: 48, height: 72, borderRadius: 8, objectFit: 'cover', flex: 'none' }}
                        />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: cloth.accent }}>
                            {L(`Общая тема стола · сумма ${analysis.quintSum}`, `Overall theme · sum ${analysis.quintSum}`, `Tema general · suma ${analysis.quintSum}`)}
                          </div>
                          <strong style={{ display: 'block', fontSize: 15, marginTop: 2, color: cloth.text }}>
                            {analysis.quint.roman ? `${analysis.quint.roman} · ` : ''}{analysis.quint.name}
                          </strong>
                          <div style={{ fontSize: 12.5, color: cloth.muted, marginTop: 3, lineHeight: 1.4 }}>
                            {analysis.quint.keyword}
                          </div>
                        </div>
                      </div>
                    )}

                    <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 6 }}>
                      {[
                        [L('Старшие', 'Major', 'Mayores'), analysis.suits.major],
                        [L('Жезлы', 'Wands', 'Bastos'), analysis.suits.wands],
                        [L('Кубки', 'Cups', 'Copas'), analysis.suits.cups],
                        [L('Мечи', 'Swords', 'Espadas'), analysis.suits.swords],
                        [L('Пентакли', 'Pentacles', 'Oros'), analysis.suits.pentacles],
                      ].map(([label, val]) => (
                        <div key={String(label)} style={{ padding: '8px 4px', borderRadius: 12, background: glassBg, textAlign: 'center' }}>
                          <div style={{ fontSize: 16, fontWeight: 800, color: Number(val) > 0 ? cloth.accent : cloth.muted }}>{val}</div>
                          <div style={{ fontSize: 10.5, color: cloth.muted, marginTop: 2 }}>{label}</div>
                        </div>
                      ))}
                    </div>

                    {analysis.insights.length > 0 && (
                      <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {analysis.insights.map((ins, idx) => (
                          <div key={idx} style={{ padding: '9px 11px', borderRadius: 12, background: glassBg, fontSize: 12.5, lineHeight: 1.45, color: cloth.text }}>
                            {ins}
                          </div>
                        ))}
                      </div>
                    )}

                    {(() => {
                      const effLeft = typeof aiReadingsLeft === 'number' ? aiReadingsLeft : (isPremium ? 15 : 0);
                      const effTotal = typeof aiReadingsTotal === 'number' ? aiReadingsTotal : (isPremium ? 15 : 0);
                      const hasQ = question.trim().length > 0;
                      const hasQuota = effLeft > 0;
                      const canRunAi = hasQ && hasQuota;
                      const quotaLine = effTotal > 0
                        ? (effLeft > 0
                          ? L(
                            `NEBO Premium · осталось ${effLeft} из ${effTotal} разборов в этом месяце`,
                            `NEBO Premium · ${effLeft} of ${effTotal} readings left this month`,
                            `NEBO Premium · quedan ${effLeft} de ${effTotal} lecturas este mes`,
                          )
                          : L(
                            `Лимит ${effTotal} разборов на этот месяц исчерпан`,
                            `Monthly limit of ${effTotal} readings reached`,
                            `Límite mensual de ${effTotal} lecturas alcanzado`,
                          ))
                        : (effLeft > 0
                          ? L(`Доступно разборов стола: ${effLeft}`, `Available table readings: ${effLeft}`, `Lecturas de mesa disponibles: ${effLeft}`)
                          : L(
                            'ИИ-разбор стола входит в NEBO Premium (15 разборов в месяц)',
                            'AI table readings are included in NEBO Premium (15 per month)',
                            'La lectura con IA está incluida en NEBO Premium (15 al mes)',
                          ));
                      return (
                        <div style={{ marginTop: 14 }}>
                          <div
                            style={{
                              padding: '9px 11px',
                              marginBottom: 10,
                              borderRadius: 12,
                              background: isLightCloth ? 'rgba(35,26,15,0.05)' : 'rgba(255,255,255,0.06)',
                              fontSize: 12,
                              lineHeight: 1.42,
                              color: cloth.muted,
                            }}
                          >
                            {userContext?.hasChart
                              ? L(
                                `Разбор с учётом твоей натальной карты${userContext.sunSign ? ` (${userContext.sunSign})` : ''} и истории твоих прошлых раскладов.`,
                                `Reading based on your birth chart${userContext.sunSign ? ` (${userContext.sunSign})` : ''} and your past spreads.`,
                                `Lectura según tu carta natal${userContext.sunSign ? ` (${userContext.sunSign})` : ''} y el historial de tus tiradas.`,
                              )
                              : L(
                                'Сейчас читаем только по выпавшим картам. Если составить свою натальную карту и возвращаться к раскладам, со временем Астролог-Таролог NEBO запомнит твой контекст и будет разбирать ситуации ещё точнее.',
                                'Reading from the drawn cards only. Add your birth chart and keep returning so the NEBO Tarot Astrologer remembers your context for deeper readings.',
                                'Por ahora leemos solo las cartas sacadas. Si creas tu carta natal y vuelves a tus tiradas, el Astrólogo-Tarotista NEBO recordará tu contexto.',
                              )}
                          </div>
                          <div style={{ fontSize: 12, color: cloth.muted, textAlign: 'center', marginBottom: 8 }}>
                            {quotaLine}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              if (!hasQuota) {
                                onOpenPremium();
                                return;
                              }
                              void handleAiInterpret();
                            }}
                            disabled={aiReading?.loading}
                            style={{
                              width: '100%',
                              height: 48,
                              border: canRunAi ? 0 : `1px solid ${glassBorder}`,
                              borderRadius: 24,
                              background: canRunAi
                                ? 'linear-gradient(135deg, #FFE699 0%, #F7C948 55%, #EAB32E 100%)'
                                : glassBg,
                              boxShadow: canRunAi ? '0 8px 20px -8px rgba(247,201,72,0.72)' : 'none',
                              color: canRunAi ? '#2B1D05' : cloth.text,
                              font: 'inherit',
                              fontSize: 14,
                              fontWeight: 800,
                              cursor: 'pointer',
                            }}
                          >
                            {aiReading?.loading
                              ? L('Астролог-Таролог читает стол...', 'The Tarot Astrologer is reading the table...', 'El Astrólogo-Tarotista está leyendo la mesa...')
                              : !hasQuota
                                ? L('Открыть 15 разборов в NEBO Premium', 'Unlock 15 readings in NEBO Premium', 'Desbloquear 15 lecturas en NEBO Premium')
                                : !hasQ
                                  ? L('Напиши вопрос сверху для ИИ-разбора', 'Write your question above for an AI reading', 'Escribe tu pregunta arriba para la lectura IA')
                                  : L('Разобрать стол с Астрологом-Тарологом NEBO', 'Read table with NEBO Tarot Astrologer', 'Leer mesa con el Astrólogo-Tarotista NEBO')}
                          </button>
                        </div>
                      );
                    })()}

                    {aiReading && !aiReading.loading && (
                      <div style={{ marginTop: 12, padding: 12, borderRadius: 16, border: `1px solid ${glassBorder}`, background: glassBg }}>
                        {aiReading.error ? (
                          <div style={{ fontSize: 13, color: '#FCA5A5' }}>{aiReading.error}</div>
                        ) : (
                          <>
                            <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: cloth.accent }}>
                              {L('Толкование Астролога-Таролога NEBO', 'NEBO Tarot Astrologer Reading', 'Lectura del Astrólogo-Tarotista NEBO')}
                            </div>
                            <p style={{ margin: '6px 0 0', fontSize: 13.5, lineHeight: 1.5, color: cloth.text }}>{aiReading.meaning}</p>
                            <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
                              {aiReading.items.map((txt, idx) => (
                                <div key={idx} style={{ fontSize: 12.5, lineHeight: 1.45, color: cloth.text }}>
                                  <strong style={{ color: cloth.accent }}>{aiReading.cardNames[idx] || L(`Карта ${idx + 1}`, `Card ${idx + 1}`, `Carta ${idx + 1}`)}: </strong>
                                  <span>{txt}</span>
                                </div>
                              ))}
                            </div>
                            <div style={{ marginTop: 10, padding: '10px 12px', borderRadius: 12, background: 'rgba(139,245,190,0.14)', fontSize: 13.5, lineHeight: 1.48, color: cloth.text }}>
                              <strong>{L('Совет: ', 'Advice: ', 'Consejo: ')}</strong>{aiReading.advice}
                            </div>
                            {aiReading.followUpQuestion && (
                              <div
                                style={{
                                  marginTop: 12,
                                  padding: '10px 12px',
                                  borderRadius: 14,
                                  border: `1px solid ${glassBorder}`,
                                  background: isLightCloth ? 'rgba(35,26,15,0.04)' : 'rgba(255,255,255,0.05)',
                                }}
                              >
                                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: cloth.accent }}>
                                  {L('Уточнение для будущих разборов', 'Follow-up for future readings', 'Detalle para futuras lecturas')}
                                </div>
                                <div style={{ marginTop: 4, fontSize: 13, lineHeight: 1.45, color: cloth.text }}>
                                  {aiReading.followUpQuestion}
                                </div>
                                {aiReading.followUpAnswer ? (
                                  <div style={{ marginTop: 8, fontSize: 12, color: cloth.accent, fontWeight: 600 }}>
                                    {L(
                                      `Ответ «${aiReading.followUpAnswer}» сохранён - учтём это в следующих раскладах.`,
                                      `Answer "${aiReading.followUpAnswer}" saved for future spreads.`,
                                      `Respuesta "${aiReading.followUpAnswer}" guardada para próximas tiradas.`,
                                    )}
                                  </div>
                                ) : (
                                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6, marginTop: 9 }}>
                                    {([
                                      ['Да', L('Да', 'Yes', 'Sí')],
                                      ['Отчасти', L('Отчасти', 'Partly', 'En parte')],
                                      ['Нет', L('Нет', 'No', 'No')],
                                    ] as const).map(([ansVal, ansLabel]) => (
                                      <button
                                        key={ansVal}
                                        type="button"
                                        className="nb-ft-btn"
                                        onClick={() => {
                                          tarotFeedback('tap', sensory);
                                          saveTarotReaderMemory({
                                            id: `m-${Date.now()}`,
                                            at: Date.now(),
                                            question: aiReading.questionAsked || question.trim() || activeTemplate.title,
                                            followUp: aiReading.followUpQuestion,
                                            answer: ansVal,
                                          });
                                          setAiReading((prev) => (prev ? { ...prev, followUpAnswer: ansLabel } : prev));
                                          showToast(L('Запомнили для следующих раскладов', 'Saved for future spreads', 'Guardado para próximas tiradas'));
                                        }}
                                        style={{
                                          height: 32,
                                          borderRadius: 10,
                                          border: `1px solid ${glassBorder}`,
                                          background: isLightCloth ? 'rgba(35,26,15,0.06)' : 'rgba(255,255,255,0.08)',
                                          color: cloth.text,
                                          font: 'inherit',
                                          fontSize: 12.5,
                                          fontWeight: 600,
                                          cursor: 'pointer',
                                        }}
                                      >
                                        {ansLabel}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* 6) Quiet Bottom-Triggered Provably Fair SHA-256 Sheet */}
            {panel === 'proof' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: cloth.text }}>{L('Проверка честности · SHA-256', 'Fairness proof · SHA-256', 'Verificación justa · SHA-256')}</h2>
                  <button type="button" onClick={() => setPanel(null)} style={{ border: 0, background: 'transparent', color: cloth.muted, fontSize: 22, cursor: 'pointer' }}>×</button>
                </div>
                <p style={{ margin: '6px 0 10px', fontSize: 13, lineHeight: 1.45, color: cloth.muted }}>
                  {L(
                    'Вся колода из 78 карт Таро Уэйта - Смит перетасовывается и запечатывается криптографическим кодом SHA-256 ещё до твоего первого касания - никаких подтасовок.',
                    'The full 78-card Waite-Smith deck is shuffled and sealed with a SHA-256 cryptographic hash before your very first touch, with zero tampering.',
                    'Toda la baraja de 78 cartas Waite-Smith se baraja y se sella con un código criptográfico SHA-256 antes de tu primer toque, sin manipulaciones.',
                  )}
                  {deck.cutIndex > 0 ? L(
                    ` Выполнена честная срезка на ${deck.cutIndex}-й карте.`,
                    ` Fair cut applied at card #${deck.cutIndex}.`,
                    ` Corte justo aplicado en la carta ${deck.cutIndex}.`,
                  ) : ''}
                </p>

                <div style={{ padding: 10, borderRadius: 12, background: glassBg, fontFamily: 'monospace', fontSize: 11.5, wordBreak: 'break-all', color: cloth.accent }}>
                  {deck.hash}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                  <button
                    type="button"
                    onClick={() => void copyText(deck.hash, L('SHA-256 хэш скопирован', 'SHA-256 hash copied', 'Hash SHA-256 copiado'))}
                    style={{ height: 34, padding: '0 12px', borderRadius: 17, border: `1px solid ${glassBorder}`, background: glassBg, color: cloth.text, font: 'inherit', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                  >
                    {L('Копировать хэш', 'Copy hash', 'Copiar hash')}
                  </button>
                  <button
                    type="button"
                    onClick={() => void copyText(deck.payload, L('Полная колода 78 карт скопирована', 'Full 78-card deck copied', 'Baraja completa de 78 cartas copiada'))}
                    style={{ height: 34, padding: '0 12px', borderRadius: 17, border: `1px solid ${glassBorder}`, background: glassBg, color: cloth.text, font: 'inherit', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                  >
                    {L('Копировать данные', 'Copy deck data', 'Copiar datos')}
                  </button>
                  <a
                    href={buildExternalSha256Url(deck.payload)}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      height: 34,
                      padding: '0 12px',
                      borderRadius: 17,
                      background: cloth.accent,
                      color: '#2B1D05',
                      fontSize: 12,
                      fontWeight: 800,
                      textDecoration: 'none',
                    }}
                  >
                    {L('Проверить независимо ↗', 'Verify independently', 'Verificar externamente')}
                  </a>
                </div>

                <div style={{ marginTop: 12, fontSize: 12, fontWeight: 700, color: cloth.muted }}>
                  {L(`Вытянутые карты (${cards.length}):`, `Drawn cards (${cards.length}):`, `Cartas sacadas (${cards.length}):`)}
                </div>
                <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {cards.length === 0 ? (
                    <span style={{ fontSize: 12.5, color: cloth.muted }}>
                      {L('Пока на столе 0 карт - печать уже зафиксирована заранее.', '0 cards on the table so far. The seal is already locked in advance.', 'Aún hay 0 cartas en la mesa. El sello ya está fijado de antemano.')}
                    </span>
                  ) : (
                    cards.map((c) => (
                      <span key={c.uid} style={{ padding: '4px 8px', borderRadius: 10, background: glassBg, fontSize: 11.5, color: cloth.text }}>
                        #{c.sealedIndex} {c.faceUp ? c.card.name : L('Закрытая карта', 'Face-down card', 'Carta boca abajo')}
                      </span>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* 7) Tarot Table Journal */}
            {panel === 'journal' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: cloth.text }}>{L('Дневник раскладов', 'Spread journal', 'Diario de tiradas')}</h2>
                  <button type="button" onClick={() => setPanel(null)} style={{ border: 0, background: 'transparent', color: cloth.muted, fontSize: 22, cursor: 'pointer' }}>×</button>
                </div>
                <p style={{ margin: '4px 0 12px', fontSize: 13, color: cloth.muted }}>
                  {L(
                    'Сохраняй свои расклады и дописывай потом, как карты проигрались в жизни.',
                    'Save your spreads and add notes later on how the cards played out.',
                    'Guarda tus tiradas y anota después cómo se cumplieron las cartas en tu vida.',
                  )}
                </p>

                {journal.length === 0 ? (
                  <div style={{ padding: 14, borderRadius: 14, background: glassBg, fontSize: 13, color: cloth.muted }}>
                    {L(
                      'Пока сохранённых раскладов нет. Нажми «Сохранить» внизу стола.',
                      'No saved spreads yet. Tap Save at the bottom of the table.',
                      'Aún no hay tiradas guardadas. Toca Guardar al pie de la mesa.',
                    )}
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {journal.map((entry) => (
                      <div key={entry.id} style={{ padding: 12, borderRadius: 16, border: `1px solid ${glassBorder}`, background: glassBg }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                          <strong style={{ fontSize: 14, color: cloth.text }}>{entry.question}</strong>
                          <span style={{ fontSize: 11, color: cloth.muted, flex: 'none' }}>{entry.dateLabel}</span>
                        </div>
                        <div style={{ fontSize: 12, color: cloth.accent, marginTop: 2 }}>
                          {entry.templateTitle} · {formatCardsCount(entry.cards.length, uiLang)}
                        </div>
                        <div style={{ fontSize: 12, color: cloth.muted, marginTop: 4 }}>
                          {entry.cards.map((c) => `${c.name}${c.reversed ? L(' (перев.)', ' (rev.)', ' (inv.)') : ''}`).join(', ')}
                        </div>
                        <textarea
                          value={entry.note}
                          onChange={(e) => setJournal(updateTarotJournalNote(entry.id, e.target.value))}
                          placeholder={L('Мой вывод / что сбылось...', 'My takeaway / what came true...', 'Mi conclusión / qué se cumplió...')}
                          rows={2}
                          style={{
                            width: '100%',
                            boxSizing: 'border-box',
                            marginTop: 8,
                            padding: '7px 10px',
                            borderRadius: 10,
                            border: `1px solid ${glassBorder}`,
                            background: isLightCloth ? 'rgba(255,255,255,0.68)' : 'rgba(10,6,30,0.55)',
                            color: cloth.text,
                            font: 'inherit',
                            fontSize: 12.5,
                            resize: 'none',
                            userSelect: 'text',
                            WebkitUserSelect: 'text',
                          }}
                        />
                        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                          <button
                            type="button"
                            onClick={() => handleLoadJournalEntry(entry)}
                            style={{ height: 30, padding: '0 10px', borderRadius: 15, border: `1px solid ${cloth.accent}`, background: 'rgba(255,226,154,0.16)', color: cloth.accent, font: 'inherit', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                          >
                            {L('Выложить снова', 'Deal again', 'Colocar de nuevo')}
                          </button>
                          <button
                            type="button"
                            onClick={() => setJournal(deleteTarotJournalEntry(entry.id))}
                            style={{ height: 30, padding: '0 10px', borderRadius: 15, border: 0, background: 'transparent', color: cloth.muted, font: 'inherit', fontSize: 12, cursor: 'pointer', marginLeft: 'auto' }}
                          >
                            {L('Удалить', 'Delete', 'Eliminar')}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating Toast */}
      {toast && (
        <div
          style={{
            position: 'fixed',
            left: '50%',
            bottom: 132,
            transform: 'translateX(-50%)',
            zIndex: 95,
            padding: '8px 14px',
            borderRadius: 999,
            background: 'rgba(16, 11, 46, 0.94)',
            border: `1px solid ${cloth.accent}`,
            color: '#FFFFFF',
            fontSize: 12.5,
            fontWeight: 600,
            whiteSpace: 'nowrap',
            animation: 'nbFtToastIn .18s ease-out both',
            pointerEvents: 'none',
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
