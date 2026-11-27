import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  type LayoutChangeEvent,
  type ViewStyle,
} from "react-native";
import { useMemo, useState } from "react";
import { useTheme } from "../hooks/useTheme";
import type { ColorPalette } from "../types/screen";
import type { EnergyOption, Player } from "../types/game";

type FieldKey = keyof EnergyOption;
type FieldDef = { key: FieldKey; label: string; step: number; min: number };

const FIELDS: FieldDef[] = [
  { key: "max_energy", label: "MAX", step: 1, min: 0 },
  { key: "inc_energy", label: "GAIN +", step: 1, min: 0 },
  { key: "dec_energy", label: "LOSS −", step: 1, min: 0 },
  { key: "charge_energy", label: "ENERGY/TURN", step: 1, min: 0 },
  { key: "blast_energy", label: "ENERGY BLAST", step: 1, min: 0 },
];

type Props = {
  player: Player;
  baseOption: EnergyOption;
  rotation?: number;
  style?: ViewStyle; // tile size/position from the layout, same as EnergyCounter
  onChange: (patch: Partial<EnergyOption>) => void;
};

export default function PlayerEnergyOptions({
  player,
  baseOption,
  rotation = 0,
  style,
  onChange,
}: Props) {
  const { Colors, Spacing, FontSize } = useTheme();
  const styles = useMemo(() => makeStyles(Colors, Spacing, FontSize), [Colors]);

  const [size, setSize] = useState({ width: 0, height: 0 });
  const handleLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize({ width, height });
  };

  // Only used for the box-swap fix (transform never touches layout).
  // Content below is ALWAYS the same structure regardless of rotation —
  // the rotate transform alone reorients it visually, same principle as
  // EnergyCounter's centerBlock: one layout, rotated, no content branching.
  const is90or270 = rotation === 90 || rotation === 270;
  const boxW = is90or270 ? size.height : size.width;
  const boxH = is90or270 ? size.width : size.height;
  const ready = size.width > 0 && size.height > 0;

  const valueFor = (key: FieldKey) =>
    player.energy_option[key] ?? baseOption[key];

  const step = (field: FieldDef, dir: 1 | -1) => {
    const current = valueFor(field.key);
    const next = Math.max(field.min, current + dir * field.step);
    if (next === current) return;
    onChange({ [field.key]: next } as Partial<EnergyOption>);
  };

  return (
    <View style={[styles.container, style]} onLayout={handleLayout}>
      {ready && (
        <View
          style={[
            styles.rotated,
            {
              width: boxW,
              height: boxH,
              transform:
                rotation !== 0
                  ? [{ rotate: `${rotation}deg` as const }]
                  : undefined,
            },
          ]}
        >
          <ScrollView
            horizontal
            nestedScrollEnabled
            style={styles.scroll}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {FIELDS.map((field) => (
              <View key={field.key} style={styles.item}>
                <Text style={styles.label} numberOfLines={1}>
                  {field.label}
                </Text>
                <View style={styles.stepper}>
                  <TouchableOpacity
                    style={styles.stepBtn}
                    onPress={() => step(field, -1)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.stepBtnText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.value}>{valueFor(field.key)}</Text>
                  <TouchableOpacity
                    style={styles.stepBtn}
                    onPress={() => step(field, 1)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.stepBtnText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const makeStyles = (
  Colors: ColorPalette,
  Spacing: typeof import("../constants/theme").Spacing,
  FontSize: typeof import("../constants/theme").FontSize,
) =>
  StyleSheet.create({
    container: {
      alignItems: "center",
      justifyContent: "center",
      // Thin divider only; the outer frame is drawn by the container.
      borderWidth: 0.5,
      borderColor: Colors.primaryDark,
    },
    rotated: {},
    scroll: { flex: 1, },
    scrollContent: {
      flexDirection: "row",
      flexGrow: 1,
      alignItems: "stretch", 
    },
    item: {
      alignItems: "center",
      justifyContent: "center",
      padding: Spacing.lg,
    },
    label: {
      color: Colors.muted,
      fontSize: FontSize.sm * 0.8,
      letterSpacing: 1,
      fontWeight: "600",
    },
    stepper: { flexDirection: "row", alignItems: "center", gap: Spacing.xs },
    stepBtn: {
      width: 24,
      height: 24,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: Colors.primary + "66",
      alignItems: "center",
      justifyContent: "center",
    },
    stepBtnText: {
      color: Colors.primary,
      fontSize: FontSize.sm,
      fontWeight: "700",
      lineHeight: FontSize.sm,
    },
    value: {
      color: Colors.text,
      fontSize: FontSize.sm * 0.9,
      fontWeight: "700",
      minWidth: 24,
      textAlign: "center",
    },
  });
