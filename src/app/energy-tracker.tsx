import {
  StyleSheet,
  View,
  Pressable,
  Text,
  Alert,
  ScrollView,
  type ViewStyle,
} from "react-native";
import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { Ionicons, FontAwesome5 } from "@expo/vector-icons";
import { SystemBars } from "react-native-edge-to-edge";

import EnergyCounter from "../components/EnergyCounter";
import OrientationModal from "../components/OrientationModal";
import RandomizerModal from "../components/RandomizerModal";
import type { Orientation } from "../types/screen";
import type { ColorPalette } from "../constants/theme";
import { useTheme } from "../hooks/useTheme";
import { type EnergyOption, type Player, State } from "../types/game";
import { useGameSession } from "../hooks/useGameSession";
import PlayerCountModal from "../components/PlayerCountModal";
import EnergyOptionsModal from "../components/EnergyOptionsModal";
import TurnLogModal from "../components/TurnLogModal";

export default function EnergyTrackerScreen() {
  const { Colors, Spacing, FontSize } = useTheme();
  const styles = makeStyles(Colors, Spacing, FontSize);

  const {
    session,
    loaded,
    updatePlayer,
    restartGame,
    undoLastAction,
    revertToEntry,
    setNumPlayers,
    setEnergyOption,
    setOrientation,
    advanceTurn,
  } = useGameSession();

  const router = useRouter();
  const [orientationModalVisible, setOrientationModalVisible] =
    useState<boolean>(false);
  const [menuVisible, setMenuVisible] = useState<boolean>(false);
  const [randomizerVisible, setRandomizerVisible] = useState<boolean>(false);
  const [playerCountVisible, setPlayerCountVisible] = useState<boolean>(false);
  const [toolsVisible, setToolsVisible] = useState<boolean>(false);
  const [logVisible, setLogVisible] = useState<boolean>(false);

  const isSinglePlayer = session.numPlayers === 1;

  useEffect(() => {
    if (!loaded) return;
    applyOrientation(session.numPlayers);
  }, [session.numPlayers]);

  const handleIncrement = (player: Player, input_inc?: number) => {
    if (
      player.energy >= session.energyOption.max_energy ||
      (input_inc !== undefined && input_inc === 0)
    )
      return;
    const gained = Math.min(
      input_inc ?? session.energyOption.inc_energy,
      session.energyOption.max_energy - player.energy,
    );

    updatePlayer(
      player.player_id,
      (p) => ({ ...p, energy: p.energy + gained }),
      {
        state: State.GAIN_ENERGY,
        value: gained,
        description: `+${gained} energy`,
        snapshot_energy: player.energy,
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
    const lost = Math.min(
      input_dec ?? session.energyOption.dec_energy,
      player.energy,
    );

    updatePlayer(player.player_id, (p) => ({ ...p, energy: p.energy - lost }), {
      state: State.LOSS_ENERGY,
      value: lost,
      description: `-${lost} energy`,
      snapshot_energy: player.energy,
    });
  };

  const handleEnergyBlast = (player: Player) => {
    if (player.energy < session.energyOption.blast_energy) return;

    updatePlayer(
      player.player_id,
      (p) => ({ ...p, energy: p.energy - session.energyOption.blast_energy }),
      {
        state: State.BLAST_ENERGY,
        value: session.energyOption.blast_energy,
        description: `Energy Blast −${session.energyOption.blast_energy}`,
        snapshot_energy: player.energy,
      },
    );
  };

  const handleNextTurn = (player: Player) => {
    const charged = Math.min(
      session.energyOption.charge_energy,
      session.energyOption.max_energy - player.energy,
    );

    updatePlayer(
      player.player_id,
      (p) => ({ ...p, energy: p.energy + charged }),
      {
        state: State.NEXT_TURN,
        value: charged,
        description: `Turn ${session.currTurn} end — charged +${charged}`,
        snapshot_energy: player.energy,
      },
    );

    advanceTurn();
  };

  const handleRestart = () => {
    setMenuVisible(false);
    Alert.alert(
      "Restart Game",
      "This will reset all energy and turn counts. Energy settings are kept.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Restart", style: "destructive", onPress: restartGame },
      ],
    );
  };

  const handleSaveOptions = (option: EnergyOption) => {
    setEnergyOption(option);
    restartGame();
  };

  const applyOrientation = (count: number, orientation?: Orientation) => {
    if (count === 4) {
      setOrientation("landscape");
      return;
    }
    const target = orientation ?? "portrait";
    setOrientation(target);
  };

  const handleSelectModal = (orientation: Orientation = "portrait") => {
    setOrientationModalVisible(false);
    setMenuVisible(false);
    applyOrientation(session.numPlayers, orientation);
  };

  const handleCloseModal = () => {
    handleSelectModal(session.orientation);
  };

  const handleBack = () => {
    router.back();
  };

  const getRotation = (index: number, numPlayers: number): number => {
    if (numPlayers === 2) {
      if (session.orientation === "landscape") return 270;
      return index === 0 ? 180 : 0;
    }
    if (numPlayers === 3) {
      if (index === 2) return 0;
      return index % 2 === 0 ? 90 : 270;
    }
    if (numPlayers === 4) return index % 2 === 0 ? 90 : 270;
    return session.orientation === "landscape" ? 270 : 0;
  };

  const getPlayerStyle = (index: number, numPlayers: number): ViewStyle => {
    if (numPlayers === 2) return { width: "100%", height: "50%" };
    if (numPlayers === 3) {
      if (index == 2) return { width: "100%", height: "40%" };
      return { width: "50%", height: "60%" };
    }
    if (numPlayers === 4) return { width: "50%", height: "50%" };
    return { height: "100%", width: "100%" };
  };

  // ─── Menu items definition ────────────────────────────────────────────────
  type MenuItem = {
    key: string;
    label: string;
    icon: React.ReactNode;
    onPress: () => void;
    condition?: boolean;
    muted?: boolean;
  };

  const menuItems: MenuItem[] = [
    ...(session.numPlayers <= 2
      ? [
          {
            key: "orientation",
            label: "Change Orientation",
            icon: (
              <Ionicons
                name="phone-portrait-sharp"
                color={Colors.primary}
                size={FontSize.sm}
              />
            ),
            onPress: () => {
              setMenuVisible(false);
              setOrientationModalVisible(true);
            },
          },
        ]
      : []),
    {
      key: "log",
      label: "Turn Log",
      icon: (
        <Ionicons
          name="clipboard-sharp"
          color={Colors.primary}
          size={FontSize.sm}
        />
      ),
      onPress: () => {
        setMenuVisible(false);
        setLogVisible(true);
      },
    },
    {
      key: "tools",
      label: "Tools",
      icon: (
        <Ionicons
          name="settings-sharp"
          color={Colors.primary}
          size={FontSize.sm}
        />
      ),
      onPress: () => {
        setMenuVisible(false);
        setToolsVisible(true);
      },
    },
    {
      key: "players",
      label: `Players (${session.numPlayers})`,
      icon: (
        <FontAwesome5
          name="user-plus"
          color={Colors.primary}
          size={FontSize.sm}
        />
      ),
      onPress: () => {
        setMenuVisible(false);
        setPlayerCountVisible(true);
      },
    },
    {
      key: "randomizer",
      label: "Coin / Dice",
      icon: <Ionicons name="dice" color={Colors.primary} size={FontSize.sm} />,
      onPress: () => {
        setMenuVisible(false);
        setRandomizerVisible(true);
      },
    },
    {
      key: "restart",
      label: "Restart Game",
      icon: (
        <Ionicons name="reload" color={Colors.primary} size={FontSize.sm} />
      ),
      onPress: handleRestart,
    },
    {
      key: "back",
      label: "Back",
      icon: (
        <Ionicons
          name="arrow-back-sharp"
          color={Colors.muted}
          size={FontSize.sm}
        />
      ),
      onPress: () => {
        setMenuVisible(false);
        handleBack();
      },
      muted: true,
    },
  ];
  // ─────────────────────────────────────────────────────────────────────────

  if (!loaded) return null;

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

      <PlayerCountModal
        visible={playerCountVisible}
        current={session.numPlayers}
        onSelect={(count) => {
          setNumPlayers(count);
          setPlayerCountVisible(false);
          if (count <= 2) setOrientationModalVisible(true);
        }}
        onClose={() => setPlayerCountVisible(false)}
      />

      <EnergyOptionsModal
        visible={toolsVisible}
        current={session.energyOption}
        onSave={handleSaveOptions}
        onClose={() => setToolsVisible(false)}
      />

      <TurnLogModal
        visible={logVisible}
        players={session.players}
        onRevert={(playerId, entryIndex) => revertToEntry(playerId, entryIndex)}
        onClose={() => setLogVisible(false)}
      />

      {!orientationModalVisible && (
        <>
          {/* Players */}
          <View style={styles.playersContainer}>
            {session.players.map((player, index) => (
              <EnergyCounter
                key={player.player_id}
                player={player}
                energyOption={session.energyOption}
                onIncrement={handleIncrement}
                onDecrement={handleDecrement}
                onEnergyBlast={handleEnergyBlast}
                onNextTurn={handleNextTurn}
                style={getPlayerStyle(index, session.numPlayers)}
                rotation={getRotation(index, session.numPlayers)}
              />
            ))}
          </View>

          {/* FAB — bottom-center for 1 player, screen-center otherwise */}
          <Pressable
            style={[
              styles.fab,
              isSinglePlayer ? styles.fabBottom : styles.fabCenter,
            ]}
            onPress={() => setMenuVisible((prev) => !prev)}
          >
            <Ionicons
              name="menu-sharp"
              size={FontSize.lg}
              color={Colors.primaryDark}
            />
          </Pressable>

          {/* Half-modal bottom sheet menu */}
          {menuVisible && (
            <>
              {/* Dim overlay */}
              <Pressable
                style={styles.dismissOverlay}
                onPress={() => setMenuVisible(false)}
              />

              {/* Bottom sheet */}
              <View style={styles.bottomSheet}>
                {/* Drag handle */}
                <View style={styles.dragHandle} />

                <ScrollView
                  bounces={false}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                >
                  {menuItems.map((item, idx) => (
                    <View key={item.key}>
                      {idx > 0 && <View style={styles.menuDivider} />}
                      <Pressable style={styles.menuItem} onPress={item.onPress}>
                        <View style={styles.menuItemInner}>
                          <View style={styles.menuItemIcon}>{item.icon}</View>
                          <Text
                            style={[
                              styles.menuItemText,
                              item.muted && styles.menuItemTextMuted,
                            ]}
                          >
                            {item.label}
                          </Text>
                        </View>
                      </Pressable>
                    </View>
                  ))}
                </ScrollView>
              </View>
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
    // Fills the whole screen so players tile correctly
    playersContainer: {
      ...StyleSheet.absoluteFillObject,
      flexDirection: "row",
      flexWrap: "wrap",
    },
    // FAB shared base
    fab: {
      position: "absolute",
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: Colors.surface,
      borderWidth: 1,
      borderColor: Colors.primary + "44",
      alignItems: "center",
      justifyContent: "center",
      elevation: 10,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.4,
      shadowRadius: 6,
      zIndex: 10,
    },
    fabBottom: {
      bottom: Spacing.lg,
      alignSelf: undefined,
      left: "50%",
      marginLeft: -22,
    },
    fabCenter: {
      top: "50%",
      left: "50%",
      marginTop: -22,
      marginLeft: -22,
    },
    dismissOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: "rgba(0,0,0,0.45)",
      zIndex: 20,
    },
    bottomSheet: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: Colors.surface ?? "#1e1e1e",
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      paddingBottom: Spacing.xl,
      paddingTop: Spacing.sm,
      elevation: 24,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: -4 },
      shadowOpacity: 0.35,
      shadowRadius: 12,
      zIndex: 30,
      // Never rotated — always readable in portrait
    },
    dragHandle: {
      alignSelf: "center",
      width: 36,
      height: 4,
      borderRadius: 2,
      backgroundColor: Colors.muted,
      opacity: 0.4,
      marginBottom: Spacing.sm,
    },
    menuItem: {
      paddingVertical: Spacing.md,
      paddingHorizontal: Spacing.lg,
    },
    menuItemInner: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.md,
    },
    menuItemIcon: {
      width: 22,
      alignItems: "center",
    },
    menuItemText: {
      color: Colors.text ?? "#fff",
      fontSize: FontSize.sm,
      letterSpacing: 1,
    },
    menuItemTextMuted: {
      color: Colors.muted,
    },
    menuDivider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: Colors.muted,
      opacity: 0.3,
      marginHorizontal: Spacing.lg,
    },
  });
