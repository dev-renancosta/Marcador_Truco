import { useState } from 'react';
import { Share2, Square } from 'lucide-react';
import { CLIPS, GRITARIA, TINTA, type Clip } from '../constants';

import { shareClip } from '../utils/share';
import { Modal } from './Modal';

interface GritariaProps {
  soundEnabled: boolean;
  onEnableSound: () => void;
  onPlay: (file: string) => void;
  onStop: () => void;
  onClose: () => void;
}

/** Mesa de som: toca os gritos na roda ou manda o áudio no grupo. */
export function Gritaria({ soundEnabled, onEnableSound, onPlay, onStop, onClose }: GritariaProps) {
  const [aviso, setAviso] = useState<string | null>(null);

  const mandar = async (clip: Clip) => {
    const r = await shareClip(clip);
    if (r === 'downloaded') setAviso('Áudio salvo nos downloads. É só mandar no grupo.');
    if (r === 'failed') setAviso('Não deu para abrir o áudio. Confira a internet e tente de novo.');
  };

  return (
    <Modal onClose={onClose} title="Gritaria">
      <div className="gritaria__ajuda">
        <p>Toque para gritar na mesa. A seta manda o áudio no grupo.</p>
        <button className="botao botao--linha" onClick={onStop}>
          <Square size={14} fill="currentColor" aria-hidden="true" /> Parar
        </button>
      </div>
      {!soundEnabled && (
        <button className="botao botao--forte" onClick={onEnableSound}>
          O som está desligado. Ligar som
        </button>
      )}
      {aviso && (
        <p className="aviso" role="status" style={{ backgroundColor: TINTA.preto, color: TINTA.papel }}>
          {aviso}
        </p>
      )}
      {GRITARIA.map((bloco) => (
        <section key={bloco.title} className="gritaria__bloco">
          <h3>{bloco.title}</h3>
          <ul>
            {bloco.groups.flatMap((g) => CLIPS[g]).map((clip) => (
              <li key={clip.file} style={{ backgroundColor: bloco.color.bg, color: bloco.color.ink }}>
                <button className="gritaria__tocar" onClick={() => onPlay(clip.file)}>
                  {clip.fala}
                </button>
                <button className="icone" onClick={() => mandar(clip)} aria-label={`Mandar no grupo: ${clip.fala}`}>
                  <Share2 size={20} strokeWidth={2.4} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Modal>
  );
}
