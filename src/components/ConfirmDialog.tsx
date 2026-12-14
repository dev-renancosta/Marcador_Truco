import { motion } from 'motion/react';
import type { ThemePalette } from '../types';

interface ConfirmDialogProps {
  title?: string;
  message: string;
  confirmLabel?: string;
  theme: ThemePalette;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  title = 'Confirmar ação',
  message,
  confirmLabel = 'Confirmar',
  theme,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm px-5"
      onClick={onCancel}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 10 }}
        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
        className="rounded-3xl p-6 w-full max-w-sm shadow-2xl"
        style={{
          backgroundColor: theme.dockBg,
          border: `1px solid ${theme.borderSubtle}`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-editorial font-bold text-xl text-center mb-2" style={{ color: theme.inkPrimary }}>
          {title}
        </h3>
        <p className="text-sm text-center mb-6 leading-relaxed" style={{ color: theme.inkMuted }}>
          {message}
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-3 rounded-2xl font-bold text-sm active:scale-95 transition-transform"
            style={{
              backgroundColor: 'rgba(255,255,255,0.06)',
              color: theme.inkPrimary,
              border: `1px solid ${theme.borderSubtle}`,
            }}
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-3 rounded-2xl font-bold text-sm active:scale-95 transition-transform btn-tactile"
            style={{
              backgroundColor: theme.themAccent,
              color: theme.themAccentText,
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
