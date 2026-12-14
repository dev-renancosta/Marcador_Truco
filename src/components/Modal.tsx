import React from 'react';
import { X } from 'lucide-react';
import { motion } from 'motion/react';
import type { ThemePalette } from '../types';

interface ModalProps {
  children: React.ReactNode;
  onClose: () => void;
  title: string;
  subtitle?: string;
  theme: ThemePalette;
}

export function Modal({ children, onClose, title, subtitle, theme }: ModalProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-40 backdrop-blur-md flex flex-col felt-grain"
      style={{
        backgroundColor: `${theme.bgBase}F2`,
        paddingTop: 'max(1.25rem, env(safe-area-inset-top))',
        paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))',
        paddingLeft: 'max(1.25rem, env(safe-area-inset-left))',
        paddingRight: 'max(1.25rem, env(safe-area-inset-right))',
      }}
    >
      <div className="max-w-lg w-full mx-auto flex flex-col flex-1 min-h-0">
        <motion.div
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.25 }}
          className="flex justify-between items-start mb-6 mt-2 pb-4"
          style={{ borderBottom: `1px solid ${theme.borderSubtle}` }}
        >
          <div>
            <h2 className="font-editorial font-black text-3xl tracking-tight" style={{ color: theme.inkPrimary }}>
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs mt-1" style={{ color: theme.inkMuted }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2.5 rounded-full active:scale-90 transition-transform"
            style={{
              backgroundColor: 'rgba(255,255,255,0.06)',
              color: theme.inkPrimary,
              border: `1px solid ${theme.borderSubtle}`,
            }}
            aria-label="Fechar"
          >
            <X size={20} />
          </button>
        </motion.div>

        <div className="flex-1 overflow-y-auto pb-8 overscroll-contain">
          {children}
        </div>
      </div>
    </motion.div>
  );
}
