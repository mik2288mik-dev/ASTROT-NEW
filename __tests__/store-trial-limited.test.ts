import { canAccessFeature, hasActivePremium, hasFullPremium, isStoreTrial } from '../lib/accessMatrix';

const future = new Date(Date.now() + 3 * 86_400_000).toISOString();
const chart = { primaryChartId: 7 } as never;
const introOrTrial = { entitlementState: 'store_trial', entitlementEndsAt: future } as never;
const paid = { entitlementState: 'paid', entitlementEndsAt: future } as never;

describe('active Premium has no hidden trial locks', () => {
  it('opens all Premium features for any active subscription state including intro/trial', () => {
    expect(isStoreTrial(introOrTrial)).toBe(true);
    expect(hasActivePremium(introOrTrial)).toBe(true);
    expect(hasFullPremium(introOrTrial)).toBe(true);
    expect(hasFullPremium(paid)).toBe(true);
    expect(canAccessFeature('personal_weekly', introOrTrial, chart).allowed).toBe(true);
    expect(canAccessFeature('natal_deep', introOrTrial, chart).allowed).toBe(true);
    expect(canAccessFeature('synastry_by_charts', introOrTrial, chart).allowed).toBe(true);
    expect(canAccessFeature('matrix_full', introOrTrial, chart).allowed).toBe(true);
    expect(canAccessFeature('natal_deep', paid, chart).allowed).toBe(true);
  });
});
