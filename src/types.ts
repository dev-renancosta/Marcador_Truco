export type Team = 'us' | 'them';

export type TrucoVariant = 'paulista' | 'mineiro';

export type ThemeId = 'lata' | 'feira' | 'madrugada';

export type SoundMode = 'divertido' | 'classico';

export type ClipGroup =
  | 'truco'
  | 'seis'
  | 'nove'
  | 'dez'
  | 'doze'
  | 'toma'
  | 'correu'
  | 'onze'
  | 'ferro'
  | 'vitoria'
  | 'lisa';

export type ArteId = 'tiozao' | 'tia' | 'vovo' | 'caramelo' | 'pato' | 'trofeu';

export type GritoId = 'truco' | 'seis' | 'nove' | 'dez' | 'doze' | 'onze' | 'maoDeDez' | 'ferro' | 'correu';

export interface TeamState {
  name: string;
  points: number;
  wins: number;
  ducks: number;
}

export interface GameState {
  us: TeamState;
  them: TeamState;
  dealer: Team;
  /** Quedas seguidas da mesma dupla. */
  streak: { team: Team; count: number } | null;
}

export interface Snapshot {
  state: GameState;
  stakeIndex: number;
}

export interface GameSettings {
  variant: TrucoVariant;
  theme: ThemeId;
  soundEnabled: boolean;
  soundMode: SoundMode;
  voiceNarration: boolean;
  showDealer: boolean;
  hapticsEnabled: boolean;
  flipOpponent: boolean;
  /** Bater na mesa (acelerômetro) pede truco. */
  slamToCall: boolean;
}

export interface PointEvent {
  id: string;
  team: Team;
  teamName: string;
  delta: number;
  resultingScore: number;
  note?: string;
  time: string;
}

export interface MatchRecord {
  id: string;
  date: string;
  usName: string;
  themName: string;
  usWins: number;
  themWins: number;
  usDucks?: number;
  themDucks?: number;
  variant?: TrucoVariant;
}

export interface StakeStep {
  points: number;
  /** Nome da aposta em vigor. */
  label: string;
  /** O que se grita para subir a partir daqui. */
  callLabel: string;
  grito?: GritoId;
}

export interface ColorPair {
  bg: string;
  ink: string;
}

export interface Theme {
  id: ThemeId;
  name: string;
  subtitle: string;
  us: ColorPair;
  them: ColorPair;
  rail: ColorPair;
}
