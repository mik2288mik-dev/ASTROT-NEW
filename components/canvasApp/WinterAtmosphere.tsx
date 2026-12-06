/**
 * Seasonal winter mode helper for NEBO:
 * Default ON during December and January (toggleable anytime in Profile -> Appearance).
 * Visual winter decoration lives cleanly on the floating bottom navigation bar
 * (snowdrift + micro Christmas tree + micro snowman via .nb-winter-on in CanvasApp.tsx).
 */

export function isWinterSeason(now: Date = new Date()): boolean {
  const m = now.getMonth(); // 0 = Jan, 11 = Dec
  return m === 11 || m === 0;
}

export default function WinterAtmosphere({ active: _active }: { active: boolean }) {
  return null;
}
