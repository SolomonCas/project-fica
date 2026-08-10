import { useState, useMemo } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import type { ColorPalette } from "../types/screen";
import { useTheme } from "../hooks/useTheme";

type Props = {
  visible: boolean;
  currentEnergy: number;
  maxEnergy: number;
  /**
   * The rotation (in degrees) of the EnergyCounter tile that owns this modal.
   * 0   = bottom player (normal)
   * 90  = right-side player
   * 180 = top player (upside-down)
   * 270 = left-side player
   */
  rotation?: number;
  onAdd: (value: number) => void;
  onSubtract: (value: number) => void;
  onClose: () => void;
};

const NUMPAD = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"];

export default function EnergyInputModal({
  visible,
  currentEnergy,
  maxEnergy,
  rotation = 0,
  onAdd,
  onSubtract,
  onClose,
}: Props) {
  const [input, setInput] = useState<string>("0");
  const { Colors, Spacing, FontSize } = useTheme();
  const styles = useMemo(() => makeStyles(Colors, Spacing, FontSize), [Colors]);
  const { width: screenW, height: screenH } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const inputValue = parseInt(input, 10) || 0;
  const previewAdd = Math.min(currentEnergy + inputValue, maxEnergy);
  const previewSub = currentEnergy - inputValue;
  const canAdd = inputValue > 0 && previewAdd <= maxEnergy;
  const canSubtract = inputValue > 0 && previewSub >= 0;

  const handleKey = (key: string) => {
    if (key === "C") {
      setInput("0");
      return;
    }
    if (key === "⌫") {
      setInput((prev) => (prev.length <= 1 ? "0" : prev.slice(0, -1)));
      return;
    }
    setInput((prev) => {
      if (prev === "0") return key;
      if (prev.length >= 3) return prev;
      return prev + key;
    });
  };

  const handleAdd = () => {
    if (!canAdd) return;
    onAdd(inputValue);
    setInput("0");
    onClose();
  };

  const handleSubtract = () => {
    if (!canSubtract) return;
    onSubtract(inputValue);
    setInput("0");
    onClose();
  };

  const handleClose = () => {
    setInput("0");
    onClose();
  };

  const is90or270 = rotation === 90 || rotation === 270;
  const isLandscape = is90or270;

  const safeW = screenW - insets.left - insets.right;
  const safeH = screenH - insets.top - insets.bottom;

  // The inner rotated View needs explicit dimensions so it never clips.
  // For 90/270 we swap axes so that after rotation it still fills the safe area.
  const contentW = is90or270 ? safeH : safeW;
  const contentH = is90or270 ? safeW : safeH;

  return (
    <Modal
      transparent={false}
      statusBarTranslucent
      presentationStyle="fullScreen"
      animationType="slide"
      visible={visible}
      onRequestClose={handleClose}
    >
      <SafeAreaView style={styles.safeArea}>
        <View
          style={[
            styles.inner,
            {
              width: contentW,
              height: contentH,
              transform:
                rotation !== 0
                  ? [{ rotate: `${rotation}deg` as `${number}deg` }]
                  : undefined,
            },
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>ADJUST ENERGY</Text>
            <TouchableOpacity
              onPress={handleClose}
              style={styles.closeBtn}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons
                name="close"
                size={24}
                color={Colors.muted}
              />
            </TouchableOpacity>
          </View>

          {isLandscape ? (
            <View style={styles.landscapeBlock}>
              <View style={styles.landscapePreview}>
                <View style={styles.previewBox}>
                  <Text style={styles.previewLabel}>AFTER −</Text>
                  <Text
                    style={[
                      styles.previewVal,
                      canSubtract ? styles.previewLoss : styles.previewDisabled,
                    ]}
                  >
                    {previewSub}
                  </Text>
                </View>
                <View style={styles.currentBox}>
                  <Text style={styles.currentLabel}>ENERGY</Text>
                  <Text style={styles.currentVal}>{currentEnergy}</Text>
                  <Text style={styles.inputDisplay}>
                    {inputValue > 0 ? `± ${inputValue}` : "—"}
                  </Text>
                </View>
                <View style={styles.previewBox}>
                  <Text style={styles.previewLabel}>AFTER +</Text>
                  <Text
                    style={[
                      styles.previewVal,
                      canAdd ? styles.previewGain : styles.previewDisabled,
                    ]}
                  >
                    {previewAdd}
                  </Text>
                </View>
              </View>

              <View style={styles.landscapeCalculator}>
                <View style={styles.numpad}>
                  {NUMPAD.map((key) => (
                    <TouchableOpacity
                      key={key}
                      style={[styles.key, styles.keyLandscape]}
                      onPress={() => handleKey(key)}
                      activeOpacity={0.7}
                    >
                      <Text
                        style={[
                          styles.keyText,
                          (key === "C" || key === "⌫") && styles.keyTextUtil,
                          styles.keyTextLandscape,
                        ]}
                      >
                        {key}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <View style={styles.actions}>
                  <TouchableOpacity
                    style={[
                      styles.actionBtn,
                      styles.subtractBtn,
                      !canSubtract && styles.actionBtnDisabled,
                    ]}
                    onPress={handleSubtract}
                    disabled={!canSubtract}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.actionBtnText}>− SUBTRACT</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.actionBtn,
                      styles.addBtn,
                      !canAdd && styles.actionBtnDisabled,
                    ]}
                    onPress={handleAdd}
                    disabled={!canAdd}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.actionBtnText}>+ ADD</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.centerBlock}>
              <View style={styles.previewRow}>
                <View style={styles.previewBox}>
                  <Text style={styles.previewLabel}>AFTER −</Text>
                  <Text
                    style={[
                      styles.previewVal,
                      canSubtract ? styles.previewLoss : styles.previewDisabled,
                    ]}
                  >
                    {previewSub}
                  </Text>
                </View>
                <View style={styles.currentBox}>
                  <Text style={styles.currentLabel}>ENERGY</Text>
                  <Text style={styles.currentVal}>{currentEnergy}</Text>
                  <Text style={styles.inputDisplay}>
                    {inputValue > 0 ? `± ${inputValue}` : "—"}
                  </Text>
                </View>
                <View style={styles.previewBox}>
                  <Text style={styles.previewLabel}>AFTER +</Text>
                  <Text
                    style={[
                      styles.previewVal,
                      canAdd ? styles.previewGain : styles.previewDisabled,
                    ]}
                  >
                    {previewAdd}
                  </Text>
                </View>
              </View>

              <View style={styles.numpad}>
                {NUMPAD.map((key) => (
                  <TouchableOpacity
                    key={key}
                    style={styles.key}
                    onPress={() => handleKey(key)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.keyText,
                        (key === "C" || key === "⌫") && styles.keyTextUtil,
                      ]}
                    >
                      {key}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.actions}>
                <TouchableOpacity
                  style={[
                    styles.actionBtn,
                    styles.subtractBtn,
                    !canSubtract && styles.actionBtnDisabled,
                  ]}
                  onPress={handleSubtract}
                  disabled={!canSubtract}
                  activeOpacity={0.8}
                >
                  <Text style={styles.actionBtnText}>− SUBTRACT</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.actionBtn,
                    styles.addBtn,
                    !canAdd && styles.actionBtnDisabled,
                  ]}
                  onPress={handleAdd}
                  disabled={!canAdd}
                  activeOpacity={0.8}
                >
                  <Text style={styles.actionBtnText}>+ ADD</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const makeStyles = (Colors: ColorPalette, Spacing: typeof import("../constants/theme").Spacing, FontSize: typeof import("../constants/theme").FontSize) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: Colors.background,
      alignItems: "center",
      justifyContent: "center",
    },
    // Inner rotatable layer — explicit width/height set inline from safe dimensions
    inner: {
      backgroundColor: Colors.background,
      alignItems: "center",
      justifyContent: "space-between",
      padding: Spacing.lg,
    },
    centerBlock: {
      flex: 1,
      width: "100%",
      justifyContent: "center",
      gap: Spacing.md,
    },
    header: {
      width: "100%",
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: Spacing.xs,
    },
    headerTitle: {
      color: Colors.muted,
      fontSize: FontSize.sm,
      letterSpacing: 4,
      fontWeight: "600",
      flex: 1,
      textAlign: "center",
    },
    closeBtn: {
      position: "absolute",
      right: 0,
      padding: Spacing.xs,
    },
    previewRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      width: "100%",
      paddingVertical: Spacing.sm,
    },
    previewBox: {
      flex: 1,
      alignItems: "center",
      gap: 4,
    },
    previewLabel: {
      color: Colors.muted,
      fontSize: FontSize.sm,
      letterSpacing: 2,
    },
    previewVal: {
      fontSize: FontSize.xl,
      fontWeight: "700",
    },
    previewGain: { color: Colors.gainEnergy },
    previewLoss: { color: Colors.lossEnergy },
    previewDisabled: { color: Colors.muted },
    currentBox: {
      flex: 1.4,
      alignItems: "center",
      gap: 2,
    },
    currentLabel: {
      color: Colors.muted,
      fontSize: FontSize.sm,
      letterSpacing: 3,
    },
    currentVal: {
      color: Colors.text,
      fontSize: 48,
      fontWeight: "700",
      lineHeight: 52,
    },
    inputDisplay: {
      color: Colors.primary,
      fontSize: FontSize.md,
      fontWeight: "600",
      letterSpacing: 1,
    },
    numpad: {
      flexDirection: "row",
      flexWrap: "wrap",
      width: "100%",
      gap: Spacing.sm,
      justifyContent: "center",
    },
    key: {
      width: "30%",
      height: 52,
      backgroundColor: Colors.surface,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: Colors.border + "33",
    },
    keyText: {
      color: Colors.text,
      fontSize: FontSize.lg,
      fontWeight: "500",
      textAlign: "center",
      textAlignVertical: "center",
      includeFontPadding: false,
      lineHeight: 52,
    },
    keyTextUtil: {
      color: Colors.muted,
      fontSize: FontSize.md,
      includeFontPadding: false,
      lineHeight: 52,
    },
    actions: {
      flexDirection: "row",
      gap: Spacing.md,
      width: "100%",
    },
    actionBtn: {
      flex: 1,
      paddingVertical: Spacing.md,
      borderRadius: 10,
      alignItems: "center",
    },
    addBtn: { backgroundColor: Colors.primary },
    subtractBtn: {
      backgroundColor: "transparent",
      borderWidth: 1,
      borderColor: Colors.lossEnergy,
    },
    actionBtnDisabled: { opacity: 0.35 },
    actionBtnText: {
      color: Colors.text,
      fontWeight: "700",
      fontSize: FontSize.md,
      letterSpacing: 1.5,
    },
    landscapeBlock: {
      flex: 1,
      flexDirection: "row",
      width: "100%",
      gap: Spacing.lg,
      alignItems: "center",
    },
    landscapePreview: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      gap: Spacing.md,
      flexDirection: "row",
    },
    landscapeCalculator: {
      flex: 1.2,
      justifyContent: "center",
      gap: Spacing.sm,
    },
    keyLandscape: {
      height: 40,
    },
    keyTextLandscape: {
      lineHeight: 40,
      includeFontPadding: false,
    },
  });
