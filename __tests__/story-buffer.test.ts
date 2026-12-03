const rows: Array<Record<string, unknown>> = [];
jest.mock('../lib/db', () => ({
  getPool: () => ({
    query: async (sql: string, params: unknown[] = []) => {
      if (sql.includes('CREATE TABLE')) return { rows: [] };
      // Admin-managed scripts and plans: none in this test, so the built-in series is used.
      if (sql.includes('FROM story_series_config') || sql.includes('FROM story_episode_plans')) return { rows: [] };
      if (sql.startsWith('SELECT * FROM story_episodes')) {
        return { rows: rows.filter((row) => row.series_id === params[0]).sort((a, b) => Number(a.number) - Number(b.number)) };
      }
      if (sql.includes('INSERT INTO story_episodes')) {
        const [series_id, number, release_date, title, body, summary, facts, hook, status, issues, , scenes] = params as string[];
        rows.push({ series_id, number, release_date, title, body, summary, facts: JSON.parse(facts), hook, status, issues: JSON.parse(issues), scenes: JSON.parse(scenes), updated_at: new Date() });
        return { rows: [], rowCount: 1 };
      }
      throw new Error(`unexpected sql ${sql}`);
    },
  }),
}));
jest.mock('../lib/openaiResponses', () => ({ createLunaStructuredResponse: jest.fn(), OPENAI_LUNA_MODEL: 'test-model' }));
import { ensureEpisodeBuffer, releasedNumbers } from '../lib/stories/repository';
import type { PreviousEpisode, WrittenEpisode } from '../lib/stories/episodeWriter';

const body = 'Савва Громов чинил фильтр, а Ирина Вольская смотрела на кольца Сатурна и думала о сигнале. '.repeat(60);

const episodeWriter = async (_series: unknown, number: number, _previous: PreviousEpisode[]): Promise<WrittenEpisode> => {
  const hook = `В конце серии ${number} Ёж сказал, что сигнал повторился.`;
  return { title: `Серия про сигнал ${number}`, text: `${body}\n\n${hook}`, summary: `Итог серии ${number}.`, facts: [`факт ${number}`], hook, charactersUsed: ['Савва', 'Ирина'], newCharacters: [], sceneCues: [{ assetId: 'polyn-repair', anchor: 'Савва Громов чинил фильтр', side: 'right' }] };
};

describe('story buffer', () => {
  beforeEach(() => { rows.length = 0; });

  it('writes in story order and releases on four-day Moscow calendar slots', async () => {
    const seen: number[] = [];
    const writer = (series: unknown, number: number, previous: PreviousEpisode[]) => {
      seen.push(previous.length);
      return episodeWriter(series, number, previous);
    };
    expect(await ensureEpisodeBuffer('polyn-station', { today: '2026-10-03', writer })).toBe(3);
    expect(seen).toEqual([0, 1, 2]);
    expect(rows.map((row) => row.release_date)).toEqual(['2026-10-03', '2026-10-07', '2026-10-11']);
    expect(rows.every((row) => row.status === 'ready')).toBe(true);
    expect(rows.every((row) => (row.scenes as unknown[]).length === 1)).toBe(true);
    expect(await releasedNumbers('polyn-station', '2026-10-06')).toEqual([1]);
    expect(await releasedNumbers('polyn-station', '2026-10-07')).toEqual([1, 2]);

    expect(await ensureEpisodeBuffer('polyn-station', { today: '2026-10-04', writer })).toBe(0);
    expect(await ensureEpisodeBuffer('polyn-station', { today: '2026-10-05', writer })).toBe(0);
    expect(await ensureEpisodeBuffer('polyn-station', { today: '2026-10-06', writer })).toBe(1);
    expect(rows[rows.length - 1].release_date).toBe('2026-10-15');
  });

  it('keeps already stored daily rows and waits four days from the last one', async () => {
    const writer = jest.fn(episodeWriter);
    await ensureEpisodeBuffer('polyn-station', { today: '2026-10-30', writer, maxNew: 2 });
    rows[1].release_date = '2026-10-31';
    await ensureEpisodeBuffer('polyn-station', { today: '2026-11-02', writer });
    expect(rows.map((row) => row.release_date)).toEqual(['2026-10-30', '2026-10-31', '2026-11-04', '2026-11-08']);
  });

  it('starts on today after a long outage, without adding missed past releases', async () => {
    const writer = jest.fn(episodeWriter);
    await ensureEpisodeBuffer('polyn-station', { today: '2026-10-03', writer, maxNew: 1 });
    await ensureEpisodeBuffer('polyn-station', { today: '2026-12-30', writer });
    expect(rows.map((row) => row.release_date)).toEqual(['2026-10-03', '2026-12-30', '2027-01-03', '2027-01-07']);
  });

  it('keeps the existing scheduled day when an editor rewrites a legacy episode', async () => {
    const writer = jest.fn(episodeWriter);
    await ensureEpisodeBuffer('polyn-station', { today: '2026-10-03', writer, maxNew: 1 });
    expect(await ensureEpisodeBuffer('polyn-station', {
      today: '2026-10-03', writer, maxNew: 1, replacementSlot: { number: 2, releaseDate: '2026-10-04' },
    })).toBe(1);
    expect(rows.map((row) => row.release_date)).toEqual(['2026-10-03', '2026-10-04']);
  });
});
