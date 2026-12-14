import { useCallback, useEffect, useRef } from 'react';

export function useSpeech(enabled: boolean) {
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const pickVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      voiceRef.current =
        voices.find((v) => v.lang.toLowerCase() === 'pt-br') ||
        voices.find((v) => v.lang.toLowerCase().startsWith('pt')) ||
        null;
    };

    pickVoice();
    window.speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', pickVoice);
    };
  }, []);

  const speak = useCallback(
    (text: string, delayMs = 0) => {
      if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;

      if (timerRef.current) clearTimeout(timerRef.current);

      const run = () => {
        try {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.lang = 'pt-BR';
          utterance.rate = 1.08;
          utterance.pitch = 1.0;
          if (voiceRef.current) utterance.voice = voiceRef.current;
          window.speechSynthesis.speak(utterance);
        } catch {
          // ignore speech synthesis restrictions
        }
      };

      if (delayMs > 0) {
        timerRef.current = setTimeout(run, delayMs);
      } else {
        run();
      }
    },
    [enabled],
  );

  const cancelSpeech = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    try {
      window.speechSynthesis?.cancel();
    } catch {
      // ignore
    }
  }, []);

  return { speak, cancelSpeech };
}
