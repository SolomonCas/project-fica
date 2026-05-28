import { useColorScheme } from 'react-native';
import { DarkColors, LightColors, type ColorPalette, Spacing, FontSize } from '../constants/theme';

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