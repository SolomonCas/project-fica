import { useMemo } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../hooks/useTheme";
import type { LayoutConfig, ColorPalette } from "../types/screen";

type Props = {
  visible: boolean;
  layouts: LayoutConfig[];
  currentIndex: number;
  onSelect: (index: number) => void;
  onClose: () => void;
};

function LayoutPreview({
  layout,
  selected,
  canvasW,
  canvasH,
  colors,
}: {
  layout: LayoutConfig;
  selected: boolean;
  canvasW: number;
  canvasH: number;
  colors: ColorPalette;
}) {
  return (
    <View
      style={[
        previewStyles.canvas,
        {
          width: canvasW,
          height: canvasH,
          borderColor: selected ? colors.primary : colors.primaryDark,
          borderWidth: selected ? 2 : StyleSheet.hairlineWidth,
        },
      ]}
    >
      {layout.tiles.map((tile, i) => {
        const textSize = Math.max(10, Math.min(canvasW, canvasH) * 0.08);
        const isAbsolute = tile.style.position === "absolute";

        const tileStyle = isAbsolute
          ? {
              position: "absolute" as const,
              top: tile.style.top,
              bottom: tile.style.bottom,
              left: tile.style.left,
              right: tile.style.right,
              width: tile.style.width,
              height: tile.style.height,
            }
          : {
              width: tile.style.width,
              height: tile.style.height,
            };

        return (
          <View
            key={i}
            style={[
              previewStyles.tile,
              tileStyle,
              {
                backgroundColor: selected
                  ? colors.primary + "18"
                  : colors.surface,
                borderColor: selected
                  ? colors.primary + "55"
                  : colors.primaryDark,
              },
            ]}
          >
            <Text
              style={[
                previewStyles.text,
                { color: colors.primary, fontSize: textSize },
                {
                  transform: [
                    { rotate: `${tile.rotation}deg` as `${number}deg` },
                  ],
                },
              ]}
            >
              ENERGY
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const previewStyles = StyleSheet.create({
  canvas: {
    flexDirection: "row",
    flexWrap: "wrap",
    borderRadius: 10,
    overflow: "hidden",
    position: "relative",
  },
  tile: {
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    fontWeight: "700",
  },
});

function chunk<T>(arr: T[], n: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < arr.length; i += n) {
    rows.push(arr.slice(i, i + n));
  }
  return rows;
}

export default function LayoutPickerModal({
  visible,
  layouts,
  currentIndex,
  onSelect,
  onClose,
}: Props) {
  const { Colors, Spacing, FontSize } = useTheme();
  const styles = useMemo(() => makeStyles(Colors, Spacing, FontSize), [Colors]);
  const { width: screenW, height: screenH } = useWindowDimensions();

  const COLS = 2;
  const padding = Spacing.lg;
  const gap = Spacing.md;

  const cellW = (screenW - padding * 2 - gap * (COLS - 1)) / COLS;
  const canvasW = cellW - Spacing.sm * 2;
  const canvasH = canvasW * (screenH / screenW);

  const rows = chunk(layouts, COLS);

  return (
    <Modal
      transparent={false}
      presentationStyle="fullScreen"
      animationType="slide"
      visible={visible}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>CHOOSE LAYOUT</Text>
          <TouchableOpacity
            onPress={onClose}
            style={styles.closeBtn}
            activeOpacity={0.7}
          >
            <Ionicons name="close" size={24} color={Colors.muted} />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={{ padding }}
          showsVerticalScrollIndicator={false}
        >
          {rows.map((row, rowIndex) => (
            <View
              key={rowIndex}
              style={[styles.row, rowIndex > 0 && { marginTop: gap }]}
            >
              {row.map((layout, colIndex) => {
                const index = rowIndex * COLS + colIndex;
                const selected = index === currentIndex;
                return (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.cell,
                      selected && styles.cellSelected,
                      { width: cellW },
                      colIndex > 0 && { marginLeft: gap },
                    ]}
                    onPress={() => {
                      onSelect(index);
                      onClose();
                    }}
                    activeOpacity={0.75}
                  >
                    <LayoutPreview
                      layout={layout}
                      selected={selected}
                      canvasW={canvasW}
                      canvasH={canvasH}
                      colors={Colors}
                    />
                    <View style={styles.cellFooter}>
                      <Text
                        style={[
                          styles.cellLabel,
                          selected && styles.cellLabelSelected,
                        ]}
                      >
                        Layout {index + 1}
                      </Text>
                      {selected && (
                        <Ionicons
                          name="checkmark-circle"
                          size={14}
                          color={Colors.primary}
                        />
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const makeStyles = (
  Colors: ColorPalette,
  Spacing: typeof import("../constants/theme").Spacing,
  FontSize: typeof import("../constants/theme").FontSize,
) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: Colors.background,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.md,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: Colors.muted + "33",
    },
    title: {
      flex: 1,
      textAlign: "center",
      color: Colors.muted,
      fontSize: FontSize.sm,
      letterSpacing: 4,
      fontWeight: "600",
    },
    closeBtn: {
      position: "absolute",
      right: Spacing.lg,
      padding: Spacing.xs,
    },
    row: {
      flexDirection: "row",
      alignItems: "flex-start",
    },
    cell: {
      borderRadius: 12,
      borderWidth: 1,
      borderColor: "transparent",
      padding: Spacing.sm,
    },
    cellSelected: {
      borderColor: Colors.primary + "55",
      backgroundColor: Colors.primary + "0D",
    },
    cellFooter: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: Spacing.xs,
      marginTop: Spacing.sm,
    },
    cellLabel: {
      color: Colors.muted,
      fontSize: FontSize.sm,
      letterSpacing: 1,
      textAlign: "center",
    },
    cellLabelSelected: {
      color: Colors.primary,
      fontWeight: "600",
    },
  });
