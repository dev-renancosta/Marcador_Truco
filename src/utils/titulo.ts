import { SPECIAL_HAND } from '../constants';
import type { TrucoVariant } from '../types';

export interface ResultadoDaQueda {
  winnerName: string;
  loserName: string;
  loserPoints: number;
  loserDucks: number;
  /** Vitórias seguidas, já contando esta. */
  streak: number;
  variant: TrucoVariant;
}

/** Manchete do cartaz de vitória. A ordem vai da zoeira mais rara para a mais comum. */
export function getManchete(r: ResultadoDaQueda): { titulo: string; frase: string } {
  const special = SPECIAL_HAND[r.variant] || SPECIAL_HAND.paulista;
  if (r.loserPoints === 0) {
    return { titulo: 'LAVOU E TÁ NOVO', frase: `${r.loserName} não fez nem um pontinho` };
  }
  if (r.streak >= 3) {
    return { titulo: 'VIROU FREGUÊS', frase: `${r.streak} quedas seguidas em cima de ${r.loserName}` };
  }
  if (r.loserDucks >= 3) {
    return { titulo: 'PATO DA MESA', frase: `${r.loserName} já correu ${r.loserDucks} vezes` };
  }
  if (r.loserPoints >= special.points) {
    return { titulo: 'NO SUFOCO', frase: `${r.loserName} bateu na trave na mão de ${special.spoken}` };
  }
  if (r.loserPoints <= 4) {
    return { titulo: 'SAPECADA', frase: `${r.loserName} sentou só para apanhar` };
  }
  return { titulo: 'LEVOU A QUEDA', frase: `${r.loserName} já está pedindo revanche` };
}
