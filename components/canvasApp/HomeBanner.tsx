import React from 'react';
import { HomeBannerCard } from './HomeBannerCard';
import { useHomeBanner, type BannerViewer } from './useHomeBanner';
import type { HomeCardInternalTarget } from '../../lib/homeCards';

type Props = BannerViewer & { navigate: (target: HomeCardInternalTarget) => void };

export function HomeBanner(props: Props) {
  const { banner, dismiss } = useHomeBanner(props);
  if (!banner) return null;
  const activate = () => {
    const { action } = banner;
    if (action.kind === 'external') window.open(action.url, '_blank', 'noopener,noreferrer');
    else props.navigate(action.target);
  };
  return (
    <div style={{ margin: '18px 16px' }}>
      <HomeBannerCard
        card={banner}
        onClick={activate}
        onDismiss={dismiss}
        isFree={!props.premium}
        locale={props.locale}
      />
    </div>
  );
}
