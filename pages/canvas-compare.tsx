import { useEffect } from 'react';
import Head from 'next/head';

const LIVE_CANVAS_URL = '/canvas?vr=navN4&homeNov=true&forecastCover=photo&natalStyle=b&layout=f&account=plus&nextPage=home';

export default function CanvasCompareRedirectPage() {
  useEffect(() => {
    window.location.replace(LIVE_CANVAS_URL);
  }, []);

  return (
    <>
      <Head>
        <title>NEBO</title>
        <meta name="robots" content="noindex" />
      </Head>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', fontFamily: 'Onest, sans-serif', color: '#5C6170', fontSize: 15 }}>
        Открываем живой NEBO…
      </div>
    </>
  );
}
