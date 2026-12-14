import type { CSSProperties } from 'react';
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
  const baseUrl = import.meta.env.BASE_URL;
  const woodUrl = `${baseUrl}textures/wood-rail.webp`;
  const duckUrl = `${baseUrl}textures/duck-stamp.png`;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/65 backdrop-blur-xs px-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 14, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.9, y: 14, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 440, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-3xl p-4 shadow-2xl relative overflow-hidden"
        style={{
          backgroundColor: '#22150E',
          backgroundImage: `linear-gradient(180deg, rgba(25,15,9,0.72) 0%, rgba(14,9,6,0.9) 100%), url(${woodUrl})`,
          backgroundSize: 'cover',
          border: '2px solid rgba(235, 195, 118, 0.45)',
        }}
      >
        <div className="flex items-center justify-between mb-3.5 pb-2.5" style={{ borderBottom: '1px solid rgba(235, 195, 118, 0.18)' }}>
          <div>
            <h3 className="font-editorial font-black text-lg leading-tight text-[#FAF3E3]">
              Áudios da Mesa
            </h3>
            <p className="text-[11px] text-[#C8B9A3]">
              Toque para soltar a zoeira
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={onStopClip}
              className="p-2 rounded-full wood-icon-btn active:scale-90 transition-transform text-[#D9C9B4]"
              title="Parar áudio"
              aria-label="Parar áudio"
            >
              <Square size={13} fill="currentColor" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-full wood-icon-btn active:scale-90 transition-transform text-[#FAF3E3]"
              aria-label="Fechar"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 pb-1">
          {SOUNDBOARD_ITEMS.map((item) => {
            const isQuack = item.id === 'quack';
            const isToma = item.id === 'toma';
            return (
              <button
                key={item.id}
                onClick={() => onPlayClip(item.id)}
                className="p-3 rounded-2xl text-center btn-plaque flex flex-col items-center justify-between min-h-[86px]"
                style={
                  {
                    background: isToma
                      ? 'linear-gradient(180deg, #E8483E 0%, #A91B1E 100%)'
                      : isQuack
                        ? 'linear-gradient(180deg, #322318 0%, #1C130D 100%)'
                        : 'linear-gradient(180deg, #F3D179 0%, #C4912A 100%)',
                    color: isToma ? '#FFF7E8' : isQuack ? '#F6D884' : '#1A1004',
                    border: isQuack ? '1px solid rgba(235, 195, 118, 0.45)' : 'none',
                    '--plaque-lip': isToma ? '#580A0C' : isQuack ? '#0A0604' : '#6E4B0A',
                  } as CSSProperties
                }
              >
                {isQuack ? (
                  <img src={duckUrl} alt="" className="w-8 h-8 rounded-full object-cover shadow" />
                ) : (
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: 'rgba(0,0,0,0.16)' }}
                  >
                    <Volume2 size={14} />
                  </span>
                )}
                <span className="font-score text-base tracking-wide uppercase leading-none mt-2">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}
