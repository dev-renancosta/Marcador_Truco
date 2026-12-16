import type { ReactNode } from 'react';
import { THEMES } from '../constants';
import type { InstallState } from '../hooks/usePWAInstall';
import type { GameSettings, SoundMode, Team, ThemeId, TrucoVariant } from '../types';
import { Modal } from './Modal';

interface AjustesProps {
  settings: GameSettings;
  names: Record<Team, string>;
  aviso: string | null;
  onChange: <K extends keyof GameSettings>(key: K, value: GameSettings[K]) => void;
  onRename: (team: Team, name: string) => void;
  onReset: () => void;
  onEnd: () => void;
  installState: InstallState;
  onInstall: () => void;
  onClose: () => void;
}

function Opcao({ ativa, onClick, titulo, texto, children }: {
  ativa: boolean;
  onClick: () => void;
  titulo: string;
  texto: string;
  children?: ReactNode;
}) {
  return (
    <button role="radio" aria-checked={ativa} className="opcao" onClick={onClick}>
      {children}
      <span>
        <b>{titulo}</b>
        <small>{texto}</small>
      </span>
    </button>
  );
}

const MODOS: { id: TrucoVariant; titulo: string; texto: string }[] = [
  { id: 'paulista', titulo: 'Paulista', texto: 'Vale 1, 3, 6, 9 e 12' },
  { id: 'mineiro', titulo: 'Mineiro', texto: 'Vale 2, 4, 6, 10 e 12' },
];

const SONS: { id: SoundMode; titulo: string; texto: string }[] = [
  { id: 'divertido', titulo: 'Gritaria', texto: 'Vozes berrando cada pedido' },
  { id: 'classico', titulo: 'Só a mesa', texto: 'Batidas e cartas, sem voz' },
];

type Liga = { [K in keyof GameSettings]: GameSettings[K] extends boolean ? K : never }[keyof GameSettings];
const CHAVES: { key: Liga; titulo: string; texto?: string }[] = [
  { key: 'soundEnabled', titulo: 'Som' },
  { key: 'slamToCall', titulo: 'Bater na mesa pede truco', texto: 'Com o celular na mesa, um tapa forte sobe a aposta' },
  { key: 'voiceNarration', titulo: 'Narrar o placar', texto: 'O celular fala os pontos depois de cada mão' },
  { key: 'flipOpponent', titulo: 'Virar o placar de cima', texto: 'Para quem senta do outro lado da mesa' },
  { key: 'showDealer', titulo: 'Mostrar quem dá as cartas' },
  { key: 'hapticsEnabled', titulo: 'Vibrar' },
];

export function Ajustes({
  settings,
  names,
  aviso,
  onChange,
  onRename,
  onReset,
  onEnd,
  installState,
  onInstall,
  onClose,
}: AjustesProps) {
  return (
    <Modal onClose={onClose} title="Ajustes">
      {installState !== 'instalado' && (
        <section className="instalar">
          <h3>Instale no celular</h3>
          {installState === 'pronto' && (
            <button className="botao botao--forte" onClick={onInstall}>
              Instalar agora
            </button>
          )}
          {installState === 'manual' && (
            <p>
              No Android, abra este site no <b>Chrome</b>, toque nos três pontinhos e escolha{' '}
              <b>Adicionar à tela inicial</b>. Se abriu pelo Instagram ou Facebook, escolha antes <b>Abrir no navegador</b>.
            </p>
          )}
          {installState === 'ios' && (
            <p>
              No iPhone, toque em <b>Compartilhar</b> e escolha <b>Adicionar à Tela de Início</b>.
            </p>
          )}
        </section>
      )}

      <section className="grupo">
        <h3>Duplas</h3>
        <div className="grupo__par">
          {(['us', 'them'] as Team[]).map((t) => (
            <label key={t} className="campo">
              {t === 'us' ? 'Sua dupla' : 'Adversários'}
              <input
                type="text"
                maxLength={18}
                defaultValue={names[t]}
                enterKeyHint="done"
                onBlur={(e) => {
                  const nome = e.target.value.trim();
                  if (nome) onRename(t, nome);
                  else e.target.value = names[t];
                }}
                onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
              />
            </label>
          ))}
        </div>
      </section>

      <section className="grupo">
        <h3 id="aj-som">Barulho</h3>
        <div className="grupo__par" role="radiogroup" aria-labelledby="aj-som">
          {SONS.map((s) => (
            <Opcao
              key={s.id}
              ativa={settings.soundMode === s.id}
              onClick={() => onChange('soundMode', s.id)}
              titulo={s.titulo}
              texto={s.texto}
            />
          ))}
        </div>
      </section>

      <section className="grupo">
        <h3 id="aj-tema">Cores da mesa</h3>
        <div className="grupo__lista" role="radiogroup" aria-labelledby="aj-tema">
          {(Object.keys(THEMES) as ThemeId[]).map((id) => {
            const t = THEMES[id];
            return (
              <Opcao
                key={id}
                ativa={settings.theme === id}
                onClick={() => onChange('theme', id)}
                titulo={t.name}
                texto={t.subtitle}
              >
                <i className="amostra" aria-hidden="true">
                  <i style={{ backgroundColor: t.them.bg }} />
                  <i style={{ backgroundColor: t.rail.bg }} />
                  <i style={{ backgroundColor: t.us.bg }} />
                </i>
              </Opcao>
            );
          })}
        </div>
      </section>

      <section className="grupo">
        <h3>Na mesa</h3>
        {aviso && (
          <p className="aviso" role="alert">
            {aviso}
          </p>
        )}
        <div className="chaves">
          {CHAVES.map((c) => (
            <button
              key={c.key}
              role="switch"
              aria-checked={settings[c.key]}
              className="chave"
              onClick={() => onChange(c.key, !settings[c.key])}
            >
              <span>
                <b>{c.titulo}</b>
                {c.texto && <small>{c.texto}</small>}
              </span>
              <i aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>

      <section className="grupo">
        <h3 id="aj-modo">Regra</h3>
        <div className="grupo__par" role="radiogroup" aria-labelledby="aj-modo">
          {MODOS.map((m) => (
            <Opcao
              key={m.id}
              ativa={settings.variant === m.id}
              onClick={() => onChange('variant', m.id)}
              titulo={m.titulo}
              texto={m.texto}
            />
          ))}
        </div>
      </section>

      <div className="grupo grupo__lista">
        <button className="botao botao--linha" onClick={onReset}>
          Zerar pontos da queda
        </button>
        <button className="botao botao--linha" onClick={onEnd}>
          Encerrar mesa
        </button>
      </div>
    </Modal>
  );
}
