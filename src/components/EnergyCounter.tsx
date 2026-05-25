import { useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from "react-native";
import { Colors, FontSize, Spacing } from "../constants/theme";

type Props = {
  energy: number;
  energyBlast: number;
  onIncrement: () => void;
  onDecrement: () => void;
  onNextTurn: () => void;
  onEnergyBlast: () => void;
};

const FLASH_INCREASE = Colors.gainEnergy;
const FLASH_DECREASE = Colors.lossEnergy;

export default function EnergyCounter({
  energy,
  energyBlast,
  onIncrement,
  onDecrement,
  onNextTurn,
  onEnergyBlast,
}: Props) {
  const flashAnim = useRef(new Animated.Value(0)).current;
  const flashColorRef = useRef(FLASH_INCREASE);
  const canBlast = energy >= energyBlast;

  const triggerFlash = (color: string) => {
    flashColorRef.current = color;
    flashAnim.setValue(1);
    Animated.timing(flashAnim, {
      toValue: 0,
      duration: 600,
      useNativeDriver: false,
    }).start();
  };

  const handleIncrement = () => {
    triggerFlash(FLASH_INCREASE);
    onIncrement();
  };

  const handleDecrement = () => {
    triggerFlash(FLASH_DECREASE);
    onDecrement();
  };

  const handleNextTurn = () => {
    triggerFlash(FLASH_INCREASE);
    onNextTurn();
  };

  const handleEnergyBlast = () => {
    triggerFlash(FLASH_DECREASE);
    onEnergyBlast();
  };

  const flashBackgroundColor = flashAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["transparent", flashColorRef.current],
  });

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: flashBackgroundColor },
        ]}
        pointerEvents="none"
      />

      <TouchableOpacity
        style={[styles.half, styles.halfLeft]}
        onPress={handleDecrement}
        activeOpacity={0.85}
      >
        <Text style={styles.halfHint}>−</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.half, styles.halfRight]}
        onPress={handleIncrement}
        activeOpacity={0.85}
      >
        <Text style={styles.halfHint}>+</Text>
      </TouchableOpacity>

      <View style={styles.centerBlock} pointerEvents="box-none">
        <Text style={styles.label}>ENERGY</Text>
        <Text style={[styles.count, energy === 0 && styles.zero]}>
          {energy}
        </Text>
        <TouchableOpacity
          style={styles.nextTurnBtn}
          onPress={handleNextTurn}
          activeOpacity={0.7}
        >
          <Text style={styles.nextTurnText}>NEXT TURN</Text>
        </TouchableOpacity>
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
    </View>
  );
}

const styles = StyleSheet.create({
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
    gap: Spacing.sm,
  },
  label: {
    color: Colors.muted,
    fontSize: FontSize.lg,
    letterSpacing: 6,
    fontWeight: "600",
  },
  count: {
    color: Colors.text,
    fontSize: 96,
    fontWeight: "700",
    lineHeight: 104,
  },
  zero: {
    color: Colors.muted,
  },
  nextTurnBtn: {
    marginTop: Spacing.sm,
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
  blastBtn: {
    position: "absolute",
    bottom: Spacing.xl * 2,
    alignSelf: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: 10,
    backgroundColor: Colors.primary,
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
