import { useEffect, useRef } from 'react';

/** Botão Voltar do Android fecha a tela aberta em vez de sair do app. */
export function useBackButton(isOpen: boolean, onBack: () => void) {
  const cb = useRef(onBack);
  cb.current = onBack;
  const open = useRef(isOpen);

  useEffect(() => {
    open.current = isOpen;
    if (!isOpen) return;
    if (!window.history.state?.tela) window.history.pushState({ tela: true }, '');
    const onPop = () => cb.current();
    window.addEventListener('popstate', onPop);
    return () => {
      open.current = false;
      window.removeEventListener('popstate', onPop);
      // Fechou pelo X: tira a entrada do histórico. Espera um tique porque o efeito pode ser remontado
      setTimeout(() => {
        if (!open.current && window.history.state?.tela) window.history.back();
      });
    };
  }, [isOpen]);
}
