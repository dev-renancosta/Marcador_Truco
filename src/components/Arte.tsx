import type { CSSProperties } from 'react';
import type { ArteId } from '../types';

interface ArteProps {
  id: ArteId;
  ink: string;
  className?: string;
}

/** Desenho impresso em uma tinta só: a imagem é a máscara e `ink` é a cor. */
export function Arte({ id, ink, className = '' }: ArteProps) {
  const url = `url(${import.meta.env.BASE_URL}arte/${id}.webp)`;
  // Desenhos deitados ficam no meio da área; os de pé encostam na base
  const position = id === 'vovo' || id === 'pato' ? 'center' : 'center bottom';
  const style: CSSProperties = {
    backgroundColor: ink,
    WebkitMaskImage: url,
    maskImage: url,
    WebkitMaskSize: 'contain',
    maskSize: 'contain',
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
    WebkitMaskPosition: position,
    maskPosition: position,
  };
  return <div aria-hidden="true" className={className} style={style} />;
}
