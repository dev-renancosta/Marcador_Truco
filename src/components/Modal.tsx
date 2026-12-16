import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { motion } from 'motion/react';
import { useDialog } from '../hooks/useDialog';

interface ModalProps {
  children: ReactNode;
  onClose: () => void;
  title: string;
}

export function Modal({ children, onClose, title }: ModalProps) {
  const ref = useDialog<HTMLDivElement>(onClose);
  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      tabIndex={-1}
      className="folha"
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ type: 'tween', duration: 0.24, ease: [0.2, 0.9, 0.3, 1] }}
    >
      <div className="folha__miolo">
        <header className="folha__topo">
          <h2>{title}</h2>
          <button className="icone" onClick={onClose} aria-label="Fechar">
            <X size={26} strokeWidth={2.8} aria-hidden="true" />
          </button>
        </header>
        <div className="folha__corpo">{children}</div>
      </div>
    </motion.div>
  );
}
