import { Stack } from "expo-router";

import { useTheme } from "../hooks/useTheme";

export default function RootLayout() {
  const { Colors } = useTheme(); 
  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background },
          animation: "fade",
          orientation: "portrait",
        }}
      />
    </>
  );
}
