import { WIN_POINTS } from '../constants';

const PONTAS = 21;
const tampa = Array.from({ length: PONTAS * 2 }, (_, i) => {
  const a = (i * Math.PI) / PONTAS;
  const r = i % 2 ? 13.2 : 15.6;
  return `${(16 + Math.cos(a) * r).toFixed(1)},${(16 + Math.sin(a) * r).toFixed(1)}`;
}).join(' ');

/** Os 12 tentos, contados em tampinha de garrafa. */
export function Tampinhas({ points, preview, name }: { points: number; preview: number; name: string }) {
  return (
    <div className="tampinhas" role="img" aria-label={`${name}: ${points} de ${WIN_POINTS} pontos`}>
      {Array.from({ length: WIN_POINTS }, (_, i) => {
        const cheia = i < points;
        const prevista = !cheia && i < points + preview;
        return (
          <svg key={i} viewBox="0 0 32 32" className={cheia ? 'tampinha tampinha--cheia' : 'tampinha'}>
            <polygon
              points={tampa}
              fill={cheia ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth={cheia ? 0 : 1.6}
              strokeDasharray={prevista ? '3 2.4' : undefined}
              opacity={cheia || prevista ? 1 : 0.38}
            />
            {cheia && <circle cx="16" cy="16" r="9.4" fill="none" stroke="var(--fundo)" strokeWidth="1.5" />}
          </svg>
        );
      })}
    </div>
  );
}
