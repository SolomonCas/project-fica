import { useRef, useState, useMemo, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Animated,
  type ViewStyle,
  type LayoutChangeEvent,
} from "react-native";
import EnergyInputModal from "./EnergyInputModal";
import { useTheme } from "../hooks/useTheme";
import type { ColorPalette } from "../types/screen";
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

  // Gains and losses each get their own running total, fade and timer, so a
  // "+" popup never depends on what the "−" side is doing (and vice versa).
  // Derived from player.energy so clamping, modal edits, blast and charge
  // all report the real amount.
  const [gainDelta, setGainDelta] = useState(0);
  const [lossDelta, setLossDelta] = useState(0);
  const gainFade = useRef(new Animated.Value(0)).current;
  const lossFade = useRef(new Animated.Value(0)).current;
  const gainTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const lossTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const prevEnergy = useRef(player.energy);

  const showDelta = (
    amount: number,
    setValue: React.Dispatch<React.SetStateAction<number>>,
    fade: Animated.Value,
    timer: React.MutableRefObject<ReturnType<typeof setTimeout> | undefined>,
  ) => {
    setValue((d) => d + amount);
    fade.stopAnimation();
    fade.setValue(1);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      Animated.timing(fade, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => setValue(0));
    }, 900);
  };

  useEffect(() => {
    const diff = player.energy - prevEnergy.current;
    prevEnergy.current = player.energy;
    if (diff > 0) showDelta(diff, setGainDelta, gainFade, gainTimer);
    else if (diff < 0) showDelta(-diff, setLossDelta, lossFade, lossTimer);
  }, [player.energy]);

  useEffect(
    () => () => {
      clearTimeout(gainTimer.current);
      clearTimeout(lossTimer.current);
    },
    [],
  );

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

  // For 90°/270° the halves split the tile top/bottom; for 0°/180° left/right.
  const isVertical = rotation === 90 || rotation === 270;

  // Map physical "first" half (left or top) to increment vs decrement so that,
  // after the content rotation is applied, increment always appears on the
  // visually correct side:
  //   0°  → left=−  right=+   (first=dec)
  //   180°→ left=+  right=−   (first=inc, content flips so still looks right)
  //   90° → top=−   bottom=+  (first=dec)
  //   270°→ top=+   bottom=−  (first=inc)
  const firstIsIncrement = rotation === 180 || rotation === 270;

  const firstHandler = firstIsIncrement ? handleIncrement : handleDecrement;
  const secondHandler = firstIsIncrement ? handleDecrement : handleIncrement;
  const firstHint = firstIsIncrement ? "+" : "−";
  const secondHint = firstIsIncrement ? "−" : "+";

  // Each half shows only its own delta: "+" half → gain, "−" half → loss.
  const gainText = gainDelta > 0 && (
    <Animated.Text
      pointerEvents="none"
      style={[
        styles.delta,
        { color: Colors.gainEnergy, opacity: gainFade },
        rotateStyle,
      ]}
    >
      {`+${gainDelta}`}
    </Animated.Text>
  );
  const lossText = lossDelta > 0 && (
    <Animated.Text
      pointerEvents="none"
      style={[
        styles.delta,
        { color: Colors.lossEnergy, opacity: lossFade },
        rotateStyle,
      ]}
    >
      {`−${lossDelta}`}
    </Animated.Text>
  );

  const firstDeltaText = firstIsIncrement ? gainText : lossText;
  const secondDeltaText = firstIsIncrement ? lossText : gainText;

  const firstHalfStyle = isVertical ? styles.halfTop : styles.halfLeft;
  const secondHalfStyle = isVertical ? styles.halfBottom : styles.halfRight;

  return (
    // Root: plain layout shell. flexDirection driven by rotation so halves
    // always split the tile along the correct axis. Never receives a transform.
    <View
      style={[styles.container, isVertical && styles.containerVertical, style]}
      onLayout={handleLayout}
    >
      
      {/* Flash layers: absoluteFill so they cover the tile; rotated in place */}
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

      {/* First half (left or top) */}
       <TouchableOpacity
        style={[styles.half, firstHalfStyle]}
        onPress={firstHandler}
        activeOpacity={0.85}
      >
        {firstDeltaText}
        <Text style={[styles.halfHint, rotateStyle]}>{firstHint}</Text>
      </TouchableOpacity>

      {/* Second half (right or bottom) */}
      <TouchableOpacity
        style={[styles.half, secondHalfStyle]}
        onPress={secondHandler}
        activeOpacity={0.85}
      >
        {secondDeltaText}
        <Text style={[styles.halfHint, rotateStyle]}>{secondHint}</Text> 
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
      // Thin divider only: two touching tiles add up to a 1px line. The outer
      // frame border is drawn by the container in energy-tracker.tsx.
      borderWidth: 0.5,
      borderColor: Colors.primaryDark,
    },
    // Switched to column when rotation is 90° or 270°
    containerVertical: {
      flexDirection: "column",
    },
    half: {
      flex: 1,
      justifyContent: "center",
    },
    // Horizontal halves
    halfLeft: {
      alignItems: "flex-start",
      paddingLeft: Spacing.xl,
    },
    halfRight: {
      alignItems: "flex-end",
      paddingRight: Spacing.xl,
    },
    // Vertical halves (90° / 270°)
    halfTop: {
      alignItems: "center",
      paddingTop: Spacing.xl,
    },
    halfBottom: {
      alignItems: "center",
      paddingBottom: Spacing.xl,
    },
    halfHint: {
      color: Colors.muted,
      fontSize: 48,
      fontWeight: "200",
      opacity: 0.3,
    },
    // Sits just under the +/− hint inside its half
    delta: {
      
      position: "absolute",
      fontSize: 40,
      fontWeight: "700",
    },
    centerBlock: {
      ...StyleSheet.absoluteFill,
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
