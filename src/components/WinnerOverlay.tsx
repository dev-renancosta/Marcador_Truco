import { motion } from 'motion/react';
import type { ThemePalette } from '../types';

interface WinnerOverlayProps {
  winnerName: string;
  usName: string;
  themName: string;
  usWins: number;
  themWins: number;
  theme: ThemePalette;
  onDismiss: () => void;
}

export function WinnerOverlay({
  winnerName,
  usName,
  themName,
  usWins,
  themWins,
  theme,
  onDismiss,
}: WinnerOverlayProps) {
  const crestUrl = `${import.meta.env.BASE_URL}winner-crest.png`;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onDismiss}
      className="fixed inset-0 z-50 flex items-center justify-center px-6 backdrop-blur-lg cursor-pointer"
      style={{
        background: `radial-gradient(circle at 50% 42%, rgba(28, 38, 32, 0.92) 0%, rgba(8, 12, 10, 0.96) 75%)`,
      }}
    >
      <motion.div
        initial={{ scale: 0.82, y: 24, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 240, damping: 20 }}
        className="text-center max-w-sm w-full flex flex-col items-center"
      >
        {/* Bespoke engraved gold Zap victory crest */}
        <motion.div
          initial={{ scale: 0.7, rotate: -6, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ delay: 0.08, type: 'spring', stiffness: 200, damping: 16 }}
          className="w-44 h-44 sm:w-52 sm:h-52 mb-3 relative flex items-center justify-center"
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

        <motion.span
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          className="text-xs font-bold uppercase tracking-[0.3em] mb-1.5"
          style={{ color: theme.gold }}
        >
          Fim de Queda
        </motion.span>

        <motion.h2
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.24 }}
          className="font-editorial font-black text-4xl sm:text-5xl tracking-tight uppercase mb-2"
          style={{ color: theme.inkPrimary }}
        >
          {winnerName}
        </motion.h2>

        <motion.p
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.32 }}
          className="font-editorial italic text-xl mb-6"
          style={{ color: theme.gold }}
        >
          Venceu a queda!
        </motion.p>

        {/* Updated series score pill */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.42 }}
          className="flex items-center gap-4 px-5 py-2.5 rounded-full"
          style={{
            backgroundColor: 'rgba(255,255,255,0.05)',
            border: `1px solid ${theme.borderSubtle}`,
          }}
        >
          <span className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.inkMuted }}>
            {usName}
          </span>
          <span className="font-score font-black text-2xl leading-none" style={{ color: theme.inkPrimary }}>
            {usWins} × {themWins}
          </span>
          <span className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.inkMuted }}>
            {themName}
          </span>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          transition={{ delay: 0.7 }}
          className="mt-6 text-[11px] uppercase tracking-widest"
          style={{ color: theme.inkMuted }}
        >
          Toque para continuar
        </motion.p>
      </motion.div>
    </motion.div>
  );
}
