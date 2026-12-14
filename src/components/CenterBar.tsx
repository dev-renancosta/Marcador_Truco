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
  const woodUrl = `${import.meta.env.BASE_URL}textures/wood-rail.webp`;

  const iconBtnClass =
    'p-2 rounded-full wood-icon-btn transition-all active:scale-90 flex items-center justify-center';

  return (
    <div
      className="relative z-20 flex landscape:flex-col items-center justify-between px-3 py-2 landscape:px-2 landscape:py-3 shrink-0"
      style={{
        backgroundColor: '#26170F',
        backgroundImage: `linear-gradient(180deg, rgba(255,220,175,0.12) 0%, rgba(16,8,4,0.32) 100%), url(${woodUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        borderTop: '2px solid rgba(235, 195, 118, 0.35)',
        borderBottom: '2px solid rgba(0, 0, 0, 0.72)',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.75), 0 -4px 16px rgba(0, 0, 0, 0.5)',
      }}
    >
      {/* Brass corner rivets on the walnut wood rail */}
      <span className="brass-rivet pointer-events-none absolute top-1 left-1.5 opacity-75" />
      <span className="brass-rivet pointer-events-none absolute top-1 right-1.5 opacity-75" />
      <span className="brass-rivet pointer-events-none absolute bottom-1 left-1.5 opacity-75" />
      <span className="brass-rivet pointer-events-none absolute bottom-1 right-1.5 opacity-75" />

      {/* Left / Top utility cluster */}
      <div className="flex landscape:flex-col items-center gap-1.5">
        <button
          onClick={onToggleSound}
          className={iconBtnClass}
          style={{ color: soundEnabled ? '#FAF3E3' : '#9B8B7A' }}
          title={soundEnabled ? 'Silenciar sons' : 'Ativar sons'}
          aria-label={soundEnabled ? 'Silenciar sons' : 'Ativar sons'}
        >
          {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} className="opacity-65" />}
        </button>

        <button
          onClick={onToggleSoundboard}
          className={iconBtnClass}
          style={{
            color: soundboardOpen ? '#F6D884' : '#D9C9B4',
            border: soundboardOpen ? '1px solid rgba(246, 216, 132, 0.65)' : '1px solid transparent',
          }}
          title="Áudios e zoação da mesa"
          aria-label="Abrir áudios de zoação"
        >
          <Megaphone size={16} />
        </button>

        <button
          onClick={onToggleFlip}
          className={iconBtnClass}
          style={{
            color: flipOpponent ? '#F6D884' : '#D9C9B4',
            border: flipOpponent ? '1px solid rgba(246, 216, 132, 0.65)' : '1px solid transparent',
          }}
          title="Virar placar adversário (Modo Mesa)"
          aria-label="Virar placar adversário"
        >
          <FlipVertical2 size={16} />
        </button>
      </div>

      {/* Centerpiece: Heavy Brass / Crimson TRUCO! Slam Medallion */}
      <div className="flex landscape:flex-col items-center gap-1.5">
        {isMaoDe11Any ? (
          <div
            className="px-4 py-1.5 rounded-full text-xs font-editorial font-black uppercase tracking-widest shadow-lg"
            style={{
              background: 'linear-gradient(180deg, #2A1C10 0%, #160E08 100%)',
              color: '#F6D884',
              border: '1.5px solid rgba(246, 216, 132, 0.65)',
            }}
          >
            {isMaoDeFerro ? 'Mão de Ferro' : 'Mão de 11'}
          </div>
        ) : (
          <div className="flex landscape:flex-col items-center gap-1.5 -mt-0.5">
            <button
              onClick={canEscalate ? onEscalateStake : undefined}
              disabled={!canEscalate}
              className={`relative px-4 sm:px-6 py-1.5 sm:py-2 rounded-full flex items-center gap-2 disabled:opacity-95 ${
                isEscalated ? 'btn-truco-active' : 'btn-truco-slam'
              }`}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={currentStep.points}
                  initial={{ y: 6, opacity: 0, scale: 0.9 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: -6, opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.14 }}
                  className="font-score text-base sm:text-xl tracking-wider uppercase leading-none whitespace-nowrap"
                >
                  {isEscalated
                    ? canEscalate
                      ? `VALE ${currentStep.points} · ${currentStep.callLabel}`
                      : `VALE ${currentStep.points}!`
                    : currentStep.callLabel}
                </motion.span>
              </AnimatePresence>
            </button>

            <AnimatePresence>
              {isEscalated && (
                <motion.button
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  onClick={onCancelStake}
                  className="p-1.5 rounded-full wood-icon-btn transition-transform active:scale-90"
                  style={{ color: '#E8D9C3' }}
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
      <div className="flex landscape:flex-col items-center gap-1.5">
        <button
          onClick={onResetMatch}
          className={iconBtnClass}
          style={{ color: '#D9C9B4' }}
          title="Zerar queda atual"
          aria-label="Zerar queda atual"
        >
          <RotateCcw size={16} />
        </button>

        <button
          onClick={onOpenHistory}
          className={iconBtnClass}
          style={{ color: '#D9C9B4' }}
          title="Histórico e lances"
          aria-label="Histórico e lances"
        >
          <History size={16} />
        </button>

        <button
          onClick={onOpenSettings}
          className={iconBtnClass}
          style={{ color: '#D9C9B4' }}
          title="Configurações"
          aria-label="Configurações"
        >
          <SlidersHorizontal size={16} />
        </button>
      </div>
    </div>
  );
}
