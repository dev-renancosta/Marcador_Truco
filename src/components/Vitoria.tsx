import { useState } from 'react';
import { Share2, Undo2 } from 'lucide-react';
import { motion } from 'motion/react';
import { TINTA } from '../constants';
import { useDialog } from '../hooks/useDialog';
import { shareVictoryPoster, type PosterPayload } from '../utils/share';
import { getManchete } from '../utils/titulo';
import { Arte } from './Arte';
import { Letreiro } from './Letreiro';

interface VitoriaProps {
  payload: PosterPayload;
  onUndo?: () => void;
  onNext: () => void;
}

export function Vitoria({ payload, onUndo, onNext }: VitoriaProps) {
  const [estado, setEstado] = useState<'parado' | 'montando' | 'salvo' | 'falhou'>('parado');
  const { titulo, frase } = getManchete(payload);
  const ref = useDialog<HTMLDivElement>(() => {});
  const palavras = titulo.split(' ');
  const meio = Math.ceil(palavras.length / 2);
  const linhas = palavras.length > 1 ? [palavras.slice(0, meio).join(' '), palavras.slice(meio).join(' ')] : [titulo];

  const mandar = async () => {
    if (estado === 'montando') return;
    setEstado('montando');
    const r = await shareVictoryPoster(payload);
    setEstado(r === 'downloaded' ? 'salvo' : r === 'failed' ? 'falhou' : 'parado');
  };

  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={`${payload.winnerName} ganhou a queda`}
      tabIndex={-1}
      className="vitoria papel"
      style={{ backgroundColor: TINTA.verde, color: TINTA.papel }}
      initial={{ y: '-100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ type: 'tween', duration: 0.22, ease: [0.2, 0.9, 0.3, 1] }}
    >
      <div className="vitoria__texto">
        <h2 className="sr-only">{titulo}</h2>
        {linhas.map((l, i) => (
          <Letreiro key={l} text={l} height={linhas.length === 1 ? 260 : 210} wdth={i ? 110 : 74} delay={140 + i * 120} />
        ))}
        <p className="vitoria__frase">{frase}</p>
      </div>

      <div className="vitoria__arte">
        <Arte id="trofeu" ink={TINTA.amarelo} className="h-full w-full" />
      </div>

      <div className="vitoria__pe">
        <p className="vitoria__placar">
          <span>
            {payload.winnerName} <b>{payload.winnerPoints}</b>
          </span>
          <span>
            {payload.loserName} <b>{payload.loserPoints}</b>
          </span>
        </p>
        <p className="vitoria__serie">
          Na mesa: {payload.usName} {payload.usWins} a {payload.themWins} {payload.themName}
        </p>
        <button
          className="botao vitoria__mandar"
          style={{ backgroundColor: TINTA.amarelo, color: TINTA.preto }}
          onClick={mandar}
          disabled={estado === 'montando'}
        >
          <Share2 size={20} strokeWidth={2.6} aria-hidden="true" />
          {estado === 'montando' ? 'Montando o cartaz' : 'Mandar cartaz no grupo'}
        </button>
        <div className="vitoria__linha">
          {onUndo && (
            <button className="botao botao--linha" onClick={onUndo}>
              <Undo2 size={18} strokeWidth={2.6} aria-hidden="true" /> Desfazer último lance
            </button>
          )}
          <button className="botao botao--linha" onClick={onNext}>
            Próxima queda
          </button>
        </div>
        <p role="status" className="vitoria__status">
          {estado === 'salvo' && 'Cartaz salvo nos downloads.'}
          {estado === 'falhou' && 'O cartaz não foi enviado. Tente de novo.'}
        </p>
      </div>
    </motion.div>
  );
}
