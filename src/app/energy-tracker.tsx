import {
  StyleSheet,
  View,
  Pressable,
  Text,
  Alert,
  ScrollView,
  type ViewStyle,
  type DimensionValue,
} from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import { Ionicons, FontAwesome5 } from "@expo/vector-icons";
import { SystemBars } from "react-native-edge-to-edge";

import EnergyCounter from "../components/EnergyCounter";
import RandomizerModal from "../components/RandomizerModal";
import LayoutPickerModal from "../components/LayoutPickerModal";
import type { ColorPalette } from "../constants/theme";
import { useTheme } from "../hooks/useTheme";
import { type EnergyOption, type Player, State } from "../types/game";
import { useGameSession } from "../hooks/useGameSession";
import PlayerCountModal from "../components/PlayerCountModal";
import EnergyOptionsModal from "../components/EnergyOptionsModal";
import TurnLogModal from "../components/TurnLogModal";

// ─── Layout config ────────────────────────────────────────────────────────────

type FabPosition =
  | "center"
  | "bottom-center"
  | {
      top?: DimensionValue;
      left?: DimensionValue;
      bottom?: DimensionValue;
      right?: DimensionValue;
    };

type TileConfig = {
  style: ViewStyle;
  rotation: number;
};

export type LayoutConfig = {
  tiles: TileConfig[];
  fab: FabPosition;
};

// Flat array per player count — no portrait/landscape split.
// Users pick their preferred layout visually from the layout picker.
const LAYOUTS: Record<number, LayoutConfig[]> = {
  1: [
    {
      tiles: [{ style: { width: "100%", height: "100%" }, rotation: 0 }],
      fab: "bottom-center",
    },
    {
      tiles: [{ style: { width: "100%", height: "100%" }, rotation: 180 }],
      fab: "bottom-center",
    },
    {
      tiles: [{ style: { width: "100%", height: "100%" }, rotation: 90 }],
      fab: "bottom-center",
    },
    {
      tiles: [{ style: { width: "100%", height: "100%" }, rotation: 270 }],
      fab: "bottom-center",
    },
  ],

  2: [
    {
      tiles: [
        { style: { width: "100%", height: "50%" }, rotation: 180 },
        { style: { width: "100%", height: "50%" }, rotation: 0 },
      ],
      fab: "center",
    },
    {
      tiles: [
        { style: { width: "100%", height: "50%" }, rotation: 90 },
        { style: { width: "100%", height: "50%" }, rotation: 270 },
      ],
      fab: "center",
    },
    {
      tiles: [
        { style: { width: "100%", height: "50%" }, rotation: 90 },
        { style: { width: "100%", height: "50%" }, rotation: 90 },
      ],
      fab: "center",
    },
    {
      tiles: [
        { style: { width: "100%", height: "50%" }, rotation: 270 },
        { style: { width: "100%", height: "50%" }, rotation: 270 },
      ],
      fab: "center",
    },
    {
      tiles: [
        { style: { width: "100%", height: "50%" }, rotation: 0 },
        { style: { width: "100%", height: "50%" }, rotation: 0 },
      ],
      fab: "center",
    },
  ],

  3: [
    {
      tiles: [
        { style: { width: "50%", height: "60%" }, rotation: 90 },
        { style: { width: "50%", height: "60%" }, rotation: 270 },
        { style: { width: "100%", height: "40%" }, rotation: 0 },
      ],
      fab: { top: "60%", left: "50%" },
    },
    // Top player full-width, bottom two split
    {
      tiles: [
        { style: { width: "100%", height: "40%" }, rotation: 180 },
        { style: { width: "50%", height: "60%" }, rotation: 90 },
        { style: { width: "50%", height: "60%" }, rotation: 270 },
      ],
      fab: { top: "40%", left: "50%" },
    },
    // Three columns
    {
      tiles: [
        { style: { width: "50%", height: "50%" }, rotation: 90 },
        { style: { width: "50%", height: "50%" }, rotation: 270 },
        { style: { width: "50%", height: "50%" }, rotation: 90 },
      ],
      fab: "center",
    },
    {
      tiles: [
        { style: { width: "50%", height: "50%" }, rotation: 90 },
        { style: { width: "50%", height: "50%" }, rotation: 270 },
        {
          style: {
            position: "absolute",
            bottom: 0,
            right: 0,
            width: "50%",
            height: "50%",
          },
          rotation: 270,
        },
      ],
      fab: "center",
    },
    {
      tiles: [
        {
          style: {
            position: "absolute",
            top: 0,
            left: 0,
            width: "50%",
            height: "50%",
          },
          rotation: 90,
        },
        {
          style: {
            position: "absolute",
            bottom: 0,
            left: 0,
            width: "50%",
            height: "50%",
          },
          rotation: 90,
        },
        {
          style: {
            position: "absolute",
            bottom: 0,
            right: 0,
            width: "50%",
            height: "50%",
          },
          rotation: 270,
        },
      ],
      fab: "center",
    },
    {
      tiles: [
        {
          style: {
            position: "absolute",
            top: 0,
            right: 0,
            width: "50%",
            height: "50%",
          },
          rotation: 270,
        },
        {
          style: {
            position: "absolute",
            bottom: 0,
            left: 0,
            width: "50%",
            height: "50%",
          },
          rotation: 90,
        },
        {
          style: {
            position: "absolute",
            bottom: 0,
            right: 0,
            width: "50%",
            height: "50%",
          },
          rotation: 270,
        },
      ],
      fab: "center",
    },
  ],

  4: [
    // 2x2 grid — opposing players face each other
    {
      tiles: [
        { style: { width: "50%", height: "50%" }, rotation: 90 },
        { style: { width: "50%", height: "50%" }, rotation: 270 },
        { style: { width: "50%", height: "50%" }, rotation: 90 },
        { style: { width: "50%", height: "50%" }, rotation: 270 },
      ],
      fab: "center",
    },
  ],
};

const getLayouts = (numPlayers: number = 1): LayoutConfig[] =>
  LAYOUTS[numPlayers] ?? LAYOUTS[1]!;

const getLayout = (numPlayers: number, index: number): LayoutConfig =>
  getLayouts(numPlayers)[index % getLayouts(numPlayers).length]!;

// ─────────────────────────────────────────────────────────────────────────────

export default function EnergyTrackerScreen() {
  const { Colors, Spacing, FontSize } = useTheme();
  const styles = makeStyles(Colors, Spacing, FontSize);

  const {
    session,
    loaded,
    updatePlayer,
    restartGame,
    revertToEntry,
    setNumPlayers,
    setEnergyOption,
    setLayout,
    advanceTurn,
  } = useGameSession();

  const router = useRouter();
  const [menuVisible, setMenuVisible] = useState(false);
  const [randomizerVisible, setRandomizerVisible] = useState(false);
  const [playerCountVisible, setPlayerCountVisible] = useState(false);
  const [toolsVisible, setToolsVisible] = useState(false);
  const [logVisible, setLogVisible] = useState(false);
  const [layoutPickerVisible, setLayoutPickerVisible] = useState(false);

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

  const handleBack = () => router.back();

  // ── Active layout ────────────────────────────────────────────────────────
  const availableLayouts = getLayouts(session.numPlayers);
  const layout = getLayout(session.numPlayers, session.layout);
  const hasMultipleLayouts = availableLayouts.length > 1;

  const fabStyle = ((): ViewStyle => {
    const { fab } = layout;
    const base = styles.fab;
    if (fab === "center") {
      return {
        ...base,
        top: "50%",
        left: "50%",
        marginTop: -22,
        marginLeft: -22,
      };
    }
    if (fab === "bottom-center") {
      return { ...base, bottom: Spacing.lg, left: "50%", marginLeft: -22 };
    }
    return { ...base, marginLeft: -22, marginTop: -22, ...fab };
  })();
  // ─────────────────────────────────────────────────────────────────────────

  type MenuItem = {
    key: string;
    label: string;
    icon: React.ReactNode;
    onPress: () => void;
    muted?: boolean;
  };

  const menuItems: MenuItem[] = [
    ...(hasMultipleLayouts
      ? [
          {
            key: "layout",
            label: "Change Layout",
            icon: (
              <Ionicons
                name="grid-outline"
                color={Colors.primary}
                size={FontSize.sm}
              />
            ),
            onPress: () => {
              setMenuVisible(false);
              setLayoutPickerVisible(true);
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

  if (!loaded) return null;

  return (
    <View style={styles.container}>
      <SystemBars hidden={true} />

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
          if (getLayouts(count).length > 1) setLayoutPickerVisible(true);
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
      <LayoutPickerModal
        visible={layoutPickerVisible}
        layouts={availableLayouts}
        currentIndex={session.layout}
        onSelect={(index) => {
          setLayout(index);
          restartGame();
        }}
        onClose={() => setLayoutPickerVisible(false)}
      />

      <View style={styles.playersContainer}>
        {session.players.map((player, index) => {
          const tile = layout.tiles[index];
          return (
            <EnergyCounter
              key={player.player_id}
              player={player}
              energyOption={session.energyOption}
              onIncrement={handleIncrement}
              onDecrement={handleDecrement}
              onEnergyBlast={handleEnergyBlast}
              onNextTurn={handleNextTurn}
              style={tile?.style}
              rotation={tile?.rotation}
            />
          );
        })}
      </View>

      <Pressable
        style={fabStyle}
        onPress={() => setMenuVisible((prev) => !prev)}
      >
        <Ionicons
          name="menu-sharp"
          size={FontSize.lg}
          color={Colors.primaryDark}
        />
      </Pressable>

      {menuVisible && (
        <>
          <Pressable
            style={styles.dismissOverlay}
            onPress={() => setMenuVisible(false)}
          />
          <View style={styles.bottomSheet}>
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
    </View>
  );
}

const makeStyles = (
  Colors: ColorPalette,
  Spacing: typeof import("../constants/theme").Spacing,
  FontSize: typeof import("../constants/theme").FontSize,
) =>
  StyleSheet.create({
    container: { flex: 1 },
    playersContainer: {
      ...StyleSheet.absoluteFillObject,
      flexDirection: "row",
      flexWrap: "wrap",
    },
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
