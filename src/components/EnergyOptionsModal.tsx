import { useState, useMemo } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../hooks/useTheme";
import type { ColorPalette } from "../types/screen";
import type { EnergyOption } from "../types/game";
import {
  ENERGY_BLAST,
  ENERGY_CHARGE,
  INITIAL_DECREMENT,
  INITIAL_ENERGY,
  INITIAL_INCREMENT,
  MAX_ENERGY,
} from "../constants/game-tracker";

type Props = {
  visible: boolean;
  current: EnergyOption;
  onSave: (option: EnergyOption) => void;
  onClose: () => void;
};

type FieldKey = keyof EnergyOption;

const FIELDS: { key: FieldKey; label: string; description?: string }[] = [
  {
    key: "init_energy",
    label: "Starting Energy",
    description: "Energy each player begins with",
  },
  {
    key: "max_energy",
    label: "Max Energy",
    description: "Energy cap per player",
  },
  {
    key: "charge_energy",
    label: "Charge per Turn",
    description: "Energy gained on Next Turn",
  },
  {
    key: "blast_energy",
    label: "Energy Blast Cost",
    description: "Energy spent on Energy Blast",
  },
  {
    key: "inc_energy",
    label: "Tap + Amount",
    description: "Energy gained per tap",
  },
  {
    key: "dec_energy",
    label: "Tap − Amount",
    description: "Energy lost per tap",
  },
];

export default function EnergyOptionsModal({
  visible,
  current = {
    init_energy: INITIAL_ENERGY,
    inc_energy: INITIAL_INCREMENT,
    dec_energy: INITIAL_DECREMENT,
    max_energy: MAX_ENERGY,
    blast_energy: ENERGY_BLAST,
    charge_energy: ENERGY_CHARGE,
  },
  onSave,
  onClose,
}: Props) {
  const { Colors, Spacing, FontSize } = useTheme();
  const styles = useMemo(() => makeStyles(Colors, Spacing, FontSize), [Colors]);
  const [draft, setDraft] = useState<EnergyOption>(current);

  // Reset draft when modal opens with new values
  const handleOpen = () => setDraft(current);

  const adjust = (key: FieldKey, delta: number) => {
    setDraft((prev) => ({
      ...prev,
      [key]: Math.max(0, prev[key] + delta),
    }));
  };

  const handleSave = () => {
    onSave(draft);
    onClose();
  };

  return (
    <Modal
      transparent={false}
      presentationStyle="fullScreen"
      animationType="slide"
      visible={visible}
      onRequestClose={onClose}
      onShow={handleOpen}
      statusBarTranslucent
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>ENERGY SETTINGS</Text>
          <TouchableOpacity
            onPress={onClose}
            style={styles.closeBtn}
            activeOpacity={0.7}
          >
            <Ionicons name="close" size={24} color={Colors.muted} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {FIELDS.map(({ key, label, description }) => (
            <View key={key} style={styles.row}>
              <View style={styles.rowInfo}>
                <Text style={styles.rowLabel}>{label}</Text>
                <Text style={styles.rowDesc}>{description}</Text>
              </View>
              <View style={styles.stepper}>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => adjust(key, -1)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.stepBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.stepValue}>{draft[key]}</Text>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => adjust(key, 1)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.stepBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </ScrollView>

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={onClose}
            activeOpacity={0.75}
          >
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.saveBtn}
            onPress={handleSave}
            activeOpacity={0.75}
          >
            <Text style={styles.saveBtnText}>Save & Restart</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const makeStyles = (Colors: ColorPalette, Spacing: any, FontSize: any) =>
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
    scroll: { flex: 1 },
    scrollContent: {
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.md,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: Spacing.md,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: Colors.divider,
    },
    rowInfo: { flex: 1, gap: 2 },
    rowLabel: {
      color: Colors.text,
      fontSize: FontSize.md,
      fontWeight: "600",
    },
    rowDesc: {
      color: Colors.muted,
      fontSize: FontSize.sm,
    },
    stepper: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.sm,
    },
    stepBtn: {
      width: 36,
      height: 36,
      borderRadius: 8,
      backgroundColor: Colors.surfaceAlt,
      borderWidth: 1,
      borderColor: Colors.border + "44",
      alignItems: "center",
      justifyContent: "center",
    },
    stepBtnText: {
      color: Colors.primary,
      fontSize: FontSize.lg,
      fontWeight: "300",
      lineHeight: 36,
      includeFontPadding: false,
      textAlignVertical: "center",
    },
    stepValue: {
      color: Colors.text,
      fontSize: FontSize.lg,
      fontWeight: "700",
      minWidth: 32,
      textAlign: "center",
    },
    actions: {
      flexDirection: "row",
      gap: Spacing.md,
      padding: Spacing.lg,
    },
    cancelBtn: {
      flex: 1,
      paddingVertical: Spacing.md,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: Colors.border + "55",
      alignItems: "center",
    },
    cancelBtnText: {
      color: Colors.muted,
      fontWeight: "600",
      fontSize: FontSize.md,
    },
    saveBtn: {
      flex: 1,
      paddingVertical: Spacing.md,
      borderRadius: 10,
      backgroundColor: Colors.primary,
      alignItems: "center",
    },
    saveBtnText: {
      color: Colors.background,
      fontWeight: "700",
      fontSize: FontSize.md,
    },
  });
