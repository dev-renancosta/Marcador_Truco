import type {
  ArteId,
  ClipGroup,
  ColorPair,
  GameSettings,
  GameState,
  GritoId,
  StakeStep,
  Theme,
  ThemeId,
  TrucoVariant,
} from './types';

export const INITIAL_STATE: GameState = {
  us: { name: 'Nós', points: 0, wins: 0, ducks: 0 },
  them: { name: 'Eles', points: 0, wins: 0, ducks: 0 },
  dealer: 'us',
  streak: null,
};

export const DEFAULT_SETTINGS: GameSettings = {
  variant: 'paulista',
  theme: 'lata',
  soundEnabled: true,
  soundMode: 'divertido',
  voiceNarration: false,
  showDealer: true,
  hapticsEnabled: true,
  flipOpponent: false,
  slamToCall: false,
};

export const WIN_POINTS = 12;

/**
 * Pontuação em que a dupla entra na mão especial, quando não se pode pedir truco.
 * `stake` é quanto a mão vale se ela decidir jogar; se correr, a outra leva a mão normal.
 */
export const SPECIAL_HAND: Record<
  TrucoVariant,
  { points: number; stake: number; label: string; spoken: string; grito: GritoId }
> = {
  paulista: { points: 11, stake: 3, label: 'Mão de 11', spoken: 'onze', grito: 'onze' },
  mineiro: { points: 10, stake: 4, label: 'Mão de 10', spoken: 'dez', grito: 'maoDeDez' },
};

export const VARIANT_STAKES: Record<TrucoVariant, StakeStep[]> = {
  paulista: [
    { points: 1, label: 'Mão normal', callLabel: 'Truco!' },
    { points: 3, label: 'Truco', callLabel: 'Seis!', grito: 'truco' },
    { points: 6, label: 'Seis', callLabel: 'Nove!', grito: 'seis' },
    { points: 9, label: 'Nove', callLabel: 'Doze!', grito: 'nove' },
    { points: 12, label: 'Doze', callLabel: 'Doze!', grito: 'doze' },
  ],
  mineiro: [
    { points: 2, label: 'Mão normal', callLabel: 'Truco!' },
    { points: 4, label: 'Truco', callLabel: 'Seis!', grito: 'truco' },
    { points: 6, label: 'Seis', callLabel: 'Dez!', grito: 'seis' },
    { points: 10, label: 'Dez', callLabel: 'Doze!', grito: 'dez' },
    { points: 12, label: 'Doze', callLabel: 'Doze!', grito: 'doze' },
  ],
};

/** Cores de tinta de cartaz. Todo texto usa o par bg/ink para manter contraste AA. */
export const TINTA = {
  preto: '#14110F',
  papel: '#FFFFFF',
  amarelo: '#FFC61A',
  azul: '#1B45B4',
  vermelho: '#D11B16',
  laranja: '#FF7A1F',
  verde: '#0B6B3A',
  roxo: '#47206B',
} as const;

export const THEMES: Record<ThemeId, Theme> = {
  lata: {
    id: 'lata',
    name: 'Mesa de lata',
    subtitle: 'Amarelo, azul e vermelho de bar',
    us: { bg: TINTA.amarelo, ink: TINTA.preto },
    them: { bg: TINTA.azul, ink: TINTA.papel },
    rail: { bg: TINTA.vermelho, ink: TINTA.papel },
  },
  feira: {
    id: 'feira',
    name: 'Dia de feira',
    subtitle: 'Laranja de lona com verde de barraca',
    us: { bg: TINTA.laranja, ink: TINTA.preto },
    them: { bg: TINTA.verde, ink: TINTA.papel },
    rail: { bg: TINTA.papel, ink: TINTA.preto },
  },
  madrugada: {
    id: 'madrugada',
    name: 'Madrugada',
    subtitle: 'Escuro, para não cegar ninguém às 3h',
    us: { bg: TINTA.preto, ink: TINTA.amarelo },
    them: { bg: TINTA.roxo, ink: TINTA.papel },
    rail: { bg: TINTA.vermelho, ink: TINTA.papel },
  },
};

export interface Grito {
  /** Cada linha é o mesmo grito mais esticado: a tipografia segura a vogal junto com a voz. */
  rows: string[];
  color: ColorPair;
  arte?: { id: ArteId; ink: string };
  falas: string[];
  ms: number;
}

export const GRITOS: Record<GritoId, Grito> = {
  truco: {
    rows: ['TRUCO', 'TRUUUCO', 'TRUUUUUUCO!'],
    color: { bg: TINTA.vermelho, ink: TINTA.papel },
    arte: { id: 'tiozao', ink: TINTA.preto },
    falas: ['Vai encarar?', 'Cai dentro ou corre', 'Olha a cara de quem tem zap'],
    ms: 2400,
  },
  seis: {
    rows: ['SEIS', 'SEEEIS', 'SEEEEEEIS!'],
    color: { bg: TINTA.amarelo, ink: TINTA.preto },
    arte: { id: 'tia', ink: TINTA.preto },
    falas: ['Meio pau na mesa', 'A tia não veio brincar', 'Quem mandou mexer?'],
    ms: 2500,
  },
  nove: {
    rows: ['NOVE', 'NOOOVE', 'NOOOOOOVE!'],
    color: { bg: TINTA.laranja, ink: TINTA.preto },
    arte: { id: 'vovo', ink: TINTA.preto },
    falas: ['Treme na base', 'Até a vó entrou na briga', 'Agora ninguém respira'],
    ms: 2700,
  },
  dez: {
    rows: ['DEZ', 'DEEEZ', 'DEEEEEEZ!'],
    color: { bg: TINTA.laranja, ink: TINTA.preto },
    arte: { id: 'vovo', ink: TINTA.preto },
    falas: ['Treme na base', 'Até a vó entrou na briga'],
    ms: 2500,
  },
  doze: {
    rows: ['DOZE', 'DOOOZE', 'DOOOOOOZE!'],
    color: { bg: TINTA.preto, ink: TINTA.amarelo },
    arte: { id: 'caramelo', ink: TINTA.amarelo },
    falas: ['Vale a queda inteira', 'É tudo ou nada', 'Acorda o bairro'],
    ms: 3200,
  },
  onze: {
    rows: ['MÃO', 'DE', 'ONZE'],
    color: { bg: TINTA.azul, ink: TINTA.papel },
    falas: ['Olhem as cartas: jogam valendo 3 ou correm'],
    ms: 3000,
  },
  maoDeDez: {
    rows: ['MÃO', 'DE', 'DEZ'],
    color: { bg: TINTA.azul, ink: TINTA.papel },
    falas: ['Olhem as cartas: jogam valendo 4 ou correm'],
    ms: 3000,
  },
  ferro: {
    rows: ['MÃO', 'DE', 'FERRO'],
    color: { bg: TINTA.preto, ink: TINTA.papel },
    falas: ['Cartas viradas para baixo. Quem ganhar, leva a queda'],
    ms: 3200,
  },
  correu: {
    rows: ['CORREU', 'CORREEEEU!'],
    color: { bg: TINTA.papel, ink: TINTA.preto },
    arte: { id: 'pato', ink: TINTA.preto },
    falas: ['Quá, quá, quá', 'Deixou até a comanda', 'Foi ali e já volta'],
    ms: 2200,
  },
};

export interface Clip {
  file: string;
  /** O que a voz diz, usado nos botões da gritaria. */
  fala: string;
}

export const CLIPS: Record<ClipGroup, Clip[]> = {
  truco: [
    { file: 'truco-1', fala: 'Truco!' },
    { file: 'truco-2', fala: 'Truco, ladrão!' },
    { file: 'truco-3', fala: 'Truco, marreco!' },
    { file: 'truco-4', fala: 'Truco! (mesa toda)' },
  ],
  seis: [
    { file: 'seis-1', fala: 'Seis!' },
    { file: 'seis-2', fala: 'Seis, ladrão!' },
    { file: 'seis-3', fala: 'Seis, marreco!' },
  ],
  nove: [
    { file: 'nove-1', fala: 'Nove!' },
    { file: 'nove-2', fala: 'Nove, ladrão!' },
  ],
  dez: [
    { file: 'dez-1', fala: 'Dez!' },
  ],
  doze: [
    { file: 'doze-1', fala: 'Doze!' },
    { file: 'doze-2', fala: 'Doze, ladrão!' },
  ],
  toma: [
    { file: 'toma-2', fala: 'Toma! Segura!' },
    { file: 'toma-3', fala: 'Toma!' },
  ],
  correu: [
    { file: 'correu-1', fala: 'Correu! Quá!' },
    { file: 'correu-2', fala: 'Pato! Correu!' },
  ],
  onze: [
    { file: 'onze-1', fala: 'Mão de onze!' },
  ],
  ferro: [
    { file: 'ferro-1', fala: 'Mão de ferro!' },
  ],
  vitoria: [
    { file: 'vitoria-1', fala: 'Acabou! É nossa!' },
    { file: 'vitoria-2', fala: 'Levanta da mesa, freguês!' },
  ],
  lisa: [
    { file: 'lisa-1', fala: 'Doze a zero! Lavou!' },
  ],
};

export const GRITARIA: { title: string; groups: ClipGroup[]; color: ColorPair }[] = [
  { title: 'Pra pedir', groups: ['truco', 'seis', 'nove', 'doze'], color: { bg: TINTA.vermelho, ink: TINTA.papel } },
  { title: 'Pra zoar', groups: ['toma', 'correu'], color: { bg: TINTA.amarelo, ink: TINTA.preto } },
  { title: 'Pra fechar', groups: ['ferro', 'vitoria', 'lisa'], color: { bg: TINTA.azul, ink: TINTA.papel } },
];
