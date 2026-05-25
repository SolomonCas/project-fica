import { StyleSheet, View, Pressable, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { lockAsync, OrientationLock } from "expo-screen-orientation";
import { useState } from "react";
import { useRouter } from "expo-router";

import EnergyCounter from "../components/EnergyCounter";
import {
  ENERGY_BLAST,
  ENERGY_CHARGE,
  INITIAL_DECREMENT,
  INITIAL_ENERGY,
  INITIAL_INCREMENT,
  INITIAL_PLAYERS,
  MAX_ENERGY,
} from "../constants/game-tracker";
import OrientationModal from "../components/OrientationModal";
import RandomizerModal from "../components/RandomizerModal";
import type { Orientation } from "../types/screen";
import { Colors, Spacing, FontSize } from "../constants/theme";
import type { Player, Turn } from "../types/player";

export default function EnergyTrackerScreen() {
  let initEnergy: number = INITIAL_ENERGY;
  let incrementEnergy: number = INITIAL_INCREMENT;
  let decrementEnergy: number = INITIAL_DECREMENT;
  let blastEnergy: number = ENERGY_BLAST;
  let chargeEnergy: number = ENERGY_CHARGE;
  let maxEnergy: number = MAX_ENERGY;
  let players: Player[] = [];
  let numPlayers: number = INITIAL_PLAYERS;
  const router = useRouter();
  const [orientationModalVisible, setOrientationModalVisible] =
    useState<boolean>(true);
  const [menuVisible, setMenuVisible] = useState<boolean>(false);
  const [randomizerVisible, setRandomizerVisible] = useState<boolean>(false);
  const [currPlayer, setCurrPlayer] = useState<Player | undefined>(undefined);
  const [currEnergy, setCurrEnergy] = useState<number>(initEnergy);
  const [currTurn, setCurrTurn] = useState<number>(1);

  const generatePlayers = () => {
    for (let i = 0; i < numPlayers; i++) {
      players.push({
        player_id: `${Date.now()}-Player-${i + 1}`,
        energy: initEnergy,
        turn_log: [],
      });
    }
    setCurrPlayer(players[0]);
  };

  const handleIncrement = () => {
    setCurrEnergy((prev) => Math.min(prev + incrementEnergy, MAX_ENERGY));
  };
  const handleDecrement = () => {
    setCurrEnergy((prev) => Math.max(prev - decrementEnergy, 0));
  };
  const handleEnergyBlast = () => {
    if (currEnergy < blastEnergy) {
      return;
    }
    setCurrEnergy((prev) => prev - blastEnergy);
  };
  const handleNextTurn = () => {
    const newTurn: Turn = {
      no: currTurn,
      init_energy: currPlayer?.energy ?? currEnergy,
      final_energy: currEnergy,
    };

    const currIndex = currTurn % numPlayers;
    const nextIndex = (currTurn + 1) % numPlayers;

    players[currIndex] = {
      player_id:
        currPlayer?.player_id ?? `${Date.now()}-Player-${currIndex + 1}`,
      energy: currEnergy,
      turn_log: [...(currPlayer?.turn_log ?? []), newTurn],
    };

    setCurrTurn((prev) => prev + 1);
    setCurrPlayer(players[nextIndex]);
  };

  const handleSelectModal = async (orientation: Orientation) => {
    setOrientationModalVisible(false);
    if (orientation === "portrait") {
      await lockAsync(OrientationLock.PORTRAIT_UP);
    } else {
      await lockAsync(OrientationLock.LANDSCAPE_LEFT);
    }
  };

  const handleCloseModal = () => {
    handleSelectModal("portrait");
  };

  const handleBack = async () => {
    await lockAsync(OrientationLock.PORTRAIT_UP);
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      <OrientationModal
        visible={orientationModalVisible}
        onSelect={handleSelectModal}
        onClose={handleCloseModal}
      />

      <RandomizerModal
        visible={randomizerVisible}
        onClose={() => setRandomizerVisible(false)}
      />

      {!orientationModalVisible && (
        <>
          <View style={{ flex: 1 }}>
            <EnergyCounter
              energy={currEnergy}
              energyBlast={blastEnergy}
              onIncrement={handleIncrement}
              onDecrement={handleDecrement}
              onEnergyBlast={handleEnergyBlast}
              onNextTurn={handleNextTurn}
            />
          </View>
          <Pressable
            style={styles.fab}
            onPress={() => {
              setMenuVisible((prev) => !prev);
            }}
          />

          {menuVisible && (
            <>
              <Pressable
                style={styles.dismissOverlay}
                onPress={() => setMenuVisible(false)}
              />
              <View style={styles.menu}>
                <Pressable
                  style={styles.menuItem}
                  onPress={() => {
                    setMenuVisible(false);
                    setRandomizerVisible(true);
                  }}
                >
                  <Text style={styles.menuItemText}>🎲 Coin/Dice</Text>
                </Pressable>

                <View style={styles.menuDivider} />

                <Pressable
                  style={styles.menuItem}
                  onPress={() => {
                    setMenuVisible(false);
                    handleBack();
                  }}
                >
                  <Text style={[styles.menuItemText, styles.menuItemBack]}>
                    ← Back
                  </Text>
                </Pressable>
              </View>
              <Pressable />
            </>
          )}
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  fab: {
    position: "absolute",
    bottom: 80,
    right: Spacing.lg,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  fabText: {
    fontSize: 22,
    color: Colors.background,
    lineHeight: 26,
  },
  dismissOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1,
  },
  menu: {
    position: "absolute",
    bottom: 132,
    right: Spacing.lg,
    backgroundColor: Colors.surface ?? "#1e1e1e",
    borderRadius: 10,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    zIndex: 2,
    minWidth: 160,
    overflow: "hidden",
  },
  menuItem: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
  },
  menuItemText: {
    color: Colors.text ?? "#fff",
    fontSize: FontSize.sm,
    letterSpacing: 1,
  },
  menuItemBack: {
    color: Colors.muted,
  },
  menuDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.muted,
    opacity: 0.3,
  },
});
