import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Pressable,
} from "react-native";
import { useTheme } from "../hooks/useTheme";
import type { ColorPalette } from "../types/screen";
import { useMemo } from "react";
import { MAX_PLAYERS, MIN_PLAYERS } from "../constants/game-tracker";

type Props = {
  visible: boolean;
  current: number;
  onSelect: (count: number) => void;
  onClose: () => void;
};

export default function PlayerCountModal({
  visible,
  current,
  onSelect,
  onClose,
}: Props) {
  const { Colors, Spacing, FontSize } = useTheme();
  const styles = useMemo(() => makeStyles(Colors, Spacing, FontSize), [Colors]);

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
          <Text style={styles.title}>Players</Text>
          <Text style={styles.subtitle}>
            Changing players will restart the game.
          </Text>

          <View style={styles.options}>
            {Array.from({ length: MAX_PLAYERS }, (_, i) => i + MIN_PLAYERS).map(
              (count) => (
                <TouchableOpacity
                  key={count}
                  style={[
                    styles.option,
                    current === count && styles.optionActive,
                  ]}
                  onPress={() => {
                    onSelect(count);
                    onClose();
                  }}
                  activeOpacity={0.75}
                >
                  <Text
                    style={[
                      styles.optionNumber,
                      current === count && styles.optionNumberActive,
                    ]}
                  >
                    {count}
                  </Text>
                </TouchableOpacity>
              ),
            )}
          </View>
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
      width: "85%",
      alignItems: "center",
      borderWidth: 1,
      borderColor: Colors.border + "44",
      gap: Spacing.md,
    },
    title: {
      color: Colors.text,
      fontSize: FontSize.lg,
      fontWeight: "700",
      letterSpacing: 1,
    },
    subtitle: {
      color: Colors.muted,
      fontSize: FontSize.sm,
      textAlign: "center",
      letterSpacing: 0.5,
    },
    options: {
      flexDirection: "row",
      gap: Spacing.sm,
      marginTop: Spacing.sm,
    },
    option: {
      flex: 1,
      backgroundColor: Colors.surfaceAlt,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: Colors.border + "33",
      gap: Spacing.xs,
    },
    optionActive: {
      borderColor: Colors.primary,
      backgroundColor: Colors.primary + "22",
    },
    optionNumber: {
      color: Colors.muted,
      fontSize: FontSize.xl,
      fontWeight: "700",
    },
    optionNumberActive: {
      color: Colors.primary,
    },
  });
