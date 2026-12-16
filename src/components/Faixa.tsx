import type { CSSProperties } from 'react';
import { Megaphone, NotebookText, SlidersHorizontal, Undo2, X } from 'lucide-react';
import type { ColorPair, StakeStep } from '../types';

// Borda de papel rasgado, fixa para não tremer entre renders
const DENTES = [3, 6, 2, 5, 7, 3, 4, 1, 6, 4, 7, 2, 5, 3, 6, 1, 4, 7, 3, 5, 2, 6, 4, 3, 7];
const passo = 100 / (DENTES.length - 1);
const rasgoH = `polygon(${[
  ...DENTES.map((d, i) => `${(i * passo).toFixed(1)}% ${d}px`),
  ...[...DENTES].reverse().map((d, i) => `${(100 - i * passo).toFixed(1)}% calc(100% - ${8 - d}px)`),
].join(',')})`;
const rasgoV = `polygon(${[
  ...DENTES.map((d, i) => `${d}px ${(i * passo).toFixed(1)}%`),
  ...[...DENTES].reverse().map((d, i) => `calc(100% - ${8 - d}px) ${(100 - i * passo).toFixed(1)}%`),
].join(',')})`;

interface FaixaProps {
  color: ColorPair;
  step: StakeStep;
  isEscalated: boolean;
  canEscalate: boolean;
  /** Texto no lugar do botão quando não se pode pedir truco. */
  bloqueio: string | null;
  canUndo: boolean;
  onEscalate: () => void;
  onCancelStake: () => void;
  onUndo: () => void;
  onOpenGritaria: () => void;
  onOpenHistory: () => void;
  onOpenSettings: () => void;
}

export function Faixa({
  color,
  step,
  isEscalated,
  canEscalate,
  bloqueio,
  canUndo,
  onEscalate,
  onCancelStake,
  onUndo,
  onOpenGritaria,
  onOpenHistory,
  onOpenSettings,
}: FaixaProps) {
  return (
    <nav
      className="faixa papel"
      aria-label="Aposta e menu"
      style={
        { backgroundColor: color.bg, color: color.ink, '--rasgo-h': rasgoH, '--rasgo-v': rasgoV } as CSSProperties
      }
    >
      <div className="faixa__lado">
        {isEscalated ? (
          <button className="icone" onClick={onCancelStake} aria-label="Cancelar a aposta e voltar à mão normal">
            <X size={22} strokeWidth={2.6} aria-hidden="true" />
          </button>
        ) : (
          <button className="icone" onClick={onUndo} disabled={!canUndo} aria-label="Desfazer último lance">
            <Undo2 size={22} strokeWidth={2.6} aria-hidden="true" />
          </button>
        )}
        <button className="icone" onClick={onOpenGritaria} aria-label="Abrir gritaria">
          <Megaphone size={22} strokeWidth={2.4} aria-hidden="true" />
        </button>
      </div>

      {bloqueio ? (
        <p className="faixa__bloqueio">{bloqueio}</p>
      ) : (
        <button className="faixa__pedir" onClick={onEscalate} disabled={!canEscalate}>
          <span key={step.points}>{canEscalate ? step.callLabel : 'Vale tudo!'}</span>
          {isEscalated && <small>Valendo {step.points}</small>}
        </button>
      )}

      <div className="faixa__lado">
        <button className="icone" onClick={onOpenHistory} aria-label="Abrir caderno de partidas">
          <NotebookText size={22} strokeWidth={2.4} aria-hidden="true" />
        </button>
        <button className="icone" onClick={onOpenSettings} aria-label="Abrir ajustes">
          <SlidersHorizontal size={22} strokeWidth={2.4} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
