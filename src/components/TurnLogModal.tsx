import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Pressable,
  FlatList,
  StyleSheet,
} from "react-native";
import { State, type Player, type Turn } from "../types/game";
import { useTheme } from "../hooks/useTheme";
import { useMemo } from "react";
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
  [State.BLAST_ENERGY]: "Blast",
  [State.NEXT_TURN]: "Next Turn",
};

const STATE_COLORS = (Colors: ColorPalette) => ({
  [State.GAIN_ENERGY]: Colors.gainEnergy,
  [State.LOSS_ENERGY]: Colors.lossEnergy,
  [State.BLAST_ENERGY]: Colors.primary,
  [State.NEXT_TURN]: Colors.muted,
});

export default function TurnLogModal({
  visible,
  players,
  onRevert,
  onClose,
}: Props) {
  const { Colors, Spacing, FontSize } = useTheme();
  const styles = useMemo(() => makeStyles(Colors, Spacing, FontSize), [Colors]);
  const stateColors = STATE_COLORS(Colors);

  type LogRow = {
    playerId: string;
    playerName: string;
    entry: Turn;
    entryIndex: number;
  };

  const rows: LogRow[] = players
    .flatMap((player) =>
      player.turn_log.map((entry, i) => ({
        playerId: player.player_id,
        playerName: player.playerName,
        entry,
        entryIndex: i,
      })),
    )
    .sort((a, b) => b.entry.no - a.entry.no || b.entryIndex - a.entryIndex); // sort by turn then index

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
          <Text style={styles.title}>Turn Log</Text>

          {rows.length === 0 ? (
            <Text style={styles.empty}>No actions yet.</Text>
          ) : (
            <FlatList
              data={rows}
              keyExtractor={(item) => `${item.playerId}-${item.entryIndex}`}
              style={styles.list}
              renderItem={({ item, index }) => (
                <TouchableOpacity
                  style={styles.row}
                  onPress={() => {
                    onRevert(item.playerId, item.entryIndex);
                    onClose();
                  }}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.stateDot,
                      { backgroundColor: stateColors[item.entry.state] },
                    ]}
                  />
                  <View style={styles.rowInfo}>
                    <Text style={styles.rowLabel}>
                      {STATE_LABELS[item.entry.state]}{" "}
                      <Text style={styles.rowValue}>{item.entry.value}</Text>
                    </Text>
                    <Text style={styles.rowMeta}>
                      {item.playerName} · Turn {item.entry.no}
                    </Text>
                    {item.entry.description && (
                      <Text style={styles.rowDesc}>
                        {item.entry.description}
                      </Text>
                    )}
                  </View>
                  <Text style={styles.revertHint}>Revert</Text>
                </TouchableOpacity>
              )}
            />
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
      maxHeight: "75%",
    },
    handle: {
      width: 40,
      height: 4,
      backgroundColor: Colors.muted,
      borderRadius: 2,
      alignSelf: "center",
      marginBottom: Spacing.md,
    },
    title: {
      color: Colors.text,
      fontSize: FontSize.lg,
      fontWeight: "700",
      textAlign: "center",
      marginBottom: Spacing.md,
    },
    list: { width: "100%" },
    empty: {
      color: Colors.muted,
      textAlign: "center",
      fontSize: FontSize.md,
      paddingVertical: Spacing.xl,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: Spacing.md,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: Colors.divider,
      gap: Spacing.sm,
    },
    stateDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
    },
    rowInfo: { flex: 1, gap: 2 },
    rowLabel: {
      color: Colors.text,
      fontSize: FontSize.md,
      fontWeight: "600",
    },
    rowValue: {
      color: Colors.primary,
    },
    rowMeta: {
      color: Colors.muted,
      fontSize: FontSize.sm,
    },
    rowDesc: {
      color: Colors.muted,
      fontSize: FontSize.sm,
      fontStyle: "italic",
    },
    revertHint: {
      color: Colors.primary,
      fontSize: FontSize.sm,
      letterSpacing: 1,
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
