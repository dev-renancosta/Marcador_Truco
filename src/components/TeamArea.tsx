import React, { useRef, useState, useEffect } from 'react';
import { Crown, Pencil, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { Team, TeamState, ThemePalette } from '../types';
import { DANGER_THRESHOLD, WIN_POINTS } from '../constants';
import { ClubSuit, DiamondSuit } from './SuitIcons';

interface TeamAreaProps {
  team: Team;
  data: TeamState;
  theme: ThemePalette;
  currentStake: number;
  previousStake: number;
  stakeLabel: string;
  isStakeEscalated: boolean;
  isMaoDeFerro: boolean;
  onAdd: (points: number, consumeStake?: boolean) => void;
  onOpponentFold: () => void;
  onRename: (newName: string) => void;
  isWinner: boolean;
  inverted?: boolean;
  flipped?: boolean;
}

export function TeamArea({
  team,
  data,
  theme,
  currentStake,
  previousStake,
  stakeLabel,
  isStakeEscalated,
  isMaoDeFerro,
  onAdd,
  onOpponentFold,
  onRename,
  isWinner,
  inverted = false,
  flipped = false,
}: TeamAreaProps) {
  const isUs = team === 'us';
  const surface = isUs ? theme.usSurface : theme.themSurface;
  const surfaceAlt = isUs ? theme.usSurfaceAlt : theme.themSurfaceAlt;
  const accent = isUs ? theme.usAccent : theme.themAccent;
  const accentSoft = isUs ? theme.usAccentSoft : theme.themAccentSoft;
  const accentText = isUs ? theme.usAccentText : theme.themAccentText;

  const isMaoDe11 = data.points === 11;
  const isDanger = data.points >= DANGER_THRESHOLD;

  // Inline rename
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(data.name);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setDraftName(data.name);
  }, [data.name]);

  useEffect(() => {
    if (editingName) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editingName]);

  const commitName = () => {
    const trimmed = draftName.trim();
    if (trimmed) onRename(trimmed.slice(0, 18));
    else setDraftName(data.name);
    setEditingName(false);
  };

  // Floating delta feedback
  const [deltaFeedback, setDeltaFeedback] = useState<{ id: number; value: number; note?: string } | null>(null);
  const deltaTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerPoints = (points: number, consumeStake = false, note?: string) => {
    setDeltaFeedback({ id: Date.now(), value: points, note });
    if (deltaTimer.current) clearTimeout(deltaTimer.current);
    deltaTimer.current = setTimeout(() => setDeltaFeedback(null), 850);
    onAdd(points, consumeStake);
  };

  const triggerFold = () => {
    setDeltaFeedback({ id: Date.now(), value: previousStake, note: 'CORREU!' });
    if (deltaTimer.current) clearTimeout(deltaTimer.current);
    deltaTimer.current = setTimeout(() => setDeltaFeedback(null), 950);
    onOpponentFold();
  };

  // Touch gestures on the score zone
  const touchStartY = useRef(0);
  const lastTap = useRef(0);
  const [showGestureHint, setShowGestureHint] = useState(false);

  useEffect(() => {
    if (!inverted) {
      const seen = localStorage.getItem('truco_gesture_hint_v2');
      if (!seen) setShowGestureHint(true);
    }
  }, [inverted]);

  const dismissHint = () => {
    setShowGestureHint(false);
    localStorage.setItem('truco_gesture_hint_v2', 'true');
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
    if (showGestureHint) dismissHint();
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEndY = e.changedTouches[0].clientY;
    const rawDiff = touchStartY.current - touchEndY;
    const diff = flipped ? -rawDiff : rawDiff;

    if (Math.abs(diff) > 48) {
      if (diff > 0) triggerPoints(1, false);
      else triggerPoints(-1, false);
    } else {
      const now = Date.now();
      if (now - lastTap.current < 280) {
        triggerPoints(3, false);
        lastTap.current = 0;
      } else {
        lastTap.current = now;
      }
    }
  };


  const header = (
    <div className="flex items-center justify-between gap-3 relative z-10">
      <div className="flex items-center gap-2 min-w-0">
        <span style={{ color: accent }} className="opacity-85 shrink-0">
          {isUs ? <ClubSuit size={18} /> : <DiamondSuit size={18} />}
        </span>

        {editingName ? (
          <div className="flex items-center gap-1.5">
            <input
              ref={inputRef}
              value={draftName}
              maxLength={18}
              onChange={(e) => setDraftName(e.target.value)}
              onBlur={commitName}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitName();
                if (e.key === 'Escape') {
                  setDraftName(data.name);
                  setEditingName(false);
                }
              }}
              className="font-editorial font-bold text-xl sm:text-2xl tracking-tight bg-black/30 rounded-lg px-2 py-0.5 w-36 sm:w-44 focus:outline-none"
              style={{ color: theme.inkPrimary, border: `1px solid ${accent}` }}
            />
            <button
              onMouseDown={(e) => e.preventDefault()}
              onClick={commitName}
              className="p-1.5 rounded-lg"
              style={{ backgroundColor: accentSoft, color: accent }}
              aria-label="Salvar nome"
            >
              <Check size={14} />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setEditingName(true)}
            className="group flex items-center gap-1.5 min-w-0 text-left focus:outline-none"
            title="Toque para renomear"
          >
            <h2
              className="font-editorial font-extrabold text-xl sm:text-2xl tracking-tight truncate uppercase"
              style={{ color: theme.inkPrimary }}
            >
              {data.name}
            </h2>
            <Pencil
              size={12}
              className="opacity-30 group-hover:opacity-80 transition-opacity shrink-0"
              style={{ color: theme.inkMuted }}
            />
          </button>
        )}
      </div>

      {/* Quedas (Wins) Badge */}
      <div
        className="flex items-center gap-1.5 px-3 py-1 rounded-full shrink-0"
        style={{
          backgroundColor: 'rgba(0,0,0,0.28)',
          border: `1px solid ${theme.borderSubtle}`,
        }}
      >
        <Crown size={13} style={{ color: accent }} />
        <span className="text-[11px] font-semibold uppercase tracking-wider opacity-60 hidden sm:inline" style={{ color: theme.inkPrimary }}>
          Quedas
        </span>
        <span className="font-score font-extrabold text-xl leading-none" style={{ color: theme.inkPrimary }}>
          {data.wins}
        </span>
      </div>
    </div>
  );

  // 12 Tactile Tentos (grouped in 4 clusters of 3 like classic baralho marks)
  const tentosBar = (
    <div className="flex items-center gap-2 mt-2.5 relative z-10" aria-label={`${data.points} de ${WIN_POINTS} pontos`}>
      {[0, 1, 2, 3].map((group) => (
        <div key={group} className="flex-1 flex gap-1">
          {[0, 1, 2].map((idx) => {
            const pointIndex = group * 3 + idx + 1;
            const filled = data.points >= pointIndex;
            const isPreview = !filled && isStakeEscalated && data.points + currentStake >= pointIndex;
            return (
              <motion.div
                key={pointIndex}
                initial={false}
                animate={{
                  scaleY: filled ? 1 : 0.72,
                  opacity: filled ? 1 : isPreview ? 0.45 : 0.2,
                }}
                transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                className="flex-1 h-2 rounded-[3px]"
                style={{
                  backgroundColor: filled || isPreview ? accent : theme.inkPrimary,
                  boxShadow: filled ? `0 0 8px ${accent}55` : 'none',
                }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );

  const controls = (
    <div className="flex items-stretch gap-2 sm:gap-2.5 h-14 sm:h-16 relative z-10">
      {/* -1 */}
      <button
        onClick={() => triggerPoints(-1, false)}
        disabled={data.points === 0}
        className="w-14 sm:w-18 rounded-2xl font-score font-bold text-2xl sm:text-3xl tracking-tight transition-all active:scale-95 disabled:opacity-35 btn-secondary-tactile"
        style={{
          backgroundColor: surfaceAlt,
          color: theme.inkPrimary,
          border: `1px solid ${theme.borderSubtle}`,
        }}
        aria-label={`Remover 1 ponto de ${data.name}`}
      >
        −1
      </button>

      {/* Main dynamic stake CTA */}
      <button
        onClick={() => triggerPoints(currentStake, true)}
        className="flex-1 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-[0.97] btn-tactile relative overflow-hidden"
        style={{
          backgroundColor: accent,
          color: accentText,
        }}
        aria-label={`Adicionar ${currentStake} pontos para ${data.name}`}
      >
        <span className="font-score font-black text-3xl sm:text-4xl leading-none tracking-tight">
          +{currentStake}
        </span>
        {isStakeEscalated && (
          <span
            className="text-[10px] sm:text-xs font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-full"
            style={{ backgroundColor: 'rgba(0,0,0,0.18)' }}
          >
            {stakeLabel}
          </span>
        )}
      </button>

      {/* Right button: "+3" normally, OR "CORREU (+prevStake)" when Truco is active! */}
      {isStakeEscalated ? (
        <motion.button
          initial={{ scale: 0.9, opacity: 0.8 }}
          animate={{ scale: 1, opacity: 1 }}
          onClick={triggerFold}
          className="w-24 sm:w-28 rounded-2xl flex flex-col items-center justify-center leading-none transition-all active:scale-95 btn-secondary-tactile px-1.5"
          style={{
            backgroundColor: `${theme.gold}24`,
            color: theme.gold,
            border: `1px solid ${theme.gold}70`,
          }}
          aria-label={`Adversário correu: adicionar ${previousStake} ponto(s) para ${data.name}`}
          title="Adversário não aceitou (correu)"
        >
          <span className="text-[10px] font-extrabold uppercase tracking-wider opacity-90 mb-0.5">
            🦆 Correu
          </span>
          <span className="font-score font-black text-xl sm:text-2xl leading-none">
            +{previousStake}
          </span>
        </motion.button>
      ) : (
        <button
          onClick={() => triggerPoints(3, false)}
          className="w-16 sm:w-20 rounded-2xl font-score font-bold text-2xl sm:text-3xl tracking-tight transition-all active:scale-95 btn-secondary-tactile"
          style={{
            backgroundColor: surfaceAlt,
            color: accent,
            border: `1px solid ${accent}40`,
          }}
          aria-label={`Adicionar 3 pontos para ${data.name}`}
        >
          +3
        </button>
      )}
    </div>
  );

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className={`flex-1 flex flex-col relative overflow-hidden felt-grain transition-colors duration-500 ${
        flipped ? 'rotate-180' : ''
      }`}
      style={{
        backgroundColor: surface,
        backgroundImage: `radial-gradient(ellipse 85% 70% at 50% ${inverted ? '80%' : '20%'}, ${surfaceAlt} 0%, ${surface} 72%)`,
        paddingTop: inverted && !flipped ? 'max(0.85rem, env(safe-area-inset-top))' : '0.85rem',
        paddingBottom: !inverted || flipped ? 'max(0.85rem, env(safe-area-inset-bottom))' : '0.85rem',
        paddingLeft: 'max(1.1rem, env(safe-area-inset-left))',
        paddingRight: 'max(1.1rem, env(safe-area-inset-right))',
      }}
    >
      {/* Subtle card-table corner hairline ornament */}
      <div
        className="pointer-events-none absolute inset-2.5 rounded-2xl"
        style={{ border: `1px solid ${theme.borderSubtle}` }}
      />

      {/* Large low-opacity playing-card suit watermark */}
      <div
        className="pointer-events-none absolute -right-6 top-1/2 -translate-y-1/2 opacity-[0.045]"
        style={{ color: accent }}
      >
        {isUs ? <ClubSuit size={210} /> : <DiamondSuit size={210} />}
      </div>

      {/* Subtle warm radial glow on Mão de 11 / Winner */}
      {(isDanger || isWinner) && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isWinner ? 0.5 : [0.18, 0.34, 0.18] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(circle at 50% 50%, ${accent}26 0%, transparent 65%)`,
          }}
        />
      )}

      {header}
      {tentosBar}

      {/* Score Zone — swipe & double-tap enabled */}
      <div
        className="flex-1 flex flex-col items-center justify-center relative touch-manipulation cursor-pointer select-none my-1"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Floating delta indicator (+1, +3, -1) */}
        <AnimatePresence>
          {deltaFeedback && (
            <motion.span
              key={deltaFeedback.id}
              initial={{ opacity: 0, y: 12, scale: 0.85 }}
              animate={{ opacity: 1, y: -38, scale: 1 }}
              exit={{ opacity: 0, y: -56 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="pointer-events-none absolute font-score font-black text-2xl sm:text-3xl tracking-tight z-20 flex items-center gap-1.5"
              style={{ color: deltaFeedback.value > 0 ? accent : theme.inkMuted }}
            >
              <span>{deltaFeedback.value > 0 ? `+${deltaFeedback.value}` : deltaFeedback.value}</span>
              {deltaFeedback.note && (
                <span className="text-sm font-editorial uppercase tracking-wider" style={{ color: theme.gold }}>
                  {deltaFeedback.note}
                </span>
              )}
            </motion.span>
          )}
        </AnimatePresence>

        {/* Giant Score Numeral */}
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={data.points}
            initial={{ scale: 1.18, opacity: 0, y: 8 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.88, opacity: 0, y: -8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 26 }}
            className={`font-score font-black leading-[0.88] tracking-tight ${isMaoDe11 ? 'animate-breath' : ''}`}
            style={{
              fontSize: 'clamp(4.75rem, 19vh, 11.5rem)',
              color: theme.inkPrimary,
              textShadow: isDanger
                ? `0 8px 32px ${accent}40, 0 2px 0 rgba(0,0,0,0.45)`
                : '0 6px 24px rgba(0,0,0,0.45), 0 2px 0 rgba(0,0,0,0.35)',
            }}
          >
            {data.points}
          </motion.span>
        </AnimatePresence>

        {/* Mão de 11 / Na Queda refined badge */}
        <AnimatePresence>
          {isDanger && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              className="mt-1 px-3 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-[0.2em]"
              style={{
                backgroundColor: accentSoft,
                color: accent,
                border: `1px solid ${accent}45`,
              }}
            >
              {isMaoDeFerro ? 'Mão de Ferro' : isMaoDe11 ? 'Mão de 11' : 'Na Queda'}
            </motion.div>
          )}
        </AnimatePresence>

        {/* One-time subtle gesture hint */}
        <AnimatePresence>
          {showGestureHint && !inverted && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={dismissHint}
              className="absolute inset-x-4 inset-y-2 rounded-2xl flex flex-col items-center justify-center z-20 px-4 text-center backdrop-blur-md"
              style={{
                backgroundColor: 'rgba(10, 16, 13, 0.82)',
                border: `1px solid ${accent}45`,
              }}
            >
              <p className="font-editorial font-bold text-base mb-1" style={{ color: accent }}>
                Gestos Rápidos na Mesa
              </p>
              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: theme.inkPrimary }}>
                Deslize ↑ para <strong>+1</strong> · Deslize ↓ para <strong>−1</strong> · Toque 2× para <strong>+3</strong>
              </p>
              <span className="text-[11px] mt-2.5 uppercase tracking-widest opacity-55" style={{ color: theme.inkMuted }}>
                Toque para começar
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {controls}
    </motion.section>
  );
}
