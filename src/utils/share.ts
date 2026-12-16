import { TINTA, type Clip } from '../constants';
import { getManchete, type ResultadoDaQueda } from './titulo';

export interface PosterPayload extends ResultadoDaQueda {
  winnerPoints: number;
  usName: string;
  themName: string;
  usWins: number;
  themWins: number;
}

export type ShareResult = 'shared' | 'cancelled' | 'downloaded' | 'failed';

const appUrl = () => `${window.location.origin}${import.meta.env.BASE_URL}`;

async function shareFile(file: File, text: string): Promise<ShareResult> {
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text });
      return 'shared';
    } catch (e) {
      return (e as DOMException)?.name === 'AbortError' ? 'cancelled' : 'failed';
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'downloaded';
}

export async function shareClip(clip: Clip): Promise<ShareResult> {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}sounds/${clip.file}.mp3`);
    if (!res.ok) return 'failed';
    const file = new File([await res.blob()], `${clip.file}.mp3`, { type: 'audio/mpeg' });
    return await shareFile(file, `${clip.fala} ${appUrl()}`);
  } catch {
    return 'failed';
  }
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Escreve uma linha que preenche exatamente `width` × `height`, como tipo de cartaz. */
function linhaDeCartaz(ctx: CanvasRenderingContext2D, text: string, x: number, top: number, width: number, height: number) {
  ctx.save();
  ctx.font = '900 200px "Archivo Variable", "Arial Black", sans-serif';
  const m = ctx.measureText(text);
  const ascent = ctx.measureText('H').actualBoundingBoxAscent || 140;
  ctx.translate(x, top + height);
  ctx.scale(width / m.width, height / ascent);
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

/** Texto de uma linha, diminuindo o corpo até caber. */
function textoQueCabe(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, max: number) {
  let s = size;
  do {
    ctx.font = `800 ${s}px "Archivo Variable", Arial, sans-serif`;
    s -= 2;
  } while (ctx.measureText(text).width > max && s > 18);
  ctx.fillText(text, x, y);
}

export async function generatePoster(p: PosterPayload): Promise<Blob | null> {
  const W = 1080;
  const H = 1920;
  const M = 72;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const base = import.meta.env.BASE_URL;
  const [arte, papel] = await Promise.all([
    loadImage(`${base}arte/trofeu.webp`),
    loadImage(`${base}arte/papel.webp`),
    document.fonts?.load('900 100px "Archivo Variable"').catch(() => undefined),
  ]);
  const { titulo, frase } = getManchete(p);

  ctx.fillStyle = TINTA.amarelo;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = TINTA.vermelho;
  ctx.fillRect(0, 1390, W, H - 1390);

  // Manchete
  ctx.fillStyle = TINTA.preto;
  ctx.textBaseline = 'alphabetic';
  const palavras = titulo.split(' ');
  const meio = Math.ceil(palavras.length / 2);
  const linhas = [palavras.slice(0, meio).join(' '), palavras.slice(meio).join(' ')].filter(Boolean);
  linhas.forEach((l, i) => linhaDeCartaz(ctx, l, M, 120 + i * 272, W - M * 2, 212));
  textoQueCabe(ctx, frase, M, 676, 46, W - M * 2);

  // Caramelo em tinta preta, pisando na faixa vermelha
  if (arte) {
    const h = 720;
    const w = (arte.width / arte.height) * h;
    ctx.drawImage(arte, (W - w) / 2, 1404 - h, w, h);
  }

  // Placar
  ctx.fillStyle = TINTA.papel;
  const col = (W - M * 2 - 60) / 2;
  const lado = (nome: string, pontos: number, x: number) => {
    textoQueCabe(ctx, nome, x, 1480, 52, col);
    ctx.font = '900 290px "Archivo Variable", "Arial Black", sans-serif';
    ctx.fillText(String(pontos), x - 8, 1716);
  };
  lado(p.winnerName, p.winnerPoints, M);
  lado(p.loserName, p.loserPoints, M + col + 60);

  textoQueCabe(ctx, `Na mesa: ${p.usName} ${p.usWins} a ${p.themWins} ${p.themName}`, M, 1790, 38, W - M * 2);
  textoQueCabe(ctx, appUrl().replace(/^https?:\/\//, '').replace(/\/$/, ''), M, 1846, 34, W - M * 2);

  if (papel) {
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(papel, 0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
  }

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9));
}

export async function shareVictoryPoster(p: PosterPayload): Promise<ShareResult> {
  const blob = await generatePoster(p).catch(() => null);
  if (!blob) return 'failed';
  const { titulo, frase } = getManchete(p);
  const file = new File([blob], 'truco-cartaz.jpg', { type: 'image/jpeg' });
  return shareFile(file, `${titulo}! ${frase}. ${p.winnerName} ${p.winnerPoints} a ${p.loserPoints}. ${appUrl()}`);
}
