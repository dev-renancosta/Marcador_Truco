import { Volume2, X, Square } from 'lucide-react';
import { motion } from 'motion/react';
import type { AudioClipId, ThemePalette } from '../types';
import { SOUNDBOARD_ITEMS } from '../constants';

interface SoundboardPopoverProps {
  theme: ThemePalette;
  onPlayClip: (id: AudioClipId) => void;
  onStopClip: () => void;
  onClose: () => void;
}

export function SoundboardPopover({ theme, onPlayClip, onStopClip, onClose }: SoundboardPopoverProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/55 backdrop-blur-xs px-4"
    >
      <motion.div
        initial={{ scale: 0.92, y: 12, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.92, y: 12, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-3xl p-4 shadow-2xl felt-grain"
        style={{
          backgroundColor: theme.dockBg,
          border: `1px solid ${theme.gold}45`,
        }}
      >
        <div className="flex items-center justify-between mb-3 pb-2.5" style={{ borderBottom: `1px solid ${theme.borderSubtle}` }}>
          <div>
            <h3 className="font-editorial font-bold text-lg leading-tight" style={{ color: theme.inkPrimary }}>
              Áudios da Mesa
            </h3>
            <p className="text-[11px]" style={{ color: theme.inkMuted }}>
              Toque para zoar na hora do jogo
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={onStopClip}
              className="p-2 rounded-full active:scale-90 transition-transform"
              style={{
                backgroundColor: 'rgba(255,255,255,0.06)',
                color: theme.inkMuted,
                border: `1px solid ${theme.borderSubtle}`,
              }}
              title="Parar áudio"
              aria-label="Parar áudio"
            >
              <Square size={13} fill="currentColor" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-full active:scale-90 transition-transform"
              style={{
                backgroundColor: 'rgba(255,255,255,0.06)',
                color: theme.inkPrimary,
                border: `1px solid ${theme.borderSubtle}`,
              }}
              aria-label="Fechar"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {SOUNDBOARD_ITEMS.map((item) => (
            <motion.button
              key={item.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => onPlayClip(item.id)}
              className="p-3 rounded-2xl text-left transition-colors btn-secondary-tactile flex flex-col justify-between min-h-[68px]"
              style={{
                backgroundColor: 'rgba(255,255,255,0.045)',
                border: `1px solid ${theme.borderSubtle}`,
              }}
            >
              <div className="flex items-center justify-between gap-1 w-full">
                <span
                  className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md"
                  style={{ backgroundColor: `${theme.gold}1E`, color: theme.gold }}
                >
                  {item.tag}
                </span>
                <Volume2 size={13} style={{ color: theme.inkMuted }} />
              </div>
              <span className="font-editorial font-bold text-sm mt-2 leading-tight" style={{ color: theme.inkPrimary }}>
                {item.label}
              </span>
            </motion.button>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
