import { Modal, View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../hooks/useTheme";
import type { ColorPalette } from "../constants/theme";

type Props = {
  visible: boolean;
  onSelect: (orientation: "portrait" | "landscape") => void;
  onClose: () => void;
};

export default function OrientationModal({
  visible,
  onSelect,
  onClose,
}: Props) {
  const { Colors, Spacing, FontSize } = useTheme();
  const styles = makeStyles(Colors, Spacing, FontSize);

  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Choose layout</Text>
          <Text style={styles.subtitle}>How are you holding your device?</Text>
          <View style={styles.options}>
            <TouchableOpacity
              style={styles.option}
              onPress={() => onSelect("portrait")}
              activeOpacity={0.75}
            >
              <Ionicons
                name="phone-portrait-sharp"
                size={24}
                color={Colors.primary}
                style={styles.optionIcon}
              />
              <Text style={styles.optionLabel}>Portrait</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.option}
              onPress={() => onSelect("landscape")}
              activeOpacity={0.75}
            >
              <Ionicons
                name="phone-landscape-sharp"
                size={24}
                color={Colors.primary}
                style={styles.optionIcon}
              />
              <Text style={styles.optionLabel}>Landscape</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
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
      backgroundColor: "rgba(0,0,0,0.75)",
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
    title: { color: Colors.text, fontSize: FontSize.lg, fontWeight: "700" },
    subtitle: {
      color: Colors.muted,
      fontSize: FontSize.sm,
      marginTop: Spacing.xs,
      marginBottom: Spacing.lg,
      textAlign: "center",
    },
    options: { flexDirection: "row", gap: Spacing.md },
    option: {
      flex: 1,
      backgroundColor: Colors.surfaceAlt,
      borderRadius: 12,
      padding: Spacing.md,
      alignItems: "center",
      borderWidth: 1,
      borderColor: Colors.border + "55",
      minWidth: 0,
    },
    optionIcon: {
      marginBottom: Spacing.sm,
    },
    optionLabel: {
      color: Colors.primary,
      fontWeight: "700",
      fontSize: FontSize.sm,
      textAlign: "center",
      flexShrink: 1,
    },
    optionDesc: { color: Colors.muted, fontSize: FontSize.sm, marginTop: 2 },
  });
