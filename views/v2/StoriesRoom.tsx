import React, { useCallback, useEffect, useState } from 'react';
import { BookOpen, ChevronRight, Gift, LoaderCircle, Lock } from 'lucide-react';
import type { UserProfile } from '../../types';
import { AppTopBar } from '../../components/lumia-ui/AppTopBar';
import { AssetSlot } from '../../components/lumia-ui/AssetSlot';
import { lumiaSelectionHaptic } from '../../lib/haptics';
import { useScreenBack } from '../../lib/useScreenBack';
import { STORY_GENRE_LABELS } from '../../lib/stories/series';
import { noteNativeStoryRead } from '../../services/nativeNotifications';
import { FREE_STORY_EPISODES, isFreeStorySeries } from '../../lib/stories/access';
import { loadEpisode, loadStories, type StoriesOverview, type StoryEpisode, type StorySeriesSummary } from '../../services/storiesService';
import { loadFeatureState, peekFeatureState, saveFeatureState } from '../../services/featureStateService';
import { VideoBackground } from '../../components/lumia-ui/VideoBackground';
import type { VideoBackgroundId } from '../../lib/videoBackgrounds';
import { StoryInlineScene } from '../../components/lumia-ui/StoryInlineScene';
import { storyParagraphs } from '../../lib/stories/scenes';
import { tr, trf } from '../../lib/i18n';

export const STORY_COVERS: Record<string, string> = {
  'quiet-lane': '/assets/stories/quiet-lane.webp',
  'stair-neighbours': '/assets/stories/stair-neighbours.webp',
  'polyn-station': '/assets/stories/polyn-station.webp',
  'family-chat': '/assets/stories/family-chat.webp',
};

const STORY_VIDEOS: Record<string, VideoBackgroundId> = {
  'quiet-lane': 'story-quiet-lane',
  'stair-neighbours': 'story-stair-neighbours',
  'polyn-station': 'story-polyn-station',
  'family-chat': 'story-family-chat',
};

type Screen = { kind: 'list' } | { kind: 'series'; seriesId: string } | { kind: 'read'; seriesId: string; number: number };
type ReadMark = { number: number; at: string };

function readingMinutes(text: string): number {
  return Math.max(1, Math.round((text.match(/\S+/gu) ?? []).length / 180));
}

type StoriesRoomProps = { profile: UserProfile; onBack: () => void; onRequestPremium?: () => void };

/** «Рассказы»: four daily series — read in a magazine layout or listen. */
export function StoriesRoom({ profile, onBack, onRequestPremium }: StoriesRoomProps) {
  const ru = profile.language !== 'en';
  const userId = String(profile.id || 'guest');
  const [overview, setOverview] = useState<StoriesOverview | null>(null);
  const [error, setError] = useState(false);
  const [screen, setScreen] = useState<Screen>({ kind: 'list' });
  const [episode, setEpisode] = useState<StoryEpisode | null>(null);
  const [episodeState, setEpisodeState] = useState<'loading' | 'locked' | 'unlock' | 'error' | null>(null);
  const [marks, setMarks] = useState<Record<string, unknown>>(() => peekFeatureState(userId, 'stories'));
  const [scenesPaused, setScenesPaused] = useState(false);
  const back = () => {
    if (screen.kind === 'read') setScreen({ kind: 'series', seriesId: screen.seriesId });
    else if (screen.kind === 'series') setScreen({ kind: 'list' });
    else onBack();
  };
  useScreenBack(screen.kind !== 'list', back);

  const refresh = useCallback(() => {
    setError(false);
    void loadStories().then(setOverview).catch(() => setError(true));
  }, []);

  useEffect(() => {
    refresh();
    void loadFeatureState(userId, 'stories').then(setMarks);
  }, [refresh, userId]);

  useEffect(() => {
    document.querySelector('.stories-room')?.closest('.lumia-main-scroll')?.scrollTo({ top: 0 });
  }, [screen]);

  const lastRead = (seriesId: string) => (marks[`read:${seriesId}`] as ReadMark | undefined)?.number ?? 0;

  const open = useCallback(async (seriesId: string, number: number, unlock = false) => {
    lumiaSelectionHaptic();
    setScreen({ kind: 'read', seriesId, number });
    setEpisode(null);
    setEpisodeState('loading');
    try {
      const loaded = await loadEpisode(seriesId, number, unlock);
      setEpisode(loaded);
      setEpisodeState(null);
      const mark: ReadMark = { number: Math.max(number, (marks[`read:${seriesId}`] as ReadMark | undefined)?.number ?? 0), at: new Date().toISOString() };
      setMarks((current) => ({ ...current, [`read:${seriesId}`]: mark }));
      void saveFeatureState(userId, 'stories', `read:${seriesId}`, mark);
      noteNativeStoryRead(userId, seriesId, mark.number);
      if (unlock) refresh();
    } catch (cause) {
      const code = (cause as { code?: string }).code;
      setEpisodeState(code === 'EPISODE_FREE_UNLOCK_AVAILABLE' ? 'unlock' : code === 'EPISODE_LOCKED' ? 'locked' : 'error');
    }
  }, [marks, refresh, userId]);

  const seriesOf = (id: string): StorySeriesSummary | null => overview?.series.find((item) => item.id === id) ?? null;

  if (screen.kind === 'read') {
    const series = seriesOf(screen.seriesId);
    return (
      <div className="fresh-page stories-room stories-room--read">
        <AppTopBar title={series?.title ?? (ru ? 'Рассказы' : tr('Stories'))} onBack={back} />
        {episodeState === 'loading' ? <p className="stories-status" role="status"><LoaderCircle className="audio-mini-player-spinner" size={18} aria-hidden="true" />{ru ? 'Открываем серию…' : tr('Opening the episode…')}</p> : null}
        {episodeState === 'error' ? (
          <div className="stories-status">
            <p>{ru ? 'Серия не загрузилась. Проверь соединение.' : tr('The episode did not load. Check the connection.')}</p>
            <button type="button" className="stories-primary" onClick={() => { void open(screen.seriesId, screen.number); }}>{ru ? 'Повторить' : tr('Retry')}</button>
          </div>
        ) : null}
        {episodeState === 'unlock' ? (
          <div className="stories-gate">
            <Gift size={22} aria-hidden="true" />
            <h2>{ru ? 'Серия дня, бесплатно' : tr('Today’s free episode')}</h2>
            <p>{ru ? 'Одну серию этого сериала в день можно открыть бесплатно. С NEBO Plus, все серии сразу.' : tr('One episode of this series a day opens for free. With NEBO Plus, every episode at once.')}</p>
            <button type="button" className="stories-primary" onClick={() => { void open(screen.seriesId, screen.number, true); }}>{ru ? 'Открыть бесплатно' : tr('Open for free')}</button>
            {onRequestPremium ? <button type="button" className="stories-secondary" onClick={onRequestPremium}>{ru ? 'Все серии в NEBO Plus' : tr('All episodes in NEBO Plus')}</button> : null}
          </div>
        ) : null}
        {episodeState === 'locked' ? (
          <div className="stories-gate">
            <Lock size={22} aria-hidden="true" />
            <h2>{!isFreeStorySeries(screen.seriesId)
              ? (ru ? 'Этот сериал в NEBO Plus' : tr('This series is in NEBO Plus'))
              : (ru ? 'Сегодняшняя бесплатная серия уже открыта' : tr('Today’s free episode is already open'))}</h2>
            <p>{!isFreeStorySeries(screen.seriesId)
              ? (ru ? 'Бесплатно открыт «Тихий переулок». С NEBO Plus все сериалы, все серии сразу, новый рассказ каждый месяц.' : tr('The Quiet Lane is free. With NEBO Plus: every series, every episode at once, a new story each month.'))
              : (ru ? 'Завтра откроется следующая. Или читай все серии сразу с NEBO Plus.' : tr('The next one opens tomorrow. Or read them all with NEBO Plus.'))}</p>
            {onRequestPremium ? <button type="button" className="stories-primary" onClick={onRequestPremium}>{ru ? 'Открыть все в NEBO Plus' : tr('Open all in NEBO Plus')}</button> : null}
          </div>
        ) : null}
        {episode ? (
          <article className={`stories-reader is-${series?.genre ?? 'detective'}`} lang={ru ? 'ru' : 'en'}>
            <p className="stories-kicker">{ru ? `Серия ${episode.number}` : trf('Episode {0}', episode.number)} · {readingMinutes(episode.text)} {ru ? 'мин чтения' : tr('min read')}</p>
            <h1 className="stories-title">{episode.title}</h1>
            {episode.scenes?.length ? <button type="button" className="stories-motion-button"
              aria-pressed={scenesPaused} onClick={() => setScenesPaused((value) => !value)}>
              {scenesPaused ? (ru ? 'Оживить сцены' : tr('Play scenes')) : (ru ? 'Остановить сцены' : tr('Pause scenes'))}
            </button> : null}
            <div className="stories-body">
              {storyParagraphs(episode.text).map((paragraph, index, all) => {
                const scene = episode.scenes?.find((item) => paragraph.includes(item.anchor));
                return <p key={`${episode.seriesId}:${episode.number}:${index}`} className={index === all.length - 1 ? 'is-hook' : index === 0 && /^\p{L}/u.test(paragraph) ? 'is-first' : undefined}>
                  {scene ? <StoryInlineScene key={scene.id} scene={scene} paused={scenesPaused} /> : null}{paragraph}
                </p>;
              })}
            </div>
            <footer className="stories-next">
              {episode.next ? (
                <button type="button" className="stories-primary" onClick={() => { void open(episode.seriesId, episode.next!); }}>
                  {ru ? `Читать серию ${episode.next}` : trf('Read episode {0}', episode.next)}
                </button>
              ) : (
                <p>{episode.nextReleaseTomorrow ? (ru ? 'Следующая серия выйдет завтра.' : tr('The next episode comes out tomorrow.')) : (ru ? 'Новая серия выходит каждый день.' : tr('A new episode comes out every day.'))}</p>
              )}
            </footer>
          </article>
        ) : null}
      </div>
    );
  }

  if (screen.kind === 'series') {
    const series = seriesOf(screen.seriesId);
    if (!series) return null;
    const read = lastRead(series.id);
    const continueNumber = series.episodes.find((item) => item.number === read + 1)?.number ?? null;
    return (
      <div className="fresh-page stories-room">
        <AppTopBar title={series.title} onBack={back} />
        <section className={`stories-series-head${STORY_VIDEOS[series.id] ? ' video-hero' : ''}`}>
          {STORY_VIDEOS[series.id] ? <VideoBackground id={STORY_VIDEOS[series.id]} /> : null}
          <AssetSlot src={STORY_COVERS[series.id]} className="stories-cover" />
          <p className="stories-kicker">{STORY_GENRE_LABELS[series.genre][ru ? 'ru' : 'en']}</p>
          <h1 className="stories-title">{series.title}</h1>
          <p className="stories-tagline">{series.tagline}</p>
          {continueNumber ? (
            <button type="button" className="stories-primary" onClick={() => { void open(series.id, continueNumber); }}>
              {read ? (ru ? `Продолжить с серии ${continueNumber}` : trf('Continue with episode {0}', continueNumber)) : (ru ? 'Начать с первой серии' : tr('Start from episode 1'))}
            </button>
          ) : null}
        </section>
        {series.episodes.length ? (
          <ol className="stories-episodes">
            {[...series.episodes].reverse().map((item) => (
              <li key={item.number}>
                <button type="button" onClick={() => { void open(series.id, item.number); }}>
                  <span className="stories-episode-number">{item.number}</span>
                  <span className="stories-episode-copy">
                    <strong>{item.title}</strong>
                    <small>
                      {item.releaseDate === overview?.today ? (ru ? 'вышла сегодня' : tr('out today')) : new Date(`${item.releaseDate}T12:00:00Z`).toLocaleDateString(ru ? 'ru-RU' : tr('en-US'), { day: 'numeric', month: 'long', timeZone: 'UTC' })}
                      {item.number <= read ? (ru ? ' · прочитано' : tr(' · read')) : ''}
                      {item.number <= FREE_STORY_EPISODES && !overview?.premium ? (ru ? ' · бесплатно' : tr(' · free')) : ''}
                    </small>
                  </span>
                  {item.access === 'open' ? <BookOpen size={17} aria-hidden="true" /> : item.access === 'free_unlock_available' ? <Gift size={17} aria-hidden="true" /> : <Lock size={16} aria-hidden="true" />}
                </button>
              </li>
            ))}
          </ol>
        ) : <p className="stories-status">{ru ? 'Первая серия уже готовится, загляни чуть позже.' : tr('The first episode is being prepared, come back a bit later.')}</p>}
      </div>
    );
  }

  return (
    <div className="fresh-page stories-room">
      <AppTopBar title={ru ? 'Рассказы' : tr('Stories')} onBack={onBack} />
      <section className="stories-intro video-hero">
        <VideoBackground id="stories-catalog" />
        <h1>{ru ? 'Сериалы на каждый день' : tr('A series for every day')}</h1>
        <p>{ru
          ? `Тихий переулок открыт всем: ${FREE_STORY_EPISODES} серии сразу, дальше по серии в день. Остальные сериалы и все серии сразу с NEBO Plus. Каждый месяц добавляем новый рассказ.` : trf('The Quiet Lane is free for everyone: {0} episodes at once, then one a day. The other series, every episode at once come with NEBO Plus. A new story is added every month.', FREE_STORY_EPISODES)}</p>
      </section>
      {error ? (
        <div className="stories-status">
          <p>{ru ? 'Не получилось загрузить сериалы.' : tr('Could not load the series.')}</p>
          <button type="button" className="stories-primary" onClick={refresh}>{ru ? 'Повторить' : tr('Retry')}</button>
        </div>
      ) : !overview ? (
        <p className="stories-status" role="status"><LoaderCircle className="audio-mini-player-spinner" size={18} aria-hidden="true" />{ru ? 'Загружаем…' : tr('Loading…')}</p>
      ) : (
        <div className="stories-list">
          {overview.series.map((series) => {
            const latest = series.episodes[series.episodes.length - 1];
            const read = lastRead(series.id);
            const unread = series.episodes.filter((item) => item.number > read).length;
            return (
              <button key={series.id} type="button" className={`stories-card is-${series.genre}`} onClick={() => setScreen({ kind: 'series', seriesId: series.id })}>
                <AssetSlot src={STORY_COVERS[series.id]} className="stories-card-cover" />
                <span className="stories-card-copy">
                  <small>{STORY_GENRE_LABELS[series.genre][ru ? 'ru' : 'en']}</small>
                  <strong>{series.title}</strong>
                  <span>{series.tagline}</span>
                  <em>
                    {!overview.premium && !isFreeStorySeries(series.id)
                      ? (ru ? 'Сериал в NEBO Plus' : tr('A NEBO Plus series'))
                      : latest
                      ? (latest.releaseDate === overview.today ? (ru ? `Новая серия ${latest.number} вышла сегодня` : trf('New episode {0} today', latest.number)) : (ru ? `${series.episodes.length} серий` : trf('{0} episodes', series.episodes.length)))
                      : (ru ? 'Скоро первая серия' : tr('First episode soon'))}
                    {read && unread ? (ru ? ` · непрочитано: ${unread}` : trf(' · unread: {0}', unread)) : ''}
                  </em>
                </span>
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            );
          })}
          <div className="stories-soon">
            <strong>{ru ? 'Скоро новый рассказ' : tr('A new story is coming')}</strong>
            <span>{ru ? 'Каждый месяц в NEBO появляется новая история. Следующая уже в работе.' : tr('A new story arrives in NEBO every month. The next one is on its way.')}</span>
          </div>
        </div>
      )}
    </div>
  );
}
