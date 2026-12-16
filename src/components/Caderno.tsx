import { useState } from 'react';
import type { MatchRecord, PointEvent } from '../types';
import { Modal } from './Modal';

interface CadernoProps {
  history: MatchRecord[];
  pointLog: PointEvent[];
  onClear: () => void;
  onClose: () => void;
}

export function Caderno({ history, pointLog, onClear, onClose }: CadernoProps) {
  const [aba, setAba] = useState<'lances' | 'mesas'>(pointLog.length ? 'lances' : 'mesas');

  return (
    <Modal onClose={onClose} title="Caderno">
      <div className="abas">
        <button aria-pressed={aba === 'lances'} onClick={() => setAba('lances')}>
          Esta queda
        </button>
        <button aria-pressed={aba === 'mesas'} onClick={() => setAba('mesas')}>
          Mesas antigas
        </button>
      </div>

      {aba === 'lances' &&
        (pointLog.length === 0 ? (
          <p className="vazio">Nenhum ponto nesta queda. Cada lance fica anotado aqui, para ninguém roubar na conta.</p>
        ) : (
          <ol className="lances">
            {pointLog.map((ev) => (
              <li key={ev.id}>
                <b>{ev.delta > 0 ? `+${ev.delta}` : ev.delta}</b>
                <span>
                  {ev.teamName} foi a {ev.resultingScore}
                  {ev.note && <small>{ev.note}</small>}
                </span>
                <time>{ev.time}</time>
              </li>
            ))}
          </ol>
        ))}

      {aba === 'mesas' &&
        (history.length === 0 ? (
          <p className="vazio">Nenhuma mesa salva. Quando a jogatina acabar, toque em Encerrar mesa nos ajustes.</p>
        ) : (
          <>
            <ul className="mesas">
              {history.map((h) => (
                <li key={h.id}>
                  <p className="mesas__placar">
                    <span>{h.usName}</span>
                    <b>
                      {h.usWins} a {h.themWins}
                    </b>
                    <span>{h.themName}</span>
                  </p>
                  <small>
                    {h.date}
                    {(h.usDucks ?? 0) + (h.themDucks ?? 0) > 0 &&
                      `. Correram: ${h.usName} ${h.usDucks ?? 0}, ${h.themName} ${h.themDucks ?? 0}`}
                  </small>
                </li>
              ))}
            </ul>
            <button className="botao botao--linha" onClick={onClear}>
              Apagar caderno
            </button>
          </>
        ))}
    </Modal>
  );
}
