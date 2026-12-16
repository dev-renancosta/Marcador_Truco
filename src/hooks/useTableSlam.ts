import { useEffect, useRef } from 'react';

const LIMITE = 17; // m/s² sem gravidade: passa de pegar o celular, dispara com tapa na mesa
const DESCANSO_MS = 1800;

type MotionCtor = typeof DeviceMotionEvent & { requestPermission?: () => Promise<PermissionState> };

/** iOS só libera o acelerômetro depois de um toque. Nos outros, já vem liberado. */
export async function pedirPermissaoDeMovimento(): Promise<boolean> {
  if (typeof DeviceMotionEvent === 'undefined') return false;
  const ctor = DeviceMotionEvent as MotionCtor;
  if (!ctor.requestPermission) return true;
  try {
    return (await ctor.requestPermission()) === 'granted';
  } catch {
    return false;
  }
}

export function useTableSlam(enabled: boolean, onSlam: () => void) {
  const cb = useRef(onSlam);
  cb.current = onSlam;

  useEffect(() => {
    if (!enabled) return;
    let ultimo = 0;
    const onMotion = (e: DeviceMotionEvent) => {
      const a = e.acceleration;
      if (!a || a.x === null) return;
      const forca = Math.hypot(a.x ?? 0, a.y ?? 0, a.z ?? 0);
      const agora = Date.now();
      if (forca > LIMITE && agora - ultimo > DESCANSO_MS) {
        ultimo = agora;
        cb.current();
      }
    };
    window.addEventListener('devicemotion', onMotion);
    return () => window.removeEventListener('devicemotion', onMotion);
  }, [enabled]);
}
