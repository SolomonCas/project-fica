import { StyleSheet, View, Pressable, Text } from "react-native";
import { lockAsync, OrientationLock } from "expo-screen-orientation";
import { useState } from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SystemBars } from "react-native-edge-to-edge";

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
import type { ColorPalette } from "../constants/theme";
import { useTheme } from "../hooks/useTheme";
import {
  type Player,
  State,
  type EnergyOption,
  type Turn,
} from "../types/game";

export default function EnergyTrackerScreen() {
  const { Colors, Spacing, FontSize } = useTheme();
  const styles = makeStyles(Colors, Spacing, FontSize);

  const energyOption: EnergyOption = {
    init_energy: INITIAL_ENERGY,
    inc_energy: INITIAL_INCREMENT,
    dec_energy: INITIAL_DECREMENT,
    blast_energy: ENERGY_BLAST,
    charge_energy: ENERGY_CHARGE,
    max_energy: MAX_ENERGY,
  };
  const [players, setPlayers] = useState<Player[]>([
    {
      player_id: `${Date.now()}-Player-1`,
      energy: energyOption.init_energy,
      turn_log: [],
    },
  ]);
  const router = useRouter();
  const [orientationModalVisible, setOrientationModalVisible] =
    useState<boolean>(true);
  const [menuVisible, setMenuVisible] = useState<boolean>(false);
  const [randomizerVisible, setRandomizerVisible] = useState<boolean>(false);
  const [currTurn, setCurrTurn] = useState<number>(1);

  const updatePlayer = (
    id: string,
    transform: (p: Player) => Player,
    logEntry?: Omit<Turn, "no">, // caller provides everything except turn number
  ) => {
    setPlayers((prev) =>
      prev.map((p) => {
        if (p.player_id !== id) return p;
        const updated = transform(p);
        if (!logEntry) return updated;
        return {
          ...updated,
          turn_log: [...updated.turn_log, { no: currTurn, ...logEntry }],
        };
      }),
    );
  };

  const handleIncrement = (player: Player, input_inc?: number) => {
    if (
      player.energy >= energyOption.max_energy ||
      (input_inc !== undefined && input_inc === 0)
    )
      return;
    const gained = Math.min(
      input_inc ?? energyOption.inc_energy,
      energyOption.max_energy - player.energy,
    );

    updatePlayer(
      player.player_id,
      (p) => ({ ...p, energy: p.energy + gained }),
      {
        state: State.GAIN_ENERGY,
        value: gained,
        description: `+${gained} energy`,
      },
    );
  };

  const handleDecrement = (player: Player, input_dec?: number) => {
    if (
      player.energy <= 0 ||
      (input_dec !== undefined &&
        (input_dec === 0 || player.energy - input_dec < 0))
    )
      return;
    const lost = Math.min(input_dec ?? energyOption.dec_energy, player.energy);

    updatePlayer(player.player_id, (p) => ({ ...p, energy: p.energy - lost }), {
      state: State.LOSS_ENERGY,
      value: lost,
      description: `-${lost} energy`,
    });
  };

  const handleEnergyBlast = (player: Player) => {
    if (player.energy < energyOption.blast_energy) return;

    updatePlayer(
      player.player_id,
      (p) => ({ ...p, energy: p.energy - energyOption.blast_energy }),
      {
        state: State.BLAST_ENERGY,
        value: energyOption.blast_energy,
        description: `Energy Blast −${energyOption.blast_energy}`,
      },
    );
  };

  const handleNextTurn = (player: Player) => {
    const charged = Math.min(
      energyOption.charge_energy,
      energyOption.max_energy - player.energy,
    );

    updatePlayer(
      player.player_id,
      (p) => ({ ...p, energy: p.energy + charged }),
      {
        state: State.NEXT_TURN,
        value: charged,
        description: `Turn ${currTurn} end — charged +${charged}`,
      },
    );

    setCurrTurn((prev) => prev + 1);
  };

  const handleSelectModal = async (orientation: Orientation = "portrait") => {
    setOrientationModalVisible(false);
    setMenuVisible(false);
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
    <View style={styles.container}>
      <SystemBars hidden={{ statusBar: true, navigationBar: true }} />
      <OrientationModal
        visible={orientationModalVisible}
        onSelect={handleSelectModal}
        onClose={() => handleCloseModal()}
      />

      <RandomizerModal
        visible={randomizerVisible}
        onClose={() => setRandomizerVisible(false)}
      />

      {!orientationModalVisible && (
        <>
          <View style={{ flex: 1 }}>
            {players.map((player) => (
              <EnergyCounter
                key={player.player_id}
                player={player}
                energyOption={energyOption}
                onIncrement={handleIncrement}
                onDecrement={handleDecrement}
                onEnergyBlast={handleEnergyBlast}
                onNextTurn={handleNextTurn}
              />
            ))}
          </View>
          <Pressable
            style={styles.fab}
            onPress={() => {
              setMenuVisible((prev) => !prev);
            }}>
              <Ionicons name="menu-sharp" size={FontSize.lg} color={Colors.primaryDark} />
            </Pressable>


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
                    setOrientationModalVisible(true);
                  }}
                >
                  <Text style={styles.menuItemText}><Ionicons name="phone-portrait-sharp" color={Colors.primary} /> Change Orientation</Text>
                </Pressable>

                <View style={styles.menuDivider} />
                <Pressable
                  style={styles.menuItem}
                  onPress={() => {
                    setMenuVisible(false);
                    setRandomizerVisible(true);
                  }}
                >
                  <Text style={styles.menuItemText}>
                    <Ionicons name="dice" color={Colors.primary} /> Coin/Dice
                  </Text>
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
                    <Ionicons name="arrow-back-sharp" color={Colors.primary} /> Back
                  </Text>
                </Pressable>
              </View>
              <Pressable />
            </>
          )}
        </>
      )}
    </View>
  );
}

const makeStyles = (
  Colors: ColorPalette,
  Spacing: typeof import("../constants/theme").Spacing,
  FontSize: typeof import("../constants/theme").FontSize,
) =>
  StyleSheet.create({
    container: {
      flex: 1,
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
