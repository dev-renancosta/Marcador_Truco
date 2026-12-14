export type Team = 'us' | 'them';

export type TrucoVariant = 'paulista' | 'mineiro';

export type ThemeId = 'clube' | 'boteco' | 'ardosia';

export type SoundMode = 'divertido' | 'classico';

export type AudioClipId = 'truco' | 'toma' | 'quack';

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
  label: string;
  callLabel: string;
}

export interface SoundboardItem {
  id: AudioClipId;
  label: string;
  tag: string;
}

export interface ThemePalette {
  id: ThemeId;
  name: string;
  subtitle: string;
  bgBase: string;
  usSurface: string;
  usSurfaceAlt: string;
  usAccent: string;
  usAccentSoft: string;
  usAccentText: string;
  themSurface: string;
  themSurfaceAlt: string;
  themAccent: string;
  themAccentSoft: string;
  themAccentText: string;
  inkPrimary: string;
  inkMuted: string;
  borderSubtle: string;
  dockBg: string;
  gold: string;
}
