import { createCanvasAccessJourney, createdDuringSignIn, purchaseReturnState } from '../lib/canvasApp/accessJourney';
import type { UserProfile } from '../types';

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
    removeItem: (key: string) => { values.delete(key); },
  };
}

const account = { id: '431', isGuest: false } as UserProfile;
const guest = { id: '432', isGuest: true } as UserProfile;
const now = Date.parse('2026-12-17T00:00:00Z');

describe('Canvas sign-in and shop continuation', () => {
  test('restores selected Premium plan after auth, only once, without any checkout action', () => {
    const session = memoryStorage();
    const before = createCanvasAccessJourney(session);
    before.savePurchase({ screen: 'plus', plan: 'quarter', payKind: 'plus', payStage: 1 }, now);
    expect(before.takePurchase(guest, now)).toBeNull();
    const after = createCanvasAccessJourney(session);
    expect(after.takePurchase(account, now)).toEqual({ screen: 'plus', plan: 'quarter', popup: null });
    expect(after.takePurchase(account, now)).toBeNull();
  });

  test.each([
    { screen:'shop', popup:'redeem' },
    { screen:'purchases', popup:null },
    { screen:'shop', popup:'packs', packSel:'p3' },
    { screen:'gift', giftPlan:'y', giftHow:'code', popup:null },
  ])('restores $screen $popup without carrying a code or placing an order', target => {
    const session = memoryStorage();
    createCanvasAccessJourney(session).savePurchase({ ...target, code:'private', redeemCode:'private', payKind:'gift' }, now);
    const signedIn = createCanvasAccessJourney(session);
    expect(signedIn.takePurchase(account, now)).toEqual(target);
    expect(signedIn.takePurchase(account, now)).toBeNull();
  });

  test('restores only known shop product, choices and screens; expired and cancelled intents are discarded', () => {
    expect(purchaseReturnState({ screen: 'shop', popup: 'packs', packSel: 'u30', url: 'https://other.invalid' }))
      .toEqual({ screen: 'shop', popup: 'packs', packSel: 'u30' });
    expect(purchaseReturnState({ screen: 'shop', popup: 'rustore', payKind: 'tips1', plan: 'invalid' }))
      .toEqual({ screen: 'shop', popup: null });
    expect(purchaseReturnState({ screen: 'pay', popup: 'rustore' })).toBeNull();
    const j = createCanvasAccessJourney(memoryStorage());
    j.savePurchase({ screen: 'gift', giftPlan: 'y' }, now);
    expect(j.takePurchase(account, now + 31 * 60_000)).toBeNull();
    j.savePurchase({ screen: 'gift', giftPlan: 'y' }, now);
    j.clearPurchase();
    expect(j.takePurchase(account, now)).toBeNull();
  });

  test('only a new account during interactive OAuth qualifies; restored accounts and guests do not', () => {
    const session = memoryStorage();
    const local = memoryStorage();
    local.setItem('nebo.canvas.tour', '1');
    const before = createCanvasAccessJourney(session, local);
    expect(before.signInStart(now)).toBeNull();
    expect(before.hasWelcome(account)).toBe(false);
    before.beginSignIn(now);
    expect(before.signInStart(now + 1000)).toBe(now);
    expect(createdDuringSignIn(new Date(now - 1000).toISOString(), now, now + 1000)).toBe(false);
    expect(createdDuringSignIn(null, now, now + 1000)).toBe(false);
    expect(createdDuringSignIn(new Date(now + 500).toISOString(), now, now + 1000)).toBe(true);
    before.confirmNewAccount(guest);
    expect(before.hasWelcome(guest)).toBe(false);
    before.confirmNewAccount(account);
    expect(before.hasWelcome({ ...account, id: '433' })).toBe(false);
    const after = createCanvasAccessJourney(session, local);
    expect(after.hasWelcome(account)).toBe(true);
    after.markWelcomeShown(account);
    after.confirmNewAccount(account);
    expect(after.hasWelcome(account)).toBe(false);
  });
});
