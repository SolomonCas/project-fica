import { Stack } from "expo-router";

import { useTheme } from "../hooks/useTheme";
import { View } from "react-native";

export default function RootLayout() {
  const { Colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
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
