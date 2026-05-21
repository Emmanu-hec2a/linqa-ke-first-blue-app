import { useColorScheme } from 'react-native';

import { useUIStore } from '../store/uiStore';

export const DarkColors = {
  bg: '#0a0a0a',
  surface: '#111111',
  surface2: '#1a1a1a',
  surface3: '#222222',
  accent: '#1D9E75',
  accentDim: '#0F3D2B',
  text: '#e0e0e0',
  muted: '#555555',
  border: '#2a2a2a',
  danger: '#E24B4A',
  mpesa: '#F5820D',
  mpesaDim: '#3D2108',
  sent: '#0F2D3D',
  recv: '#161E2E',
};

export const LightColors = {
  bg: '#ffffff',
  surface: '#f5f5f5',
  surface2: '#eeeeee',
  surface3: '#e0e0e0',
  accent: '#1D9E75',
  accentDim: '#E1F5EE',
  text: '#0a0a0a',
  muted: '#888888',
  border: '#e0e0e0',
  danger: '#E24B4A',
  mpesa: '#F5820D',
  mpesaDim: '#FFF1E4',
  sent: '#DDF4EC',
  recv: '#f2f2f2',
};

export const Colors = DarkColors;

const AVATAR_PALETTE = [
  '#7C5CBF',
  '#D4523A',
  '#1D9E75',
  '#E8A838',
  '#4A90D9',
  '#C0576A',
  '#5BAD6F',
];

export function useColors() {
  const theme = useUIStore((state) => state.theme);
  const systemScheme = useColorScheme();
  const resolved = theme === 'system' ? systemScheme : theme;
  return resolved === 'light' ? LightColors : DarkColors;
}

export const getAvatarColor = (name: string): string => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) & 0xffffffff;
  }
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
};
