import React, { useEffect, useMemo, useState } from 'react';
import type { NeboFeedPost } from '../../lib/neboFeed';
import { getMoscowTodayKey } from '../../lib/date-utils';
import { getUnreadFeedCount, loadNeboFeed } from '../../services/neboFeedService';
import { getUiLanguage } from '../../lib/i18n';

const CTA_LABELS: Record<string, string> = {
  today: 'Открыть сегодня',
  moon: 'Лунный календарь',
  pair: 'Совместимость',
  mine: 'Моя карта',
};

function formatPostDate(dateKey: string, timeMsk: string, todayKey: string): string {
  const lang = getUiLanguage();
  const todayWord = lang === 'en' ? 'Today' : lang === 'es' ? 'Hoy' : 'Сегодня';
  const yesterdayWord = lang === 'en' ? 'Yesterday' : lang === 'es' ? 'Ayer' : 'Вчера';
  if (dateKey === todayKey) return timeMsk ? `${todayWord}, ${timeMsk}` : todayWord;
  const todayMs = Date.parse(`${todayKey}T12:00:00Z`);
  const postMs = Date.parse(`${dateKey}T12:00:00Z`);
  if (Number.isFinite(todayMs) && Number.isFinite(postMs)) {
    const diffDays = Math.round((todayMs - postMs) / 86400000);
    if (diffDays === 1) return timeMsk ? `${yesterdayWord}, ${timeMsk}` : yesterdayWord;
    const locale = lang === 'en' ? 'en-US' : lang === 'es' ? 'es-ES' : 'ru-RU';
    const label = new Date(postMs).toLocaleDateString(locale, {
      day: 'numeric',
      month: 'short',
      timeZone: 'UTC',
    });
    return timeMsk ? `${label}, ${timeMsk}` : label;
  }
  return timeMsk || dateKey;
}

const FEED_STYLES = `
.nebo-feed-root {
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: #0B0D12;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", Onest, "Segoe UI", sans-serif;
}
.nebo-feed-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 0 2px;
}
.nebo-feed-heading {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 22px;
  line-height: 1.15;
  font-weight: 700;
  letter-spacing: -0.025em;
  color: #0B0D12;
}
.nebo-feed-head-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  height: 22px;
  padding: 0 7px;
  border-radius: 999px;
  background: #2563EB;
  color: #FFFFFF;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: -0.01em;
}
.nebo-feed-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.nebo-feed-card {
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 0;
  margin: 0;
  border: 1px solid rgba(11, 13, 18, 0.07);
  border-radius: 22px;
  background: #FFFFFF;
  color: #0B0D12;
  text-align: left;
  overflow: hidden;
  cursor: pointer;
  box-shadow: 0 2px 12px rgba(11, 13, 18, 0.04);
  transition: transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease;
  -webkit-tap-highlight-color: transparent;
}
.nebo-feed-card:active {
  transform: scale(0.988);
}
.nebo-feed-card.is-unread {
  border-color: rgba(37, 99, 235, 0.22);
}
.nebo-feed-media {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #F4F5F7;
  overflow: hidden;
}
.nebo-feed-media img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.nebo-feed-content {
  padding: 14px 16px 15px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.nebo-feed-compact {
  padding: 14px 16px 15px;
  display: flex;
  align-items: flex-start;
  gap: 12px;
}
.nebo-feed-emoji {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: 13px;
  background: #F4F5F8;
  display: grid;
  place-items: center;
  font-size: 20px;
  line-height: 1;
}
.nebo-feed-compact-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.nebo-feed-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 12px;
  line-height: 1.25;
  color: #6B7280;
}
.nebo-feed-cat {
  font-weight: 600;
  color: #374151;
}
.nebo-feed-dot {
  opacity: 0.45;
}
.nebo-feed-new-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(37, 99, 235, 0.11);
  color: #1D4ED8;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.01em;
}
.nebo-feed-title {
  margin: 0;
  font-size: 16.5px;
  line-height: 1.26;
  font-weight: 650;
  letter-spacing: -0.02em;
  color: #0B0D12;
}
.nebo-feed-body {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.46;
  color: #374151;
  white-space: pre-line;
}
.nebo-feed-body.is-clamped {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.nebo-feed-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 2px;
}
.nebo-feed-toggle {
  font-size: 13px;
  font-weight: 600;
  color: #2563EB;
}
.nebo-feed-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 36px;
  padding: 0 13px;
  border-radius: 999px;
  border: 0;
  background: #0B0D12;
  color: #FFFFFF;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 140ms ease, opacity 140ms ease;
}
.nebo-feed-cta:active {
  transform: scale(0.96);
  opacity: 0.9;
}
.nebo-feed-empty {
  padding: 24px 16px;
  border-radius: 20px;
  background: #F6F7F9;
  color: #6B7280;
  font-size: 14px;
  text-align: center;
}
.nebo-feed-sheet-backdrop {
  position: fixed;
  inset: 0;
  z-index: 9970;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: rgba(11, 13, 18, 0.48);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  animation: neboFeedFade 200ms cubic-bezier(.23, 1, .32, 1) both;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", Onest, "Segoe UI", sans-serif;
}
.nebo-feed-sheet {
  width: 100%;
  max-width: 420px;
  height: min(86vh, 760px);
  display: flex;
  flex-direction: column;
  background: #F7F8FA;
  color: #0B0D12;
  border-radius: 28px 28px 0 0;
  box-shadow: 0 -16px 48px rgba(11, 13, 18, 0.24);
  overflow: hidden;
  animation: neboFeedRise 260ms cubic-bezier(.23, 1, .32, 1) both;
}
.nebo-feed-sheet-top {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 12px 10px 20px;
  background: rgba(255, 255, 255, 0.94);
  border-bottom: 1px solid rgba(11, 13, 18, 0.06);
}
.nebo-feed-sheet-close {
  width: 44px;
  height: 44px;
  border: 0;
  background: transparent;
  display: grid;
  place-items: center;
  cursor: pointer;
  padding: 0;
}
.nebo-feed-sheet-close-pill {
  width: 32px;
  height: 32px;
  border-radius: 999px;
  background: #F0F1F5;
  color: #0B0D12;
  display: grid;
  place-items: center;
}
.nebo-feed-sheet-scroll {
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  padding: 14px 14px max(24px, env(safe-area-inset-bottom));
}
@keyframes neboFeedFade {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes neboFeedRise {
  from { opacity: 0; transform: translateY(24px); }
  to { opacity: 1; transform: translateY(0); }
}
@media (prefers-reduced-motion: reduce) {
  .nebo-feed-card,
  .nebo-feed-cta,
  .nebo-feed-sheet-backdrop,
  .nebo-feed-sheet {
    animation: none !important;
    transition: none !important;
  }
}
`;

export type NeboFeedBlockProps = {
  posts?: readonly NeboFeedPost[];
  unreadCount?: number;
  loading?: boolean;
  showHeading?: boolean;
  onNavigate?: (screen: string) => void;
  onPostToggle?: (post: NeboFeedPost, expanded: boolean) => void;
};

export function NeboFeedBlock({
  posts: externalPosts,
  unreadCount: externalUnreadCount,
  loading: externalLoading = false,
  showHeading = true,
  onNavigate,
  onPostToggle,
}: NeboFeedBlockProps) {
  const [internalPosts, setInternalPosts] = useState<NeboFeedPost[]>([]);
  const [internalLoading, setInternalLoading] = useState(externalPosts === undefined);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (externalPosts !== undefined) return undefined;
    let cancelled = false;
    setInternalLoading(true);
    void loadNeboFeed()
      .then((loaded) => {
        if (!cancelled) setInternalPosts(loaded);
      })
      .finally(() => {
        if (!cancelled) setInternalLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [externalPosts]);

  const posts = externalPosts ?? internalPosts;
  const loading = externalPosts !== undefined ? externalLoading : internalLoading;
  const unreadCount = useMemo(
    () => (externalUnreadCount !== undefined ? externalUnreadCount : getUnreadFeedCount(posts)),
    [externalUnreadCount, posts],
  );
  const todayKey = useMemo(() => getMoscowTodayKey(), []);

  const togglePost = (post: NeboFeedPost) => {
    setExpandedIds((prev) => {
      const nextExpanded = !prev[post.id];
      onPostToggle?.(post, nextExpanded);
      return { ...prev, [post.id]: nextExpanded };
    });
  };

  return (
    <section className="nebo-feed-root" aria-label="Лента">
      <style>{FEED_STYLES}</style>
      {showHeading ? (
        <div className="nebo-feed-head">
          <h2 className="nebo-feed-heading">
            Лента
            {unreadCount > 0 ? (
              <span className="nebo-feed-head-badge" aria-label={`Новых: ${unreadCount}`}>
                {unreadCount}
              </span>
            ) : null}
          </h2>
        </div>
      ) : null}

      {loading && posts.length === 0 ? (
        <div className="nebo-feed-empty">Загружаем ленту…</div>
      ) : posts.length === 0 ? (
        <div className="nebo-feed-empty">Пока новых записей нет</div>
      ) : (
        <div className="nebo-feed-list">
          {posts.map((post, index) => {
            const isUnread = index < unreadCount;
            const isExpanded = Boolean(expandedIds[post.id]);
            const hasPhoto = Boolean(post.imageUrl) && !brokenImages[post.id];
            const dateText = formatPostDate(post.dateKey, post.timeMsk, todayKey);
            const canExpand = post.body.length > 130 || Boolean(post.ctaScreen);
            const ctaLabel = post.ctaScreen ? (CTA_LABELS[post.ctaScreen] ?? 'Открыть') : null;

            return (
              <article key={post.id}>
                <div
                  role="button"
                  tabIndex={0}
                  aria-expanded={isExpanded}
                  className={isUnread ? 'nebo-feed-card is-unread' : 'nebo-feed-card'}
                  onClick={() => togglePost(post)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      togglePost(post);
                    }
                  }}
                >
                  {hasPhoto ? (
                    <>
                      <div className="nebo-feed-media">
                        <img
                          src={post.imageUrl as string}
                          alt={post.title}
                          loading="lazy"
                          onError={() => setBrokenImages((prev) => ({ ...prev, [post.id]: true }))}
                        />
                      </div>
                      <div className="nebo-feed-content">
                        <div className="nebo-feed-meta">
                          {isUnread ? <span className="nebo-feed-new-pill">Новое</span> : null}
                          <span className="nebo-feed-cat">{post.category}</span>
                          <span className="nebo-feed-dot" aria-hidden="true">·</span>
                          <span>{dateText}</span>
                        </div>
                        <h3 className="nebo-feed-title">{post.title}</h3>
                        <p className={isExpanded ? 'nebo-feed-body' : 'nebo-feed-body is-clamped'}>
                          {post.body}
                        </p>
                        {(canExpand || (isExpanded && ctaLabel && onNavigate)) ? (
                          <div className="nebo-feed-foot">
                            <span className="nebo-feed-toggle">
                              {isExpanded ? 'Свернуть' : 'Читать дальше'}
                            </span>
                            {isExpanded && ctaLabel && post.ctaScreen && onNavigate ? (
                              <button
                                type="button"
                                className="nebo-feed-cta"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  onNavigate(post.ctaScreen as string);
                                }}
                              >
                                {ctaLabel}
                              </button>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    </>
                  ) : (
                    <div className="nebo-feed-compact">
                      <span className="nebo-feed-emoji" aria-hidden="true">
                        {post.emoji || '✨'}
                      </span>
                      <div className="nebo-feed-compact-body">
                        <div className="nebo-feed-meta">
                          {isUnread ? <span className="nebo-feed-new-pill">Новое</span> : null}
                          <span className="nebo-feed-cat">{post.category}</span>
                          <span className="nebo-feed-dot" aria-hidden="true">·</span>
                          <span>{dateText}</span>
                        </div>
                        <h3 className="nebo-feed-title">{post.title}</h3>
                        <p className={isExpanded ? 'nebo-feed-body' : 'nebo-feed-body is-clamped'}>
                          {post.body}
                        </p>
                        {isExpanded && ctaLabel && post.ctaScreen && onNavigate ? (
                          <div className="nebo-feed-foot">
                            <span className="nebo-feed-toggle">Свернуть</span>
                            <button
                              type="button"
                              className="nebo-feed-cta"
                              onClick={(event) => {
                                event.stopPropagation();
                                onNavigate(post.ctaScreen as string);
                              }}
                            >
                              {ctaLabel}
                            </button>
                          </div>
                        ) : canExpand ? (
                          <div className="nebo-feed-foot">
                            <span className="nebo-feed-toggle">
                              {isExpanded ? 'Свернуть' : 'Открыть'}
                            </span>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export type NeboFeedSheetProps = {
  open: boolean;
  posts: readonly NeboFeedPost[];
  unreadCount: number;
  loading?: boolean;
  onClose: () => void;
  onNavigate?: (screen: string) => void;
};

export function NeboFeedSheet({
  open,
  posts,
  unreadCount,
  loading = false,
  onClose,
  onNavigate,
}: NeboFeedSheetProps) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="nebo-feed-sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Лента"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <style>{FEED_STYLES}</style>
      <div className="nebo-feed-sheet">
        <div className="nebo-feed-sheet-top">
          <h2 className="nebo-feed-heading">
            Лента
            {unreadCount > 0 ? (
              <span className="nebo-feed-head-badge" aria-label={`Новых: ${unreadCount}`}>
                {unreadCount}
              </span>
            ) : null}
          </h2>
          <button
            type="button"
            className="nebo-feed-sheet-close"
            onClick={onClose}
            aria-label="Закрыть ленту"
          >
            <span className="nebo-feed-sheet-close-pill" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </span>
          </button>
        </div>
        <div className="nebo-feed-sheet-scroll">
          <NeboFeedBlock
            posts={posts}
            unreadCount={unreadCount}
            loading={loading}
            showHeading={false}
            onNavigate={onNavigate}
          />
        </div>
      </div>
    </div>
  );
}
