import type { UserProfile } from '../../types';

const RETURN_KEY = 'nebo.canvas.purchase-return';
const AUTH_START_KEY = 'nebo.canvas.account-login-start';
const WELCOME_KEY = 'nebo.canvas.account-welcome';
const LIFETIME_MS = 30 * 60_000;

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
// Only view state can survive authentication. Nothing here can start checkout.
const POPUPS = ['buyNatal', 'buySeason', 'buyYear', 'buyPair', 'buyPerson', 'buyOther', 'buySpread', 'packs', 'poster', 'tips', 'redeem'] as const;
const OPTIONS = {
  plan: ['month', 'quarter', 'year'],
  packSel: ['u7', 'u30', 'p3', 'p10'],
  giftPlan: ['m', 'q', 'y'],
  giftHow: ['link', 'code'],
  posterTheme: ['light', 'night', 'gold', 'graphite'],
  tipSel: ['t1', 't3', 't5'],
} as const;

export function purchaseReturnState(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>;
  if (raw.screen === 'purchases') return {screen:'purchases', popup:null};
  if (raw.screen !== 'shop' && raw.screen !== 'plus' && raw.screen !== 'gift') return null;
  const screen = raw.screen;
  const popups: readonly string[] = POPUPS;
  const popup = screen === 'shop' && typeof raw.popup === 'string' && popups.includes(raw.popup) ? raw.popup : null;
  const next: Record<string, unknown> = { screen, popup };
  for (const [key, values] of Object.entries(OPTIONS)) {
    if ((values as readonly unknown[]).includes(raw[key])) next[key] = raw[key];
  }
  return next;
}

function read(storage: StorageLike | undefined, key: string): string | null {
  try { return storage?.getItem(key) ?? null; } catch { return null; }
}
function write(storage: StorageLike | undefined, key: string, value: string | null): void {
  try {
    if (value === null) storage?.removeItem(key);
    else storage?.setItem(key, value);
  } catch { /* embedded browsers can disable storage */ }
}
function freshStart(value: unknown, now: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value <= now && now - value <= LIFETIME_MS;
}

export function createCanvasAccessJourney(session?: StorageLike, local?: StorageLike) {
  return {
    savePurchase(value: unknown, now = Date.now()) {
      const current = purchaseReturnState(value);
      write(session, RETURN_KEY, current ? JSON.stringify({ at: now, current }) : null);
    },
    clearPurchase() { write(session, RETURN_KEY, null); },
    takePurchase(profile: UserProfile | null, now = Date.now()) {
      if (!profile?.id || profile.isGuest) return null;
      const raw = read(session, RETURN_KEY);
      write(session, RETURN_KEY, null);
      try {
        const saved = JSON.parse(raw ?? 'null');
        return freshStart(saved?.at, now) ? purchaseReturnState(saved.current) : null;
      } catch { return null; }
    },
    beginSignIn(now = Date.now()) { write(session, AUTH_START_KEY, String(now)); },
    clearSignIn() { write(session, AUTH_START_KEY, null); },
    signInStart(now = Date.now()): number | null {
      const raw = read(session, AUTH_START_KEY);
      const start = raw === null ? null : Number(raw);
      return freshStart(start, now) ? start : null;
    },
    confirmNewAccount(profile: UserProfile) {
      if (profile.id && !profile.isGuest) write(session, WELCOME_KEY, String(profile.id));
    },
    hasWelcome(profile: UserProfile | null): boolean {
      if (!profile?.id || profile.isGuest) return false;
      const id = String(profile.id);
      return read(session, WELCOME_KEY) === id && read(local, WELCOME_KEY + '.' + id) !== 'seen';
    },
    markWelcomeShown(profile: UserProfile) {
      if (!profile.id || profile.isGuest) return;
      const id = String(profile.id);
      write(local, WELCOME_KEY + '.' + id, 'seen');
      if (read(session, WELCOME_KEY) === id) write(session, WELCOME_KEY, null);
    },
  };
}

/** The account must have been created while this interactive sign-in was in flight. */
export function createdDuringSignIn(createdAt: unknown, startedAt: number, now = Date.now()): boolean {
  const created = typeof createdAt === 'string' ? Date.parse(createdAt) : NaN;
  return Number.isFinite(created) && created >= startedAt && created <= now + 2000;
}
