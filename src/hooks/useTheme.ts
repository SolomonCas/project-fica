import { useColorScheme } from 'react-native';
import { DarkColors, LightColors, Spacing, FontSize } from '../constants/theme';
import type { ColorPalette } from '../types/screen';

export type Theme = {
  Colors: ColorPalette;
  Spacing: typeof Spacing;
  FontSize: typeof FontSize;
  isDark: boolean;
};

export function useTheme(): Theme {
  const scheme = useColorScheme();
  const isDark = scheme !== 'light'; 

  return {
    Colors: isDark ? DarkColors : LightColors,
    Spacing,
    FontSize,
    isDark,
  };
}