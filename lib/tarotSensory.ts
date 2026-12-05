/**
 * Tactile feedback (Taptic / Haptics) + lightweight Web Audio card rustle synthesizer.
 * Zero external audio assets (0 KB APK bloat), works across Android WebView, iOS Safari, iPad and desktop.
 */

export type TarotSensoryEvent = 'pick' | 'drop' | 'snap' | 'flip' | 'shuffle' | 'cut' | 'tap';

type CapacitorHapticsPlugin = {
  impact?: (opts: { style: 'LIGHT' | 'MEDIUM' | 'HEAVY' }) => Promise<void> | void;
  selectionChanged?: () => Promise<void> | void;
};

type WindowWithCap = Window & {
  Capacitor?: {
    Plugins?: {
      Haptics?: CapacitorHapticsPlugin;
    };
  };
  webkitAudioContext?: typeof AudioContext;
};

const VIBRATE_PATTERNS: Record<TarotSensoryEvent, number | number[]> = {
  tap: 6,
  pick: 9,
  drop: 10,
  snap: [10, 22, 14],
  flip: [12, 18, 8],
  cut: [14, 20, 18],
  shuffle: [7, 26, 7, 26, 9, 26, 8],
};

export function triggerTarotHaptic(event: TarotSensoryEvent, enabled = true): void {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const capHaptics = (window as WindowWithCap).Capacitor?.Plugins?.Haptics;
    if (capHaptics) {
      if (event === 'tap' || event === 'pick') {
        void capHaptics.selectionChanged?.();
      } else if (event === 'snap' || event === 'flip' || event === 'cut') {
        void capHaptics.impact?.({ style: 'MEDIUM' });
      } else {
        void capHaptics.impact?.({ style: 'LIGHT' });
      }
      return;
    }
  } catch { /* fallback to navigator.vibrate */ }

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(VIBRATE_PATTERNS[event]);
    }
  } catch { /* ignore unsupported vibrate */ }
}

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (sharedAudioCtx) {
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume().catch(() => undefined);
    }
    return sharedAudioCtx;
  }
  const Ctor = window.AudioContext || (window as WindowWithCap).webkitAudioContext;
  if (!Ctor) return null;
  try {
    sharedAudioCtx = new Ctor();
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function playFilteredBurst(ctx: AudioContext, startOffset: number, duration: number, freq: number, gainPeak: number): void {
  const sampleCount = Math.max(256, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < sampleCount; i += 1) {
    const white = Math.random() * 2 - 1;
    // Soft pink-ish filter so it sounds like linen cardstock rather than harsh static
    last = 0.72 * last + 0.28 * white;
    data[i] = last;
  }

  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
  filter.Q.setValueAtTime(1.4, ctx.currentTime + startOffset);

  const gain = ctx.createGain();
  const t0 = ctx.currentTime + startOffset;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + Math.min(0.014, duration * 0.28));
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  src.start(t0);
  src.stop(t0 + duration + 0.01);
}

export function playTarotSound(event: TarotSensoryEvent, enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    if (event === 'pick') {
      playFilteredBurst(ctx, 0, 0.055, 1650, 0.09);
    } else if (event === 'drop') {
      playFilteredBurst(ctx, 0, 0.06, 850, 0.11);
    } else if (event === 'snap') {
      playFilteredBurst(ctx, 0, 0.045, 1200, 0.1);
      playFilteredBurst(ctx, 0.032, 0.055, 1800, 0.08);
    } else if (event === 'flip') {
      playFilteredBurst(ctx, 0, 0.095, 2100, 0.12);
    } else if (event === 'cut') {
      playFilteredBurst(ctx, 0, 0.075, 1300, 0.11);
      playFilteredBurst(ctx, 0.09, 0.08, 920, 0.12);
    } else if (event === 'shuffle') {
      for (let i = 0; i < 6; i += 1) {
        playFilteredBurst(ctx, i * 0.048, 0.055, 1450 + i * 110, 0.085);
      }
    } else if (event === 'tap') {
      playFilteredBurst(ctx, 0, 0.03, 1900, 0.05);
    }
  } catch { /* ignore audio errors */ }
}

export function tarotFeedback(event: TarotSensoryEvent, opts: { haptic: boolean; sound: boolean }): void {
  triggerTarotHaptic(event, opts.haptic);
  playTarotSound(event, opts.sound);
}
