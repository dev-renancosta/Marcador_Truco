import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';

import { Caderno } from './components/Caderno';
import { Ajustes } from './components/Ajustes';
import { ConfirmDialog } from './components/ConfirmDialog';
import { Faixa } from './components/Faixa';
import { Gritaria } from './components/Gritaria';
import { GritoTela } from './components/GritoTela';
import { TeamPanel } from './components/TeamPanel';
import { Vitoria } from './components/Vitoria';

import { useAudio } from './hooks/useAudio';
import { useBackButton } from './hooks/useBackButton';
import { usePWAInstall } from './hooks/usePWAInstall';
import { useSpeech } from './hooks/useSpeech';
import { pedirPermissaoDeMovimento, useTableSlam } from './hooks/useTableSlam';
import { useWakeLock } from './hooks/useWakeLock';

import {
  DEFAULT_SETTINGS,
  INITIAL_STATE,
  SPECIAL_HAND,
  THEMES,
  VARIANT_STAKES,
  WIN_POINTS,
} from './constants';
import type {
  ClipGroup,
  GameSettings,
  GameState,
  GritoId,
  MatchRecord,
  PointEvent,
  Snapshot,
  Team,
  TeamState,
} from './types';

const MAX_UNDO = 40;
/** A narração espera o grito gravado terminar. */
const DEPOIS_DO_GRITO = 3600;

const other = (team: Team): Team => (team === 'us' ? 'them' : 'us');

function load<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
}

function hydrateGameState(): GameState {
  const raw = load<Partial<GameState> | null>('truco_state', null);
  if (!raw) return INITIAL_STATE;
  const team = (t: Team): TeamState => ({
    name: raw[t]?.name || INITIAL_STATE[t].name,
    points: Number(raw[t]?.points ?? 0),
    wins: Number(raw[t]?.wins ?? 0),
    ducks: Number(raw[t]?.ducks ?? 0),
  });
  return {
    us: team('us'),
    them: team('them'),
    dealer: raw.dealer === 'them' ? 'them' : 'us',
    streak: raw.streak ?? null,
  };
}

function hydrateSettings(): GameSettings {
  const s = { ...DEFAULT_SETTINGS, ...load<Partial<GameSettings>>('truco_settings_v2', {}) };
  // Temas da versão antiga não existem mais
  return THEMES[s.theme] ? s : { ...s, theme: DEFAULT_SETTINGS.theme };
}

function detectWinner(state: GameState): Team | null {
  if (state.us.points >= WIN_POINTS) return 'us';
  if (state.them.points >= WIN_POINTS) return 'them';
  return null;
}

type Tela = 'gritaria' | 'caderno' | 'ajustes' | null;

interface Confirmacao {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
}

export default function App() {
  useWakeLock();
  const { installState, install } = usePWAInstall();

  const [settings, setSettings] = useState<GameSettings>(hydrateSettings);
  const [state, setState] = useState<GameState>(hydrateGameState);
  const [history, setHistory] = useState<MatchRecord[]>(() => load('truco_history', []));
  const [pointLog, setPointLog] = useState<PointEvent[]>(() => load('truco_lances', []));
  const [undoStack, setUndoStack] = useState<Snapshot[]>(() => load('truco_undo', []));
  const [stakeIndex, setStakeIndex] = useState(0);
  const [winner, setWinner] = useState<Team | null>(() => detectWinner(state)); // volta à vitória após recarregar
  const [grito, setGrito] = useState<{ id: GritoId; resumo: string; key: number } | null>(null);
  const [tela, setTela] = useState<Tela>(() =>
    // Atalho do ícone no Android (manifest.shortcuts)
    new URLSearchParams(window.location.search).get('tela') === 'gritaria' ? 'gritaria' : null,
  );
  const [conviteVisto, setConviteVisto] = useState(() => load('truco_convite', false));
  const [confirmacao, setConfirmacao] = useState<Confirmacao | null>(null);
  const [avisoAjustes, setAvisoAjustes] = useState<string | null>(null);
  const winTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { playSound, playClip, stopClip } = useAudio(settings.soundEnabled, settings.soundMode);
  const { speak, cancelSpeech } = useSpeech(settings.soundEnabled && settings.voiceNarration);

  const theme = THEMES[settings.theme];
  const stakes = VARIANT_STAKES[settings.variant] || VARIANT_STAKES.paulista;
  const special = SPECIAL_HAND[settings.variant] || SPECIAL_HAND.paulista;

  const usSpecial = state.us.points >= special.points;
  const themSpecial = state.them.points >= special.points;
  const isFerro = usSpecial && themSpecial;
  /** Dupla que está na mão de 11 e decide se joga ou corre. */
  const specialTeam: Team | null = isFerro ? null : usSpecial ? 'us' : themSpecial ? 'them' : null;
  const step = stakes[Math.min(stakeIndex, stakes.length - 1)];
  const currentStake = specialTeam ? special.stake : isFerro ? stakes[0].points : step.points;
  const foldPoints = stakeIndex > 0 ? stakes[stakeIndex - 1].points : stakes[0].points;

  useEffect(() => localStorage.setItem('truco_state', JSON.stringify(state)), [state]);
  useEffect(() => localStorage.setItem('truco_history', JSON.stringify(history)), [history]);
  useEffect(() => localStorage.setItem('truco_lances', JSON.stringify(pointLog)), [pointLog]);
  useEffect(() => localStorage.setItem('truco_undo', JSON.stringify(undoStack)), [undoStack]);
  useEffect(() => {
    localStorage.setItem('truco_settings_v2', JSON.stringify(settings));
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.them.bg);
  }, [settings, theme]);

  // Na mão de 11 (10 no mineiro) ninguém pede truco
  useEffect(() => {
    if ((usSpecial || themSpecial) && stakeIndex > 0) setStakeIndex(0);
  }, [usSpecial, themSpecial, stakeIndex]);

  const vibrate = useCallback(
    (ms: number | number[]) => {
      if (settings.hapticsEnabled) navigator.vibrate?.(ms);
    },
    [settings.hapticsEnabled],
  );

  const gritar = useCallback((id: GritoId, resumo: string) => setGrito({ id, resumo, key: Date.now() }), []);

  const limparRodada = () => {
    setPointLog([]);
    setUndoStack([]);
    setStakeIndex(0);
    setGrito(null);
    stopClip();
    cancelSpeech();
  };

  const handleWin = (team: Team, next: GameState) => {
    const lisa = next[other(team)].points === 0;
    playSound('win', 1, lisa ? 'lisa' : 'vitoria');
    vibrate([80, 45, 80, 45, 180]);
    setGrito(null);
    setStakeIndex(0);
    setWinner(team);
    speak(`${next[team].name} ganhou a queda!`, DEPOIS_DO_GRITO);
  };

  const addPoints = (team: Team, delta: number, consumeStake: boolean, foldingTeam?: Team) => {
    if (winner || detectWinner(state)) return;

    const prevPoints = state[team].points;
    const newPoints = Math.min(WIN_POINTS, Math.max(0, prevPoints + delta));
    if (newPoints === prevPoints) return;
    const actualDelta = newPoints - prevPoints;

    const next: GameState = {
      ...state,
      us: { ...state.us },
      them: { ...state.them },
      dealer: actualDelta > 0 ? other(state.dealer) : state.dealer,
    };
    next[team].points = newPoints;
    if (foldingTeam) next[foldingTeam].ducks += 1;

    const escalatedWin = consumeStake && stakeIndex > 0 && !foldingTeam;
    let note: string | undefined;
    if (foldingTeam) {
      note = `${state[foldingTeam].name} correu ${specialTeam ? `da ${special.label.toLowerCase()}` : `do ${step.label.toLowerCase()}`}`;
    } else if (escalatedWin) note = `Ganhou o ${step.label.toLowerCase()}`;
    else if (consumeStake && specialTeam) note = `Ganhou a ${special.label.toLowerCase()}`;
    else if (consumeStake && isFerro) note = 'Ganhou a mão de ferro';
    else if (delta < 0) note = 'Correção';

    setUndoStack((prev) => [{ state, stakeIndex }, ...prev].slice(0, MAX_UNDO));
    setState(next);
    setPointLog((prev) =>
      [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          team,
          teamName: state[team].name,
          delta: actualDelta,
          resultingScore: newPoints,
          note,
          time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev,
      ].slice(0, MAX_UNDO),
    );
    if (consumeStake) setStakeIndex(0);
    setGrito(null);

    const placar = `${next.us.name} ${next.us.points}, ${next.them.name} ${next.them.points}`;
    const entrouNaEspecial = prevPoints < special.points && newPoints >= special.points;

    if (newPoints >= WIN_POINTS) {
      winTimerRef.current = setTimeout(() => handleWin(team, next), 90);
    } else if (entrouNaEspecial && next[other(team)].points >= special.points) {
      playSound('maoDe11', 1, 'ferro');
      vibrate([45, 35, 75]);
      gritar('ferro', `${next.us.points} a ${next.them.points}`);
      speak(`Mão de ferro! ${placar}`, DEPOIS_DO_GRITO);
    } else if (entrouNaEspecial) {
      const audio: ClipGroup | undefined = settings.variant === 'paulista' ? 'onze' : undefined;
      playSound('maoDe11', 1, audio);
      vibrate([40, 35, 65]);
      gritar(special.grito, next[team].name);
      speak(`Mão de ${special.spoken} para ${next[team].name}!`, DEPOIS_DO_GRITO);
    } else if (foldingTeam) {
      playSound('correu');
      vibrate([35, 25, 35]);
      gritar('correu', `${next[team].name} +${actualDelta}`);
      speak(`${next[foldingTeam].name} correu! ${placar}`, DEPOIS_DO_GRITO);
    } else if (escalatedWin) {
      playSound('trucoWin');
      vibrate([45, 25, 65]);
      speak(`${next[team].name} levou! ${placar}`, DEPOIS_DO_GRITO);
    } else if (actualDelta > 0) {
      playSound('point', newPoints);
      vibrate(38);
      speak(placar, 180);
    } else {
      playSound('minus');
      vibrate(18);
    }
  };

  const handleFold = (foldingTeam: Team) => {
    if (stakeIndex === 0 && specialTeam !== foldingTeam) return;
    addPoints(other(foldingTeam), foldPoints, true, foldingTeam);
  };

  const handleUndo = () => {
    const [last, ...rest] = undoStack;
    if (!last) return;
    if (winTimerRef.current) clearTimeout(winTimerRef.current);
    setWinner(null);
    setGrito(null);
    stopClip();
    cancelSpeech();
    // O nome pode ter mudado depois do lance; ele não volta atrás
    setState((cur) => ({
      ...last.state,
      us: { ...last.state.us, name: cur.us.name },
      them: { ...last.state.them, name: cur.them.name },
    }));
    setStakeIndex(last.stakeIndex);
    setUndoStack(rest);
    setPointLog((prev) => prev.slice(1));
    playSound('undo');
    vibrate(25);
  };

  const handleEscalate = () => {
    if (winner || specialTeam || isFerro || stakeIndex >= stakes.length - 1) return;
    const nextIndex = stakeIndex + 1;
    const nextStep = stakes[nextIndex];
    setStakeIndex(nextIndex);
    if (nextStep.grito) {
      playSound('truco', nextIndex, nextStep.grito as ClipGroup);
      gritar(nextStep.grito, `Valendo ${nextStep.points}`);
    }
    vibrate([55, 30, 75 + nextIndex * 45]);
  };

  useBackButton(tela !== null, () => {
    setConfirmacao(null);
    setTela(null);
  });

  const dispensarConvite = () => {
    localStorage.setItem('truco_convite', 'true');
    setConviteVisto(true);
  };
  // Convida uma vez só, e nunca no meio de uma queda
  const convidar =
    installState === 'pronto' &&
    !conviteVisto &&
    !winner &&
    !tela &&
    !confirmacao &&
    state.us.points + state.them.points === 0;

  const livre = !winner && !grito && !tela && !confirmacao;
  useTableSlam(settings.slamToCall && livre, handleEscalate);

  const handleCancelStake = () => {
    setStakeIndex(0);
    stopClip();
    playSound('click');
    vibrate(18);
  };

  const finalizeWin = (team: Team) => {
    setState((prev) => ({
      us: { ...prev.us, points: 0, wins: prev.us.wins + (team === 'us' ? 1 : 0) },
      them: { ...prev.them, points: 0, wins: prev.them.wins + (team === 'them' ? 1 : 0) },
      dealer: other(prev.dealer),
      streak: { team, count: prev.streak?.team === team ? prev.streak.count + 1 : 1 },
    }));
    setWinner(null);
    limparRodada();
  };

  const resetQueda = () =>
    setConfirmacao({
      title: 'Zerar os pontos?',
      message: 'O placar desta queda volta para 0 a 0. As quedas já ganhas continuam valendo.',
      confirmLabel: 'Zerar pontos',
      cancelLabel: 'Continuar jogando',
      onConfirm: () => {
        setState((prev) => ({ ...prev, us: { ...prev.us, points: 0 }, them: { ...prev.them, points: 0 } }));
        limparRodada();
        setConfirmacao(null);
        setTela(null);
        playSound('undo');
      },
    });

  const encerrarMesa = () =>
    setConfirmacao({
      title: 'Encerrar a mesa?',
      message: 'O placar de quedas vai para o caderno e começa uma mesa nova, do zero.',
      confirmLabel: 'Encerrar mesa',
      cancelLabel: 'Continuar jogando',
      onConfirm: () => {
        if (state.us.wins > 0 || state.them.wins > 0) {
          const record: MatchRecord = {
            id: Date.now().toString(),
            date: new Date().toLocaleString('pt-BR', {
              day: '2-digit',
              month: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
            }),
            usName: state.us.name,
            themName: state.them.name,
            usWins: state.us.wins,
            themWins: state.them.wins,
            usDucks: state.us.ducks,
            themDucks: state.them.ducks,
            variant: settings.variant,
          };
          setHistory((prev) => [record, ...prev]);
        }
        setState({
          ...INITIAL_STATE,
          us: { ...INITIAL_STATE.us, name: state.us.name },
          them: { ...INITIAL_STATE.them, name: state.them.name },
        });
        limparRodada();
        setConfirmacao(null);
        setTela(null);
        playSound('undo');
      },
    });

  const apagarCaderno = () =>
    setConfirmacao({
      title: 'Apagar o caderno?',
      message: 'Todas as mesas salvas somem deste celular. Não dá para recuperar.',
      confirmLabel: 'Apagar caderno',
      cancelLabel: 'Manter caderno',
      onConfirm: () => {
        setHistory([]);
        setConfirmacao(null);
      },
    });

  const updateSetting = async <K extends keyof GameSettings>(key: K, value: GameSettings[K]) => {
    setAvisoAjustes(null);
    if (key === 'slamToCall' && value && !(await pedirPermissaoDeMovimento())) {
      setAvisoAjustes('O celular não liberou o sensor de movimento. Libere nas permissões do navegador e tente de novo.');
      return;
    }
    setSettings((prev) => ({ ...prev, [key]: value }));
    if (key === 'variant') setStakeIndex(0);
    if (key === 'soundEnabled' && !value) {
      stopClip();
      cancelSpeech();
    }
    playSound('click');
  };

  const rename = (team: Team, name: string) =>
    setState((prev) => ({ ...prev, [team]: { ...prev[team], name } }));

  const abrir = (t: Tela) => {
    playSound('click');
    setTela(t);
  };

  const situacao = (team: Team): string | null => {
    if (isFerro) return 'Mão de ferro';
    if (specialTeam === team) return special.label;
    return null;
  };

  const painel = (team: Team) => (
    <TeamPanel
      team={team}
      data={state[team]}
      color={theme[team]}
      currentStake={currentStake}
      situacao={situacao(team)}
      canFold={stakeIndex > 0 || specialTeam === team}
      foldLabel={`${state[other(team)].name} ganha ${foldPoints}`}
      isDealer={settings.showDealer && state.dealer === team}
      flipped={team === 'them' && settings.flipOpponent}
      onAdd={(p, consume) => addPoints(team, p, consume)}
      onFold={() => handleFold(team)}
      onToggleDealer={() => {
        setState((prev) => ({ ...prev, dealer: other(prev.dealer) }));
        playSound('click');
        vibrate(15);
      }}
      onRename={(name) => rename(team, name)}
    />
  );

  const loser = winner && other(winner);

  return (
    <MotionConfig reducedMotion="user">
      <motion.main
        className="mesa"
        animate={grito ? { x: [0, -7, 6, -4, 3, 0], y: [0, 5, -4, 2, 0, 0] } : { x: 0, y: 0 }}
        transition={{ duration: 0.32 }}
      >
        {painel('them')}
        <Faixa
          color={theme.rail}
          step={step}
          isEscalated={stakeIndex > 0}
          canEscalate={stakeIndex < stakes.length - 1}
          bloqueio={isFerro ? 'Cartas viradas' : specialTeam ? 'Joga ou corre?' : null}
          canUndo={undoStack.length > 0}
          onEscalate={handleEscalate}
          onCancelStake={handleCancelStake}
          onUndo={handleUndo}
          onOpenGritaria={() => abrir('gritaria')}
          onOpenHistory={() => abrir('caderno')}
          onOpenSettings={() => abrir('ajustes')}
        />
        {painel('us')}
      </motion.main>

      <AnimatePresence>
        {grito && (
          <GritoTela key={grito.key} id={grito.id} resumo={grito.resumo} onDone={() => setGrito(null)} />
        )}

        {tela === 'gritaria' && (
          <Gritaria
            key="gritaria"
            soundEnabled={settings.soundEnabled}
            onEnableSound={() => updateSetting('soundEnabled', true)}
            onPlay={(file) => {
              playClip(file);
              vibrate(30);
            }}
            onStop={stopClip}
            onClose={() => setTela(null)}
          />
        )}

        {tela === 'caderno' && (
          <Caderno
            key="caderno"
            history={history}
            pointLog={pointLog}
            onClear={apagarCaderno}
            onClose={() => setTela(null)}
          />
        )}

        {tela === 'ajustes' && (
          <Ajustes
            key="ajustes"
            settings={settings}
            names={{ us: state.us.name, them: state.them.name }}
            aviso={avisoAjustes}
            onChange={updateSetting}
            onRename={rename}
            onReset={resetQueda}
            onEnd={encerrarMesa}
            installState={installState}
            onInstall={install}
            onClose={() => setTela(null)}
          />
        )}

        {winner && loser && (
          <Vitoria
            key="vitoria"
            payload={{
              winnerName: state[winner].name,
              loserName: state[loser].name,
              winnerPoints: state[winner].points,
              loserPoints: state[loser].points,
              loserDucks: state[loser].ducks,
              streak: state.streak?.team === winner ? state.streak.count + 1 : 1,
              variant: settings.variant,
              usName: state.us.name,
              themName: state.them.name,
              usWins: state.us.wins + (winner === 'us' ? 1 : 0),
              themWins: state.them.wins + (winner === 'them' ? 1 : 0),
            }}
            onUndo={undoStack.length > 0 ? handleUndo : undefined}
            onNext={() => finalizeWin(winner)}
          />
        )}

        {convidar && (
          <ConfirmDialog
            key="convite"
            title="Truco no seu celular"
            message="Instale e abra direto da tela inicial, em tela cheia e até sem internet."
            confirmLabel="Instalar"
            cancelLabel="Agora não"
            onConfirm={() => {
              dispensarConvite();
              install();
            }}
            onCancel={dispensarConvite}
          />
        )}

        {confirmacao && <ConfirmDialog key="confirma" {...confirmacao} onCancel={() => setConfirmacao(null)} />}
      </AnimatePresence>
    </MotionConfig>
  );
}
