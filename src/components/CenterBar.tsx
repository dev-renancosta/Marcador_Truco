import { RotateCcw, History, SlidersHorizontal, Volume2, VolumeX, FlipVertical2, X, Megaphone } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { StakeStep, ThemePalette } from '../types';

interface CenterBarProps {
  theme: ThemePalette;
  currentStep: StakeStep;
  stakeIndex: number;
  maxStakeIndex: number;
  isMaoDe11Any: boolean;
  isMaoDeFerro: boolean;
  soundEnabled: boolean;
  flipOpponent: boolean;
  soundboardOpen: boolean;
  onEscalateStake: () => void;
  onCancelStake: () => void;
  onToggleSound: () => void;
  onToggleSoundboard: () => void;
  onToggleFlip: () => void;
  onResetMatch: () => void;
  onOpenHistory: () => void;
  onOpenSettings: () => void;
}

export function CenterBar({
  theme,
  currentStep,
  stakeIndex,
  maxStakeIndex,
  isMaoDe11Any,
  isMaoDeFerro,
  soundEnabled,
  flipOpponent,
  soundboardOpen,
  onEscalateStake,
  onCancelStake,
  onToggleSound,
  onToggleSoundboard,
  onToggleFlip,
  onResetMatch,
  onOpenHistory,
  onOpenSettings,
}: CenterBarProps) {
  const isEscalated = stakeIndex > 0;
  const canEscalate = !isMaoDe11Any && stakeIndex < maxStakeIndex;

  const iconBtnClass =
    'p-2 rounded-full transition-all active:scale-90 flex items-center justify-center';

  return (
    <div
      className="relative z-20 flex landscape:flex-col items-center justify-between px-2.5 sm:px-3 py-1.5 landscape:px-1.5 landscape:py-3 shrink-0"
      style={{
        backgroundColor: theme.dockBg,
        borderTop: `1px solid ${theme.borderSubtle}`,
        borderBottom: `1px solid ${theme.borderSubtle}`,
      }}
    >
      {/* Left / Top utility cluster */}
      <div className="flex landscape:flex-col items-center gap-0.5 sm:gap-1">
        <button
          onClick={onToggleSound}
          className={iconBtnClass}
          style={{ color: soundEnabled ? theme.inkPrimary : theme.inkMuted }}
          title={soundEnabled ? 'Silenciar sons' : 'Ativar sons'}
          aria-label={soundEnabled ? 'Silenciar sons' : 'Ativar sons'}
        >
          {soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} className="opacity-55" />}
        </button>

        <button
          onClick={onToggleSoundboard}
          className={iconBtnClass}
          style={{
            color: soundboardOpen ? theme.gold : theme.inkMuted,
            backgroundColor: soundboardOpen ? `${theme.gold}20` : 'transparent',
          }}
          title="Áudios e zoação da mesa"
          aria-label="Abrir áudios de zoação"
        >
          <Megaphone size={17} />
        </button>

        <button
          onClick={onToggleFlip}
          className={iconBtnClass}
          style={{
            color: flipOpponent ? theme.gold : theme.inkMuted,
            backgroundColor: flipOpponent ? `${theme.gold}1A` : 'transparent',
          }}
          title="Virar placar adversário (Modo Mesa)"
          aria-label="Virar placar adversário"
        >
          <FlipVertical2 size={17} />
        </button>
      </div>

      {/* Centerpiece: Interactive TRUCO! Escalation Pill */}
      <div className="flex landscape:flex-col items-center gap-1.5">
        {isMaoDe11Any ? (
          <div
            className="px-4 py-1.5 rounded-full text-xs font-editorial font-bold uppercase tracking-widest"
            style={{
              backgroundColor: `${theme.gold}1A`,
              color: theme.gold,
              border: `1px solid ${theme.gold}50`,
            }}
          >
            {isMaoDeFerro ? 'Mão de Ferro' : 'Mão de 11'}
          </div>
        ) : (
          <div className="flex landscape:flex-col items-center gap-1.5">
            <motion.button
              whileTap={canEscalate ? { scale: 0.93 } : undefined}
              onClick={canEscalate ? onEscalateStake : undefined}
              disabled={!canEscalate}
              className="relative px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full flex items-center gap-2 transition-all btn-tactile disabled:opacity-90"
              style={{
                backgroundColor: isEscalated ? theme.gold : 'rgba(255,255,255,0.06)',
                color: isEscalated ? '#14110A' : theme.gold,
                border: `1px solid ${isEscalated ? theme.gold : `${theme.gold}55`}`,
              }}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={currentStep.points}
                  initial={{ y: 6, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -6, opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  className="font-editorial font-black text-xs sm:text-base tracking-wider uppercase leading-none whitespace-nowrap"
                >
                  {isEscalated
                    ? canEscalate
                      ? `VALE ${currentStep.points} · ${currentStep.callLabel}`
                      : `VALE ${currentStep.points}!`
                    : currentStep.callLabel}
                </motion.span>
              </AnimatePresence>
            </motion.button>

            <AnimatePresence>
              {isEscalated && (
                <motion.button
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  onClick={onCancelStake}
                  className="p-1.5 rounded-full transition-transform active:scale-90"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.08)',
                    color: theme.inkMuted,
                    border: `1px solid ${theme.borderSubtle}`,
                  }}
                  title="Cancelar aposta da mão"
                  aria-label="Cancelar aposta da mão"
                >
                  <X size={14} />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Right / Bottom utility cluster */}
      <div className="flex landscape:flex-col items-center gap-0.5 sm:gap-1">
        <button
          onClick={onResetMatch}
          className={iconBtnClass}
          style={{ color: theme.inkMuted }}
          title="Zerar queda atual"
          aria-label="Zerar queda atual"
        >
          <RotateCcw size={17} />
        </button>

        <button
          onClick={onOpenHistory}
          className={iconBtnClass}
          style={{ color: theme.inkMuted }}
          title="Histórico e lances"
          aria-label="Histórico e lances"
        >
          <History size={17} />
        </button>

        <button
          onClick={onOpenSettings}
          className={iconBtnClass}
          style={{ color: theme.inkMuted }}
          title="Configurações"
          aria-label="Configurações"
        >
          <SlidersHorizontal size={17} />
        </button>
      </div>
    </div>
  );
}
