import type { ViewStyle, DimensionValue } from "react-native";

type FabPosition =
  | "center"
  | "bottom-center"
  | {
      top?: DimensionValue;
      left?: DimensionValue;
      bottom?: DimensionValue;
      right?: DimensionValue;
    };

type TileConfig = {
  style: ViewStyle;
  rotation: number;
};

export type LayoutConfig = {
  tiles: TileConfig[];
  fab: FabPosition;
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