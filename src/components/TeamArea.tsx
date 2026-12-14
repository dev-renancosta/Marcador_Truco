import React, { useRef, useState, useEffect } from 'react';
import { Crown, Pencil, Check, Minus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { Team, TeamState, ThemePalette } from '../types';
import { DANGER_THRESHOLD, WIN_POINTS } from '../constants';
import { ClubSuit, DiamondSuit } from './SuitIcons';

interface TeamAreaProps {
  team: Team;
  data: TeamState;
  theme: ThemePalette;
  currentStake: number;
  stakeLabel: string;
  isStakeEscalated: boolean;
  isMaoDeFerro: boolean;
  isDealer: boolean;
  showDealer: boolean;
  justFoldedTimestamp: number | null;
  onAdd: (points: number, consumeStake?: boolean) => void;
  onThisTeamFolded: () => void;
  onToggleDealer: () => void;
  onRename: (newName: string) => void;
  isWinner: boolean;
  inverted?: boolean;
  flipped?: boolean;
}

const SPARK_ANGLES = [-140, -100, -55, -20, 30, 145];

export function TeamArea({
  team,
  data,
  theme,
  currentStake,
  stakeLabel,
  isStakeEscalated,
  isMaoDeFerro,
  isDealer,
  showDealer,
  justFoldedTimestamp,
  onAdd,
  onThisTeamFolded,
  onToggleDealer,
  onRename,
  isWinner,
  inverted = false,
  flipped = false,
}: TeamAreaProps) {
  const isUs = team === 'us';
  const accent = isUs ? theme.usAccent : theme.themAccent;
  const accentText = isUs ? theme.usAccentText : theme.themAccentText;

  // Photographic felt textures
  const baseUrl = import.meta.env.BASE_URL;
  const feltTexture = isUs ? `${baseUrl}textures/felt-emerald.webp` : `${baseUrl}textures/felt-crimson.webp`;
  const duckStampUrl = `${baseUrl}textures/duck-stamp.png`;

  // Card ink color (authentic Copag black vs crimson on warm ivory stock)
  const cardInk = isUs ? '#181816' : '#B51D24';
  const cardRestTilt = isUs ? 1.1 : -1.1;

  // Theme color tint over the photographic wool felt so all 3 themes feel distinct & tactile
  const feltTint =
    theme.id === 'clube'
      ? isUs
        ? 'rgba(8, 28, 19, 0.28)'
        : 'rgba(34, 8, 12, 0.30)'
      : theme.id === 'boteco'
        ? isUs
          ? 'rgba(42, 24, 10, 0.62)'
          : 'rgba(26, 20, 22, 0.68)'
        : isUs
          ? 'rgba(12, 26, 40, 0.68)'
          : 'rgba(32, 16, 28, 0.66)';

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

  // Juicy card burst & floating delta
  const [burstKey, setBurstKey] = useState(0);
  const [deltaFeedback, setDeltaFeedback] = useState<{ id: number; value: number } | null>(null);
  const deltaTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerPoints = (points: number, consumeStake = false) => {
    if (points > 0) setBurstKey((k) => k + 1);
    setDeltaFeedback({ id: Date.now(), value: points });
    if (deltaTimer.current) clearTimeout(deltaTimer.current);
    deltaTimer.current = setTimeout(() => setDeltaFeedback(null), 780);
    onAdd(points, consumeStake);
  };

  // Touch gestures on the playing card (swipe up +1, swipe down -1)
  const touchStartY = useRef(0);
  const [showGestureHint, setShowGestureHint] = useState(false);

  useEffect(() => {
    if (!inverted) {
      const seen = localStorage.getItem('truco_gesture_hint_v4');
      if (!seen) setShowGestureHint(true);
    }
  }, [inverted]);

  const dismissHint = () => {
    setShowGestureHint(false);
    localStorage.setItem('truco_gesture_hint_v4', 'true');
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
    }
  };

  const SuitIcon = isUs ? ClubSuit : DiamondSuit;

  const header = (
    <div className="flex items-center justify-between gap-2 relative z-10">
      <div className="flex items-center gap-2 min-w-0">
        <span
          className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 shadow-md"
          style={{
            background: 'linear-gradient(180deg, #FBF4E4 0%, #E7D8BC 100%)',
            color: cardInk,
            border: '1px solid rgba(0,0,0,0.2)',
          }}
        >
          <SuitIcon size={15} />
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
              className="font-editorial font-bold text-lg sm:text-xl tracking-tight bg-black/50 rounded-lg px-2 py-0.5 w-32 sm:w-44 focus:outline-none"
              style={{ color: '#FBF5E8', border: `1px solid ${theme.gold}` }}
            />
            <button
              onMouseDown={(e) => e.preventDefault()}
              onClick={commitName}
              className="p-1.5 rounded-lg"
              style={{ backgroundColor: `${theme.gold}30`, color: theme.gold }}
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
              className="font-editorial font-black text-xl sm:text-2xl tracking-tight truncate uppercase"
              style={{
                color: '#FAF3E3',
                textShadow: '0 2px 6px rgba(0,0,0,0.65)',
              }}
            >
              {data.name}
            </h2>
            <Pencil
              size={11}
              className="opacity-35 group-hover:opacity-90 transition-opacity shrink-0"
              style={{ color: theme.gold }}
            />
          </button>
        )}

        {/* Physical Ivory Dealer Button */}
        {showDealer && isDealer && (
          <motion.button
            initial={{ scale: 0.75, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileTap={{ scale: 0.92 }}
            onClick={onToggleDealer}
            className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider shrink-0 shadow-md"
            style={{
              background: 'linear-gradient(180deg, #FFFDF7 0%, #E7D9BE 100%)',
              color: '#1C150C',
              border: '1px solid rgba(180, 140, 70, 0.5)',
            }}
            title="Quem dá as cartas (toque para trocar)"
          >
            Dá carta
          </motion.button>
        )}
      </div>

      {/* Right badges: Vintage Duck Patômetro + Brass Quedas */}
      <div className="flex items-center gap-1.5 shrink-0">
        <AnimatePresence>
          {data.ducks > 0 && (
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
              className="flex items-center gap-1.5 pl-1 pr-2.5 py-0.5 rounded-full shadow-md"
              style={{
                backgroundColor: 'rgba(18, 12, 8, 0.72)',
                border: `1px solid ${theme.gold}60`,
              }}
              title={`Patômetro: ${data.name} correu ${data.ducks} vez(es)`}
            >
              <img src={duckStampUrl} alt="Pato" className="w-5 h-5 rounded-full object-cover" />
              <span className="font-score text-base leading-none tracking-wide" style={{ color: theme.gold }}>
                {data.ducks}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        <div
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full shadow-md"
          style={{
            backgroundColor: 'rgba(12, 10, 8, 0.62)',
            border: `1px solid ${theme.gold}45`,
          }}
        >
          <Crown size={13} style={{ color: theme.gold }} />
          <span className="font-score text-lg leading-none tracking-wide" style={{ color: '#FAF3E3' }}>
            {data.wins}
          </span>
        </div>
      </div>
    </div>
  );

  // 12 Recessed Brass Pegs (Cribbage / Truco pegboard embedded in the felt!)
  const pegboard = (
    <div className="flex items-center justify-center gap-2.5 sm:gap-3.5 mt-2 relative z-10" aria-label={`${data.points} de ${WIN_POINTS} pontos`}>
      {[0, 1, 2, 3].map((group) => (
        <div key={group} className="flex items-center gap-1.5">
          {[0, 1, 2].map((idx) => {
            const pointIndex = group * 3 + idx + 1;
            const filled = data.points >= pointIndex;
            const isPreview = !filled && isStakeEscalated && data.points + currentStake >= pointIndex;
            return (
              <div
                key={pointIndex}
                className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full peg-socket flex items-center justify-center"
              >
                {(filled || isPreview) && (
                  <motion.div
                    initial={{ scale: 0.2, opacity: 0 }}
                    animate={{ scale: filled ? 1 : 0.72, opacity: filled ? 1 : 0.55 }}
                    transition={{ type: 'spring', stiffness: 520, damping: 22 }}
                    className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full peg-lit"
                    style={{
                      background: filled
                        ? isUs
                          ? 'radial-gradient(circle at 35% 30%, #FFF3C4 0%, #E5B94C 55%, #9C6F16 100%)'
                          : 'radial-gradient(circle at 35% 30%, #FFD6D6 0%, #E05252 55%, #8F1B1B 100%)'
                        : theme.gold,
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );

  // Physical 3D Beveled Plaque Controls
  const controls = (
    <div className="flex items-stretch gap-2.5 h-14 sm:h-[62px] relative z-10 pb-1">
      <button
        onClick={() => triggerPoints(currentStake, true)}
        className="flex-1 rounded-xl flex items-center justify-center gap-2.5 btn-plaque relative overflow-hidden"
        style={
          {
            background: isUs
              ? `linear-gradient(180deg, #F3D179 0%, ${accent} 58%, #B5882B 100%)`
              : `linear-gradient(180deg, #F06D6D 0%, ${accent} 58%, #A52A2A 100%)`,
            color: accentText,
            '--plaque-lip': isUs ? '#6F4E0E' : '#5F1111',
          } as React.CSSProperties
        }
        aria-label={`Adicionar ${currentStake} pontos para ${data.name}`}
      >
        {/* Subtle engraved inner border */}
        <span className="pointer-events-none absolute inset-[3px] rounded-[9px] border border-white/25" />
        <span className="font-score text-3xl sm:text-4xl leading-none tracking-wide">
          +{currentStake}
        </span>
        {isStakeEscalated && (
          <span
            className="text-[11px] sm:text-xs font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-md"
            style={{ backgroundColor: 'rgba(0,0,0,0.22)' }}
          >
            {stakeLabel}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isStakeEscalated && (
          <motion.button
            initial={{ width: 0, opacity: 0, scale: 0.88 }}
            animate={{ width: 'auto', opacity: 1, scale: 1 }}
            exit={{ width: 0, opacity: 0, scale: 0.88 }}
            transition={{ type: 'spring', stiffness: 420, damping: 26 }}
            onClick={onThisTeamFolded}
            className="px-3.5 sm:px-5 rounded-xl flex items-center justify-center gap-2 btn-plaque shrink-0 overflow-hidden whitespace-nowrap"
            style={
              {
                background: 'linear-gradient(180deg, #2E2118 0%, #1B130E 100%)',
                color: '#F6D884',
                border: '1px solid rgba(235, 194, 102, 0.5)',
                '--plaque-lip': '#0B0705',
              } as React.CSSProperties
            }
            aria-label={`${data.name} correu do ${stakeLabel}`}
            title={`Toque se ${data.name} correu (não aceitou)`}
          >
            <img src={duckStampUrl} alt="" className="w-7 h-7 rounded-full object-cover shadow" />
            <span className="font-editorial font-black text-xs sm:text-sm uppercase tracking-wider">
              Correu
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className={`flex-1 flex flex-col relative overflow-hidden ${flipped ? 'rotate-180' : ''}`}
      style={{
        backgroundColor: isUs ? theme.usSurface : theme.themSurface,
        backgroundImage: `linear-gradient(${feltTint}, ${feltTint}), url(${feltTexture})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        paddingTop: inverted && !flipped ? 'max(0.75rem, env(safe-area-inset-top))' : '0.75rem',
        paddingBottom: !inverted || flipped ? 'max(0.85rem, env(safe-area-inset-bottom))' : '0.75rem',
        paddingLeft: 'max(1rem, env(safe-area-inset-left))',
        paddingRight: 'max(1rem, env(safe-area-inset-right))',
      }}
    >
      {/* Subtle casino cloth gold inner pinstripe */}
      <div
        className="pointer-events-none absolute inset-2 rounded-2xl"
        style={{ border: '1px solid rgba(235, 200, 125, 0.16)' }}
      />

      {/* Warm overhead lamp vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: isWinner
            ? `radial-gradient(circle at 50% 50%, ${theme.gold}30 0%, rgba(0,0,0,0.4) 85%)`
            : 'radial-gradient(ellipse at 50% 48%, rgba(255,244,214,0.06) 0%, rgba(0,0,0,0.42) 88%)',
        }}
      />

      {header}
      {pegboard}

      {/* Center Stage: PHYSICAL STACKED PLAYING CARD */}
      <div
        className="flex-1 flex items-center justify-center relative touch-manipulation select-none my-2"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Discreet emergency -1 button on the left of the card */}
        {data.points > 0 && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              triggerPoints(-1, false);
            }}
            className="absolute left-1 sm:left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full opacity-40 hover:opacity-95 active:scale-90 transition-all z-10 shadow-md"
            style={{
              backgroundColor: 'rgba(12, 10, 8, 0.58)',
              color: '#FAF3E3',
              border: '1px solid rgba(255,255,255,0.16)',
            }}
            title="Corrigir (−1 ponto)"
            aria-label={`Remover 1 ponto de ${data.name}`}
          >
            <Minus size={16} />
          </button>
        )}

        {/* Balatro-style Flying Suit Sparks on point! */}
        <AnimatePresence>
          {burstKey > 0 &&
            SPARK_ANGLES.map((deg, idx) => {
              const rad = (deg * Math.PI) / 180;
              const dist = 78 + (idx % 2) * 28;
              return (
                <motion.div
                  key={`${burstKey}-${idx}`}
                  initial={{ x: 0, y: 0, scale: 0.4, opacity: 1, rotate: 0 }}
                  animate={{
                    x: Math.cos(rad) * dist,
                    y: Math.sin(rad) * dist,
                    scale: [0.6, 1.15, 0.3],
                    opacity: [1, 0.9, 0],
                    rotate: deg > 0 ? 45 : -45,
                  }}
                  transition={{ duration: 0.55, ease: 'easeOut' }}
                  className="pointer-events-none absolute z-30"
                  style={{ color: theme.gold }}
                >
                  <SuitIcon size={16} />
                </motion.div>
              );
            })}
        </AnimatePresence>

        {/* Floating Delta Pill */}
        <AnimatePresence>
          {deltaFeedback && (
            <motion.span
              key={deltaFeedback.id}
              initial={{ opacity: 0, y: 8, scale: 0.8 }}
              animate={{ opacity: 1, y: -62, scale: 1.08 }}
              exit={{ opacity: 0, y: -82 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="pointer-events-none absolute font-score text-3xl sm:text-4xl tracking-wide z-40"
              style={{
                color: deltaFeedback.value > 0 ? '#FFE599' : '#D4CFC4',
                textShadow: '0 3px 12px rgba(0,0,0,0.85)',
              }}
            >
              {deltaFeedback.value > 0 ? `+${deltaFeedback.value}` : deltaFeedback.value}
            </motion.span>
          )}
        </AnimatePresence>

        {/* Physical Deck Wrapper */}
        <div
          className="relative flex items-center justify-center"
          style={{
            width: 'clamp(124px, 34vw, 178px)',
            height: 'clamp(146px, 23vh, 224px)',
          }}
        >
          {/* Bottom deck card #2 */}
          <div
            className="absolute inset-0 rounded-[18px] playing-card-stack-2 pointer-events-none"
            style={{ transform: `translate(5px, 6px) rotate(${cardRestTilt + 2.4}deg)` }}
          />
          {/* Middle deck card #1 */}
          <div
            className="absolute inset-0 rounded-[18px] playing-card-stack-1 pointer-events-none"
            style={{ transform: `translate(-3px, 3px) rotate(${cardRestTilt - 1.6}deg)` }}
          />

          {/* Top Active Playing Card */}
          <motion.div
            key={data.points}
            initial={{ scale: 1.12, rotate: cardRestTilt + (isUs ? -4 : 4), y: -6 }}
            animate={{ scale: 1, rotate: cardRestTilt, y: 0 }}
            transition={{ type: 'spring', stiffness: 460, damping: 20 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => triggerPoints(1, false)}
            className="relative w-full h-full rounded-[18px] playing-card cursor-pointer flex flex-col items-center justify-center overflow-hidden"
            style={{ border: '1px solid rgba(175, 145, 95, 0.45)' }}
          >
            {/* Holographic foil shimmer when on Mão de 11! */}
            {isDanger && <div className="pointer-events-none absolute inset-0 card-foil-shimmer z-10" />}

            {/* Inner playing-card decorative border */}
            <div
              className="pointer-events-none absolute inset-[7px] rounded-[12px]"
              style={{ border: `1px solid ${isUs ? 'rgba(24,24,22,0.12)' : 'rgba(181,29,36,0.16)'}` }}
            />

            {/* Top-left card index */}
            <div
              className="absolute top-2.5 left-3 flex flex-col items-center leading-none"
              style={{ color: cardInk }}
            >
              <span className="font-score text-base sm:text-lg leading-none">{data.points}</span>
              <SuitIcon size={11} className="mt-0.5" />
            </div>

            {/* Bottom-right inverted card index */}
            <div
              className="absolute bottom-2.5 right-3 flex flex-col items-center leading-none rotate-180"
              style={{ color: cardInk }}
            >
              <span className="font-score text-base sm:text-lg leading-none">{data.points}</span>
              <SuitIcon size={11} className="mt-0.5" />
            </div>

            {/* Subtle background watermark suit inside the card */}
            <div className="pointer-events-none absolute opacity-[0.055]" style={{ color: cardInk }}>
              <SuitIcon size={108} />
            </div>

            {/* Giant Bold Playing-Card Numeral */}
            <span
              className="font-score leading-none relative z-10"
              style={{
                fontSize: 'clamp(4.4rem, 14.5vh, 8.2rem)',
                color: cardInk,
                letterSpacing: '-0.02em',
              }}
            >
              {data.points}
            </span>

            {/* Engraved Mão de 11 / Mão de Ferro ribbon on the card */}
            {isDanger && (
              <div
                className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-extrabold uppercase tracking-widest whitespace-nowrap shadow"
                style={{
                  backgroundColor: cardInk,
                  color: '#FAF3E3',
                }}
              >
                {isMaoDeFerro ? 'Mão de Ferro' : isMaoDe11 ? 'Mão de 11' : 'Na Queda'}
              </div>
            )}

            {/* Vintage Woodcut Duck Rubber-Stamp SLAM when this team runs! */}
            <AnimatePresence>
              {justFoldedTimestamp && (
                <motion.div
                  key={justFoldedTimestamp}
                  initial={{ scale: 2.3, rotate: -22, opacity: 0 }}
                  animate={{ scale: 1, rotate: -10, opacity: 1 }}
                  exit={{ scale: 0.85, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 480, damping: 20 }}
                  className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/55 backdrop-blur-[1px]"
                >
                  <img
                    src={duckStampUrl}
                    alt="Pato!"
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-full shadow-2xl border-2 border-[#E2BE6B]"
                  />
                  <span className="mt-1 px-2.5 py-0.5 rounded bg-[#B51D24] text-[#FFF5E1] font-editorial font-black text-xs uppercase tracking-widest shadow-lg">
                    PATO!
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* One-time subtle onboarding hint */}
        <AnimatePresence>
          {showGestureHint && !inverted && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={dismissHint}
              className="absolute inset-x-3 inset-y-1 rounded-2xl flex flex-col items-center justify-center z-40 px-4 text-center backdrop-blur-md"
              style={{
                backgroundColor: 'rgba(10, 18, 14, 0.88)',
                border: `1px solid ${theme.gold}55`,
              }}
            >
              <p className="font-editorial font-bold text-base mb-1" style={{ color: theme.gold }}>
                Mesa Pronta!
              </p>
              <p className="text-xs sm:text-sm leading-relaxed text-[#FAF3E3]">
                Toque na carta ou em <strong>+1</strong> para pontuar. Peça <strong>TRUCO!</strong> na madeira central e use <strong>Correu</strong> em quem fugir!
              </p>
              <span className="text-[10px] mt-2.5 uppercase tracking-widest opacity-60 text-[#E6D9BF]">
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
