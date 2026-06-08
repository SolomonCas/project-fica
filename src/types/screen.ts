import type { ViewStyle, DimensionValue } from "react-native";

export type FabPosition =
  | "center"
  | "bottom-center"
  | {
      top?: DimensionValue;
      left?: DimensionValue;
      bottom?: DimensionValue;
      right?: DimensionValue;
    };

export type TileConfig = {
  style: ViewStyle;
  rotation: number;
};

export type LayoutConfig = {
  tiles: TileConfig[];
  fab: FabPosition;
};

