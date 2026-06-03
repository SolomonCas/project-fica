import { useRef, useState, useMemo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  type ViewStyle,
  type LayoutChangeEvent,
} from "react-native";
import EnergyInputModal from "./EnergyInputModal";
import { useTheme } from "../hooks/useTheme";
import type { ColorPalette } from "../constants/theme";
import type { EnergyOption, Player } from "../types/game";

type Props = {
  player: Player;
  energyOption: EnergyOption;
  rotation?: number;
  style?: ViewStyle;
  onIncrement: (player: Player, input_inc?: number) => void;
  onDecrement: (player: Player, input_dec?: number) => void;
  onEnergyBlast: (player: Player) => void;
  onNextTurn: (player: Player) => void;
};

export default function EnergyCounter({
  player,
  energyOption,
  rotation = 0,
  style,
  onIncrement,
  onDecrement,
  onEnergyBlast,
  onNextTurn,
}: Props) {
  const { Colors, Spacing, FontSize } = useTheme();
  const styles = useMemo(() => makeStyles(Colors, Spacing, FontSize), [Colors]);

  const [inputModalVisible, setInputModalVisible] = useState<boolean>(false);
  const gainAnim = useRef(new Animated.Value(0)).current;
  const lossAnim = useRef(new Animated.Value(0)).current;

  const [compSize, setCompSize] = useState({ width: 0, height: 0 });

  const handleLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setCompSize({ width, height });
  };

  const minDim =
    compSize.width > 0 ? Math.min(compSize.width, compSize.height) : 200;

  const countFontSize = Math.max(32, Math.min(96, minDim * 0.35));
  const countLineHeight = countFontSize * 1.1;
  const labelFontSize = Math.max(10, Math.min(FontSize.lg, minDim * 0.07));
  const btnFontSize = Math.max(9, Math.min(FontSize.sm, minDim * 0.065));
  const btnPaddingV = Math.max(4, Math.min(Spacing.sm, minDim * 0.04));
  const btnPaddingH = Math.max(10, Math.min(Spacing.xl, minDim * 0.12));
  const centerGap = Math.max(4, Math.min(10, minDim * 0.04));

  const canBlast = player.energy >= energyOption.blast_energy;
  const canIncrement =
    player.energy + energyOption.inc_energy <= energyOption.max_energy;
  const canDecrement = player.energy - energyOption.dec_energy >= 0;

  const triggerFlash = (anim: Animated.Value) => {
    gainAnim.stopAnimation();
    lossAnim.stopAnimation();
    gainAnim.setValue(0);
    lossAnim.setValue(0);
    anim.setValue(1);
    Animated.timing(anim, {
      toValue: 0,
      duration: 500,
      useNativeDriver: false,
    }).start();
  };

  const handleModalAdd = (value: number) => {
    triggerFlash(gainAnim);
    onIncrement(player, value);
  };

  const handleModalSubtract = (value: number) => {
    triggerFlash(lossAnim);
    onDecrement(player, value);
  };

  const handleIncrement = () => {
    if (!canIncrement) return;
    triggerFlash(gainAnim);
    onIncrement(player);
  };

  const handleDecrement = () => {
    if (!canDecrement) return;
    triggerFlash(lossAnim);
    onDecrement(player);
  };

  const handleNextTurn = () => {
    triggerFlash(gainAnim);
    onNextTurn(player);
  };

  const handleEnergyBlast = () => {
    if (!canBlast) return;
    triggerFlash(lossAnim);
    onEnergyBlast(player);
  };

  // Applied directly to each child element — root View is never rotated.
  const rotateStyle =
    rotation !== 0
      ? { transform: [{ rotate: `${rotation}deg` as `${number}deg` }] }
      : undefined;

  return (
    // Root: plain layout shell. flexDirection "row" so the two halves sit
    // side by side. Never receives a transform — layout stays clean.
    <View style={[styles.container, style]} onLayout={handleLayout}>
      {/* Flash layers: absoluteFill so they cover the tile; rotated in place */}
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: Colors.gainEnergy, opacity: gainAnim },
          rotateStyle,
        ]}
        pointerEvents="none"
      />
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: Colors.lossEnergy, opacity: lossAnim },
          rotateStyle,
        ]}
        pointerEvents="none"
      />

      {/* Left half — decrement */}
      <TouchableOpacity
        style={[styles.half, styles.halfLeft, rotateStyle]}
        onPress={handleDecrement}
        activeOpacity={0.85}
      >
        <Text style={styles.halfHint}>−</Text>
      </TouchableOpacity>

      {/* Right half — increment */}
      <TouchableOpacity
        style={[styles.half, styles.halfRight, rotateStyle]}
        onPress={handleIncrement}
        activeOpacity={0.85}
      >
        <Text style={styles.halfHint}>+</Text>
      </TouchableOpacity>

      {/* Center block: absoluteFill overlay, rotated in place */}
      <View style={[styles.centerBlock, rotateStyle]} pointerEvents="box-none">
        <View
          style={[styles.centerInteractive, { gap: centerGap }]}
          pointerEvents="box-none"
        >
          <TouchableOpacity
            onPress={() => setInputModalVisible(true)}
            activeOpacity={0.7}
            style={styles.energyTapTarget}
          >
            <Text
              style={[styles.label, { fontSize: labelFontSize }]}
              numberOfLines={1}
            >
              ENERGY
            </Text>
            <Text
              style={[
                styles.count,
                player.energy === 0 && styles.zero,
                { fontSize: countFontSize, lineHeight: countLineHeight },
              ]}
            >
              {player.energy}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.nextTurnBtn,
              { paddingVertical: btnPaddingV, paddingHorizontal: btnPaddingH },
            ]}
            onPress={handleNextTurn}
            activeOpacity={0.7}
          >
            <Text
              style={[styles.nextTurnText, { fontSize: btnFontSize }]}
              numberOfLines={1}
            >
              NEXT TURN
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.blastBtn,
              !canBlast && styles.blastBtnDisabled,
              { paddingVertical: btnPaddingV, paddingHorizontal: btnPaddingH },
            ]}
            onPress={handleEnergyBlast}
            activeOpacity={canBlast ? 0.7 : 1}
            disabled={!canBlast}
          >
            <Text
              style={[
                styles.blastText,
                !canBlast && styles.blastTextDisabled,
                { fontSize: btnFontSize },
              ]}
              numberOfLines={1}
            >
              ⚡ ENERGY BLAST
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <EnergyInputModal
        visible={inputModalVisible}
        currentEnergy={player.energy}
        maxEnergy={energyOption.max_energy}
        rotation={rotation}
        onAdd={handleModalAdd}
        onSubtract={handleModalSubtract}
        onClose={() => setInputModalVisible(false)}
      />
    </View>
  );
}

const makeStyles = (
  Colors: ColorPalette,
  Spacing: typeof import("../constants/theme").Spacing,
  FontSize: typeof import("../constants/theme").FontSize,
) =>
  StyleSheet.create({
    // Root layout shell — never rotated
    container: {
      flexDirection: "row",
      overflow: "hidden",
      borderWidth: 1,
      borderColor: Colors.primaryDark,
    },
    half: {
      flex: 1,
      justifyContent: "center",
    },
    halfLeft: {
      alignItems: "flex-start",
      paddingLeft: Spacing.xl,
    },
    halfRight: {
      alignItems: "flex-end",
      paddingRight: Spacing.xl,
    },
    halfHint: {
      color: Colors.muted,
      fontSize: 48,
      fontWeight: "200",
      opacity: 0.3,
    },
    centerBlock: {
      ...StyleSheet.absoluteFillObject,
      alignItems: "center",
      justifyContent: "center",
    },
    centerInteractive: {
      alignItems: "center",
    },
    label: {
      color: Colors.muted,
      letterSpacing: 6,
      fontWeight: "600",
    },
    count: {
      color: Colors.text,
      fontWeight: "700",
    },
    zero: {
      color: Colors.muted,
    },
    energyTapTarget: {
      alignItems: "center",
      gap: Spacing.xs,
    },
    nextTurnBtn: {
      borderRadius: 8,
      borderWidth: 1,
      borderColor: Colors.primary,
    },
    nextTurnText: {
      color: Colors.primary,
      letterSpacing: 2,
      fontWeight: "600",
    },
    blastBtn: {
      borderRadius: 10,
      backgroundColor: Colors.primary,
    },
    blastBtnDisabled: {
      backgroundColor: Colors.surface,
    },
    blastText: {
      color: Colors.background,
      fontWeight: "700",
      letterSpacing: 1.5,
    },
    blastTextDisabled: {
      color: Colors.muted,
    },
  });
