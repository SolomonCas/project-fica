import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Pressable,
  ScrollView,
  StyleSheet,
  LayoutAnimation,
} from "react-native";
import { State, type Player, type Turn } from "../types/game";
import { useTheme } from "../hooks/useTheme";
import { useMemo, useState } from "react";
import type { ColorPalette } from "../constants/theme";



type Props = {
  visible: boolean;
  players: Player[];
  onRevert: (playerId: string, entryIndex: number) => void;
  onClose: () => void;
};

const STATE_LABELS: Record<State, string> = {
  [State.GAIN_ENERGY]: "＋ Gained",
  [State.LOSS_ENERGY]: "－ Lost",
  [State.BLAST_ENERGY]: "⚡ Blast",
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
    .sort(([a], [b]) => a - b) // ascending by turn number
    .map(([turnNo, actions]) => ({
      turnNo,
      // within a turn, sort by entryIndex ascending so actions are in order
      actions: actions.sort((a, b) => a.entryIndex - b.entryIndex),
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
      {/* Turn header — always visible, tap to collapse */}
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

      {/* Collapsible action list */}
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
              {/* Player badge */}
              <View style={styles.playerBadge}>
                <Text style={styles.playerBadgeText}>
                  P{item.playerIndex + 1}
                </Text>
              </View>

              {/* Action info */}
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

              {/* Revert */}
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
      transparent
      animationType="slide"
      visible={visible}
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <View style={styles.handle} />

          {/* Sheet header */}
          <View style={styles.sheetHeader}>
            <Text style={styles.title}>Turn Log</Text>
            {groups.length > 0 && (
              <Text style={styles.subtitle}>
                {groups.length} {groups.length === 1 ? "turn" : "turns"} ·{" "}
                {players.reduce((acc, p) => acc + p.turn_log.length, 0)} actions
              </Text>
            )}
          </View>

          {groups.length === 0 ? (
            <Text style={styles.empty}>No actions recorded yet.</Text>
          ) : (
            <ScrollView
              style={styles.scroll}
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
                  // Only the latest turn is expanded by default
                  defaultExpanded={group.turnNo === lastTurnNo}
                />
              ))}
            </ScrollView>
          )}

          <TouchableOpacity
            onPress={onClose}
            style={styles.closeBtn}
            activeOpacity={0.75}
          >
            <Text style={styles.closeBtnText}>Close</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const makeStyles = (Colors: ColorPalette, Spacing: any, FontSize: any) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.6)",
      justifyContent: "flex-end",
    },
    sheet: {
      backgroundColor: Colors.surface,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      padding: Spacing.lg,
      paddingBottom: Spacing.xl,
      borderTopWidth: 1,
      borderColor: Colors.border + "44",
      maxHeight: "80%",
    },
    handle: {
      width: 40,
      height: 4,
      backgroundColor: Colors.muted,
      borderRadius: 2,
      alignSelf: "center",
      marginBottom: Spacing.md,
    },
    sheetHeader: {
      alignItems: "center",
      marginBottom: Spacing.md,
      gap: 2,
    },
    title: {
      color: Colors.text,
      fontSize: FontSize.lg,
      fontWeight: "700",
    },
    subtitle: {
      color: Colors.muted,
      fontSize: FontSize.sm,
      letterSpacing: 1,
    },
    scroll: {
      width: "100%",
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

    closeBtn: {
      marginTop: Spacing.lg,
      alignItems: "center",
    },
    closeBtnText: {
      color: Colors.muted,
      fontSize: FontSize.sm,
      letterSpacing: 2,
      padding: Spacing.md,
    },
  });
