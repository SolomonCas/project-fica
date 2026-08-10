import { useState } from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
} from "react-native";
import { useTheme } from "../hooks/useTheme";
import type { ColorPalette } from "../types/screen";
import { FontAwesome5 } from "@expo/vector-icons";

type Props = {
  visible: boolean;
  onClose: () => void;
};

const DICE_FACES = [
  "dice-one",
  "dice-two",
  "dice-three",
  "dice-four",
  "dice-five",
  "dice-six",
];

export default function RandomizerModal({ visible, onClose }: Props) {
  const { Colors, Spacing, FontSize } = useTheme();
  const styles = makeStyles(Colors, Spacing, FontSize);

  const [coinResult, setCoinResult] = useState<string | null>(null);
  const [diceResult, setDiceResult] = useState<number | null>(null);

  const flipCoin = () => {
    setCoinResult(Math.random() < 0.5 ? "Heads" : "Tails");
  };

  const rollDice = () => {
    setDiceResult(Math.floor(Math.random() * 6) + 1);
  };

  return (
    <Modal
      transparent
      statusBarTranslucent
      animationType="fade"
      visible={visible}
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.card} onPress={() => {}}>
          <View style={styles.row}>
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>COIN FLIP</Text>
              <TouchableOpacity
                style={styles.display}
                onPress={flipCoin}
                activeOpacity={0.75}
              >
                <Text style={styles.result}>{coinResult ?? "?"}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.divider} />

            <View style={styles.section}>
              <Text style={styles.sectionLabel}>DICE ROLL</Text>
              <TouchableOpacity
                style={[styles.display, styles.diceDisplay]}
                onPress={rollDice}
                activeOpacity={0.75}
              >
                <Text style={styles.result}>
                  {diceResult ? (
                    <FontAwesome5
                      name={DICE_FACES[diceResult - 1]}
                      color={Colors.primary}
                      size={FontSize.lg}
                    />
                  ) : (
                    "?"
                  )}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            onPress={onClose}
            style={styles.closeBtn}
            activeOpacity={0.75}
          >
            <Text style={styles.closeBtnText}>Close</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const makeStyles = (
  Colors: ColorPalette,
  Spacing: typeof import("../constants/theme").Spacing,
  FontSize: typeof import("../constants/theme").FontSize,
) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.6)",
      justifyContent: "center",
      alignItems: "center",
    },
    card: {
      backgroundColor: Colors.surface,
      borderRadius: 16,
      padding: Spacing.xl,
      width: "80%",
      alignItems: "center",
      borderWidth: 1,
      borderColor: Colors.primary + "44",
    },
    row: {
      flexDirection: "row",
      gap: Spacing.lg,
      width: "100%",
      justifyContent: "center",
    },
    section: {
      flex: 1,
      alignItems: "center",
      gap: Spacing.sm,
    },
    sectionLabel: {
      color: Colors.muted,
      fontSize: FontSize.sm,
      letterSpacing: 3,
    },
    display: {
      width: 90,
      height: 90,
      borderRadius: 45,
      backgroundColor: Colors.background,
      borderWidth: 2,
      borderColor: Colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    diceDisplay: {
      borderRadius: 16,
    },
    result: {
      color: Colors.primary,
      fontSize: FontSize.lg,
      fontWeight: "700",
    },
    divider: {
      width: 1,
      backgroundColor: Colors.divider,
      alignSelf: "stretch",
    },
    closeBtn: { marginTop: Spacing.lg },
    closeBtnText: {
      color: Colors.muted,
      fontSize: FontSize.sm,
      letterSpacing: 2,
      padding: Spacing.md,
    },
  });
