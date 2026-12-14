import type { ThemePalette } from '../types';

export interface ShareCardPayload {
  winnerName: string;
  loserName: string;
  winnerPoints: number;
  loserPoints: number;
  usName: string;
  themName: string;
  usWins: number;
  themWins: number;
  loserDucks: number;
  totalDucks: number;
  theme: ThemePalette;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function getZoeiraTitle(loserPoints: number, loserDucks: number): { badge: string; subtitle: string } {
  if (loserPoints === 0) {
    return {
      badge: 'PASSOU O CARRO · 12 × 0',
      subtitle: 'Deu de liso! Nem viram a cor da carta.',
    };
  }
  if (loserDucks >= 3) {
    return {
      badge: `PATO OFICIAL DA MESA · ${loserDucks} FUGAS`,
      subtitle: 'Correu mais do que jogou!',
    };
  }
  if (loserPoints === 11) {
    return {
      badge: 'NO SUFOCO · 12 × 11',
      subtitle: 'Virou no coração! Mão de onze épica.',
    };
  }
  return {
    badge: 'FIM DE QUEDA',
    subtitle: 'Vitória incontestável na mesa.',
  };
}

export async function generateVictoryCardBlob(payload: ShareCardPayload): Promise<Blob | null> {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const { theme } = payload;
  const zoeira = getZoeiraTitle(payload.loserPoints, payload.loserDucks);

  // 1. Rich felt background gradient
  const bgGrad = ctx.createRadialGradient(W / 2, H * 0.34, 60, W / 2, H / 2, 920);
  bgGrad.addColorStop(0, theme.usSurfaceAlt);
  bgGrad.addColorStop(0.55, theme.usSurface);
  bgGrad.addColorStop(1, theme.bgBase);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // 2. Double Art Deco gold border
  ctx.strokeStyle = `${theme.gold}99`;
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 48, 48, W - 96, H - 96, 36);
  ctx.stroke();

  ctx.strokeStyle = `${theme.gold}44`;
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, 64, 64, W - 128, H - 128, 28);
  ctx.stroke();

  // 3. Crest image at top
  const crest = await loadImage(`${import.meta.env.BASE_URL}winner-crest.png`);
  if (crest) {
    const crestSize = 310;
    ctx.drawImage(crest, (W - crestSize) / 2, 108, crestSize, crestSize);
  }

  // 4. Zoeira pill badge
  ctx.font = '800 24px "Plus Jakarta Sans", system-ui, sans-serif';
  const badgeMetrics = ctx.measureText(zoeira.badge);
  const badgeW = Math.min(W - 180, badgeMetrics.width + 64);
  const badgeX = (W - badgeW) / 2;
  const badgeY = 442;

  ctx.fillStyle = `${theme.gold}24`;
  drawRoundedRect(ctx, badgeX, badgeY, badgeW, 54, 27);
  ctx.fill();
  ctx.strokeStyle = `${theme.gold}88`;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = theme.gold;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(zoeira.badge, W / 2, badgeY + 28);

  // 5. Winner Headline
  ctx.fillStyle = theme.inkPrimary;
  ctx.font = '900 84px "Fraunces", Georgia, serif';
  ctx.fillText(payload.winnerName.toUpperCase(), W / 2, 574);

  ctx.fillStyle = theme.gold;
  ctx.font = 'italic 700 40px "Fraunces", Georgia, serif';
  ctx.fillText('Venceu a queda!', W / 2, 642);

  ctx.fillStyle = theme.inkMuted;
  ctx.font = '600 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(zoeira.subtitle, W / 2, 698);

  // 6. Scoreboard Card (Final Queda Score)
  const cardX = 110;
  const cardY = 758;
  const cardW = W - 220;
  const cardH = 260;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 32);
  ctx.fill();
  ctx.strokeStyle = 'rgba(245, 239, 228, 0.14)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = theme.inkMuted;
  ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('PLACAR DA QUEDA', W / 2, cardY + 46);

  // Winner side
  ctx.fillStyle = theme.gold;
  ctx.font = '800 32px "Fraunces", Georgia, serif';
  ctx.fillText(payload.winnerName.toUpperCase(), W / 2 - 220, cardY + 110);

  ctx.fillStyle = theme.inkPrimary;
  ctx.font = '900 108px "Barlow Condensed", system-ui, sans-serif';
  ctx.fillText(String(payload.winnerPoints), W / 2 - 220, cardY + 196);

  // Divider X
  ctx.fillStyle = theme.inkMuted;
  ctx.font = '700 52px "Fraunces", Georgia, serif';
  ctx.fillText('×', W / 2, cardY + 178);

  // Loser side
  ctx.fillStyle = theme.inkMuted;
  ctx.font = '800 32px "Fraunces", Georgia, serif';
  ctx.fillText(payload.loserName.toUpperCase(), W / 2 + 220, cardY + 110);

  ctx.fillStyle = `${theme.inkPrimary}B8`;
  ctx.font = '900 108px "Barlow Condensed", system-ui, sans-serif';
  ctx.fillText(String(payload.loserPoints), W / 2 + 220, cardY + 196);

  // 7. Series score & Patômetro row
  ctx.fillStyle = theme.inkPrimary;
  ctx.font = '700 30px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `Quedas na mesa:  ${payload.usName} ${payload.usWins}  ×  ${payload.themWins} ${payload.themName}`,
    W / 2,
    1092,
  );

  if (payload.loserDucks > 0 || payload.totalDucks > 0) {
    const duckLine =
      payload.loserDucks > 0
        ? `🦆 ${payload.loserName} correu ${payload.loserDucks}× nessa série`
        : `🦆 Total de fugas na mesa: ${payload.totalDucks}×`;
    ctx.fillStyle = theme.gold;
    ctx.font = '700 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(duckLine, W / 2, 1148);
  }

  // 8. Brand footer
  ctx.fillStyle = `${theme.inkMuted}99`;
  ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('MARCADOR DE TRUCO  ·  dev-renancosta.github.io/Marcador_Truco', W / 2, H - 102);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png', 0.95);
  });
}

export async function shareVictoryCard(payload: ShareCardPayload): Promise<'shared' | 'downloaded' | 'failed'> {
  const blob = await generateVictoryCardBlob(payload);
  if (!blob) return 'failed';

  const fileName = `truco-${payload.winnerName.toLowerCase().replace(/[^a-z0-9]/g, '')}-venceu.png`;
  const file = new File([blob], fileName, { type: 'image/png' });
  const shareText =
    payload.loserPoints === 0
      ? `🃏 ${payload.winnerName} PASSOU O CARRO em ${payload.loserName} (12×0) no Truco! 🦆`
      : `🃏 ${payload.winnerName} venceu ${payload.loserName} (${payload.winnerPoints}×${payload.loserPoints}) no Truco!`;

  if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        title: 'Marcador de Truco',
        text: shareText,
        files: [file],
      });
      return 'shared';
    } catch {
      // User canceled or share unavailable — fall through cleanly
      return 'failed';
    }
  }

  // Fallback: download PNG directly
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'downloaded';
}
