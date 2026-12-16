import { useEffect, useRef, useState, type CSSProperties, type TouchEvent } from 'react';
import { Minus, Pencil } from 'lucide-react';
import type { ColorPair, Team, TeamState } from '../types';
import { Tampinhas } from './Tampinhas';

interface TeamPanelProps {
  team: Team;
  data: TeamState;
  color: ColorPair;
  currentStake: number;
  /** Frase curta sobre a situação da dupla (mão de 11, uma da queda). */
  situacao: string | null;
  canFold: boolean;
  foldLabel: string;
  isDealer: boolean;
  flipped?: boolean;
  onAdd: (points: number, consumeStake: boolean) => void;
  onFold: () => void;
  onToggleDealer: () => void;
  onRename: (name: string) => void;
}

export function TeamPanel({
  team,
  data,
  color,
  currentStake,
  situacao,
  canFold,
  foldLabel,
  isDealer,
  flipped = false,
  onAdd,
  onFold,
  onToggleDealer,
  onRename,
}: TeamPanelProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(data.name);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => setDraft(data.name), [data.name]);
  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  const commit = () => {
    const name = draft.trim();
    if (name) onRename(name.slice(0, 18));
    else setDraft(data.name);
    setEditing(false);
  };

  // Arrastar para baixo no número tira 1 ponto
  const startY = useRef<number | null>(null);
  const swiped = useRef(false);
  const onTouchStart = (e: TouchEvent) => {
    startY.current = e.touches[0].clientY;
    swiped.current = false;
  };
  const onTouchEnd = (e: TouchEvent) => {
    if (startY.current === null) return;
    const raw = e.changedTouches[0].clientY - startY.current;
    startY.current = null;
    if (Math.abs(raw) < 48) return;
    swiped.current = true;
    setTimeout(() => (swiped.current = false), 400);
    if ((flipped ? -raw : raw) > 0) onAdd(-1, false);
  };

  return (
    <section
      className={`painel papel painel--${team} ${flipped ? 'rotate-180' : ''}`}
      style={{ backgroundColor: color.bg, color: color.ink, '--fundo': color.bg, '--tinta': color.ink } as CSSProperties}
      aria-label={`Placar de ${data.name}`}
    >
      <header className="painel__topo">
        {editing ? (
          <input
            ref={inputRef}
            value={draft}
            maxLength={18}
            autoFocus
            aria-label="Nome da dupla"
            enterKeyHint="done"
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commit();
              if (e.key === 'Escape') {
                setDraft(data.name);
                setEditing(false);
              }
            }}
            className="painel__nome painel__nome--campo"
          />
        ) : (
          <button className="painel__nome" onClick={() => setEditing(true)} aria-label={`Mudar o nome de ${data.name}`}>
            <span className="truncate">{data.name}</span>
            <Pencil size={14} aria-hidden="true" />
          </button>
        )}
        <div className="painel__fatos">
          {isDealer && (
            <button onClick={onToggleDealer} aria-label={`${data.name} dá as cartas. Passar para a outra dupla`}>
              Dá as cartas
            </button>
          )}
          {data.ducks > 0 && <span>{data.ducks === 1 ? 'Correu 1 vez' : `Correu ${data.ducks} vezes`}</span>}
          <span className="painel__quedas">
            <b>{data.wins}</b> {data.wins === 1 ? 'queda' : 'quedas'}
          </span>
        </div>
      </header>

      <Tampinhas points={data.points} preview={currentStake} name={data.name} />

      <div className="painel__palco" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <button
          className="painel__numero"
          onClick={() => {
            if (!swiped.current) onAdd(currentStake, true);
          }}
          tabIndex={-1}
          aria-hidden="true"
        >
          <span key={data.points}>{data.points}</span>
        </button>
        {situacao && <p className="painel__situacao">{situacao}</p>}
      </div>

      <div className="painel__acoes">
        <button
          className="botao botao--menos"
          onClick={() => onAdd(-1, false)}
          disabled={data.points === 0}
          aria-label={`Tirar 1 ponto de ${data.name}`}
        >
          <Minus size={20} strokeWidth={3} aria-hidden="true" />
        </button>
        <button
          className="botao botao--mais"
          onClick={() => onAdd(currentStake, true)}
          aria-label={`Adicionar ${currentStake} pontos para ${data.name}`}
        >
          +{currentStake}
        </button>
        {canFold && (
          <button className="botao botao--correu" onClick={onFold} aria-label={`${data.name} correu. ${foldLabel}`}>
            Correu
          </button>
        )}
      </div>
    </section>
  );
}
