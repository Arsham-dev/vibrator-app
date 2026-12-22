import { Manrope_300Light } from '@expo-google-fonts/manrope/300Light';
import { Manrope_500Medium } from '@expo-google-fonts/manrope/500Medium';
import { Manrope_600SemiBold } from '@expo-google-fonts/manrope/600SemiBold';
import { Manrope_700Bold } from '@expo-google-fonts/manrope/700Bold';
import { PlayfairDisplay_600SemiBold_Italic } from '@expo-google-fonts/playfair-display/600SemiBold_Italic';

export const fontAssets = {
  Manrope_300Light,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  PlayfairDisplay_600SemiBold_Italic,
};

type FontFamily = keyof typeof fontAssets;

export const fonts = {
  display: 'PlayfairDisplay_600SemiBold_Italic',
  light: 'Manrope_300Light',
  regular: 'Manrope_500Medium',
  semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
} as const satisfies Record<string, FontFamily>;
