import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  LayoutAnimation,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { State, type Player, type Turn } from "../types/game";
import { useTheme } from "../hooks/useTheme";
import { useMemo, useState } from "react";
import type { ColorPalette } from "../types/screen";

type Props = {
  visible: boolean;
  players: Player[];
  onRevert: (playerId: string, entryIndex: number) => void;
  onClose: () => void;
};

const STATE_LABELS: Record<State, string> = {
  [State.GAIN_ENERGY]: "＋ Gained",
  [State.LOSS_ENERGY]: "－ Lost",
  [State.BLAST_ENERGY]: "Energy Blast",
  [State.NEXT_TURN]: "↻ Next Turn",
};

const STATE_COLORS = (Colors: ColorPalette): Record<State, string> => ({
  [State.GAIN_ENERGY]: Colors.gainEnergy,
  [State.LOSS_ENERGY]: Colors.lossEnergy,
  [State.BLAST_ENERGY]: Colors.primary,
  [State.NEXT_TURN]: Colors.muted,
});

type ActionRow = {
  playerId: string;
  playerName: string;
  playerIndex: number;
  entry: Turn;
  entryIndex: number;
};

type TurnGroup = {
  turnNo: number;
  actions: ActionRow[];
};

// Group flat logs into turn buckets, ascending
function buildTurnGroups(players: Player[]): TurnGroup[] {
  const map = new Map<number, ActionRow[]>();

  players.forEach((player, pi) => {
    player.turn_log.forEach((entry, i) => {
      const existing = map.get(entry.no) ?? [];
      existing.push({
        playerId: player.player_id,
        playerName: player.playerName,
        playerIndex: pi,
        entry,
        entryIndex: i,
      });
      map.set(entry.no, existing);
    });
  });

  return Array.from(map.entries())
    .sort(([a], [b]) => a - b)
    .map(([turnNo, actions]) => ({
      turnNo,
      // Chronological by timestamp. Entries saved before `at` existed fall
      // back to grouping by player, then by position in that player's log.
      actions: actions.sort(
        (a, b) =>
          (a.entry.at ?? 0) - (b.entry.at ?? 0) ||
          a.playerIndex - b.playerIndex ||
          a.entryIndex - b.entryIndex,
      ),
    }));
}

// One collapsible turn section
function TurnSection({
  group,
  stateColors,
  styles,
  onRevert,
  onClose,
  defaultExpanded,
}: {
  group: TurnGroup;
  stateColors: Record<State, string>;
  styles: ReturnType<typeof makeStyles>;
  Colors: ColorPalette;
  FontSize: any;
  Spacing: any;
  onRevert: (playerId: string, entryIndex: number) => void;
  onClose: () => void;
  defaultExpanded: boolean;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  const toggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded((prev) => !prev);
  };

  return (
    <View style={styles.section}>
      <TouchableOpacity
        style={styles.sectionHeader}
        onPress={toggle}
        activeOpacity={0.7}
      >
        <View style={styles.sectionHeaderLeft}>
          <Text style={styles.sectionTurnLabel}>TURN</Text>
          <Text style={styles.sectionTurnNo}>{group.turnNo}</Text>
        </View>
        <Text style={styles.sectionCount}>
          {group.actions.length}{" "}
          {group.actions.length === 1 ? "action" : "actions"}
        </Text>
        <Text
          style={[styles.sectionChevron, expanded && styles.sectionChevronOpen]}
        >
          ›
        </Text>
      </TouchableOpacity>

      {expanded && (
        <View style={styles.actionList}>
          {group.actions.map((item) => (
            <TouchableOpacity
              key={`${item.playerId}-${item.entryIndex}`}
              style={styles.actionRow}
              onPress={() => {
                onRevert(item.playerId, item.entryIndex);
                onClose();
              }}
              activeOpacity={0.7}
            >
              <View style={styles.playerBadge}>
                <Text style={styles.playerBadgeText}>
                  P{item.playerIndex + 1}
                </Text>
              </View>

              <View style={styles.actionInfo}>
                <Text style={styles.playerName}>{item.playerName}</Text>
                <View style={styles.actionMeta}>
                  <View
                    style={[
                      styles.statePill,
                      { backgroundColor: stateColors[item.entry.state] + "33" },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statePillText,
                        { color: stateColors[item.entry.state] },
                      ]}
                    >
                      {STATE_LABELS[item.entry.state]}
                    </Text>
                  </View>
                  <Text style={styles.actionValue}>
                    {item.entry.value > 0 ? `${item.entry.value} energy` : "—"}
                  </Text>
                </View>
              </View>

              <Text style={styles.revertHint}>Revert</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

export default function TurnLogModal({
  visible,
  players,
  onRevert,
  onClose,
}: Props) {
  const { Colors, Spacing, FontSize } = useTheme();
  const styles = useMemo(() => makeStyles(Colors, Spacing, FontSize), [Colors]);
  const stateColors = STATE_COLORS(Colors);

  const groups = useMemo(() => buildTurnGroups(players), [players]);
  const lastTurnNo = groups.at(-1)?.turnNo ?? -1;

  return (
    <Modal
      transparent={false}
      presentationStyle="fullScreen"
      animationType="slide"
      visible={visible}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>TURN LOG</Text>
          <TouchableOpacity
            onPress={onClose}
            style={styles.closeBtn}
            activeOpacity={0.7}
          >
            <Ionicons name="close" size={24} color={Colors.muted} />
          </TouchableOpacity>
        </View>

        {groups.length > 0 && (
          <Text style={styles.subtitle}>
            {groups.length} {groups.length === 1 ? "turn" : "turns"} ·{" "}
            {players.reduce((acc, p) => acc + p.turn_log.length, 0)} actions
          </Text>
        )}

        {groups.length === 0 ? (
          <Text style={styles.empty}>No actions recorded yet.</Text>
        ) : (
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {groups.map((group) => (
              <TurnSection
                key={group.turnNo}
                group={group}
                stateColors={stateColors}
                styles={styles}
                Colors={Colors}
                FontSize={FontSize}
                Spacing={Spacing}
                onRevert={onRevert}
                onClose={onClose}
                defaultExpanded={group.turnNo === lastTurnNo}
              />
            ))}
          </ScrollView>
        )}
      </SafeAreaView>
    </Modal>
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
      backgroundColor: Colors.background,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.md,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: Colors.muted + "33",
    },
    title: {
      flex: 1,
      textAlign: "center",
      color: Colors.muted,
      fontSize: FontSize.sm,
      letterSpacing: 4,
      fontWeight: "600",
    },
    closeBtn: {
      position: "absolute",
      right: Spacing.lg,
      padding: Spacing.xs,
    },
    subtitle: {
      color: Colors.muted,
      fontSize: FontSize.sm,
      letterSpacing: 1,
      textAlign: "center",
      marginTop: Spacing.md,
    },
    scroll: { flex: 1 },
    scrollContent: {
      padding: Spacing.lg,
    },
    empty: {
      color: Colors.muted,
      textAlign: "center",
      fontSize: FontSize.md,
      paddingVertical: Spacing.xl,
    },

    // Turn section
    section: {
      marginBottom: Spacing.sm,
      borderRadius: 10,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: Colors.divider,
    },
    sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: Spacing.sm,
      paddingHorizontal: Spacing.md,
      backgroundColor: Colors.surfaceAlt,
      gap: Spacing.sm,
    },
    sectionHeaderLeft: {
      flexDirection: "row",
      alignItems: "baseline",
      gap: 6,
      flex: 1,
    },
    sectionTurnLabel: {
      color: Colors.muted,
      fontSize: 10,
      fontWeight: "700",
      letterSpacing: 2,
    },
    sectionTurnNo: {
      color: Colors.text,
      fontSize: FontSize.lg,
      fontWeight: "800",
    },
    sectionCount: {
      color: Colors.muted,
      fontSize: FontSize.sm,
    },
    sectionChevron: {
      color: Colors.muted,
      fontSize: 20,
      fontWeight: "300",
      transform: [{ rotate: "90deg" }],
    },
    sectionChevronOpen: {
      transform: [{ rotate: "270deg" }],
    },

    // Action rows inside a turn
    actionList: {
      backgroundColor: Colors.surface,
    },
    actionRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: Spacing.md,
      paddingHorizontal: Spacing.md,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: Colors.divider,
      gap: Spacing.sm,
    },
    playerBadge: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: Colors.primary + "22",
      borderWidth: 1,
      borderColor: Colors.primary + "55",
      alignItems: "center",
      justifyContent: "center",
    },
    playerBadgeText: {
      color: Colors.primary,
      fontSize: 11,
      fontWeight: "700",
    },
    actionInfo: {
      flex: 1,
      gap: 3,
    },
    playerName: {
      color: Colors.text,
      fontSize: FontSize.sm,
      fontWeight: "700",
      letterSpacing: 0.5,
    },
    actionMeta: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.sm,
    },
    statePill: {
      paddingHorizontal: Spacing.sm,
      paddingVertical: 2,
      borderRadius: 4,
    },
    statePillText: {
      fontSize: 11,
      fontWeight: "600",
      letterSpacing: 0.5,
    },
    actionValue: {
      color: Colors.muted,
      fontSize: FontSize.sm,
    },
    revertHint: {
      color: Colors.primary,
      fontSize: FontSize.sm,
      letterSpacing: 1,
      opacity: 0.8,
    },
  });
