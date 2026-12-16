import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { GRITOS } from '../constants';
import type { GritoId } from '../types';
import { Arte } from './Arte';
import { Letreiro } from './Letreiro';

interface GritoTelaProps {
  id: GritoId;
  /** Linha de baixo: o que está valendo ou quem correu. */
  resumo: string;
  onDone: () => void;
}

/** Tela cheia do grito. Some sozinha e qualquer toque fecha antes. */
export function GritoTela({ id, resumo, onDone }: GritoTelaProps) {
  const grito = GRITOS[id];
  const [fala] = useState(() => grito.falas[Math.floor(Math.random() * grito.falas.length)]);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const t = setTimeout(() => done.current(), grito.ms);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') done.current();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [grito.ms]);

  const semArte = !grito.arte;
  const last = grito.rows.length - 1;

  return (
    <motion.div
      className={`grito papel ${semArte ? 'grito--so-texto' : ''} ${id === 'correu' ? 'grito--correu' : ''}`}
      style={{ backgroundColor: grito.color.bg, color: grito.color.ink }}
      initial={{ y: '-100%', rotate: -3 }}
      animate={{ y: 0, rotate: 0 }}
      exit={{ y: '104%', rotate: 2 }}
      transition={{ type: 'tween', duration: 0.16, ease: [0.2, 0.9, 0.3, 1] }}
      onClick={onDone}
      role="status"
    >
      <span className="sr-only">
        {`${grito.rows[semArte ? 0 : last]}${semArte ? ` ${grito.rows.slice(1).join(' ')}` : ''}. ${resumo}`}
      </span>
      <div className="grito__linhas">
        {grito.rows.map((row, i) => (
          <Letreiro
            key={row}
            text={row}
            height={semArte ? (i === 1 ? 170 : 420) : [300, 190, 120][i]}
            wdth={semArte ? 90 : [62, 90, 125][i]}
            delay={90 + i * 130}
          />
        ))}
      </div>
      {grito.arte && (
        <div className="grito__arte">
          <Arte id={grito.arte.id} ink={grito.arte.ink} className="h-full w-full" />
        </div>
      )}
      <div className="grito__rodape" aria-hidden="true">
        <strong>{resumo}</strong>
        <span>{fala}</span>
      </div>
    </motion.div>
  );
}
