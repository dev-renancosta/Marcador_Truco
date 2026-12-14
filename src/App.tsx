import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Download,
  Undo2,
  Trash2,
  Crown,
  History as HistoryIcon,
  ListOrdered,
  Check,
  Volume2,
  Vibrate,
  FlipVertical2,
  Mic,
  Shuffle,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { TeamArea } from './components/TeamArea';
import { CenterBar } from './components/CenterBar';
import { SoundboardPopover } from './components/SoundboardPopover';
import { Modal } from './components/Modal';
import { ConfirmDialog } from './components/ConfirmDialog';
import { WinnerOverlay } from './components/WinnerOverlay';

import { useAudio } from './hooks/useAudio';
import { useSpeech } from './hooks/useSpeech';
import { useWakeLock } from './hooks/useWakeLock';
import { usePWAInstall } from './hooks/usePWAInstall';

import type { Team, GameState, GameSettings, MatchRecord, PointEvent, ThemeId, TrucoVariant, SoundMode } from './types';
import {
  INITIAL_STATE,
  DEFAULT_SETTINGS,
  WIN_POINTS,
  THEMES,
  VARIANT_STAKES,
} from './constants';

function hydrateGameState(raw: string | null): GameState {
  if (!raw) return INITIAL_STATE;
  try {
    const parsed = JSON.parse(raw);
    return {
      us: {
        name: parsed?.us?.name ?? 'NÓS',
        points: Number(parsed?.us?.points ?? 0),
        wins: Number(parsed?.us?.wins ?? 0),
        ducks: Number(parsed?.us?.ducks ?? 0),
      },
      them: {
        name: parsed?.them?.name ?? 'ELES',
        points: Number(parsed?.them?.points ?? 0),
        wins: Number(parsed?.them?.wins ?? 0),
        ducks: Number(parsed?.them?.ducks ?? 0),
      },
      dealer: parsed?.dealer === 'them' ? 'them' : 'us',
    };
  } catch {
    return INITIAL_STATE;
  }
}

export default function App() {
  useWakeLock();
  const { canInstall, handleInstall } = usePWAInstall();

  const [settings, setSettings] = useState<GameSettings>(() => {
    try {
      const saved = localStorage.getItem('truco_settings_v2');
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const { playSound, playClip, stopClip } = useAudio(settings.soundEnabled, settings.soundMode);
  const { speak, cancelSpeech } = useSpeech(settings.soundEnabled && settings.voiceNarration);
  const theme = THEMES[settings.theme] || THEMES.clube;
  const stakes = VARIANT_STAKES[settings.variant] || VARIANT_STAKES.paulista;

  const vibrate = useCallback(
    (ms: number | number[]) => {
      if (settings.hapticsEnabled && navigator.vibrate) {
        navigator.vibrate(ms);
      }
    },
    [settings.hapticsEnabled],
  );

  const [state, setState] = useState<GameState>(() => hydrateGameState(localStorage.getItem('truco_state')));

  const [history, setHistory] = useState<MatchRecord[]>(() => {
    try {
      const saved = localStorage.getItem('truco_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [pointLog, setPointLog] = useState<PointEvent[]>([]);
  const [stakeIndex, setStakeIndex] = useState(0);
  const [tableShakeKey, setTableShakeKey] = useState(0);

  const [showSoundboard, setShowSoundboard] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [historyTab, setHistoryTab] = useState<'matches' | 'log'>('matches');
  const [showSettings, setShowSettings] = useState(false);
  const [winner, setWinner] = useState<Team | null>(null);

  // Duck/Correu visual feedback
  const [foldBanner, setFoldBanner] = useState<string | null>(null);
  const [foldedStamp, setFoldedStamp] = useState<{ team: Team; ts: number } | null>(null);
  const foldTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stampTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Undo system
  const [undoSnapshot, setUndoSnapshot] = useState<{ state: GameState; stakeIndex: number } | null>(null);
  const [showUndo, setShowUndo] = useState(false);
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Confirm dialog
  const [confirmDialog, setConfirmDialog] = useState<{
    title?: string;
    message: string;
    confirmLabel?: string;
    onConfirm: () => void;
  } | null>(null);

  // Persist state, settings, history
  useEffect(() => {
    localStorage.setItem('truco_state', JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    localStorage.setItem('truco_settings_v2', JSON.stringify(settings));
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme.bgBase);
  }, [settings, theme.bgBase]);

  useEffect(() => {
    localStorage.setItem('truco_history', JSON.stringify(history));
  }, [history]);

  // Derived states
  const isMaoDe11Any = state.us.points === 11 || state.them.points === 11;
  const isMaoDeFerro = state.us.points === 11 && state.them.points === 11;
  const currentStep = stakes[Math.min(stakeIndex, stakes.length - 1)];
  const previousStake = stakeIndex > 0 ? stakes[stakeIndex - 1].points : stakes[0].points;

  // Reset stake if Mão de 11 is entered
  useEffect(() => {
    if (isMaoDe11Any && stakeIndex > 0) {
      setStakeIndex(0);
    }
  }, [isMaoDe11Any, stakeIndex]);

  const showConfirm = useCallback(
    (message: string, onConfirm: () => void, title?: string, confirmLabel?: string) => {
      setConfirmDialog({ title, message, confirmLabel, onConfirm });
    },
    [],
  );

  const triggerUndo = useCallback((prevState: GameState, prevStake: number) => {
    setUndoSnapshot({ state: prevState, stakeIndex: prevStake });
    setShowUndo(true);
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    undoTimerRef.current = setTimeout(() => {
      setShowUndo(false);
      setUndoSnapshot(null);
    }, 3800);
  }, []);

  const handleUndo = useCallback(() => {
    if (!undoSnapshot) return;
    setState(undoSnapshot.state);
    setStakeIndex(undoSnapshot.stakeIndex);
    setPointLog((prev) => prev.slice(1));
    setShowUndo(false);
    setUndoSnapshot(null);
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    playSound('undo');
    vibrate(25);
  }, [undoSnapshot, playSound, vibrate]);

  const finalizeWin = useCallback((winningTeam: Team) => {
    setState((prev) => ({
      us: { ...prev.us, points: 0, wins: prev.us.wins + (winningTeam === 'us' ? 1 : 0) },
      them: { ...prev.them, points: 0, wins: prev.them.wins + (winningTeam === 'them' ? 1 : 0) },
      dealer: prev.dealer === 'us' ? 'them' : 'us',
    }));
    setPointLog([]);
    setStakeIndex(0);
    setWinner(null);
  }, []);

  const handleWin = useCallback(
    (team: Team, winnerName: string) => {
      playSound('win');
      vibrate([80, 45, 80, 45, 180]);
      setWinner(team);
      setShowUndo(false);
      setStakeIndex(0);
      speak(`${winnerName} venceu a queda!`, 950);
    },
    [playSound, vibrate, speak],
  );

  const addPoints = useCallback(
    (
      team: Team,
      delta: number,
      consumeStake = false,
      options?: { isFold?: boolean; foldingTeam?: Team; note?: string },
    ) => {
      if (winner) return;

      const prevPoints = state[team].points;
      const newPoints = Math.min(WIN_POINTS, Math.max(0, prevPoints + delta));
      if (newPoints === prevPoints) return;

      const actualDelta = newPoints - prevPoints;
      triggerUndo(state, stakeIndex);

      const nextUsPoints = team === 'us' ? newPoints : state.us.points;
      const nextThemPoints = team === 'them' ? newPoints : state.them.points;

      setState((prev) => {
        const next: GameState = {
          us: { ...prev.us },
          them: { ...prev.them },
          dealer: actualDelta > 0 ? (prev.dealer === 'us' ? 'them' : 'us') : prev.dealer,
        };
        next[team].points = newPoints;
        if (options?.foldingTeam) {
          next[options.foldingTeam].ducks += 1;
        }
        return next;
      });

      const wasEscalatedWin = consumeStake && stakeIndex > 0 && !options?.isFold;
      const stakeLabelForNote = wasEscalatedWin ? `Ganhou ${currentStep.label}` : options?.note;

      setPointLog((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          team,
          teamName: state[team].name,
          delta: actualDelta,
          resultingScore: newPoints,
          note: stakeLabelForNote,
          time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev.slice(0, 39),
      ]);

      if (consumeStake && stakeIndex > 0) {
        setStakeIndex(0);
      }

      if (newPoints >= WIN_POINTS) {
        setTimeout(() => handleWin(team, state[team].name), 90);
      } else if (options?.isFold) {
        playSound('correu');
        vibrate([35, 25, 35]);
        const loserName = options.foldingTeam ? state[options.foldingTeam].name : '';
        speak(`${loserName} correu! ${state.us.name} ${nextUsPoints}, ${state.them.name} ${nextThemPoints}`, 650);
      } else if (wasEscalatedWin) {
        playSound('trucoWin');
        vibrate([45, 25, 65]);
        speak(`${state[team].name} levou! ${nextUsPoints} a ${nextThemPoints}`, 900);
      } else if (nextUsPoints === 11 && nextThemPoints === 11) {
        playSound('maoDe11');
        vibrate([45, 35, 75]);
        speak('Mão de ferro! Onze a onze!', 250);
      } else if (newPoints === 11 && prevPoints < 11) {
        playSound('maoDe11');
        vibrate([40, 35, 65]);
        speak(`Mão de onze para ${state[team].name}!`, 250);
      } else if (actualDelta > 0) {
        playSound('point', newPoints);
        vibrate(38);
        speak(`${state.us.name} ${nextUsPoints}, ${state.them.name} ${nextThemPoints}`, 180);
      } else {
        playSound('minus');
        vibrate(18);
      }
    },
    [winner, state, stakeIndex, currentStep.label, triggerUndo, handleWin, playSound, vibrate, speak],
  );

  // Inverted Correu: user taps "🦆 Correu" ON THE TEAM THAT FLED -> points go to the OTHER team!
  const handleTeamFolded = useCallback(
    (foldingTeam: Team) => {
      if (winner || stakeIndex === 0) return;
      const winningTeam: Team = foldingTeam === 'us' ? 'them' : 'us';
      const pts = previousStake;
      const label = currentStep.label;
      const loserName = state[foldingTeam].name;
      const winnerName = state[winningTeam].name;

      addPoints(winningTeam, pts, true, {
        isFold: true,
        foldingTeam,
        note: `${loserName} correu (${label})`,
      });

      setFoldedStamp({ team: foldingTeam, ts: Date.now() });
      if (stampTimerRef.current) clearTimeout(stampTimerRef.current);
      stampTimerRef.current = setTimeout(() => setFoldedStamp(null), 1350);

      setFoldBanner(`🦆 ${loserName} correu! +${pts} para ${winnerName}`);
      if (foldTimerRef.current) clearTimeout(foldTimerRef.current);
      foldTimerRef.current = setTimeout(() => setFoldBanner(null), 2300);
    },
    [winner, stakeIndex, previousStake, currentStep.label, state, addPoints],
  );

  const handleEscalateStake = useCallback(() => {
    if (winner || isMaoDe11Any) return;
    if (stakeIndex < stakes.length - 1) {
      const next = stakeIndex + 1;
      setStakeIndex(next);
      setTableShakeKey((k) => k + 1);
      playSound('truco', next);
      vibrate([55, 30, 75]);
    }
  }, [winner, isMaoDe11Any, stakeIndex, stakes.length, playSound, vibrate]);

  const handleCancelStake = useCallback(() => {
    setStakeIndex(0);
    stopClip();
    playSound('click');
    vibrate(18);
  }, [playSound, stopClip, vibrate]);

  const handleToggleDealer = useCallback(() => {
    setState((prev) => ({ ...prev, dealer: prev.dealer === 'us' ? 'them' : 'us' }));
    playSound('click');
    vibrate(15);
  }, [playSound, vibrate]);

  const handleRename = useCallback((team: Team, newName: string) => {
    setState((prev) => ({
      ...prev,
      [team]: { ...prev[team], name: newName },
    }));
  }, []);

  const resetMatch = useCallback(() => {
    showConfirm(
      'Os pontos da queda atual voltarão para zero. As quedas vencidas e o Patômetro serão mantidos.',
      () => {
        setState((prev) => ({
          ...prev,
          us: { ...prev.us, points: 0 },
          them: { ...prev.them, points: 0 },
        }));
        setPointLog([]);
        setStakeIndex(0);
        setConfirmDialog(null);
        stopClip();
        cancelSpeech();
        playSound('undo');
      },
      'Zerar queda atual?',
      'Zerar',
    );
  }, [showConfirm, stopClip, cancelSpeech, playSound]);

  const newGame = useCallback(() => {
    showConfirm(
      'Isso encerrará a série atual e salvará o placar de quedas e o Patômetro no histórico.',
      () => {
        if (state.us.wins > 0 || state.them.wins > 0) {
          setHistory((prev) => [
            {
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
            },
            ...prev,
          ]);
        }
        setState({
          us: { name: state.us.name, points: 0, wins: 0, ducks: 0 },
          them: { name: state.them.name, points: 0, wins: 0, ducks: 0 },
          dealer: 'us',
        });
        setPointLog([]);
        setStakeIndex(0);
        setConfirmDialog(null);
        setShowSettings(false);
        stopClip();
        cancelSpeech();
        playSound('undo');
      },
      'Encerrar jogo atual?',
      'Encerrar',
    );
  }, [showConfirm, state, settings.variant, stopClip, cancelSpeech, playSound]);

  const clearHistory = useCallback(() => {
    showConfirm(
      'Todas as partidas salvas no histórico serão removidas permanentemente.',
      () => {
        setHistory([]);
        setConfirmDialog(null);
      },
      'Limpar histórico?',
      'Limpar',
    );
  }, [showConfirm]);

  const updateSetting = <K extends keyof GameSettings>(key: K, value: GameSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    if (key === 'variant') setStakeIndex(0);
    if (key === 'soundEnabled' && value === false) {
      stopClip();
      cancelSpeech();
    }
    playSound('click');
  };

  const loserTeam: Team | null = winner ? (winner === 'us' ? 'them' : 'us') : null;

  return (
    <motion.main
      key={tableShakeKey > 0 ? undefined : 'root'}
      animate={tableShakeKey > 0 ? { x: [0, -4, 4, -2, 2, 0] } : { x: 0 }}
      transition={{ duration: 0.28 }}
      className="flex flex-col landscape:flex-row h-[100dvh] w-screen overflow-hidden select-none"
      style={{ backgroundColor: theme.bgBase, color: theme.inkPrimary }}
    >
      {/* Top / Left: ELES */}
      <TeamArea
        team="them"
        data={state.them}
        theme={theme}
        currentStake={currentStep.points}
        stakeLabel={currentStep.label}
        isStakeEscalated={stakeIndex > 0}
        isMaoDeFerro={isMaoDeFerro}
        isDealer={state.dealer === 'them'}
        showDealer={settings.showDealer}
        justFoldedTimestamp={foldedStamp?.team === 'them' ? foldedStamp.ts : null}
        onAdd={(p, consume) => addPoints('them', p, consume)}
        onThisTeamFolded={() => handleTeamFolded('them')}
        onToggleDealer={handleToggleDealer}
        onRename={(name) => handleRename('them', name)}
        isWinner={winner === 'them'}
        inverted={true}
        flipped={settings.flipOpponent}
      />

      {/* Signature Center Rail with TRUCO! Escalation & Soundboard */}
      <CenterBar
        theme={theme}
        currentStep={currentStep}
        stakeIndex={stakeIndex}
        maxStakeIndex={stakes.length - 1}
        isMaoDe11Any={isMaoDe11Any}
        isMaoDeFerro={isMaoDeFerro}
        soundEnabled={settings.soundEnabled}
        flipOpponent={settings.flipOpponent}
        soundboardOpen={showSoundboard}
        onEscalateStake={handleEscalateStake}
        onCancelStake={handleCancelStake}
        onToggleSound={() => updateSetting('soundEnabled', !settings.soundEnabled)}
        onToggleSoundboard={() => {
          playSound('click');
          setShowSoundboard((v) => !v);
        }}
        onToggleFlip={() => updateSetting('flipOpponent', !settings.flipOpponent)}
        onResetMatch={resetMatch}
        onOpenHistory={() => {
          playSound('click');
          setShowHistory(true);
        }}
        onOpenSettings={() => {
          playSound('click');
          setShowSettings(true);
        }}
      />

      {/* Bottom / Right: NÓS */}
      <TeamArea
        team="us"
        data={state.us}
        theme={theme}
        currentStake={currentStep.points}
        stakeLabel={currentStep.label}
        isStakeEscalated={stakeIndex > 0}
        isMaoDeFerro={isMaoDeFerro}
        isDealer={state.dealer === 'us'}
        showDealer={settings.showDealer}
        justFoldedTimestamp={foldedStamp?.team === 'us' ? foldedStamp.ts : null}
        onAdd={(p, consume) => addPoints('us', p, consume)}
        onThisTeamFolded={() => handleTeamFolded('us')}
        onToggleDealer={handleToggleDealer}
        onRename={(name) => handleRename('us', name)}
        isWinner={winner === 'us'}
      />

      {/* Floating Duck/Correu Toast */}
      <AnimatePresence>
        {foldBanner && (
          <motion.div
            initial={{ y: -24, opacity: 0, scale: 0.92 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -20, opacity: 0, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 420, damping: 26 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-full shadow-2xl backdrop-blur-md text-xs sm:text-sm font-bold whitespace-nowrap pointer-events-none"
            style={{
              backgroundColor: `${theme.dockBg}F2`,
              border: `1px solid ${theme.gold}70`,
              color: theme.gold,
            }}
          >
            {foldBanner}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Undo Toast */}
      <AnimatePresence>
        {showUndo && (
          <motion.button
            initial={{ y: 50, opacity: 0, scale: 0.92 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 420, damping: 26 }}
            onClick={handleUndo}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 px-5 py-2.5 rounded-full shadow-2xl active:scale-95 transition-transform backdrop-blur-md"
            style={{
              backgroundColor: `${theme.dockBg}EB`,
              border: `1px solid ${theme.gold}55`,
              color: theme.inkPrimary,
            }}
          >
            <Undo2 size={15} style={{ color: theme.gold }} />
            <span className="text-xs font-bold uppercase tracking-wider">Desfazer lance</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Soundboard Popover + Modals & Overlays */}
      <AnimatePresence>
        {showSoundboard && (
          <SoundboardPopover
            theme={theme}
            onPlayClip={(id) => {
              if (!settings.soundEnabled) {
                setSettings((prev) => ({ ...prev, soundEnabled: true }));
              }
              playClip(id, 0.96);
              vibrate(30);
            }}
            onStopClip={stopClip}
            onClose={() => setShowSoundboard(false)}
          />
        )}

        {showHistory && (
          <Modal
            onClose={() => setShowHistory(false)}
            title="Histórico"
            subtitle="Quedas registradas, Patômetro e lances da rodada atual"
            theme={theme}
          >
            {/* Tabs */}
            <div
              className="flex p-1 rounded-2xl mb-5"
              style={{
                backgroundColor: 'rgba(255,255,255,0.05)',
                border: `1px solid ${theme.borderSubtle}`,
              }}
            >
              <button
                onClick={() => setHistoryTab('matches')}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all"
                style={{
                  backgroundColor: historyTab === 'matches' ? theme.gold : 'transparent',
                  color: historyTab === 'matches' ? '#14110A' : theme.inkMuted,
                }}
              >
                <HistoryIcon size={14} />
                Partidas ({history.length})
              </button>
              <button
                onClick={() => setHistoryTab('log')}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all"
                style={{
                  backgroundColor: historyTab === 'log' ? theme.gold : 'transparent',
                  color: historyTab === 'log' ? '#14110A' : theme.inkMuted,
                }}
              >
                <ListOrdered size={14} />
                Lances ({pointLog.length})
              </button>
            </div>

            {historyTab === 'matches' ? (
              <div className="space-y-3">
                {history.length === 0 ? (
                  <div className="text-center py-14">
                    <Crown size={36} className="mx-auto mb-3 opacity-30" style={{ color: theme.gold }} />
                    <p className="font-editorial text-lg mb-1" style={{ color: theme.inkPrimary }}>
                      Nenhuma partida salva ainda
                    </p>
                    <p className="text-xs" style={{ color: theme.inkMuted }}>
                      Ao encerrar um jogo nas configurações, o placar de quedas aparece aqui.
                    </p>
                  </div>
                ) : (
                  <>
                    {history.map((h, i) => {
                      const usWon = h.usWins > h.themWins;
                      const themWon = h.themWins > h.usWins;
                      return (
                        <motion.div
                          key={h.id}
                          initial={{ y: 10, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          transition={{ delay: i * 0.04 }}
                          className="p-4 rounded-2xl"
                          style={{
                            backgroundColor: 'rgba(255,255,255,0.04)',
                            border: `1px solid ${theme.borderSubtle}`,
                          }}
                        >
                          <div className="flex items-center justify-between text-[11px] mb-3" style={{ color: theme.inkMuted }}>
                            <span>{h.date}</span>
                            {h.variant && (
                              <span className="uppercase tracking-wider font-semibold">
                                Truco {h.variant === 'paulista' ? 'Paulista' : 'Mineiro'}
                              </span>
                            )}
                          </div>
                          <div className="flex justify-between items-center">
                            <div className="flex-1 text-center">
                              <div
                                className="font-editorial font-bold text-sm flex items-center justify-center gap-1"
                                style={{ color: usWon ? theme.usAccent : theme.inkMuted }}
                              >
                                {usWon && <Crown size={13} />}
                                {h.usName}
                              </div>
                              <div className="font-score font-black text-3xl mt-0.5" style={{ color: usWon ? theme.inkPrimary : theme.inkMuted }}>
                                {h.usWins}
                              </div>
                              {(h.usDucks ?? 0) > 0 && (
                                <div className="text-[11px] mt-0.5" style={{ color: theme.gold }}>
                                  🦆 {h.usDucks}×
                                </div>
                              )}
                            </div>
                            <div className="font-editorial text-sm px-3 opacity-40">×</div>
                            <div className="flex-1 text-center">
                              <div
                                className="font-editorial font-bold text-sm flex items-center justify-center gap-1"
                                style={{ color: themWon ? theme.themAccent : theme.inkMuted }}
                              >
                                {themWon && <Crown size={13} />}
                                {h.themName}
                              </div>
                              <div className="font-score font-black text-3xl mt-0.5" style={{ color: themWon ? theme.inkPrimary : theme.inkMuted }}>
                                {h.themWins}
                              </div>
                              {(h.themDucks ?? 0) > 0 && (
                                <div className="text-[11px] mt-0.5" style={{ color: theme.gold }}>
                                  🦆 {h.themDucks}×
                                </div>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}

                    <button
                      onClick={clearHistory}
                      className="w-full mt-4 py-3.5 rounded-2xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 active:scale-95 transition-transform"
                      style={{
                        backgroundColor: 'rgba(217, 93, 93, 0.12)',
                        color: theme.themAccent,
                        border: `1px solid ${theme.themAccent}35`,
                      }}
                    >
                      <Trash2 size={14} />
                      Limpar Histórico
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                {pointLog.length === 0 ? (
                  <div className="text-center py-14">
                    <ListOrdered size={34} className="mx-auto mb-3 opacity-30" style={{ color: theme.gold }} />
                    <p className="font-editorial text-lg mb-1" style={{ color: theme.inkPrimary }}>
                      Nenhum lance na queda atual
                    </p>
                    <p className="text-xs" style={{ color: theme.inkMuted }}>
                      Cada ponto marcado fica registrado aqui para tirar qualquer dúvida na mesa.
                    </p>
                  </div>
                ) : (
                  pointLog.map((ev) => {
                    const isUsEv = ev.team === 'us';
                    const accent = isUsEv ? theme.usAccent : theme.themAccent;
                    return (
                      <div
                        key={ev.id}
                        className="flex items-center justify-between px-4 py-3 rounded-2xl"
                        style={{
                          backgroundColor: 'rgba(255,255,255,0.035)',
                          border: `1px solid ${theme.borderSubtle}`,
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className="font-score font-black text-xl w-9 text-center py-0.5 rounded-lg"
                            style={{
                              backgroundColor: `${accent}20`,
                              color: accent,
                            }}
                          >
                            {ev.delta > 0 ? `+${ev.delta}` : ev.delta}
                          </span>
                          <div>
                            <p className="font-bold text-sm" style={{ color: theme.inkPrimary }}>
                              {ev.teamName}
                              {ev.note && (
                                <span className="ml-2 text-[11px] font-semibold" style={{ color: theme.gold }}>
                                  · {ev.note}
                                </span>
                              )}
                            </p>
                            <p className="text-[11px]" style={{ color: theme.inkMuted }}>
                              Foi para {ev.resultingScore} pts
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-mono opacity-55" style={{ color: theme.inkMuted }}>
                          {ev.time}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </Modal>
        )}

        {showSettings && (
          <Modal
            onClose={() => setShowSettings(false)}
            title="Mesa & Regras"
            subtitle="Personalize a modalidade, os áudios, o visual e as duplas"
            theme={theme}
          >
            <div className="space-y-6">
              {/* Variant selector */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest mb-2.5" style={{ color: theme.inkMuted }}>
                  Modalidade de Truco
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['paulista', 'mineiro'] as TrucoVariant[]).map((v) => {
                    const active = settings.variant === v;
                    return (
                      <button
                        key={v}
                        onClick={() => updateSetting('variant', v)}
                        className="p-3.5 rounded-2xl text-left transition-all active:scale-[0.98]"
                        style={{
                          backgroundColor: active ? `${theme.gold}1A` : 'rgba(255,255,255,0.035)',
                          border: `1px solid ${active ? theme.gold : theme.borderSubtle}`,
                        }}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-editorial font-bold text-base" style={{ color: theme.inkPrimary }}>
                            {v === 'paulista' ? 'Paulista' : 'Mineiro'}
                          </span>
                          {active && <Check size={15} style={{ color: theme.gold }} />}
                        </div>
                        <span className="text-[11px] font-medium" style={{ color: theme.inkMuted }}>
                          {v === 'paulista' ? '1 · 3 · 6 · 9 · 12 pts' : '2 · 4 · 6 · 10 · 12 pts'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sound Style Selector */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest mb-2.5" style={{ color: theme.inkMuted }}>
                  Estilo de Áudio
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {([
                    { id: 'divertido', title: 'Zoação & Vozes', desc: 'Trucooo, Toma e Quack' },
                    { id: 'classico', title: 'Clássico Acústico', desc: 'Apenas mesa e cartas' },
                  ] as { id: SoundMode; title: string; desc: string }[]).map((m) => {
                    const active = settings.soundMode === m.id;
                    return (
                      <button
                        key={m.id}
                        onClick={() => updateSetting('soundMode', m.id)}
                        className="p-3.5 rounded-2xl text-left transition-all active:scale-[0.98]"
                        style={{
                          backgroundColor: active ? `${theme.gold}1A` : 'rgba(255,255,255,0.035)',
                          border: `1px solid ${active ? theme.gold : theme.borderSubtle}`,
                        }}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-editorial font-bold text-sm" style={{ color: theme.inkPrimary }}>
                            {m.title}
                          </span>
                          {active && <Check size={15} style={{ color: theme.gold }} />}
                        </div>
                        <span className="text-[11px] font-medium" style={{ color: theme.inkMuted }}>
                          {m.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Theme selector */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest mb-2.5" style={{ color: theme.inkMuted }}>
                  Estilo da Mesa
                </label>
                <div className="space-y-2">
                  {(Object.keys(THEMES) as ThemeId[]).map((tid) => {
                    const t = THEMES[tid];
                    const active = settings.theme === tid;
                    return (
                      <button
                        key={tid}
                        onClick={() => updateSetting('theme', tid)}
                        className="w-full p-3.5 rounded-2xl flex items-center justify-between transition-all active:scale-[0.99]"
                        style={{
                          backgroundColor: active ? `${theme.gold}16` : 'rgba(255,255,255,0.035)',
                          border: `1px solid ${active ? theme.gold : theme.borderSubtle}`,
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex -space-x-1.5">
                            <span
                              className="w-6 h-6 rounded-full border border-white/20"
                              style={{ backgroundColor: t.usSurface }}
                            />
                            <span
                              className="w-6 h-6 rounded-full border border-white/20"
                              style={{ backgroundColor: t.themSurface }}
                            />
                            <span
                              className="w-6 h-6 rounded-full border border-white/20"
                              style={{ backgroundColor: t.usAccent }}
                            />
                          </div>
                          <div className="text-left">
                            <p className="font-editorial font-bold text-sm" style={{ color: theme.inkPrimary }}>
                              {t.name}
                            </p>
                            <p className="text-[11px]" style={{ color: theme.inkMuted }}>
                              {t.subtitle}
                            </p>
                          </div>
                        </div>
                        {active && <Check size={16} style={{ color: theme.gold }} />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Team names */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest mb-2" style={{ color: theme.usAccent }}>
                    Sua Dupla
                  </label>
                  <input
                    type="text"
                    maxLength={18}
                    value={state.us.name}
                    onChange={(e) => handleRename('us', e.target.value)}
                    className="w-full rounded-2xl px-3.5 py-3 font-editorial font-bold text-base focus:outline-none transition-colors"
                    style={{
                      backgroundColor: 'rgba(255,255,255,0.05)',
                      border: `1px solid ${theme.borderSubtle}`,
                      color: theme.inkPrimary,
                    }}
                    enterKeyHint="done"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest mb-2" style={{ color: theme.themAccent }}>
                    Adversários
                  </label>
                  <input
                    type="text"
                    maxLength={18}
                    value={state.them.name}
                    onChange={(e) => handleRename('them', e.target.value)}
                    className="w-full rounded-2xl px-3.5 py-3 font-editorial font-bold text-base focus:outline-none transition-colors"
                    style={{
                      backgroundColor: 'rgba(255,255,255,0.05)',
                      border: `1px solid ${theme.borderSubtle}`,
                      color: theme.inkPrimary,
                    }}
                    enterKeyHint="done"
                  />
                </div>
              </div>

              {/* Toggles */}
              <div
                className="rounded-2xl divide-y"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.035)',
                  border: `1px solid ${theme.borderSubtle}`,
                  borderColor: theme.borderSubtle,
                }}
              >
                <button
                  onClick={() => updateSetting('soundEnabled', !settings.soundEnabled)}
                  className="w-full flex items-center justify-between px-4 py-3.5"
                >
                  <span className="flex items-center gap-3 text-sm font-semibold" style={{ color: theme.inkPrimary }}>
                    <Volume2 size={16} style={{ color: theme.gold }} />
                    Sons ativados
                  </span>
                  <span
                    className="w-11 h-6 rounded-full p-0.5 transition-colors flex items-center"
                    style={{
                      backgroundColor: settings.soundEnabled ? theme.gold : 'rgba(255,255,255,0.14)',
                      justifyContent: settings.soundEnabled ? 'flex-end' : 'flex-start',
                    }}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow" />
                  </span>
                </button>

                <button
                  onClick={() => updateSetting('voiceNarration', !settings.voiceNarration)}
                  className="w-full flex items-center justify-between px-4 py-3.5"
                  style={{ borderColor: theme.borderSubtle }}
                >
                  <span className="flex items-center gap-3 text-sm font-semibold" style={{ color: theme.inkPrimary }}>
                    <Mic size={16} style={{ color: theme.gold }} />
                    Narração do placar (Voz PT-BR)
                  </span>
                  <span
                    className="w-11 h-6 rounded-full p-0.5 transition-colors flex items-center"
                    style={{
                      backgroundColor: settings.voiceNarration ? theme.gold : 'rgba(255,255,255,0.14)',
                      justifyContent: settings.voiceNarration ? 'flex-end' : 'flex-start',
                    }}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow" />
                  </span>
                </button>

                <button
                  onClick={() => updateSetting('showDealer', !settings.showDealer)}
                  className="w-full flex items-center justify-between px-4 py-3.5"
                  style={{ borderColor: theme.borderSubtle }}
                >
                  <span className="flex items-center gap-3 text-sm font-semibold" style={{ color: theme.inkPrimary }}>
                    <Shuffle size={16} style={{ color: theme.gold }} />
                    Indicar quem dá as cartas
                  </span>
                  <span
                    className="w-11 h-6 rounded-full p-0.5 transition-colors flex items-center"
                    style={{
                      backgroundColor: settings.showDealer ? theme.gold : 'rgba(255,255,255,0.14)',
                      justifyContent: settings.showDealer ? 'flex-end' : 'flex-start',
                    }}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow" />
                  </span>
                </button>

                <button
                  onClick={() => updateSetting('hapticsEnabled', !settings.hapticsEnabled)}
                  className="w-full flex items-center justify-between px-4 py-3.5"
                  style={{ borderColor: theme.borderSubtle }}
                >
                  <span className="flex items-center gap-3 text-sm font-semibold" style={{ color: theme.inkPrimary }}>
                    <Vibrate size={16} style={{ color: theme.gold }} />
                    Vibração tátil
                  </span>
                  <span
                    className="w-11 h-6 rounded-full p-0.5 transition-colors flex items-center"
                    style={{
                      backgroundColor: settings.hapticsEnabled ? theme.gold : 'rgba(255,255,255,0.14)',
                      justifyContent: settings.hapticsEnabled ? 'flex-end' : 'flex-start',
                    }}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow" />
                  </span>
                </button>

                <button
                  onClick={() => updateSetting('flipOpponent', !settings.flipOpponent)}
                  className="w-full flex items-center justify-between px-4 py-3.5"
                  style={{ borderColor: theme.borderSubtle }}
                >
                  <span className="flex items-center gap-3 text-sm font-semibold" style={{ color: theme.inkPrimary }}>
                    <FlipVertical2 size={16} style={{ color: theme.gold }} />
                    Modo Mesa (virar topo 180°)
                  </span>
                  <span
                    className="w-11 h-6 rounded-full p-0.5 transition-colors flex items-center"
                    style={{
                      backgroundColor: settings.flipOpponent ? theme.gold : 'rgba(255,255,255,0.14)',
                      justifyContent: settings.flipOpponent ? 'flex-end' : 'flex-start',
                    }}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow" />
                  </span>
                </button>
              </div>

              {/* Actions */}
              <div className="space-y-2.5 pt-1">
                <button
                  onClick={newGame}
                  className="w-full font-bold text-sm py-3.5 rounded-2xl active:scale-[0.98] transition-all"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.06)',
                    color: theme.inkPrimary,
                    border: `1px solid ${theme.borderSubtle}`,
                  }}
                >
                  Encerrar Jogo e Salvar no Histórico
                </button>

                {canInstall && (
                  <button
                    onClick={handleInstall}
                    className="w-full font-bold text-sm py-3.5 rounded-2xl flex items-center justify-center gap-2 active:scale-[0.98] transition-all btn-tactile"
                    style={{
                      backgroundColor: theme.gold,
                      color: '#14110A',
                    }}
                  >
                    <Download size={18} />
                    Instalar Aplicativo (PWA)
                  </button>
                )}
              </div>
            </div>
          </Modal>
        )}

        {confirmDialog && (
          <ConfirmDialog
            title={confirmDialog.title}
            message={confirmDialog.message}
            confirmLabel={confirmDialog.confirmLabel}
            theme={theme}
            onConfirm={confirmDialog.onConfirm}
            onCancel={() => setConfirmDialog(null)}
          />
        )}

        {winner && loserTeam && (
          <WinnerOverlay
            winnerName={state[winner].name}
            loserName={state[loserTeam].name}
            winnerPoints={state[winner].points}
            loserPoints={state[loserTeam].points}
            usName={state.us.name}
            themName={state.them.name}
            usWins={state.us.wins + (winner === 'us' ? 1 : 0)}
            themWins={state.them.wins + (winner === 'them' ? 1 : 0)}
            loserDucks={state[loserTeam].ducks}
            totalDucks={state.us.ducks + state.them.ducks}
            theme={theme}
            onNextRound={() => finalizeWin(winner)}
          />
        )}
      </AnimatePresence>
    </motion.main>
  );
}
