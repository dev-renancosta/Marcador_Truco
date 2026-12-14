import type { GameSettings, GameState, SoundboardItem, StakeStep, ThemeId, ThemePalette, TrucoVariant } from './types';

export const INITIAL_STATE: GameState = {
  us: { name: 'NÓS', points: 0, wins: 0 },
  them: { name: 'ELES', points: 0, wins: 0 },
};

export const DEFAULT_SETTINGS: GameSettings = {
  variant: 'paulista',
  theme: 'clube',
  soundEnabled: true,
  soundMode: 'divertido',
  hapticsEnabled: true,
  flipOpponent: false,
};

export const WIN_POINTS = 12;
export const DANGER_THRESHOLD = 10;
export const WIN_DISPLAY_DURATION_MS = 3400;

export const SOUNDBOARD_ITEMS: SoundboardItem[] = [
  { id: 'truco', label: 'TRUCOOO!', tag: 'Grito' },
  { id: 'zap-matou', label: 'Zap matou 7!', tag: 'Manilha' },
  { id: 'amaral', label: 'Amaral!', tag: 'Clássico' },
  { id: 'toma-marreco', label: 'Toma Marreco!', tag: 'Vitória' },
  { id: 'pato-quack', label: 'Quack! Pato', tag: 'Correu' },
  { id: 'pato-risada', label: 'Risada de Pato', tag: 'Zoação' },
];

export const VARIANT_STAKES: Record<TrucoVariant, StakeStep[]> = {
  paulista: [
    { points: 1, label: 'MÃO NORMAL', callLabel: 'TRUCO!' },
    { points: 3, label: 'TRUCO', callLabel: 'SEIS!' },
    { points: 6, label: 'SEIS', callLabel: 'NOVE!' },
    { points: 9, label: 'NOVE', callLabel: 'DOZE!' },
    { points: 12, label: 'DOZE', callLabel: 'DOZE!' },
  ],
  mineiro: [
    { points: 2, label: 'MÃO NORMAL', callLabel: 'TRUCO!' },
    { points: 4, label: 'TRUCO', callLabel: 'SEIS!' },
    { points: 6, label: 'SEIS', callLabel: 'DEZ!' },
    { points: 10, label: 'DEZ', callLabel: 'DOZE!' },
    { points: 12, label: 'DOZE', callLabel: 'DOZE!' },
  ],
};

export const THEMES: Record<ThemeId, ThemePalette> = {
  clube: {
    id: 'clube',
    name: 'Clube Clássico',
    subtitle: 'Feltro esmeralda, bordô e ouro velho',
    bgBase: '#0C1411',
    usSurface: '#10231B',
    usSurfaceAlt: '#163025',
    usAccent: '#D8B25C',
    usAccentSoft: 'rgba(216, 178, 92, 0.16)',
    usAccentText: '#14110A',
    themSurface: '#231114',
    themSurfaceAlt: '#31171B',
    themAccent: '#D95D5D',
    themAccentSoft: 'rgba(217, 93, 93, 0.16)',
    themAccentText: '#FFF6F4',
    inkPrimary: '#F5EFE4',
    inkMuted: '#9EA8A1',
    borderSubtle: 'rgba(245, 239, 228, 0.10)',
    dockBg: '#121A17',
    gold: '#E2BE6B',
  },
  boteco: {
    id: 'boteco',
    name: 'Boteco Raiz',
    subtitle: 'Madeira de imbuia, âmbar e creme',
    bgBase: '#140F0B',
    usSurface: '#1F1610',
    usSurfaceAlt: '#2B1F16',
    usAccent: '#E09B3E',
    usAccentSoft: 'rgba(224, 155, 62, 0.17)',
    usAccentText: '#1A1107',
    themSurface: '#19191C',
    themSurfaceAlt: '#242429',
    themAccent: '#C95A49',
    themAccentSoft: 'rgba(201, 90, 73, 0.17)',
    themAccentText: '#FFF5F2',
    inkPrimary: '#F7EFE2',
    inkMuted: '#A89B8C',
    borderSubtle: 'rgba(247, 239, 226, 0.11)',
    dockBg: '#1A130E',
    gold: '#E5A84B',
  },
  ardosia: {
    id: 'ardosia',
    name: 'Noite Paulista',
    subtitle: 'Ardósia profunda, cobre e marfim',
    bgBase: '#0D1117',
    usSurface: '#111A24',
    usSurfaceAlt: '#182534',
    usAccent: '#5BC0A3',
    usAccentSoft: 'rgba(91, 192, 163, 0.16)',
    usAccentText: '#081713',
    themSurface: '#1E151B',
    themSurfaceAlt: '#2B1D26',
    themAccent: '#E07A5F',
    themAccentSoft: 'rgba(224, 122, 95, 0.16)',
    themAccentText: '#FFF5F2',
    inkPrimary: '#F2F4F7',
    inkMuted: '#94A0B0',
    borderSubtle: 'rgba(242, 244, 247, 0.10)',
    dockBg: '#131922',
    gold: '#DFB668',
  },
};
