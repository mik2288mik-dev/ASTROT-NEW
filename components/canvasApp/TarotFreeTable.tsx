import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TAROT_BACK, TAROT_CARDS, type TarotCard } from '../../lib/tarot';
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
  saveTarotJournalEntry,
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

export type TarotFreeTableProps = {
  open: boolean;
  isPremium: boolean;
  initialQuestion?: string;
  onClose: () => void;
  onOpenPremium: () => void;
  /** Optional hook to check/consume a spread credit (15/mo in Premium or paid pack). Returns true if allowed. */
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
  | 'cut'
  | 'fan';

type AiReadingState = {
  loading: boolean;
  error: string | null;
  items: string[];
  meaning: string;
  advice: string;
  cardNames: string[];
};

const SNAP_RADIUS_PCT = 10.5;

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

const formatShortDate = (ts: number) => {
  try {
    return new Date(ts).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
};

export default function TarotFreeTable({
  open,
  isPremium,
  initialQuestion = '',
  onClose,
  onOpenPremium,
  onConsumeAiSpread,
}: TarotFreeTableProps) {
  const [allowReversed, setAllowReversed] = useState(true);
  const [deck, setDeck] = useState<SealedFullTarotDeck>(() => dealFullTarotDeck(true));
  const [cards, setCards] = useState<TableCardItem[]>([]);
  const [templateId, setTemplateId] = useState<TarotTableTemplateId>('free');
  const [clothId, setClothId] = useState<TarotClothId>('night');
  const [backId, setBackId] = useState<TarotBackId>('classic');
  const [hapticOn, setHapticOn] = useState(true);
  const [soundOn, setSoundOn] = useState(true);
  const [cleanMode, setCleanMode] = useState(false);
  const [question, setQuestion] = useState(initialQuestion);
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
  const [tableSize, setTableSize] = useState({ w: 390, h: 520 });

  const tableRef = useRef<HTMLDivElement | null>(null);
  const zTopRef = useRef(20);
  const dragRef = useRef<{
    uid: string;
    pointerId: number;
    startX: number;
    startY: number;
    origXPct: number;
    origYPct: number;
    moved: boolean;
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const sensory = useMemo(() => ({ haptic: hapticOn, sound: soundOn }), [hapticOn, soundOn]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  useEffect(() => {
    if (!open) return;
    setJournal(loadTarotJournal());
    if (initialQuestion && !question) setQuestion(initialQuestion);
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
    const id = window.setTimeout(measure, 120);
    return () => {
      window.removeEventListener('resize', measure);
      window.clearTimeout(id);
    };
  }, [open, panel]);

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

  // Adaptive card sizing: scales cleanly from narrow 360px phone up to Fold and iPad
  const isWide = tableSize.w >= 680;
  const cardWidth = useMemo(() => {
    const count = activeTemplate.slots.length;
    const base = isWide ? 104 : Math.round(tableSize.w * 0.2);
    if (count >= 10) return clamp(Math.round(base * (isWide ? 0.78 : 0.72)), 54, 96);
    if (count >= 7) return clamp(Math.round(base * (isWide ? 0.86 : 0.8)), 60, 104);
    return clamp(base, 68, 118);
  }, [tableSize.w, isWide, activeTemplate.slots.length]);
  const cardHeight = Math.round(cardWidth * 1.56);

  const handleShuffle = useCallback(
    (nextAllowReversed?: boolean) => {
      const rev = typeof nextAllowReversed === 'boolean' ? nextAllowReversed : allowReversed;
      tarotFeedback('shuffle', sensory);
      setShuffling(true);
      const fresh = dealFullTarotDeck(rev);
      setDeck(fresh);
      setCards([]);
      setSelectedUid(null);
      setBottomShown(false);
      setAiReading(null);
      setCutDraft(39);
      window.setTimeout(() => setShuffling(false), 460);
      showToast(`Колода 78 карт запечатана ${fresh.shortHash}`);
    },
    [allowReversed, sensory, showToast],
  );

  const handleApplyCut = useCallback(() => {
    if (cards.length > 0) {
      showToast('Срезку лучше делать до снятия первой карты');
      return;
    }
    tarotFeedback('cut', sensory);
    setDeck((prev) => cutSealedDeck(prev, cutDraft));
    setPanel(null);
    showToast(`Колода срезана на ${cutDraft}-й карте`);
  }, [cards.length, cutDraft, sensory, showToast]);

  const drawSpecificEntry = useCallback(
    (entryIndexInCutOrder: number, opts?: { clarifierOf?: TableCardItem }) => {
      const entry = remainingEntries[entryIndexInCutOrder];
      if (!entry) {
        showToast('Все 78 карт уже на столе');
        return;
      }

      zTopRef.current += 1;
      const occupiedSlots = new Set(cards.map((c) => c.slotId).filter((s): s is number => typeof s === 'number'));
      const nextFreeSlot = !opts?.clarifierOf
        ? activeTemplate.slots.find((sl) => !occupiedSlots.has(sl.n))
        : undefined;

      let xPct = 50;
      let yPct = 48;
      let rotDeg = ((entry.index % 5) - 2) * 1.3;
      let slotId: number | undefined;
      let slotLabel: string | undefined;

      if (opts?.clarifierOf) {
        xPct = clamp(opts.clarifierOf.xPct + 7, 12, 88);
        yPct = clamp(opts.clarifierOf.yPct + 6, 14, 84);
        rotDeg = 6;
        slotLabel = `Доп к «${opts.clarifierOf.card.name}»`;
      } else if (nextFreeSlot) {
        xPct = nextFreeSlot.xPct;
        yPct = nextFreeSlot.yPct;
        rotDeg = nextFreeSlot.rotDeg ?? 0;
        slotId = nextFreeSlot.n;
        slotLabel = nextFreeSlot.label;
      } else {
        // Neat organic grid placement in free mode
        const idx = cards.length;
        const cols = isWide ? 5 : 3;
        const col = idx % cols;
        const row = Math.floor(idx / cols) % 3;
        xPct = cols === 5 ? 16 + col * 17 : 22 + col * 28;
        yPct = 24 + row * 25 + ((idx % 2) * 2 - 1);
      }

      const item: TableCardItem = {
        uid: `${deck.salt}-${entry.index}-${Date.now()}`,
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

      tarotFeedback(nextFreeSlot ? 'snap' : 'pick', sensory);
      setCards((prev) => [...prev, item]);
      setSlotTip(null);
    },
    [activeTemplate.slots, cards, cutOrder, deck.salt, isWide, remainingEntries, sensory, showToast],
  );

  const flipCard = useCallback(
    (uid: string) => {
      tarotFeedback('flip', sensory);
      setCards((prev) =>
        prev.map((c) => {
          if (c.uid !== uid) return c;
          zTopRef.current += 1;
          return { ...c, faceUp: !c.faceUp, zIndex: zTopRef.current };
        }),
      );
    },
    [sensory],
  );

  const revealAllCards = useCallback(() => {
    const closed = cards.filter((c) => !c.faceUp);
    if (closed.length === 0) {
      showToast(cards.length ? 'Все карты на столе уже открыты' : 'Сначала вытяни карты на стол');
      return;
    }
    closed.forEach((c, idx) => {
      window.setTimeout(() => {
        tarotFeedback('flip', sensory);
        setCards((prev) => prev.map((it) => (it.uid === c.uid ? { ...it, faceUp: true } : it)));
      }, idx * 140);
    });
  }, [cards, sensory, showToast]);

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
    },
    [sensory],
  );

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

  const onCardPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>, cardItem: TableCardItem) => {
      e.stopPropagation();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch { /* ignore capture error */ }
      zTopRef.current += 1;
      const topZ = zTopRef.current;
      setCards((prev) => prev.map((c) => (c.uid === cardItem.uid ? { ...c, zIndex: topZ } : c)));
      setDraggingUid(cardItem.uid);
      dragRef.current = {
        uid: cardItem.uid,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        origXPct: cardItem.xPct,
        origYPct: cardItem.yPct,
        moved: false,
      };
    },
    [],
  );

  const onCardPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const dr = dragRef.current;
      if (!dr || dr.pointerId !== e.pointerId) return;
      const dx = e.clientX - dr.startX;
      const dy = e.clientY - dr.startY;
      if (!dr.moved && Math.hypot(dx, dy) < 6) return;
      if (!dr.moved) {
        dr.moved = true;
        tarotFeedback('pick', sensory);
      }
      const rect = tableRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0 || rect.height <= 0) return;

      const nextX = clamp(dr.origXPct + (dx / rect.width) * 100, 8, 92);
      const nextY = clamp(dr.origYPct + (dy / rect.height) * 100, 10, 88);
      const nearest = findNearestSlot(nextX, nextY, dr.uid);
      setHoverSlotN(nearest ? nearest.n : null);

      setCards((prev) =>
        prev.map((c) => (c.uid === dr.uid ? { ...c, xPct: nextX, yPct: nextY } : c)),
      );
    },
    [findNearestSlot, sensory],
  );

  const onCardPointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>, cardItem: TableCardItem) => {
      const dr = dragRef.current;
      if (!dr || dr.pointerId !== e.pointerId) return;
      dragRef.current = null;
      setDraggingUid(null);
      setHoverSlotN(null);

      if (!dr.moved) {
        // Clean tap: flip if face down, open cheat sheet if face up
        if (!cardItem.faceUp) {
          flipCard(cardItem.uid);
        } else {
          tarotFeedback('tap', sensory);
          setSelectedUid(cardItem.uid);
          setSlotTip(null);
        }
        return;
      }

      // Dropped after dragging -> check magnetic snap to template slot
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
      // Gently re-seat existing cards onto slots if template has slots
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
      showToast(`Схема: ${tpl.shortTitle}`);
    },
    [isPremium, onOpenPremium, sensory, showToast],
  );

  const handleSaveToJournal = useCallback(() => {
    if (cards.length === 0) {
      showToast('Выложи хотя бы одну карту, чтобы сохранить стол');
      return;
    }
    const entry: TarotJournalEntry = {
      id: `tbl-${Date.now()}`,
      createdAt: Date.now(),
      dateLabel: formatShortDate(Date.now()),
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
    showToast('Расклад сохранён в дневник стола');
  }, [activeTemplate.title, bottomEntry, bottomShown, cards, deck.shortHash, question, sensory, showToast, templateId]);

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
      showToast('Расклад загружен на стол');
    },
    [sensory, showToast],
  );

  const handleExportTableSnapshot = useCallback(async () => {
    if (cards.length === 0) {
      showToast('Сначала выложи карты на стол');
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

      // Velvet background gradient
      const bgGrad = ctx.createRadialGradient(W * 0.5, H * 0.35, 80, W * 0.5, H * 0.5, H * 0.72);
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
        bgGrad.addColorStop(0, '#1E2554');
        bgGrad.addColorStop(1, '#070A1C');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      const fg = clothId === 'linen' ? '#231A0F' : '#FFFFFF';
      const muted = clothId === 'linen' ? 'rgba(58,43,24,0.72)' : 'rgba(226,232,255,0.76)';

      // Header
      ctx.fillStyle = cloth.accent;
      ctx.font = '700 28px Onest, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('NEBO · СВОБОДНАЯ КОЛОДА ТАРО 78 КАРТ', W / 2, 78);

      ctx.fillStyle = fg;
      ctx.font = '700 40px Onest, sans-serif';
      const titleLine = (question.trim() || activeTemplate.title).slice(0, 44);
      ctx.fillText(titleLine, W / 2, 134);

      ctx.fillStyle = muted;
      ctx.font = '500 24px Onest, sans-serif';
      ctx.fillText(`${activeTemplate.title} · ${deck.dateKey} · SHA-256 ${deck.shortHash}`, W / 2, 178);

      // Load and draw each card on table area (y: 230..1360)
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
      const cW = cards.length >= 9 ? 168 : 210;
      const cH = Math.round(cW * 1.56);

      const sorted = [...cards].sort((a, b) => a.zIndex - b.zIndex);
      for (const item of sorted) {
        const cx = (item.xPct / 100) * (W - 120) + 60;
        const cy = tableTop + (item.yPct / 100) * tableH;
        const imgSrc = item.faceUp ? getCardFaceUrl(item.card) : TAROT_BACK;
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
        ctx.strokeStyle = 'rgba(255,232,178,0.85)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-cW / 2, -cH / 2, cW, cH, 16);
        ctx.stroke();
        ctx.restore();
      }

      // Footer summary: Quintessence & badge
      ctx.fillStyle = fg;
      ctx.font = '600 26px Onest, sans-serif';
      const quintLine = analysis.quint
        ? `Квинтэссенция: ${analysis.quint.roman ? `${analysis.quint.roman} ` : ''}${analysis.quint.name}`
        : `Выложено карт: ${cards.length}`;
      ctx.fillText(quintLine, W / 2, 1455);

      ctx.fillStyle = muted;
      ctx.font = '500 22px Onest, sans-serif';
      ctx.fillText('Честная цифровая копия Таро Уэйта - Смит · Проверено SHA-256', W / 2, 1506);

      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) return;

      const file = new File([blob], `nebo-tarot-${deck.dateKey}.png`, { type: 'image/png' });
      const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
      if (typeof nav.share === 'function' && (!nav.canShare || nav.canShare({ files: [file] }))) {
        await nav.share({
          title: 'Мой расклад Таро в NEBO',
          text: `${question.trim() || activeTemplate.title} · SHA-256 ${deck.shortHash}`,
          files: [file],
        });
        showToast('Снимок стола отправлен');
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `nebo-tarot-${deck.dateKey}.png`;
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1500);
        showToast('Снимок стола сохранён в PNG');
      }
    } catch {
      showToast('Не удалось сохранить снимок стола');
    }
  }, [activeTemplate.title, analysis.quint, cards, cloth.accent, clothId, deck.dateKey, deck.shortHash, question, sensory, showToast]);

  const handleAiInterpret = useCallback(async () => {
    const opened = cards.filter((c) => c.faceUp);
    if (opened.length === 0) {
      showToast('Сначала переверни хотя бы 1 карту на столе');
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
    });

    try {
      const resp = await fetch('/api/content/oracle/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'tarot',
          spreadId: templateId,
          spreadTitle: activeTemplate.title,
          question: question.trim() || `Разбор расклада «${activeTemplate.title}»`,
          items: itemsPayload,
          lang: 'ru',
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !Array.isArray(data.items)) {
        throw new Error(data.error || 'Астролог-Таролог сейчас занят - попробуй через минуту');
      }
      setAiReading({
        loading: false,
        error: null,
        items: data.items,
        meaning: String(data.meaning || ''),
        advice: String(data.advice || ''),
        cardNames: itemsPayload.map((x) => `${x.slot}: ${x.name}`),
      });
    } catch (err) {
      setAiReading((prev) => ({
        loading: false,
        error: err instanceof Error ? err.message : 'Нет связи с сервером',
        items: [],
        meaning: '',
        advice: '',
        cardNames: prev?.cardNames || [],
      }));
    }
  }, [activeTemplate.title, bottomEntry, bottomShown, cards, onConsumeAiSpread, onOpenPremium, question, sensory, showToast, templateId]);

  const copyText = useCallback(
    async (text: string, label: string) => {
      try {
        await navigator.clipboard.writeText(text);
        tarotFeedback('tap', sensory);
        showToast(label);
      } catch {
        showToast('Не удалось скопировать');
      }
    },
    [sensory, showToast],
  );

  if (!open) return null;

  const selectedMeta = selectedCard ? getCardMeta(selectedCard.card) : null;
  const isLightCloth = clothId === 'linen';
  const glassBg = isLightCloth ? 'rgba(35, 26, 15, 0.1)' : 'rgba(255, 255, 255, 0.1)';
  const glassBorder = isLightCloth ? 'rgba(35, 26, 15, 0.18)' : 'rgba(255, 255, 255, 0.18)';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Свободная колода Таро 78 карт"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9990,
        width: '100vw',
        height: '100dvh',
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
        @keyframes nbDeckShuffle {
          0% { transform: translateX(0) rotate(0deg); }
          25% { transform: translateX(-14px) rotate(-6deg); }
          55% { transform: translateX(14px) rotate(5deg); }
          80% { transform: translateX(-6px) rotate(-2deg); }
          100% { transform: translateX(0) rotate(0deg); }
        }
        @keyframes nbToastIn {
          from { opacity: 0; transform: translate(-50%, 10px); }
          to { opacity: 1; transform: translate(-50%, 0); }
        }
        .nb-ft-card-inner {
          position: relative;
          width: 100%;
          height: 100%;
          transform-style: preserve-3d;
          transition: transform 0.52s cubic-bezier(.22, 1, .36, 1);
        }
        .nb-ft-card-face {
          position: absolute;
          inset: 0;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          border-radius: 10px;
          overflow: hidden;
        }
        .nb-ft-scroll-hide {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .nb-ft-scroll-hide::-webkit-scrollbar { display: none; }
      `}</style>

      {/* Top Bar */}
      <header
        style={{
          flex: 'none',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: 'max(10px, env(safe-area-inset-top)) 12px 8px',
          zIndex: 30,
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть стол"
          style={{
            width: 38,
            height: 38,
            borderRadius: '50%',
            border: `1px solid ${glassBorder}`,
            background: glassBg,
            color: cloth.text,
            fontSize: 18,
            fontWeight: 600,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flex: 'none',
          }}
        >
          &lt;
        </button>

        <button
          type="button"
          onClick={() => {
            tarotFeedback('tap', sensory);
            setPanel((p) => (p === 'templates' ? null : 'templates'));
          }}
          style={{
            flex: 1,
            minWidth: 0,
            height: 38,
            padding: '0 12px',
            borderRadius: 19,
            border: `1px solid ${glassBorder}`,
            background: glassBg,
            color: cloth.text,
            font: 'inherit',
            fontSize: 13.5,
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 6,
            overflow: 'hidden',
          }}
        >
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {activeTemplate.shortTitle}
          </span>
          <span style={{ opacity: 0.72, fontSize: 11, flex: 'none' }}>Схема ▾</span>
        </button>

        <button
          type="button"
          onClick={() => {
            tarotFeedback('tap', sensory);
            setPanel((p) => (p === 'guide' ? null : 'guide'));
          }}
          style={{
            height: 38,
            padding: '0 11px',
            borderRadius: 19,
            border: `1px solid ${panel === 'guide' ? cloth.accent : glassBorder}`,
            background: panel === 'guide' ? 'rgba(247,201,72,0.2)' : glassBg,
            color: cloth.text,
            font: 'inherit',
            fontSize: 12.5,
            fontWeight: 700,
            cursor: 'pointer',
            flex: 'none',
          }}
        >
          Пособие
        </button>

        <button
          type="button"
          onClick={() => {
            tarotFeedback('tap', sensory);
            setPanel((p) => (p === 'style' ? null : 'style'));
          }}
          aria-label="Настройки стола и сукна"
          style={{
            height: 38,
            padding: '0 11px',
            borderRadius: 19,
            border: `1px solid ${panel === 'style' ? cloth.accent : glassBorder}`,
            background: panel === 'style' ? 'rgba(247,201,72,0.2)' : glassBg,
            color: cloth.text,
            font: 'inherit',
            fontSize: 12.5,
            fontWeight: 700,
            cursor: 'pointer',
            flex: 'none',
          }}
        >
          Стол
        </button>

        <button
          type="button"
          onClick={() => {
            tarotFeedback('tap', sensory);
            setPanel((p) => (p === 'journal' ? null : 'journal'));
          }}
          style={{
            height: 38,
            padding: '0 11px',
            borderRadius: 19,
            border: `1px solid ${panel === 'journal' ? cloth.accent : glassBorder}`,
            background: panel === 'journal' ? 'rgba(247,201,72,0.2)' : glassBg,
            color: cloth.text,
            font: 'inherit',
            fontSize: 12.5,
            fontWeight: 700,
            cursor: 'pointer',
            flex: 'none',
          }}
        >
          Дневник
        </button>
      </header>

      {/* Compact question input + Quint / SHA-256 live strip */}
      {!cleanMode && (
        <div
          style={{
            flex: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '0 12px 6px',
            zIndex: 25,
          }}
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Вопрос к колоде (по желанию)..."
            style={{
              flex: 1,
              minWidth: 0,
              height: 34,
              padding: '0 12px',
              borderRadius: 17,
              border: `1px solid ${glassBorder}`,
              background: isLightCloth ? 'rgba(255,255,255,0.55)' : 'rgba(8, 12, 32, 0.42)',
              color: cloth.text,
              font: 'inherit',
              fontSize: 13,
              outline: 'none',
              userSelect: 'text',
              WebkitUserSelect: 'text',
            }}
          />
          <button
            type="button"
            onClick={() => {
              tarotFeedback('tap', sensory);
              setPanel((p) => (p === 'proof' ? null : 'proof'));
            }}
            style={{
              height: 34,
              padding: '0 10px',
              borderRadius: 17,
              border: `1px solid ${glassBorder}`,
              background: glassBg,
              color: cloth.accent,
              font: 'inherit',
              fontSize: 11.5,
              fontWeight: 700,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              flex: 'none',
            }}
          >
            SHA-256 {deck.shortHash}
          </button>
        </div>
      )}

      {/* Main Velvet Table Surface (100% responsive across Phone, Fold & iPad) */}
      <div
        ref={tableRef}
        onClick={() => {
          setSelectedUid(null);
          setSlotTip(null);
        }}
        style={{
          position: 'relative',
          flex: 1,
          minHeight: 0,
          width: '100%',
          overflow: 'hidden',
          touchAction: 'none',
        }}
      >
        {/* Subtle sacred geometry ring watermark on velvet */}
        <svg
          aria-hidden="true"
          viewBox="0 0 400 400"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 'min(82vw, 520px)',
            height: 'min(82vw, 520px)',
            transform: 'translate(-50%, -50%)',
            opacity: isLightCloth ? 0.14 : 0.08,
            pointerEvents: 'none',
          }}
        >
          <circle cx="200" cy="200" r="186" fill="none" stroke={cloth.accent} strokeWidth="1" strokeDasharray="4 6" />
          <circle cx="200" cy="200" r="128" fill="none" stroke={cloth.accent} strokeWidth="0.9" />
          <polygon points="200,20 355,290 45,290" fill="none" stroke={cloth.accent} strokeWidth="0.7" />
          <polygon points="200,380 45,110 355,110" fill="none" stroke={cloth.accent} strokeWidth="0.7" />
        </svg>

        {/* Empty table welcome hint */}
        {cards.length === 0 && activeTemplate.slots.length === 0 && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '48%',
              transform: 'translate(-50%, -50%)',
              textAlign: 'center',
              maxWidth: 300,
              padding: '0 16px',
              pointerEvents: 'none',
            }}
          >
            <div style={{ fontSize: 16, fontWeight: 700, color: cloth.text }}>
              Свободный стол · 78 карт
            </div>
            <div style={{ marginTop: 6, fontSize: 13, lineHeight: 1.45, color: cloth.muted }}>
              Жми на колоду внизу или открой «Веер 78», двигай карты пальцем куда хочешь, тап - переворот.
            </div>
          </div>
        )}

        {/* Magnetic Template Slots */}
        {activeTemplate.slots.map((slot) => {
          const isHovered = hoverSlotN === slot.n;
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
                border: `1.5px dashed ${isHovered ? cloth.accent : cloth.slotBorder}`,
                background: isHovered ? 'rgba(247, 201, 72, 0.16)' : 'rgba(255, 255, 255, 0.03)',
                color: cloth.text,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 3,
                padding: 4,
                cursor: 'pointer',
                zIndex: 2,
                transition: 'border-color .16s ease, background .16s ease',
              }}
            >
              <span
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  background: isHovered ? cloth.accent : glassBg,
                  color: isHovered ? '#1B1406' : cloth.accent,
                  fontSize: 11,
                  fontWeight: 800,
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

        {/* Bottom of the Deck (Shadow Card) floating badge on top-right when revealed */}
        {bottomShown && bottomEntry && (
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'absolute',
              right: 12,
              top: 8,
              zIndex: 28,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 10px 6px 6px',
              borderRadius: 14,
              border: `1px solid ${cloth.accent}`,
              background: isLightCloth ? 'rgba(255,250,240,0.92)' : 'rgba(11, 15, 38, 0.88)',
              backdropFilter: 'blur(10px)',
              maxWidth: 230,
            }}
          >
            <img
              src={getCardFaceUrl(bottomEntry.card)}
              alt={bottomEntry.card.name}
              style={{
                width: 34,
                height: 52,
                borderRadius: 6,
                objectFit: 'cover',
                transform: bottomEntry.reversed ? 'rotate(180deg)' : 'none',
                flex: 'none',
              }}
            />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: cloth.accent }}>
                Дно колоды
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: cloth.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {bottomEntry.card.name}{bottomEntry.reversed ? ' (перев.)' : ''}
              </div>
              <div style={{ fontSize: 11, color: cloth.muted, lineHeight: 1.25 }}>
                {bottomEntry.card.keyword}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setBottomShown(false)}
              aria-label="Скрыть дно колоды"
              style={{
                border: 0,
                background: 'transparent',
                color: cloth.muted,
                fontSize: 14,
                fontWeight: 700,
                cursor: 'pointer',
                padding: '0 2px',
              }}
            >
              ×
            </button>
          </div>
        )}

        {/* Placed Draggable & Flippable Tarot Cards */}
        {cards.map((item) => {
          const isDragging = draggingUid === item.uid;
          const isSelected = selectedUid === item.uid;
          return (
            <div
              key={item.uid}
              onPointerDown={(e) => onCardPointerDown(e, item)}
              onPointerMove={onCardPointerMove}
              onPointerUp={(e) => onCardPointerUp(e, item)}
              onPointerCancel={(e) => onCardPointerUp(e, item)}
              style={{
                position: 'absolute',
                left: `${item.xPct}%`,
                top: `${item.yPct}%`,
                width: cardWidth,
                height: cardHeight,
                zIndex: isDragging ? 999 : item.zIndex,
                transform: `translate(-50%, -50%) rotate(${item.rotDeg}deg) scale(${isDragging ? 1.08 : 1})`,
                transition: isDragging ? 'none' : 'transform 0.22s cubic-bezier(.22,1,.36,1)',
                perspective: 900,
                cursor: isDragging ? 'grabbing' : 'grab',
                touchAction: 'none',
              }}
            >
              <div
                className="nb-ft-card-inner"
                style={{
                  transform: item.faceUp ? 'rotateY(180deg)' : 'rotateY(0deg)',
                  boxShadow: isDragging
                    ? '0 26px 40px -12px rgba(0,0,0,0.72)'
                    : isSelected
                      ? `0 0 0 2.5px ${cloth.accent}, 0 16px 28px -12px rgba(0,0,0,0.65)`
                      : '0 14px 26px -12px rgba(0,0,0,0.6)',
                  borderRadius: 10,
                }}
              >
                {/* Back Face */}
                <div
                  className="nb-ft-card-face"
                  style={{
                    background: backTheme.useArt
                      ? `${backTheme.bg} url(${TAROT_BACK}) center / cover no-repeat`
                      : backTheme.bg,
                    border: `1.5px solid ${backTheme.border}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {!backTheme.useArt && (
                    <div
                      style={{
                        width: '82%',
                        height: '86%',
                        borderRadius: 6,
                        border: `1px solid ${backTheme.accent}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: backTheme.accent,
                        fontSize: 18,
                        fontWeight: 700,
                      }}
                    >
                      ✦
                    </div>
                  )}
                </div>

                {/* Front Face */}
                <div
                  className="nb-ft-card-face"
                  style={{
                    transform: 'rotateY(180deg)',
                    background: '#161233',
                    border: `1.5px solid ${isSelected ? cloth.accent : 'rgba(255,232,178,0.88)'}`,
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
                  {item.reversed && (
                    <span
                      style={{
                        position: 'absolute',
                        left: 4,
                        top: 4,
                        padding: '1px 5px',
                        borderRadius: 6,
                        background: 'rgba(11, 13, 24, 0.8)',
                        color: '#FFE29A',
                        fontSize: 9,
                        fontWeight: 700,
                      }}
                    >
                      перев.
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
                    background: isLightCloth ? 'rgba(35,26,15,0.75)' : 'rgba(7,10,28,0.78)',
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

        {/* Slot Guidebook Tip Banner */}
        {slotTip && (
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'absolute',
              left: 12,
              right: 12,
              bottom: 10,
              zIndex: 40,
              padding: '12px 14px',
              borderRadius: 18,
              border: `1px solid ${cloth.accent}`,
              background: isLightCloth ? 'rgba(255,250,240,0.96)' : 'rgba(12, 16, 40, 0.94)',
              backdropFilter: 'blur(12px)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <strong style={{ fontSize: 14, color: cloth.accent }}>
                Позиция {slotTip.n} · {slotTip.label}
              </strong>
              <button
                type="button"
                onClick={() => setSlotTip(null)}
                style={{ border: 0, background: 'transparent', color: cloth.muted, fontSize: 16, cursor: 'pointer' }}
              >
                ×
              </button>
            </div>
            <p style={{ margin: '4px 0 0', fontSize: 13, lineHeight: 1.45, color: cloth.text }}>
              {slotTip.tip}
            </p>
          </div>
        )}

        {/* Opened Card Cheat Sheet Drawer */}
        {selectedCard && selectedMeta && (
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'absolute',
              left: 12,
              right: 12,
              bottom: 10,
              maxWidth: 540,
              margin: '0 auto',
              zIndex: 45,
              padding: 14,
              borderRadius: 20,
              border: `1px solid ${cloth.accent}`,
              background: isLightCloth ? 'rgba(255,250,240,0.97)' : 'rgba(11, 15, 38, 0.95)',
              backdropFilter: 'blur(14px)',
              boxShadow: '0 20px 44px -16px rgba(0,0,0,0.75)',
            }}
          >
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <img
                src={getCardFaceUrl(selectedCard.card)}
                alt={selectedCard.card.name}
                style={{
                  width: 58,
                  height: 90,
                  borderRadius: 9,
                  objectFit: 'cover',
                  border: `1px solid ${cloth.accent}`,
                  transform: selectedCard.reversed ? 'rotate(180deg)' : 'none',
                  flex: 'none',
                }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <strong style={{ fontSize: 16, color: cloth.text }}>
                    {selectedCard.card.roman ? `${selectedCard.card.roman} · ` : ''}{selectedCard.card.name}
                  </strong>
                  <button
                    type="button"
                    onClick={() => setSelectedUid(null)}
                    style={{ border: 0, background: 'transparent', color: cloth.muted, fontSize: 18, cursor: 'pointer' }}
                  >
                    ×
                  </button>
                </div>
                <div style={{ fontSize: 12, color: cloth.accent, fontWeight: 600, marginTop: 2 }}>
                  {selectedMeta.suitLabel} · {selectedMeta.elementLabel}
                  {selectedCard.reversed ? ' · Перевёрнутая' : ' · Прямая'}
                  {selectedCard.slotLabel ? ` · ${selectedCard.slotLabel}` : ''}
                </div>
                <p style={{ margin: '6px 0 0', fontSize: 13, lineHeight: 1.45, color: cloth.text }}>
                  {selectedCard.reversed ? selectedMeta.reversedMeaning : selectedCard.card.day}
                </p>
                <p style={{ margin: '5px 0 0', fontSize: 12.5, lineHeight: 1.4, color: cloth.muted }}>
                  Совет: {selectedCard.card.advice}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
              <button
                type="button"
                onClick={() => rotateCard90(selectedCard.uid)}
                style={{
                  height: 32,
                  padding: '0 10px',
                  borderRadius: 16,
                  border: `1px solid ${glassBorder}`,
                  background: glassBg,
                  color: cloth.text,
                  font: 'inherit',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Повернуть 90°
              </button>
              <button
                type="button"
                onClick={() => toggleCardReversed(selectedCard.uid)}
                style={{
                  height: 32,
                  padding: '0 10px',
                  borderRadius: 16,
                  border: `1px solid ${glassBorder}`,
                  background: glassBg,
                  color: cloth.text,
                  font: 'inherit',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {selectedCard.reversed ? 'Сделать прямой' : 'Перевернуть 180°'}
              </button>
              <button
                type="button"
                onClick={() => {
                  drawSpecificEntry(0, { clarifierOf: selectedCard });
                  setSelectedUid(null);
                }}
                style={{
                  height: 32,
                  padding: '0 10px',
                  borderRadius: 16,
                  border: `1px solid ${cloth.accent}`,
                  background: 'rgba(247,201,72,0.16)',
                  color: cloth.accent,
                  font: 'inherit',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                + Доп-карта
              </button>
              <button
                type="button"
                onClick={() => removeCardFromTable(selectedCard.uid)}
                style={{
                  height: 32,
                  padding: '0 10px',
                  borderRadius: 16,
                  border: '1px solid rgba(255,120,120,0.4)',
                  background: 'rgba(255,120,120,0.14)',
                  color: isLightCloth ? '#9B1C1C' : '#FFC4C4',
                  font: 'inherit',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  marginLeft: 'auto',
                }}
              >
                Убрать
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Live 78-Card Scrollable Fan Drawer */}
      {panel === 'fan' && (
        <div
          style={{
            flex: 'none',
            padding: '8px 12px 10px',
            borderTop: `1px solid ${glassBorder}`,
            background: isLightCloth ? 'rgba(245,237,223,0.95)' : 'rgba(8, 12, 32, 0.92)',
            zIndex: 35,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: cloth.accent }}>
              Веер колоды · осталось {remainingEntries.length} из 78 (нажми на любую карту)
            </span>
            <button
              type="button"
              onClick={() => setPanel(null)}
              style={{ border: 0, background: 'transparent', color: cloth.muted, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
            >
              Свернуть
            </button>
          </div>
          <div
            className="nb-ft-scroll-hide"
            style={{
              display: 'flex',
              overflowX: 'auto',
              padding: '6px 8px 6px 2px',
              gap: 0,
            }}
          >
            {remainingEntries.map((entry, idx) => (
              <button
                key={entry.index}
                type="button"
                onClick={() => drawSpecificEntry(idx)}
                aria-label={`Вытянуть карту #${idx + 1} из веера`}
                style={{
                  flex: 'none',
                  width: 48,
                  height: 76,
                  marginLeft: idx === 0 ? 0 : -24,
                  borderRadius: 8,
                  border: `1.5px solid ${backTheme.border}`,
                  background: backTheme.useArt
                    ? `${backTheme.bg} url(${TAROT_BACK}) center / cover no-repeat`
                    : backTheme.bg,
                  boxShadow: '-3px 4px 12px rgba(0,0,0,0.45)',
                  cursor: 'pointer',
                  transition: 'transform .14s ease',
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Bottom Pro-Reader Dock */}
      <footer
        style={{
          flex: 'none',
          padding: '8px 12px max(12px, env(safe-area-inset-bottom))',
          borderTop: `1px solid ${glassBorder}`,
          background: isLightCloth ? 'rgba(242,233,218,0.92)' : 'rgba(7, 10, 26, 0.88)',
          backdropFilter: 'blur(14px)',
          zIndex: 30,
        }}
      >
        {/* Row 1: Deck Stack + Primary Pro Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* Physical-feel Deck Stack */}
          <button
            type="button"
            onClick={() => drawSpecificEntry(0)}
            disabled={remainingEntries.length === 0}
            style={{
              position: 'relative',
              width: 54,
              height: 74,
              borderRadius: 10,
              border: `1.5px solid ${backTheme.border}`,
              background: backTheme.useArt
                ? `${backTheme.bg} url(${TAROT_BACK}) center / cover no-repeat`
                : backTheme.bg,
              boxShadow: '2px 2px 0 rgba(255,232,178,0.38), 4px 4px 0 rgba(0,0,0,0.45)',
              cursor: remainingEntries.length ? 'pointer' : 'default',
              flex: 'none',
              animation: shuffling ? 'nbDeckShuffle 0.44s ease-in-out' : 'none',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'flex-end',
              paddingBottom: 4,
            }}
          >
            <span
              style={{
                padding: '1px 6px',
                borderRadius: 8,
                background: 'rgba(7, 10, 26, 0.84)',
                color: '#FFE29A',
                fontSize: 11,
                fontWeight: 800,
              }}
            >
              {remainingEntries.length}
            </span>
          </button>

          {/* Two rows of crisp action pills */}
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', gap: 6, overflowX: 'auto' }} className="nb-ft-scroll-hide">
              <button
                type="button"
                onClick={() => {
                  tarotFeedback('tap', sensory);
                  setPanel((p) => (p === 'fan' ? null : 'fan'));
                }}
                style={{
                  flex: 'none',
                  height: 34,
                  padding: '0 11px',
                  borderRadius: 17,
                  border: `1px solid ${panel === 'fan' ? cloth.accent : glassBorder}`,
                  background: panel === 'fan' ? 'rgba(247,201,72,0.22)' : glassBg,
                  color: cloth.text,
                  font: 'inherit',
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Веер 78
              </button>
              <button
                type="button"
                onClick={() => handleShuffle()}
                style={{
                  flex: 'none',
                  height: 34,
                  padding: '0 11px',
                  borderRadius: 17,
                  border: `1px solid ${glassBorder}`,
                  background: glassBg,
                  color: cloth.text,
                  font: 'inherit',
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Тасовать
              </button>
              <button
                type="button"
                onClick={() => {
                  tarotFeedback('tap', sensory);
                  setPanel((p) => (p === 'cut' ? null : 'cut'));
                }}
                style={{
                  flex: 'none',
                  height: 34,
                  padding: '0 11px',
                  borderRadius: 17,
                  border: `1px solid ${glassBorder}`,
                  background: glassBg,
                  color: cloth.text,
                  font: 'inherit',
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Срезать
              </button>
              <button
                type="button"
                onClick={() => {
                  tarotFeedback('flip', sensory);
                  setBottomShown((b) => !b);
                }}
                style={{
                  flex: 'none',
                  height: 34,
                  padding: '0 11px',
                  borderRadius: 17,
                  border: `1px solid ${bottomShown ? cloth.accent : glassBorder}`,
                  background: bottomShown ? 'rgba(247,201,72,0.2)' : glassBg,
                  color: bottomShown ? cloth.accent : cloth.text,
                  font: 'inherit',
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Дно колоды
              </button>
              <button
                type="button"
                onClick={revealAllCards}
                style={{
                  flex: 'none',
                  height: 34,
                  padding: '0 11px',
                  borderRadius: 17,
                  border: `1px solid ${glassBorder}`,
                  background: glassBg,
                  color: cloth.text,
                  font: 'inherit',
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Открыть все
              </button>
            </div>

            <div style={{ display: 'flex', gap: 6, overflowX: 'auto' }} className="nb-ft-scroll-hide">
              <button
                type="button"
                onClick={() => {
                  tarotFeedback('tap', sensory);
                  setPanel((p) => (p === 'analysis' ? null : 'analysis'));
                }}
                style={{
                  flex: 1,
                  minWidth: 112,
                  height: 34,
                  padding: '0 12px',
                  borderRadius: 17,
                  border: 0,
                  background: 'linear-gradient(135deg, #FFE699 0%, #F7C948 55%, #EAB32E 100%)',
                  color: '#2B1D05',
                  font: 'inherit',
                  fontSize: 12.5,
                  fontWeight: 800,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {analysis.quint ? `Квинт · ${analysis.quint.name}` : 'Анализ и AI'}
              </button>
              <button
                type="button"
                onClick={handleSaveToJournal}
                style={{
                  flex: 'none',
                  height: 34,
                  padding: '0 11px',
                  borderRadius: 17,
                  border: `1px solid ${glassBorder}`,
                  background: glassBg,
                  color: cloth.text,
                  font: 'inherit',
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Сохранить
              </button>
              <button
                type="button"
                onClick={() => void handleExportTableSnapshot()}
                style={{
                  flex: 'none',
                  height: 34,
                  padding: '0 11px',
                  borderRadius: 17,
                  border: `1px solid ${glassBorder}`,
                  background: glassBg,
                  color: cloth.text,
                  font: 'inherit',
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Снимок
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Modal / Side Drawer Panels */}
      {panel && panel !== 'fan' && (
        <div
          onClick={() => setPanel(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 60,
            background: 'rgba(4, 6, 18, 0.58)',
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
              maxHeight: isWide ? '100dvh' : '82dvh',
              overflowY: 'auto',
              background: isLightCloth ? '#FAF4EA' : '#101533',
              color: cloth.text,
              borderTopLeftRadius: isWide ? 24 : 24,
              borderTopRightRadius: isWide ? 0 : 24,
              borderBottomLeftRadius: isWide ? 24 : 0,
              border: `1px solid ${glassBorder}`,
              padding: '16px 16px max(24px, env(safe-area-inset-bottom))',
              boxSizing: 'border-box',
            }}
          >
            {/* 1) Templates Picker */}
            {panel === 'templates' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Трафареты раскладов</h2>
                  <button type="button" onClick={() => setPanel(null)} style={{ border: 0, background: 'transparent', color: cloth.muted, fontSize: 20, cursor: 'pointer' }}>×</button>
                </div>
                <p style={{ margin: '4px 0 12px', fontSize: 13, color: cloth.muted }}>
                  На столе появятся пронумерованные золотые слоты с подсказками по каждой позиции - карты сами магнитятся в контур.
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
                          background: active ? 'rgba(247,201,72,0.14)' : glassBg,
                          color: cloth.text,
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                          <strong style={{ fontSize: 14.5 }}>{tpl.title}</strong>
                          <span
                            style={{
                              fontSize: 11,
                              fontWeight: 700,
                              padding: '2px 8px',
                              borderRadius: 999,
                              background: locked ? 'rgba(247,201,72,0.2)' : glassBg,
                              color: locked ? cloth.accent : cloth.muted,
                            }}
                          >
                            {locked ? 'Premium' : tpl.difficulty}
                          </span>
                        </div>
                        <div style={{ fontSize: 12.5, color: cloth.muted, marginTop: 3 }}>{tpl.subtitle}</div>
                        <div style={{ fontSize: 12, color: cloth.text, opacity: 0.85, marginTop: 6, lineHeight: 1.4 }}>
                          {tpl.readingTip}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2) Mini-Guidebook (Пособие) */}
            {panel === 'guide' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Пособие таролога NEBO</h2>
                  <button type="button" onClick={() => setPanel(null)} style={{ border: 0, background: 'transparent', color: cloth.muted, fontSize: 20, cursor: 'pointer' }}>×</button>
                </div>
                <p style={{ margin: '4px 0 12px', fontSize: 13, color: cloth.muted }}>
                  Практический мини-учебник без эзотерической воды - как раскладывать и читать карты руками каждый день.
                </p>

                {activeTemplate.slots.length > 0 && (
                  <div style={{ marginBottom: 14, padding: 12, borderRadius: 16, border: `1px solid ${cloth.accent}`, background: 'rgba(247,201,72,0.1)' }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: cloth.accent }}>
                      Текущая схема: {activeTemplate.title}
                    </div>
                    <p style={{ margin: '4px 0 6px', fontSize: 12.5, lineHeight: 1.45, color: cloth.text }}>
                      {activeTemplate.whenToUse}
                    </p>
                    <p style={{ margin: 0, fontSize: 12, lineHeight: 1.4, color: cloth.muted }}>
                      Совет: {activeTemplate.readingTip}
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
                          <strong style={{ fontSize: 14.5 }}>{ch.title}</strong>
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
                            <ul style={{ margin: '8px 0 0', paddingLeft: 16, fontSize: 13, lineHeight: 1.45 }}>
                              {ch.bullets.map((b, i) => (
                                <li key={i} style={{ marginBottom: 4 }}>{b}</li>
                              ))}
                            </ul>
                            <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 12, background: 'rgba(247,201,72,0.12)', fontSize: 12.5, lineHeight: 1.4, color: cloth.accent }}>
                              {ch.proTip}
                            </div>
                          </>
                        ) : (
                          <div style={{ marginTop: 8, fontSize: 12.5, color: cloth.muted }}>
                            Открой NEBO Premium, чтобы получить доступ ко всем главам пособия и 6 профи-трафаретам раскладов.
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3) Style & Pro Settings */}
            {panel === 'style' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Настройки стола</h2>
                  <button type="button" onClick={() => setPanel(null)} style={{ border: 0, background: 'transparent', color: cloth.muted, fontSize: 20, cursor: 'pointer' }}>×</button>
                </div>

                <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: 14, background: glassBg }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>Перевёрнутые карты</div>
                      <div style={{ fontSize: 12, color: cloth.muted }}>При смене колода заново тасуется и запечатывается SHA-256</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={allowReversed}
                      onChange={(e) => {
                        const next = e.target.checked;
                        setAllowReversed(next);
                        handleShuffle(next);
                      }}
                    />
                  </label>

                  <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: 14, background: glassBg }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>Тактильный отклик (Taptic / Haptic)</div>
                      <div style={{ fontSize: 12, color: cloth.muted }}>Микровибрация при тасовке, магните и перевороте</div>
                    </div>
                    <input type="checkbox" checked={hapticOn} onChange={(e) => setHapticOn(e.target.checked)} />
                  </label>

                  <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: 14, background: glassBg }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>Тихий шелест карт</div>
                      <div style={{ fontSize: 12, color: cloth.muted }}>Мягкий звук бумаги при перетаскивании и перевороте</div>
                    </div>
                    <input type="checkbox" checked={soundOn} onChange={(e) => setSoundOn(e.target.checked)} />
                  </label>

                  <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: 14, background: glassBg }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>Чистый стол (режим для клиента / фото)</div>
                      <div style={{ fontSize: 12, color: cloth.muted }}>Скрывает строку вопроса и подписи под картами</div>
                    </div>
                    <input type="checkbox" checked={cleanMode} onChange={(e) => setCleanMode(e.target.checked)} />
                  </label>

                  <div style={{ marginTop: 6 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8, color: cloth.muted }}>Сукно стола</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
                      {TAROT_CLOTH_THEMES.map((th) => {
                        const locked = th.premium && !isPremium;
                        const active = th.id === clothId;
                        return (
                          <button
                            key={th.id}
                            type="button"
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
                              alignItems: 'center',
                              gap: 8,
                              padding: '9px 10px',
                              borderRadius: 14,
                              border: `1.5px solid ${active ? cloth.accent : glassBorder}`,
                              background: glassBg,
                              color: cloth.text,
                              cursor: 'pointer',
                              font: 'inherit',
                              fontSize: 12.5,
                              fontWeight: 600,
                            }}
                          >
                            <span style={{ width: 22, height: 22, borderRadius: '50%', background: th.swatch, border: '1px solid rgba(255,255,255,0.35)', flex: 'none' }} />
                            <span style={{ flex: 1, textAlign: 'left' }}>{th.name}</span>
                            {locked && <span style={{ fontSize: 10, color: cloth.accent }}>PRO</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div style={{ marginTop: 6 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8, color: cloth.muted }}>Рубашка колоды</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
                      {TAROT_BACK_THEMES.map((bk) => {
                        const locked = bk.premium && !isPremium;
                        const active = bk.id === backId;
                        return (
                          <button
                            key={bk.id}
                            type="button"
                            onClick={() => {
                              if (locked) {
                                onOpenPremium();
                                return;
                              }
                              tarotFeedback('tap', sensory);
                              setBackId(bk.id);
                            }}
                            style={{
                              padding: '10px 8px',
                              borderRadius: 14,
                              border: `1.5px solid ${active ? cloth.accent : glassBorder}`,
                              background: glassBg,
                              color: cloth.text,
                              cursor: 'pointer',
                              font: 'inherit',
                              fontSize: 12,
                              fontWeight: 600,
                            }}
                          >
                            <div>{bk.name}</div>
                            {locked && <div style={{ fontSize: 10, color: cloth.accent, marginTop: 2 }}>Premium</div>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 4) Cut Deck Modal */}
            {panel === 'cut' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Срезать колоду</h2>
                  <button type="button" onClick={() => setPanel(null)} style={{ border: 0, background: 'transparent', color: cloth.muted, fontSize: 20, cursor: 'pointer' }}>×</button>
                </div>
                <p style={{ margin: '6px 0 14px', fontSize: 13, lineHeight: 1.45, color: cloth.muted }}>
                  Выбери точку срезки: верхние {cutDraft} карт переложатся вниз стопки, как в живых руках. Исходная SHA-256 печать при этом полностью сохраняется.
                </p>
                <input
                  type="range"
                  min={1}
                  max={77}
                  value={cutDraft}
                  onChange={(e) => {
                    setCutDraft(Number(e.target.value));
                    tarotFeedback('tap', { haptic: hapticOn, sound: false });
                  }}
                  style={{ width: '100%' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: cloth.muted, marginTop: 4 }}>
                  <span>Карта 1</span>
                  <strong style={{ color: cloth.accent }}>Срезка на {cutDraft}-й карте</strong>
                  <span>Карта 77</span>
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
                  Срезать колоду
                </button>
              </div>
            )}

            {/* 5) Pro Analysis: Quintessence, Suits, Insights & AI Reading */}
            {panel === 'analysis' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Разбор стола</h2>
                  <button type="button" onClick={() => setPanel(null)} style={{ border: 0, background: 'transparent', color: cloth.muted, fontSize: 20, cursor: 'pointer' }}>×</button>
                </div>

                {analysis.openedCount === 0 ? (
                  <p style={{ marginTop: 10, fontSize: 13.5, color: cloth.muted }}>
                    Выложи карты на стол и переверни их тапом - здесь сразу появятся Квинтэссенция, баланс стихий и кнопка разбора от Астролога-Таролога NEBO.
                  </p>
                ) : (
                  <>
                    {/* Quintessence card */}
                    {analysis.quint && (
                      <div style={{ marginTop: 12, display: 'flex', gap: 12, padding: 12, borderRadius: 16, border: `1px solid ${cloth.accent}`, background: 'rgba(247,201,72,0.1)' }}>
                        <img
                          src={getCardFaceUrl(analysis.quint)}
                          alt={analysis.quint.name}
                          style={{ width: 52, height: 80, borderRadius: 8, objectFit: 'cover', flex: 'none' }}
                        />
                        <div>
                          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: cloth.accent }}>
                            Квинтэссенция расклада (сумма {analysis.quintSum})
                          </div>
                          <strong style={{ display: 'block', fontSize: 15.5, marginTop: 2 }}>
                            {analysis.quint.roman ? `${analysis.quint.roman} · ` : ''}{analysis.quint.name}
                          </strong>
                          <div style={{ fontSize: 12.5, color: cloth.muted, marginTop: 3, lineHeight: 1.4 }}>
                            {analysis.quint.advice}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Suit & Element Balance Grid */}
                    <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 6 }}>
                      {[
                        ['Старшие', analysis.suits.major],
                        ['Жезлы', analysis.suits.wands],
                        ['Кубки', analysis.suits.cups],
                        ['Мечи', analysis.suits.swords],
                        ['Пентакли', analysis.suits.pentacles],
                      ].map(([label, val]) => (
                        <div key={String(label)} style={{ padding: '8px 4px', borderRadius: 12, background: glassBg, textAlign: 'center' }}>
                          <div style={{ fontSize: 16, fontWeight: 800, color: Number(val) > 0 ? cloth.accent : cloth.muted }}>{val}</div>
                          <div style={{ fontSize: 10.5, color: cloth.muted, marginTop: 2 }}>{label}</div>
                        </div>
                      ))}
                    </div>

                    {/* Automatic Pro Insights (0 tokens) */}
                    {analysis.insights.length > 0 && (
                      <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {analysis.insights.map((ins, idx) => (
                          <div key={idx} style={{ padding: '9px 11px', borderRadius: 12, background: glassBg, fontSize: 12.5, lineHeight: 1.45 }}>
                            {ins}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* AI Astrologer-Tarologist Button */}
                    <button
                      type="button"
                      onClick={() => void handleAiInterpret()}
                      disabled={aiReading?.loading}
                      style={{
                        width: '100%',
                        height: 48,
                        marginTop: 14,
                        border: 0,
                        borderRadius: 24,
                        background: 'linear-gradient(135deg, #FFE699 0%, #F7C948 55%, #EAB32E 100%)',
                        color: '#2B1D05',
                        font: 'inherit',
                        fontSize: 14.5,
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      {aiReading?.loading ? 'Астролог-Таролог читает стол...' : 'Разобрать этот стол с AI-тарологом NEBO'}
                    </button>

                    {aiReading && !aiReading.loading && (
                      <div style={{ marginTop: 12, padding: 12, borderRadius: 16, border: `1px solid ${glassBorder}`, background: glassBg }}>
                        {aiReading.error ? (
                          <div style={{ fontSize: 13, color: '#FCA5A5' }}>{aiReading.error}</div>
                        ) : (
                          <>
                            <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: cloth.accent }}>
                              Толкование Астролога-Таролога NEBO
                            </div>
                            <p style={{ margin: '6px 0 0', fontSize: 13.5, lineHeight: 1.5 }}>{aiReading.meaning}</p>
                            <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
                              {aiReading.items.map((txt, idx) => (
                                <div key={idx} style={{ fontSize: 12.5, lineHeight: 1.45 }}>
                                  <strong style={{ color: cloth.accent }}>{aiReading.cardNames[idx] || `Карта ${idx + 1}`}: </strong>
                                  <span>{txt}</span>
                                </div>
                              ))}
                            </div>
                            <div style={{ marginTop: 10, padding: '9px 11px', borderRadius: 12, background: 'rgba(139,245,190,0.14)', fontSize: 13, lineHeight: 1.45 }}>
                              <strong>Совет: </strong>{aiReading.advice}
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* 6) Provably Fair SHA-256 Full 78-Card Verification */}
            {panel === 'proof' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Криптопроверка SHA-256 · 78 карт</h2>
                  <button type="button" onClick={() => setPanel(null)} style={{ border: 0, background: 'transparent', color: cloth.muted, fontSize: 20, cursor: 'pointer' }}>×</button>
                </div>
                <p style={{ margin: '6px 0 10px', fontSize: 13, lineHeight: 1.45, color: cloth.muted }}>
                  Порядок всех 78 карт и их ориентация запечатаны хэшем SHA-256 до того, как ты коснулся стола.
                  {deck.cutIndex > 0 ? ` Выполнена честная срезка на ${deck.cutIndex}-й карте.` : ''}
                </p>

                <div style={{ padding: 10, borderRadius: 12, background: glassBg, fontFamily: 'monospace', fontSize: 11.5, wordBreak: 'break-all', color: cloth.accent }}>
                  {deck.hash}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                  <button
                    type="button"
                    onClick={() => void copyText(deck.hash, 'SHA-256 хэш скопирован')}
                    style={{ height: 34, padding: '0 12px', borderRadius: 17, border: `1px solid ${glassBorder}`, background: glassBg, color: cloth.text, font: 'inherit', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                  >
                    Копировать хэш
                  </button>
                  <button
                    type="button"
                    onClick={() => void copyText(deck.payload, 'Полная строка 78 карт скопирована')}
                    style={{ height: 34, padding: '0 12px', borderRadius: 17, border: `1px solid ${glassBorder}`, background: glassBg, color: cloth.text, font: 'inherit', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                  >
                    Копировать данные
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
                    Проверить независимо ↗
                  </a>
                </div>

                <div style={{ marginTop: 12, fontSize: 12, fontWeight: 700, color: cloth.muted }}>
                  Вытянутые карты в текущей запечатанной колоде ({cards.length}):
                </div>
                <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {cards.length === 0 ? (
                    <span style={{ fontSize: 12.5, color: cloth.muted }}>Пока на столе 0 карт - хэш уже зафиксирован заранее.</span>
                  ) : (
                    cards.map((c) => (
                      <span key={c.uid} style={{ padding: '4px 8px', borderRadius: 10, background: glassBg, fontSize: 11.5 }}>
                        #{c.sealedIndex} {c.faceUp ? c.card.name : 'Закрытая карта'}
                      </span>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* 7) Tarot Table Journal (Дневник с «что сбылось») */}
            {panel === 'journal' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Дневник стола</h2>
                  <button type="button" onClick={() => setPanel(null)} style={{ border: 0, background: 'transparent', color: cloth.muted, fontSize: 20, cursor: 'pointer' }}>×</button>
                </div>
                <p style={{ margin: '4px 0 12px', fontSize: 13, color: cloth.muted }}>
                  Сохраняй свои расклады и дописывай потом, как карты проигрались в жизни.
                </p>

                {journal.length === 0 ? (
                  <div style={{ padding: 14, borderRadius: 14, background: glassBg, fontSize: 13, color: cloth.muted }}>
                    Пока сохранённых раскладов нет. Нажми «Сохранить» внизу стола после расклада.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {journal.map((entry) => (
                      <div key={entry.id} style={{ padding: 12, borderRadius: 16, border: `1px solid ${glassBorder}`, background: glassBg }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                          <strong style={{ fontSize: 14 }}>{entry.question}</strong>
                          <span style={{ fontSize: 11, color: cloth.muted, flex: 'none' }}>{entry.dateLabel}</span>
                        </div>
                        <div style={{ fontSize: 12, color: cloth.accent, marginTop: 2 }}>
                          {entry.templateTitle} · {entry.cards.length} карт · {entry.shortHash}
                        </div>
                        <div style={{ fontSize: 12, color: cloth.muted, marginTop: 4 }}>
                          {entry.cards.map((c) => `${c.name}${c.reversed ? ' (перев.)' : ''}`).join(', ')}
                        </div>
                        <textarea
                          value={entry.note}
                          onChange={(e) => setJournal(updateTarotJournalNote(entry.id, e.target.value))}
                          placeholder="Мой вывод / что сбылось..."
                          rows={2}
                          style={{
                            width: '100%',
                            boxSizing: 'border-box',
                            marginTop: 8,
                            padding: '7px 10px',
                            borderRadius: 10,
                            border: `1px solid ${glassBorder}`,
                            background: isLightCloth ? 'rgba(255,255,255,0.65)' : 'rgba(6,10,24,0.55)',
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
                            style={{ height: 30, padding: '0 10px', borderRadius: 15, border: `1px solid ${cloth.accent}`, background: 'rgba(247,201,72,0.16)', color: cloth.accent, font: 'inherit', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                          >
                            Выложить снова
                          </button>
                          <button
                            type="button"
                            onClick={() => setJournal(deleteTarotJournalEntry(entry.id))}
                            style={{ height: 30, padding: '0 10px', borderRadius: 15, border: 0, background: 'transparent', color: cloth.muted, font: 'inherit', fontSize: 12, cursor: 'pointer', marginLeft: 'auto' }}
                          >
                            Удалить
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
            bottom: 104,
            transform: 'translateX(-50%)',
            zIndex: 90,
            padding: '8px 14px',
            borderRadius: 999,
            background: 'rgba(11, 14, 34, 0.92)',
            border: `1px solid ${cloth.accent}`,
            color: '#FFFFFF',
            fontSize: 12.5,
            fontWeight: 700,
            whiteSpace: 'nowrap',
            animation: 'nbToastIn .18s ease-out both',
            pointerEvents: 'none',
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
