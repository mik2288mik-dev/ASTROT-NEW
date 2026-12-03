import React from 'react';
import type {
  ForecastSection,
  PersonalForecastPeriod,
} from '../../lib/personalForecastContract';
import { resolveVisibleForecastTitle } from './editorialLayout';
import { tr, trf } from '../../lib/i18n';
import { withoutLongDash } from '../../lib/voice/punctuation';

type ForecastSectionBlockProps = {
  section: ForecastSection;
  period: PersonalForecastPeriod;
  language: 'ru' | 'en';
  locked: boolean;
  onRequestPremium: () => void;
};

function renderContentBlocks(
  section: ForecastSection,
  period: PersonalForecastPeriod,
) {
  const text = section.contentBlocks
    .map((block) => block.text.trim())
    .filter(Boolean)
    .join(' ');
  const paragraphs = text.split(/\n\s*\n/u).map((paragraph) => paragraph.trim()).filter(Boolean);

  return (
    <div className={[
      'forecast-feed-section-copy',
      period !== 'day' ? 'forecast-period-editorial-copy' : '',
    ].filter(Boolean).join(' ')}>
      {paragraphs.map((paragraph, index) => <p
        key={index}
        className={[
          'forecast-feed-section-text',
          'is-body',
          period !== 'day' ? 'is-story-opening' : '',
          period !== 'day' && section.kind === 'overview' && index === 0 ? 'is-opening-paragraph' : '',
        ].filter(Boolean).join(' ')}
        data-story-paragraph={index + 1}
      >
        {withoutLongDash(paragraph)}
      </p>)}
    </div>
  );
}

const ACTION_LABELS: Record<string, { ru: string, en: string }> = {
  'do': { ru: 'Что делать', en: 'What to do' },
  'dont': { ru: 'Чего не делать', en: 'What not to do' },
  'advice': { ru: 'Совет', en: 'Advice' },
  'wish': { ru: 'Пожелание', en: 'Wish' },
};

export function ForecastSectionBlock({
  section,
  period,
  language,
  locked,
  onRequestPremium,
}: ForecastSectionBlockProps) {
  const isOverview = section.kind === 'overview';
  const sectionTitle = resolveVisibleForecastTitle({
    period,
    kind: section.kind,
    title: section.title,
  });
  const title = withoutLongDash(sectionTitle);
  const preview = section.lockedPreview;
  const hasReadableCopy = section.contentBlocks.some((block) => block.text.trim());
  const copyLength = section.contentBlocks.reduce(
    (total, block) => total + block.text.trim().length,
    0,
  );
  const isBrief = !isOverview && copyLength > 0 && copyLength <= 180;
  const isAdvice = !isOverview
    && section.contentBlocks.some((block) => block.role === 'action');

  if (section.status !== 'ready') return null;
  if (!locked && !hasReadableCopy) return null;

  return (
    <section
      id={`forecast-section-${section.id}`}
      data-forecast-section={section.id}
      data-telemetry-content={`Прогноз · ${period} · ${section.id}`}
      data-period={period}
      className={[
        'forecast-feed-section',
        'forecast-feed-story-fragment',
        isOverview ? 'is-overview' : '',
        isBrief ? 'is-brief' : '',
        isAdvice ? 'is-advice' : '',
        title ? 'has-title' : 'is-untitled',
        locked ? 'is-locked' : '',
      ].filter(Boolean).join(' ')}
    >
      <div className="forecast-feed-section-content">
        {title ? (
          isOverview ? (
            <h1 className="forecast-feed-section-title forecast-feed-screen-headline">
              <span>{title}</span>
            </h1>
          ) : (
            <h2 className="forecast-feed-section-title">
              <span>{title}</span>
            </h2>
          )
        ) : null}
        {locked ? (
          <div className="forecast-feed-locked">
            <p className="forecast-feed-locked-lead">{withoutLongDash(preview.lead)}</p>
            <button
              type="button"
              className="forecast-feed-locked-blur"
              aria-label={language === 'ru'
                ? 'Открыть полный текст в Premium' : tr('Unlock the full text with Premium')}
              onClick={onRequestPremium}
            >
              <span>{withoutLongDash(preview.blurred)}</span>
            </button>
            <button
              type="button"
              className="forecast-feed-locked-teaser"
              aria-label={language === 'ru'
                ? `Открыть в Premium: ${withoutLongDash(preview.teaser)}` : trf('Unlock with Premium: {0}', withoutLongDash(preview.teaser))}
              onClick={onRequestPremium}
            >
              {withoutLongDash(preview.teaser)}
            </button>
            <button
              type="button"
              className="forecast-feed-premium-cta"
              onClick={onRequestPremium}
            >
              {language === 'ru' ? 'Показать продолжение' : tr('Show the rest')}
            </button>
          </div>
        ) : renderContentBlocks(section, period)}
        {section.actionType && section.actionText && !locked ? (
          <div className={[
            'forecast-feed-section-copy',
            period !== 'day' ? 'forecast-period-editorial-copy' : '',
          ].filter(Boolean).join(' ')}>
            <p className={[
              'forecast-feed-section-text',
              'is-body',
              period !== 'day' ? 'is-story-opening' : '',
            ].filter(Boolean).join(' ')}>
              <strong>{ACTION_LABELS[section.actionType]?.[language] || ACTION_LABELS['advice'][language]}:</strong> {withoutLongDash(section.actionText)}
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
