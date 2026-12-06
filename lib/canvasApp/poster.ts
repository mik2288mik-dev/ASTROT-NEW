import type { NatalChartDataV2 } from '../natalChartV2Types';
import { SIGN_NOMINATIVE_RU } from '../natalMoments';

export type PosterStyle = 'light' | 'night' | 'gold' | 'graphite';

export const POSTER_STYLES: ReadonlyArray<{ id: PosterStyle; label: string }> = [
  { id: 'light', label: 'Светлый' },
  { id: 'night', label: 'Ночь' },
  { id: 'gold', label: 'Золото' },
  { id: 'graphite', label: 'Графит' },
];

type PosterPalette = {
  bgTop: string;
  bgBottom: string;
  ink: string;
  subInk: string;
  houseLine: string;
  planet: string;
  border: string;
  star?: string;
  watermark: string;
};

const PALETTES: Record<PosterStyle, PosterPalette> = {
  light: {
    bgTop: '#FBFAF6',
    bgBottom: '#F4F1E8',
    ink: '#14162A',
    subInk: 'rgba(20,22,42,.72)',
    houseLine: 'rgba(20,22,42,.38)',
    planet: '#4527D6',
    border: 'rgba(20,22,42,.18)',
    watermark: 'rgba(20,22,42,.14)',
  },
  night: {
    bgTop: '#131C46',
    bgBottom: '#070B1E',
    ink: '#EEF2FF',
    subInk: 'rgba(224,232,255,.76)',
    houseLine: 'rgba(186,204,255,.32)',
    planet: '#FFD76A',
    border: 'rgba(255,215,106,.28)',
    star: '#FFFFFF',
    watermark: 'rgba(255,255,255,.15)',
  },
  gold: {
    bgTop: '#1E1813',
    bgBottom: '#110E0B',
    ink: '#E7C57D',
    subInk: 'rgba(244,230,200,.78)',
    houseLine: 'rgba(231,197,125,.32)',
    planet: '#FFF0C2',
    border: 'rgba(231,197,125,.42)',
    star: '#FFE9B3',
    watermark: 'rgba(231,197,125,.16)',
  },
  graphite: {
    bgTop: '#212531',
    bgBottom: '#13161E',
    ink: '#E6EAF3',
    subInk: 'rgba(206,214,230,.72)',
    houseLine: 'rgba(180,192,216,.28)',
    planet: '#8FA8FF',
    border: 'rgba(230,234,243,.22)',
    star: '#CFE0FF',
    watermark: 'rgba(255,255,255,.14)',
  },
};

const GLYPHS = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
const BODIES: ReadonlyArray<[string, string]> = [
  ['sun', '☉'], ['moon', '☽'], ['mercury', '☿'], ['venus', '♀'], ['mars', '♂'], ['jupiter', '♃'], ['saturn', '♄'], ['uranus', '♅'], ['neptune', '♆'], ['pluto', '♇'],
];

/** The poster is drawn from the person's real chart: positions, name, date and place. */
export function drawPoster(
  chart: NatalChartDataV2,
  lines: { name: string; birth: string },
  width: number,
  sample: boolean,
  style: PosterStyle = 'light',
): HTMLCanvasElement {
  const height = Math.round(width * 1.414);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext('2d');
  if (!g) throw new Error('POSTER_CANVAS_UNAVAILABLE');
  const u = width / 1000;
  const pal = PALETTES[style] || PALETTES.light;

  const grad = g.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, pal.bgTop);
  grad.addColorStop(1, pal.bgBottom);
  g.fillStyle = grad;
  g.fillRect(0, 0, width, height);

  if (pal.star) {
    g.save();
    for (let i = 0; i < 64; i += 1) {
      const sx = ((i * 197 + 43) % 940 + 30) * u;
      const sy = ((i * 313 + 71) % 1340 + 35) * u;
      const sr = (0.9 + (i % 3) * 0.7) * u;
      g.globalAlpha = 0.22 + (i % 5) * 0.14;
      g.fillStyle = pal.star;
      g.beginPath();
      g.arc(sx, sy, sr, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }

  // Subtle architectural gallery border
  g.strokeStyle = pal.border;
  g.lineWidth = 1.6 * u;
  g.strokeRect(34 * u, 34 * u, width - 68 * u, height - 68 * u);

  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = pal.ink;
  g.font = `600 ${42 * u}px "Cormorant Garamond", Georgia, serif`;
  g.fillText('НЕБО В ДЕНЬ РОЖДЕНИЯ', width / 2, 114 * u);

  const cx = width / 2;
  const cy = 636 * u;
  const outer = 418 * u;
  const asc = chart.angles.ascendant?.longitude ?? 0;
  const at = (longitude: number, radius: number): [number, number] => {
    const angle = ((180 + asc - longitude) * Math.PI) / 180;
    return [cx + radius * Math.cos(angle), cy - radius * Math.sin(angle)];
  };
  const ring = (radius: number, lineWidth: number) => {
    g.beginPath();
    g.arc(cx, cy, radius, 0, Math.PI * 2);
    g.lineWidth = lineWidth * u;
    g.strokeStyle = pal.ink;
    g.stroke();
  };
  ring(outer, 2.4);
  ring(outer - 62 * u, 1.2);
  ring(168 * u, 1);
  for (let index = 0; index < 12; index += 1) {
    const [x1, y1] = at(index * 30, outer);
    const [x2, y2] = at(index * 30, outer - 62 * u);
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.lineWidth = 1.2 * u;
    g.strokeStyle = pal.ink;
    g.stroke();
    const [tx, ty] = at(index * 30 + 15, outer - 31 * u);
    g.fillStyle = pal.ink;
    g.font = `${30 * u}px "Segoe UI Symbol", "Noto Sans Symbols", serif`;
    g.fillText(GLYPHS[index], tx, ty);
  }
  for (const house of chart.houses ?? []) {
    const [x1, y1] = at(house.longitude, 168 * u);
    const [x2, y2] = at(house.longitude, outer - 62 * u);
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.lineWidth = 0.8 * u;
    g.strokeStyle = pal.houseLine;
    g.stroke();
  }
  g.strokeStyle = pal.ink;
  const placed = BODIES.flatMap(([key, glyph]) => {
    const position = chart.positions[key as keyof typeof chart.positions];
    return position ? [{ glyph, longitude: position.longitude }] : [];
  }).sort((a, b) => a.longitude - b.longitude);
  let last = -99;
  let level = 0;
  for (const body of placed) {
    level = body.longitude - last < 9 ? level + 1 : 0;
    last = body.longitude;
    const [x, y] = at(body.longitude, outer - 110 * u - (level % 3) * 44 * u);
    g.font = `${34 * u}px "Segoe UI Symbol", "Noto Sans Symbols", serif`;
    g.fillStyle = pal.planet;
    g.fillText(body.glyph, x, y);
  }
  g.fillStyle = pal.ink;
  g.font = `700 ${62 * u}px "Cormorant Garamond", Georgia, serif`;
  g.fillText(lines.name, width / 2, 1148 * u);
  g.fillStyle = pal.subInk;
  g.font = `${26 * u}px Onest, "Segoe UI", sans-serif`;
  g.fillText(lines.birth, width / 2, 1212 * u);
  const sun = chart.positions.sun ? SIGN_NOMINATIVE_RU[chart.positions.sun.sign] : '';
  const moon = chart.positions.moon ? SIGN_NOMINATIVE_RU[chart.positions.moon.sign] : '';
  const ascendant = chart.angles.ascendant ? SIGN_NOMINATIVE_RU[chart.angles.ascendant.sign] : '';
  g.fillText([sun && `Солнце: ${sun}`, moon && `Луна: ${moon}`, ascendant && `Асцендент: ${ascendant}`].filter(Boolean).join('   ·   '), width / 2, 1268 * u);
  g.fillStyle = pal.ink;
  g.font = `600 ${23 * u}px Onest, "Segoe UI", sans-serif`;
  g.fillText('NEBO · Все звёзды твои', width / 2, 1344 * u);
  if (sample) {
    g.save();
    g.translate(width / 2, height / 2);
    g.rotate(-Math.PI / 6);
    g.fillStyle = pal.watermark;
    g.font = `700 ${136 * u}px Onest, "Segoe UI", sans-serif`;
    g.fillText('ОБРАЗЕЦ', 0, 0);
    g.restore();
  }
  return canvas;
}

/** Hands the finished file to the phone's share sheet, or downloads it in a browser. */
export async function savePoster(canvas: HTMLCanvasElement, fileName: string): Promise<void> {
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('POSTER_FILE_FAILED');
  const file = new File([blob], fileName, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], title: 'Постер NEBO' });
    return;
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60000);
}
