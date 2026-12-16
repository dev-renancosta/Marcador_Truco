import { motion } from 'motion/react';
import { useDialog } from '../hooks/useDialog';

interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ title, message, confirmLabel, cancelLabel, onConfirm, onCancel }: ConfirmDialogProps) {
  const ref = useDialog<HTMLDivElement>(onCancel);
  return (
    <motion.div
      className="veu"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.12 }}
      onClick={onCancel}
    >
      <motion.div
        ref={ref}
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        aria-describedby="confirma-texto"
        tabIndex={-1}
        className="bilhete papel"
        initial={{ scale: 0.9, rotate: -2 }}
        animate={{ scale: 1, rotate: -1 }}
        transition={{ type: 'spring', stiffness: 520, damping: 24 }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3>{title}</h3>
        <p id="confirma-texto">{message}</p>
        <div className="bilhete__acoes">
          <button className="botao botao--linha" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button className="botao botao--forte" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
