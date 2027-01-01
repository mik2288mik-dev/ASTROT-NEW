import fs from 'node:fs';
import path from 'node:path';
import type { PersonalForecastPackage } from '../lib/personalForecastContract';
import { livingSquareTone } from '../lib/canvasApp/livingSquareTone';

const daily = (tone: string, briefSignature = 'calculated', observations = ['real chart observation']) => ({
  period: 'day', overview: { status: 'ready' },
  meta: { astrologerBrief: { tone, observations, briefSignature } },
}) as unknown as PersonalForecastPackage;

describe('living city cover', () => {
  it('uses explicit ready daily tones, not invented moods or legacy defaults', () => {
    expect(livingSquareTone(daily('favorable'))).toBe('favorable');
    expect(livingSquareTone(daily('demanding'))).toBe('demanding');
    expect(livingSquareTone(daily('mixed'))).toBeNull();
    expect(livingSquareTone(daily('favorable', 'direct-v1', []))).toBeNull();
    expect(livingSquareTone(daily('demanding', 'direct-prose-wire-adapter'))).toBeNull();
    expect(livingSquareTone({ ...daily('favorable'), period: 'month' })).toBeNull();
    expect(livingSquareTone(daily('unknown'))).toBeNull();
  });
  it('packages only the offline render scene, below one megabyte', () => {
    const asset = fs.readFileSync(path.join(process.cwd(), 'public/assets/living-square/index.html'), 'utf8');
    expect(Buffer.byteLength(asset)).toBeLessThan(1_000_000);
    expect(asset).toContain("connect-src 'none'");
    expect(asset).toContain('nebo-living-square-ready');
    expect(asset).not.toContain('window.openai');
    expect(asset).not.toContain('class="nreading"');
    expect(asset).not.toContain('class="focusTap"');
  });
});
