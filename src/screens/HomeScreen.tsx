import { View, Text, Pressable, StyleSheet } from "react-native";
import { Colors } from "../constants/theme";
import { useRouter } from "expo-router";

export default function HomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.appName}>Project FICA</Text>
      <Pressable
        style={styles.button}
        onPress={() => {
          router.push('/energy-tracker');
        }}
      >
        <Text style={styles.buttonText}>Energy Tracker</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 32,
  },
  appName: { fontSize: 36, fontWeight: "bold", letterSpacing: 2, color: Colors.primary },
  button: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  buttonText: { color: Colors.text, fontSize: 18, fontWeight: "600" },
});
