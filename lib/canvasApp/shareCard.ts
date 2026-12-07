/**
 * Real PNG Share Card generator & native share helper for NEBO.
 * Draws a crisp 900x1350 cosmic card (artwork + title + meaning + advice + app link)
 * and shares via Web Share API (files + text + url) with download / clipboard fallback.
 */

export type ShareCardPayload = {
  over: string;
  title: string;
  text: string;
  advice?: string;
  img?: string;
  runePath?: string;
  filename?: string;
  shareUrl?: string;
};

const APP_SHARE_URL = 'https://tvoi-goroskop.ru';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src || typeof Image === 'undefined') {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length >= maxLines - 1) break;
    }
  }
  lines.push(current);
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length + 3) {
    lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[.,;:!?-]+$/, '')}...`;
  }
  return lines;
}

function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export async function renderShareCardBlob(payload: ShareCardPayload): Promise<Blob | null> {
  if (typeof document === 'undefined') return null;
  const W = 900;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // 1. Deep night-sky gradient background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0B1026');
  bg.addColorStop(0.5, '#19214D');
  bg.addColorStop(1, '#0C1024');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Soft warm radial aura behind artwork
  const aura = ctx.createRadialGradient(W / 2, 430, 40, W / 2, 430, 390);
  aura.addColorStop(0, 'rgba(255, 214, 130, 0.24)');
  aura.addColorStop(0.55, 'rgba(116, 132, 255, 0.14)');
  aura.addColorStop(1, 'rgba(11, 16, 38, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, W, H);

  // Deterministic twinkling stars
  const stars = [
    [94, 118, 2.2], [186, 82, 1.4], [312, 146, 1.6], [640, 96, 2.0], [776, 142, 1.8],
    [820, 260, 1.5], [78, 310, 1.6], [148, 520, 1.9], [760, 490, 2.1], [830, 660, 1.4],
    [98, 720, 1.8], [210, 1180, 1.5], [724, 1210, 1.9], [440, 68, 1.3], [520, 1270, 1.4],
  ];
  ctx.fillStyle = 'rgba(255, 245, 220, 0.72)';
  for (const [sx, sy, sr] of stars) {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle gold inner border
  roundRectPath(ctx, 34, 34, W - 68, H - 68, 36);
  ctx.strokeStyle = 'rgba(255, 224, 152, 0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 2. Top NEBO brand & overline
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFE29A';
  ctx.font = '700 26px "Onest", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('NEBO', W / 2, 106);

  ctx.fillStyle = 'rgba(226, 232, 255, 0.75)';
  ctx.font = '600 22px "Onest", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(String(payload.over || 'КАРТА ДНЯ').toUpperCase(), W / 2, 148);

  // 3. Centerpiece artwork (Card image or Rune stone)
  const artImg = payload.img ? await loadImage(payload.img) : null;
  if (artImg) {
    const cardW = 310;
    const cardH = 490;
    const cardX = (W - cardW) / 2;
    const cardY = 192;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 18;
    roundRectPath(ctx, cardX, cardY, cardW, cardH, 24);
    ctx.fillStyle = '#18143F';
    ctx.fill();
    ctx.restore();

    ctx.save();
    roundRectPath(ctx, cardX, cardY, cardW, cardH, 24);
    ctx.clip();
    const imgRatio = artImg.width / Math.max(1, artImg.height);
    const boxRatio = cardW / cardH;
    let dw = cardW;
    let dh = cardH;
    let dx = cardX;
    let dy = cardY;
    if (imgRatio > boxRatio) {
      dh = cardH;
      dw = cardH * imgRatio;
      dx = cardX - (dw - cardW) / 2;
    } else {
      dw = cardW;
      dh = cardW / imgRatio;
      dy = cardY - (dh - cardH) / 2;
    }
    ctx.drawImage(artImg, dx, dy, dw, dh);
    ctx.restore();

    roundRectPath(ctx, cardX, cardY, cardW, cardH, 24);
    ctx.strokeStyle = 'rgba(255, 226, 154, 0.72)';
    ctx.lineWidth = 3;
    ctx.stroke();
  } else {
    const stoneW = 240;
    const stoneH = 290;
    const sx = (W - stoneW) / 2;
    const sy = 250;
    roundRectPath(ctx, sx, sy, stoneW, stoneH, 48);
    const stoneGrad = ctx.createLinearGradient(sx, sy, sx + stoneW, sy + stoneH);
    stoneGrad.addColorStop(0, '#2B3258');
    stoneGrad.addColorStop(1, '#151A36');
    ctx.fillStyle = stoneGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 226, 154, 0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();

    if (payload.runePath && typeof Path2D !== 'undefined') {
      ctx.save();
      ctx.translate(W / 2 - 60, sy + 55);
      ctx.scale(6, 6);
      ctx.strokeStyle = '#FFE29A';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke(new Path2D(payload.runePath));
      ctx.restore();
    }
  }

  // 4. Title
  const titleY = artImg ? 752 : 630;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 48px Georgia, "Cormorant Garamond", serif';
  ctx.fillText(String(payload.title || 'NEBO').slice(0, 34), W / 2, titleY);

  // 5. Frosted glass card for meaning + advice
  const boxX = 68;
  const boxY = titleY + 34;
  const boxW = W - 136;
  const boxH = artImg ? 396 : 490;
  roundRectPath(ctx, boxX, boxY, boxW, boxH, 28);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.font = '500 28px "Onest", -apple-system, BlinkMacSystemFont, sans-serif';
  const mainLines = wrapLines(ctx, payload.text, boxW - 72, payload.advice ? 5 : 8);
  let cursorY = boxY + 62;
  for (const line of mainLines) {
    ctx.fillText(line, boxX + 36, cursorY);
    cursorY += 42;
  }

  if (payload.advice) {
    cursorY += 16;
    ctx.fillStyle = '#FFE29A';
    ctx.font = '700 21px "Onest", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('СОВЕТ НА СЕГОДНЯ', boxX + 36, cursorY);
    cursorY += 38;
    ctx.fillStyle = 'rgba(235, 240, 255, 0.9)';
    ctx.font = '500 25px "Onest", -apple-system, BlinkMacSystemFont, sans-serif';
    const advLines = wrapLines(ctx, payload.advice, boxW - 72, 3);
    for (const line of advLines) {
      ctx.fillText(line, boxX + 36, cursorY);
      cursorY += 36;
    }
  }

  // 6. Footer CTA + link
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255, 226, 154, 0.92)';
  ctx.font = '600 24px "Onest", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('Открой свой прогноз в NEBO · tvoi-goroskop.ru', W / 2, H - 72);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function shareNeboCard(
  payload: ShareCardPayload,
  mode: 'share' | 'download' = 'share',
): Promise<'shared' | 'downloaded' | 'copied' | 'cancelled'> {
  const shareUrl = payload.shareUrl || APP_SHARE_URL;
  const filename = payload.filename || 'nebo-card.png';
  const shareText = [
    payload.title,
    payload.text,
    payload.advice ? `Совет: ${payload.advice}` : '',
    `NEBO: ${shareUrl}`,
  ]
    .filter(Boolean)
    .join('\n\n');

  const blob = await renderShareCardBlob(payload);

  if (mode === 'download' && blob) {
    triggerDownload(blob, filename);
    return 'downloaded';
  }

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      if (blob && typeof File !== 'undefined') {
        const file = new File([blob], filename, { type: 'image/png' });
        const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
        if (typeof nav.canShare === 'function' && nav.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: payload.title, text: shareText, url: shareUrl });
          return 'shared';
        }
      }
      await navigator.share({ title: payload.title, text: shareText, url: shareUrl });
      return 'shared';
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') return 'cancelled';
    }
  }

  if (blob) {
    triggerDownload(blob, filename);
    try {
      await navigator.clipboard?.writeText(shareText);
    } catch {
      /* ignore clipboard fallback errors */
    }
    return 'downloaded';
  }

  try {
    await navigator.clipboard?.writeText(shareText);
    return 'copied';
  } catch {
    return 'copied';
  }
}
