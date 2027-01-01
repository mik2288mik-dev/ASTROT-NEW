import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import type { LivingSquareTone } from '../../lib/canvasApp/livingSquareTone';

const CITY_URL = '/assets/living-square/index.html';
const labels = {
  ru: 'Живая городская площадь',
  en: 'Living city square',
  es: 'Plaza de la ciudad',
} as const;

/* The original photograph slot now contains the square. Keep its forecast title
   immediately below the animation, unobscured, and change no other section. */
const coverCSS = `
.nb-home28[data-live=true] .h28-forecast .daily-cover[data-view=photo][data-city-cover=true]{
  grid-template-areas:'cover' 'copy'!important;gap:0!important;
}
.nb-home28[data-live=true] .h28-forecast .daily-cover[data-view=photo][data-city-cover=true] .daily-cover-art{
  grid-area:cover!important;position:relative!important;width:100%!important;height:auto!important;aspect-ratio:2160/2072;
  overflow:hidden!important;border-radius:20px!important;mask-image:none!important;-webkit-mask-image:none!important;
}
.nb-home28[data-live=true] .h28-forecast .daily-cover[data-view=photo][data-city-cover=true] .daily-cover-copy{
  grid-area:copy!important;position:relative!important;align-self:start!important;inset:auto!important;
  padding:12px 4px 4px!important;background:none!important;
}
.nebo-living-square{position:absolute;inset:0;overflow:hidden;border-radius:inherit;background:linear-gradient(180deg,#657991,#b8c2cd)}
.nebo-living-square iframe{width:100%;height:100%;display:block;border:0;pointer-events:none}
`;

type Props = { tone: LivingSquareTone; dayKey: string | null; language: 'ru' | 'en' | 'es' };

/** No API, player or interactive UI. The isolated local renderer receives only a tone
 * and a date; it pauses when this cover is not visible or the app is backgrounded. */
export const LivingSquare = memo(function LivingSquare({ tone, dayKey, language }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const visible = useRef(false);
  const nativeActive = useRef(true);
  const current = useRef({ tone, dayKey });
  current.current = { tone, dayKey };
  const [mounted, setMounted] = useState(false);

  const sync = useCallback(() => {
    frame.current?.contentWindow?.postMessage({
      type: 'nebo-living-square',
      ...current.current,
      visible: visible.current && nativeActive.current && !document.hidden,
    }, '*');
  }, []);

  useEffect(() => {
    const host = box.current;
    if (!host) return;
    const updateVisibility = (next: boolean) => {
      visible.current = next;
      if (next && nativeActive.current && !document.hidden) setMounted(true);
      sync();
    };
    const observer = typeof IntersectionObserver === 'undefined' ? null :
      new IntersectionObserver(([entry]) => updateVisibility(entry.isIntersecting && entry.intersectionRatio > 0.01), { threshold: [0, 0.01] });
    if (observer) observer.observe(host);
    else updateVisibility(true);
    const onVisibility = () => updateVisibility(visible.current);
    const onReady = (event: MessageEvent) => {
      if (event.source === frame.current?.contentWindow && event.data?.type === 'nebo-living-square-ready') sync();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('message', onReady);
    let disposed = false;
    let nativeListener: PluginListenerHandle | undefined;
    if (Capacitor.isNativePlatform()) {
      void CapacitorApp.addListener('appStateChange', ({ isActive }) => {
        if (disposed) return;
        nativeActive.current = isActive;
        onVisibility();
      }).then(handle => {
        if (disposed) void handle.remove(); else nativeListener = handle;
      }).catch(() => undefined);
    }
    return () => {
      disposed = true;
      void nativeListener?.remove();
      updateVisibility(false);
      observer?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('message', onReady);
    };
  }, [sync]);
  useEffect(sync, [tone, dayKey, mounted, sync]);

  return (
    <div ref={box} className="nebo-living-square" role="img" aria-label={labels[language]}>
      <style>{coverCSS}</style>
      {mounted ? <iframe ref={frame} src={CITY_URL} title={labels[language]}
        aria-hidden="true" tabIndex={-1} sandbox="allow-scripts" onLoad={sync} /> : null}
    </div>
  );
});
