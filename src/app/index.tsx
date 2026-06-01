import { SafeAreaView } from "react-native-safe-area-context";
import { Text, Pressable, StyleSheet } from "react-native";
import { useRouter } from "expo-router";

import { useTheme } from "../hooks/useTheme";
import type { ColorPalette } from "../constants/theme";
import { SystemBars } from "react-native-edge-to-edge";

export default function MainScreen() {
  const { Colors, Spacing, FontSize } = useTheme();
  const styles = makeStyles(Colors, Spacing, FontSize);
  const router = useRouter();
  return (
    <SafeAreaView style={styles.container}>
      <SystemBars hidden={false} />
      <Text style={styles.appName}>Project FICA</Text>
      <Pressable
        style={styles.button}
        onPress={() => {
          router.push("/energy-tracker");
        }}
      >
        <Text style={styles.buttonText}>Energy Tracker</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const makeStyles = (Colors: ColorPalette, Spacing: any, FontSize: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      gap: 32,
      backgroundColor: Colors.background,
    },
    appName: {
      fontSize: 36,
      fontWeight: "bold",
      letterSpacing: 2,
      color: Colors.primary,
    },
    button: {
      backgroundColor: Colors.primary,
      paddingHorizontal: 32,
      paddingVertical: 14,
      borderRadius: 12,
    },
    buttonText: {
      color: Colors.text,
      fontSize: 18,
      fontWeight: "600",
    },
  });