import { Stack } from "expo-router";

import { useTheme } from "../hooks/useTheme";
import { View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { NavigationBar } from "expo-navigation-bar";

export default function RootLayout() {
  const { Colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background },
          animation: "fade",
          orientation: "portrait",
        }}
      />
      <NavigationBar hidden={false} />
    </View>
  );
}
