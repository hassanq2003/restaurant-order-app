export const colors = {
  background: '#0E0B09',
  surface: '#1A1512',
  surfaceRaised: '#241D18',
  border: 'rgba(255,255,255,0.08)',
  text: '#F7EFE6',
  muted: '#A89888',
  faint: '#6E6157',
  primary: '#FF7A3D',
  primaryDeep: '#E2501B',
  gold: '#FFB547',
  success: '#3DDC97',
  danger: '#FF5A5F',
};

// Warm ember gradient used for buttons, badges and highlights.
export const gradient = ['#FFB547', '#FF7A3D', '#E2501B'];

export const fonts = {
  display: 'PlayfairDisplay_700Bold',
  displayItalic: 'PlayfairDisplay_400Regular_Italic',
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
};

export const RESTAURANT_NAME = 'Saffron & Smoke';

export function money(value) {
  return `$${value.toFixed(2)}`;
}
