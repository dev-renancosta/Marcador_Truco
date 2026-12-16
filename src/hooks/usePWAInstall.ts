import { useCallback, useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

declare global {
  interface Window {
    /** Guardado no index.html: o Chrome pode disparar o evento antes do React montar. */
    installPrompt?: BeforeInstallPromptEvent | null;
  }
}

export type InstallState = 'instalado' | 'pronto' | 'ios' | 'manual';

const isStandalone = () =>
  Boolean(window.matchMedia?.('(display-mode: standalone)').matches) ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

const isIos = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

function detect(): InstallState {
  if (isStandalone()) return 'instalado';
  if (window.installPrompt) return 'pronto';
  return isIos() ? 'ios' : 'manual';
}

export function usePWAInstall() {
  const [installState, setInstallState] = useState<InstallState>(detect);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      window.installPrompt = e as BeforeInstallPromptEvent;
      setInstallState(detect());
    };
    const onInstalled = () => {
      window.installPrompt = null;
      setInstallState('instalado');
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    const prompt = window.installPrompt;
    if (!prompt) return;
    // Cada evento só pode ser usado uma vez; se a pessoa recusar, o Chrome manda outro depois
    window.installPrompt = null;
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    setInstallState(outcome === 'accepted' ? 'instalado' : detect());
  }, []);

  return { installState, install };
}
