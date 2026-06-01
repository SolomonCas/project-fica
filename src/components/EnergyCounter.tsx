import { useRef, useState, useMemo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  useWindowDimensions,
} from "react-native";
import EnergyInputModal from "./EnergyInputModal";
import { useTheme } from "../hooks/useTheme";
import type { ColorPalette } from "../constants/theme";
import type { EnergyOption, Player } from "../types/game";

type Props = {
  player: Player;
  energyOption: EnergyOption;
  onIncrement: (player: Player, input_inc?: number) => void;
  onDecrement: (player: Player, input_dec?: number) => void;
  onEnergyBlast: (player: Player) => void;
  onNextTurn: (player: Player) => void;
};

export default function EnergyCounter({
  player,
  energyOption,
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

  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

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

  const countFontSize = isLandscape ? 52 : 96;
  const countLineHeight = isLandscape ? 56 : 104;

  return (
    <View style={styles.container}>
      {/* Flash layers */}
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: Colors.gainEnergy, opacity: gainAnim },
        ]}
        pointerEvents="none"
      />
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: Colors.lossEnergy, opacity: lossAnim },
        ]}
        pointerEvents="none"
      />

      {/* Left half — decrement */}
      <TouchableOpacity
        style={[styles.half, styles.halfLeft]}
        onPress={handleDecrement}
        activeOpacity={0.85}
      >
        <Text style={styles.halfHint}>−</Text>
      </TouchableOpacity>

      {/* Right half — increment */}
      <TouchableOpacity
        style={[styles.half, styles.halfRight]}
        onPress={handleIncrement}
        activeOpacity={0.85}
      >
        <Text style={styles.halfHint}>+</Text>
      </TouchableOpacity>

      {/* Center content */}
      <View style={styles.centerBlock} pointerEvents="box-none">
        <View
          style={[
            styles.centerInteractive,
            isLandscape && styles.centerInteractiveLandscape,
          ]}
          pointerEvents="box-none"
        >
          <TouchableOpacity
            onPress={() => setInputModalVisible(true)}
            activeOpacity={0.7}
            style={styles.energyTapTarget}
          >
            <Text style={styles.label}>ENERGY</Text>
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
            style={styles.nextTurnBtn}
            onPress={handleNextTurn}
            activeOpacity={0.7}
          >
            <Text style={styles.nextTurnText}>NEXT TURN</Text>
          </TouchableOpacity>

          {/* Blast inline in landscape so it doesn't overlap */}
          {isLandscape && (
            <TouchableOpacity
              style={[
                styles.blastBtn,
                !canBlast && styles.blastBtnDisabled,
                styles.blastBtnLandscape,
              ]}
              onPress={handleEnergyBlast}
              activeOpacity={canBlast ? 0.7 : 1}
              disabled={!canBlast}
            >
              <Text
                style={[
                  styles.blastText,
                  !canBlast && styles.blastTextDisabled,
                ]}
              >
                ⚡ ENERGY BLAST
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Blast absolute — portrait only */}
      {!isLandscape && (
        <View style={styles.blastContainer} pointerEvents="box-none">
          <TouchableOpacity
            style={[styles.blastBtn, !canBlast && styles.blastBtnDisabled]}
            onPress={handleEnergyBlast}
            activeOpacity={canBlast ? 0.7 : 1}
            disabled={!canBlast}
          >
            <Text
              style={[styles.blastText, !canBlast && styles.blastTextDisabled]}
            >
              ⚡ ENERGY BLAST
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <EnergyInputModal
        visible={inputModalVisible}
        currentEnergy={player.energy}
        maxEnergy={energyOption.max_energy}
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
    container: {
      flex: 1,
      flexDirection: "row",
    },
    half: {
      flex: 1,
      height: "100%",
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
      gap: Spacing.sm,
    },
    centerInteractiveLandscape: {
      gap: Spacing.xs,
    },
    label: {
      color: Colors.muted,
      fontSize: FontSize.lg,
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
      paddingHorizontal: Spacing.xl,
      paddingVertical: Spacing.xs,
    },
    nextTurnBtn: {
      paddingVertical: Spacing.sm,
      paddingHorizontal: Spacing.xl,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: Colors.primary,
    },
    nextTurnText: {
      color: Colors.primary,
      fontSize: FontSize.sm,
      letterSpacing: 2,
      fontWeight: "600",
    },
    blastContainer: {
      position: "absolute",
      bottom: Spacing.xl * 2,
      left: 0,
      right: 0,
      alignItems: "center",
    },
    blastBtn: {
      paddingVertical: Spacing.md,
      paddingHorizontal: Spacing.xl,
      borderRadius: 10,
      backgroundColor: Colors.primary,
    },
    blastBtnLandscape: {
      paddingVertical: Spacing.sm, // slimmer in landscape
    },
    blastBtnDisabled: {
      backgroundColor: Colors.surface,
    },
    blastText: {
      color: Colors.background,
      fontSize: FontSize.md,
      fontWeight: "700",
      letterSpacing: 1.5,
    },
    blastTextDisabled: {
      color: Colors.muted,
    },
  });
