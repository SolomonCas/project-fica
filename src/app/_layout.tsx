import { Stack } from "expo-router";

import { useTheme } from "../hooks/useTheme";
import { View } from "react-native";
import { SystemBars } from "react-native-edge-to-edge";

export default function RootLayout() {
  const { Colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
      <SystemBars hidden={false} style="auto" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background },
          animation: "fade",
          orientation: "portrait",
        }}
      />
    </View>
  );
}
