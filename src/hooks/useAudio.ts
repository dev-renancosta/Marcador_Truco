import { useRef, useEffect, useCallback } from 'react';
import { CLIPS } from '../constants';
import type { ClipGroup, SoundMode } from '../types';

export type SoundType = 'point' | 'minus' | 'truco' | 'trucoWin' | 'correu' | 'maoDe11' | 'win' | 'undo' | 'click';

function createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

export function useAudio(enabled: boolean = true, mode: SoundMode = 'divertido') {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noiseBufRef = useRef<AudioBuffer | null>(null);
  const clipPoolRef = useRef<Record<string, HTMLAudioElement>>({});
  const activeClipRef = useRef<HTMLAudioElement | null>(null);
  const lastTakeRef = useRef<Partial<Record<ClipGroup, string>>>({});

  const getCtx = useCallback(() => {
    if (!audioCtxRef.current) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtxRef.current = new AC();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    if (!noiseBufRef.current) {
      noiseBufRef.current = createNoiseBuffer(audioCtxRef.current, 0.35);
    }
    return audioCtxRef.current;
  }, []);

  // Preload MP3 clips lazily
  const getClipAudio = useCallback((id: string): HTMLAudioElement => {
    let audio = clipPoolRef.current[id];
    if (!audio) {
      audio = new Audio(`${import.meta.env.BASE_URL}sounds/${id}.mp3`);
      audio.preload = 'auto';
      clipPoolRef.current[id] = audio;
    }
    return audio;
  }, []);

  // Unlock AudioContext on first touch/click (iOS Safari requirement)
  useEffect(() => {
    const initAudio = () => {
      try {
        getCtx();
        // Warm up clips
        Object.values(CLIPS).forEach((takes) => takes.forEach((t) => getClipAudio(t.file)));
      } catch {
        // ignore
      }
      document.removeEventListener('touchstart', initAudio);
      document.removeEventListener('click', initAudio);
    };
    document.addEventListener('touchstart', initAudio, { passive: true });
    document.addEventListener('click', initAudio);
    return () => {
      document.removeEventListener('touchstart', initAudio);
      document.removeEventListener('click', initAudio);
    };
  }, [getCtx, getClipAudio]);

  const stopClip = useCallback(() => {
    if (activeClipRef.current) {
      try {
        activeClipRef.current.pause();
        activeClipRef.current.currentTime = 0;
      } catch {
        // ignore
      }
      activeClipRef.current = null;
    }
  }, []);

  const playClip = useCallback(
    (id: string, volume = 1) => {
      if (!enabled) return;
      try {
        stopClip();
        const audio = getClipAudio(id);
        audio.volume = volume;
        audio.currentTime = 0;
        activeClipRef.current = audio;
        audio.play().catch(() => {});
      } catch {
        // ignore
      }
    },
    [enabled, getClipAudio, stopClip],
  );

  /** Sorteia um grito do grupo sem repetir o último. */
  const playGroup = useCallback(
    (group: ClipGroup) => {
      const takes = CLIPS[group];
      const opcoes = takes.length > 1 ? takes.filter((t) => t.file !== lastTakeRef.current[group]) : takes;
      const take = opcoes[Math.floor(Math.random() * opcoes.length)];
      lastTakeRef.current[group] = take.file;
      playClip(take.file);
    },
    [playClip],
  );

  const playTableSlam = useCallback(
    (ctx: AudioContext, now: number, lvl: number) => {
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(135, now);
      sub.frequency.exponentialRampToValueAtTime(42, now + 0.16);
      subGain.gain.setValueAtTime(0.5, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      sub.connect(subGain);
      subGain.connect(ctx.destination);
      sub.start(now);
      sub.stop(now + 0.24);

      if (noiseBufRef.current) {
        const slap = ctx.createBufferSource();
        slap.buffer = noiseBufRef.current;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(950 + lvl * 250, now);
        const sGain = ctx.createGain();
        sGain.gain.setValueAtTime(0.38, now);
        sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        slap.connect(lp);
        lp.connect(sGain);
        sGain.connect(ctx.destination);
        slap.start(now);
        slap.stop(now + 0.09);
      }
    },
    [],
  );

  const playSound = useCallback(
    (type: SoundType, intensity: number = 1, group?: ClipGroup) => {
      if (!enabled) return;

      try {
        const ctx = getCtx();
        const now = ctx.currentTime;

        if (type === 'point') {
          if (noiseBufRef.current) {
            const noise = ctx.createBufferSource();
            noise.buffer = noiseBufRef.current;
            const filter = ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(1900, now);
            filter.Q.setValueAtTime(1.8, now);

            const nGain = ctx.createGain();
            nGain.gain.setValueAtTime(0.28, now);
            nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

            noise.connect(filter);
            filter.connect(nGain);
            nGain.connect(ctx.destination);
            noise.start(now);
            noise.stop(now + 0.05);
          }

          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          const baseFreq = 420 + Math.min(intensity, 12) * 14;
          osc.frequency.setValueAtTime(baseFreq, now);
          osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.35, now + 0.065);

          gain.gain.setValueAtTime(0.24, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.12);
          return;
        }

        if (type === 'minus') {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(240, now);
          osc.frequency.exponentialRampToValueAtTime(135, now + 0.09);

          gain.gain.setValueAtTime(0.2, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.11);
          return;
        }

        if (type === 'truco') {
          const lvl = Math.max(1, Math.min(4, intensity));
          playTableSlam(ctx, now, lvl);

          if (mode === 'divertido') {
            playGroup(group ?? 'truco');
            return;
          }

          // Classic acoustic tension chord
          const roots = [293.66, 329.63, 392.0, 440.0];
          const root = roots[lvl - 1];
          [root, root * 1.498].forEach((freq, idx) => {
            const o = ctx.createOscillator();
            const g = ctx.createGain();
            const f = ctx.createBiquadFilter();
            o.type = 'sawtooth';
            o.frequency.setValueAtTime(freq, now + 0.03);
            f.type = 'lowpass';
            f.frequency.setValueAtTime(1400, now + 0.03);
            f.frequency.exponentialRampToValueAtTime(520, now + 0.36);

            g.gain.setValueAtTime(0.001, now + 0.03);
            g.gain.linearRampToValueAtTime(idx === 0 ? 0.14 : 0.1, now + 0.06);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

            o.connect(f);
            f.connect(g);
            g.connect(ctx.destination);
            o.start(now + 0.03);
            o.stop(now + 0.4);
          });
          return;
        }

        if (type === 'trucoWin') {
          if (mode === 'divertido') {
            playTableSlam(ctx, now, 1);
            playGroup('toma');
            return;
          }
          // Classic punchy confirmation chord
          [392.0, 587.33].forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now + i * 0.05);
            gain.gain.setValueAtTime(0.22, now + i * 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32 + i * 0.05);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + i * 0.05);
            osc.stop(now + 0.38);
          });
          return;
        }

        if (type === 'correu') {
          if (mode === 'divertido') {
            playGroup('correu');
            return;
          }

          // Classic descending slide when opponent folds
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(480, now);
          osc.frequency.exponentialRampToValueAtTime(210, now + 0.22);
          gain.gain.setValueAtTime(0.22, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.25);
          return;
        }

        if (type === 'maoDe11') {
          if (mode === 'divertido' && group) {
            playTableSlam(ctx, now, 2);
            playGroup(group);
            return;
          }
          [523.25, 783.99].forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now + i * 0.06);
            gain.gain.setValueAtTime(0.14, now + i * 0.06);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45 + i * 0.08);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + i * 0.06);
            osc.stop(now + 0.55);
          });
          return;
        }

        if (type === 'win') {
          if (mode === 'divertido') {
            playGroup(group ?? 'vitoria');
          }

          const notes = [293.66, 369.99, 440.0, 587.33, 659.25];
          notes.forEach((freq, i) => {
            const start = now + i * 0.075;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const filter = ctx.createBiquadFilter();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, start);

            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(2400, start);
            filter.frequency.exponentialRampToValueAtTime(900, start + 0.65);

            gain.gain.setValueAtTime(0.001, start);
            gain.gain.linearRampToValueAtTime(mode === 'divertido' ? 0.1 : 0.2, start + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.72);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + 0.75);
          });
          return;
        }

        if (type === 'undo') {
          if (noiseBufRef.current) {
            const src = ctx.createBufferSource();
            src.buffer = noiseBufRef.current;
            const bp = ctx.createBiquadFilter();
            bp.type = 'bandpass';
            bp.frequency.setValueAtTime(1200, now);
            bp.frequency.exponentialRampToValueAtTime(2600, now + 0.07);
            const g = ctx.createGain();
            g.gain.setValueAtTime(0.18, now);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
            src.connect(bp);
            bp.connect(g);
            g.connect(ctx.destination);
            src.start(now);
            src.stop(now + 0.09);
          }
          return;
        }

        if (type === 'click') {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(720, now);
          osc.frequency.exponentialRampToValueAtTime(360, now + 0.025);
          gain.gain.setValueAtTime(0.09, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.035);
        }
      } catch {
        // Audio may be blocked before interaction
      }
    },
    [enabled, mode, getCtx, playGroup, playTableSlam],
  );

  return { playSound, playClip, stopClip };
}
