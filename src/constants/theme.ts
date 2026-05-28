export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 40,
};

export const FontSize = {
  sm: 12,
  md: 16,
  lg: 22,
  xl: 32,
  xxl: 48,
};

export type ColorPalette = {
  background: string;
  surface: string;
  surfaceAlt: string;
  primary: string;
  primaryDark: string;
  text: string;
  muted: string;
  divider: string;
  border: string;
  gainEnergy: string;
  lossEnergy: string;
};

export const DarkColors: ColorPalette = {
  background: "#080d13",
  surface: "#0f1820",
  surfaceAlt: "#141f2a",

  primary: "#2896c9",
  primaryDark: "#2e6e90",

  text: "#d0d2d3",
  muted: "#6a7a86",

  divider: "#1a2530",
  border: "#2e6e90",

  gainEnergy: "#1a5c2a",
  lossEnergy: "#a8e6b0",
};

export const LightColors: ColorPalette = {
  background: "#f0f4f8",
  surface: "#ffffff",
  surfaceAlt: "#e4ecf2",
  primary: "#2896c9",
  primaryDark: "#2e6e90",
  text: "#0d1b26",
  muted: "#6a7a86",
  divider: "#c8d6e0",
  border: "#2e6e90",
  gainEnergy: "#1a5c2a",
  lossEnergy: "#a8e6b0",
};
