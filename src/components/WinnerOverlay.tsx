import { useState } from 'react';
import { Share2, ArrowRight, Check } from 'lucide-react';
import { motion } from 'motion/react';
import type { ThemePalette } from '../types';
import { getZoeiraTitle, shareVictoryCard } from '../utils/shareCard';

interface WinnerOverlayProps {
  winnerName: string;
  loserName: string;
  winnerPoints: number;
  loserPoints: number;
  usName: string;
  themName: string;
  usWins: number;
  themWins: number;
  loserDucks: number;
  totalDucks: number;
  theme: ThemePalette;
  onNextRound: () => void;
}

export function WinnerOverlay({
  winnerName,
  loserName,
  winnerPoints,
  loserPoints,
  usName,
  themName,
  usWins,
  themWins,
  loserDucks,
  totalDucks,
  theme,
  onNextRound,
}: WinnerOverlayProps) {
  const crestUrl = `${import.meta.env.BASE_URL}winner-crest.png`;
  const zoeira = getZoeiraTitle(loserPoints, loserDucks);
  const [shareState, setShareState] = useState<'idle' | 'working' | 'done'>('idle');

  const handleShare = async () => {
    if (shareState === 'working') return;
    setShareState('working');
    const result = await shareVictoryCard({
      winnerName,
      loserName,
      winnerPoints,
      loserPoints,
      usName,
      themName,
      usWins,
      themWins,
      loserDucks,
      totalDucks,
      theme,
    });
    if (result === 'shared' || result === 'downloaded') {
      setShareState('done');
      setTimeout(() => setShareState('idle'), 2200);
    } else {
      setShareState('idle');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center px-6 backdrop-blur-lg"
      style={{
        background: `radial-gradient(circle at 50% 38%, rgba(28, 38, 32, 0.94) 0%, rgba(8, 12, 10, 0.97) 75%)`,
      }}
    >
      <motion.div
        initial={{ scale: 0.85, y: 24, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 240, damping: 20 }}
        className="text-center max-w-sm w-full flex flex-col items-center"
      >
        {/* Bespoke engraved gold Zap victory crest */}
        <motion.div
          initial={{ scale: 0.7, rotate: -6, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ delay: 0.06, type: 'spring', stiffness: 200, damping: 16 }}
          className="w-36 h-36 sm:w-44 sm:h-44 mb-2 relative flex items-center justify-center"
        >
          <div
            className="absolute inset-4 rounded-full blur-2xl opacity-45"
            style={{ backgroundColor: theme.gold }}
          />
          <img
            src={crestUrl}
            alt="Brasão de Vitória"
            className="w-full h-full object-contain relative z-10 select-none pointer-events-none"
          />
        </motion.div>

        {/* Dynamic Zoeira Pill */}
        <motion.span
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14 }}
          className="px-3.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-[0.22em] mb-2"
          style={{
            backgroundColor: `${theme.gold}20`,
            color: theme.gold,
            border: `1px solid ${theme.gold}55`,
          }}
        >
          {zoeira.badge}
        </motion.span>

        <motion.h2
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="font-editorial font-black text-4xl sm:text-5xl tracking-tight uppercase mb-1"
          style={{ color: theme.inkPrimary }}
        >
          {winnerName}
        </motion.h2>

        <motion.p
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.26 }}
          className="text-xs sm:text-sm mb-5"
          style={{ color: theme.inkMuted }}
        >
          {zoeira.subtitle}
        </motion.p>

        {/* Queda Score + Series Score Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.34 }}
          className="w-full rounded-2xl p-4 mb-6"
          style={{
            backgroundColor: 'rgba(255,255,255,0.045)',
            border: `1px solid ${theme.borderSubtle}`,
          }}
        >
          <div className="flex items-center justify-center gap-5 mb-2.5">
            <div className="text-center">
              <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: theme.gold }}>
                {winnerName}
              </div>
              <div className="font-score font-black text-4xl leading-none mt-0.5" style={{ color: theme.inkPrimary }}>
                {winnerPoints}
              </div>
            </div>
            <span className="font-editorial text-xl opacity-40">×</span>
            <div className="text-center">
              <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: theme.inkMuted }}>
                {loserName}
              </div>
              <div className="font-score font-black text-4xl leading-none mt-0.5 opacity-75" style={{ color: theme.inkPrimary }}>
                {loserPoints}
              </div>
            </div>
          </div>

          <div
            className="pt-2.5 flex items-center justify-center gap-3 text-xs font-semibold"
            style={{ borderTop: `1px solid ${theme.borderSubtle}`, color: theme.inkMuted }}
          >
            <span>
              Quedas: <strong style={{ color: theme.inkPrimary }}>{usName} {usWins} × {themWins} {themName}</strong>
            </span>
            {loserDucks > 0 && (
              <span style={{ color: theme.gold }}>
                · 🦆 {loserDucks}×
              </span>
            )}
          </div>
        </motion.div>

        {/* Action Buttons: Share Card + Next Round */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.42 }}
          className="w-full space-y-2.5"
        >
          <button
            onClick={handleShare}
            disabled={shareState === 'working'}
            className="w-full py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-all btn-tactile"
            style={{
              backgroundColor: theme.gold,
              color: '#14110A',
            }}
          >
            {shareState === 'done' ? (
              <>
                <Check size={17} />
                Card pronto para enviar!
              </>
            ) : (
              <>
                <Share2 size={17} />
                {shareState === 'working' ? 'Gerando card...' : 'Compartilhar Zoação'}
              </>
            )}
          </button>

          <button
            onClick={onNextRound}
            className="w-full py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
            style={{
              backgroundColor: 'rgba(255,255,255,0.07)',
              color: theme.inkPrimary,
              border: `1px solid ${theme.borderSubtle}`,
            }}
          >
            Próxima Queda
            <ArrowRight size={16} />
          </button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
