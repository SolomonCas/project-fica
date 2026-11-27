import { useState, useEffect, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { GameSession } from "../types/session";
import { type Player, type EnergyOption, State } from "../types/game";
import {
  INITIAL_ENERGY,
  INITIAL_INCREMENT,
  INITIAL_DECREMENT,
  ENERGY_BLAST,
  ENERGY_CHARGE,
  MAX_ENERGY,
  MIN_PLAYERS,
} from "../constants/game-tracker";
import type { Turn } from "../types/game";

const SESSION_KEY = "game_session";

// Consecutive gains (or losses) within this window collapse into one log entry.
const MERGE_WINDOW_MS = 2000;
const MERGEABLE_STATES = [State.GAIN_ENERGY, State.LOSS_ENERGY];

const describeChange = (state: State, value: number) =>
  state === State.GAIN_ENERGY ? `+${value} energy` : `-${value} energy`;

const DEFAULT_ENERGY_OPTION: EnergyOption = {
  init_energy: INITIAL_ENERGY,
  inc_energy: INITIAL_INCREMENT,
  dec_energy: INITIAL_DECREMENT,
  blast_energy: ENERGY_BLAST,
  charge_energy: ENERGY_CHARGE,
  max_energy: MAX_ENERGY,
};

const createPlayers = (count: number, energy_option: EnergyOption): Player[] =>
  Array.from({ length: count }, (_, i: number) => ({
    player_id: `${Date.now()}-Player-${i + 1}`,
    playerName: `Player ${i + 1}`,
    energy: energy_option.init_energy,
    turn_log: [],
    energy_option: { ...energy_option },
  }));

const DEFAULT_SESSION: GameSession = {
  players: createPlayers(MIN_PLAYERS, DEFAULT_ENERGY_OPTION),
  energyOption: DEFAULT_ENERGY_OPTION,
  currTurn: 1,
  layout: 0,
  numPlayers: MIN_PLAYERS,
};

// Fill in fields missing from sessions saved by older versions of the app,
// so handlers can rely on `energy_option` always being complete.
const migrateSession = (raw: Partial<GameSession>): GameSession => {
  const energyOption = { ...DEFAULT_ENERGY_OPTION, ...raw.energyOption };
  return {
    ...DEFAULT_SESSION,
    ...raw,
    energyOption,
    players: (raw.players ?? DEFAULT_SESSION.players).map((p) => ({
      ...p,
      turn_log: p.turn_log ?? [],
      energy_option: { ...energyOption, ...p.energy_option },
    })),
  };
};

export function useGameSession() {
  const [session, setSession] = useState<GameSession>(DEFAULT_SESSION);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const raw = await AsyncStorage.getItem(SESSION_KEY);
        if (raw) setSession(migrateSession(JSON.parse(raw)));
      } catch (e) {
        console.warn("Failed to load session", e);
      } finally {
        setLoaded(true);
      }
    };

    load();
  }, []);

  // Single place that persists the session. Waits for the initial load so the
  // default session never overwrites a saved one.
  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session)).catch((e) =>
      console.warn("Failed to save session", e),
    );
  }, [session, loaded]);

  const updatePlayer = useCallback(
    (
      id: string,
      transform: (p: Player) => Player,
      logEntry?: Omit<Turn, "no">, // caller provides everything except turn number
    ) => {
      setSession((prev) => ({
        ...prev,
        players: prev.players.map((p) => {
          if (p.player_id !== id) return p;
          const updated = transform(p);
          if (!logEntry) return updated;

          const now = Date.now();
          const last = updated.turn_log[updated.turn_log.length - 1];
          const canMerge =
            last !== undefined &&
            MERGEABLE_STATES.includes(logEntry.state) &&
            last.state === logEntry.state &&
            last.no === prev.currTurn &&
            now - (last.at ?? 0) < MERGE_WINDOW_MS;

          if (canMerge && last) {
            const value = last.value + logEntry.value;
            return {
              ...updated,
              turn_log: [
                ...updated.turn_log.slice(0, -1),
                {
                  ...last,
                  value,
                  description: describeChange(last.state, value),
                  at: now, // slide the window so a run of taps keeps merging
                  // snapshot_energy stays the original pre-run value
                },
              ],
            };
          }

          return {
            ...updated,
            turn_log: [
              ...updated.turn_log,
              { no: prev.currTurn, at: now, ...logEntry },
            ],
          };
        }),
      }));
    },
    [],
  );

  // Reverts a player to the state before `entryIndex` (removing that entry and
  // everything after it). Undoing the last action is
  // `revertToEntry(id, player.turn_log.length - 1)`.
  const revertToEntry = useCallback((playerId: string, entryIndex: number) => {
    setSession((prev) => {
      const player = prev.players.find((p) => p.player_id === playerId);
      const entry = player?.turn_log[entryIndex];
      if (!player || !entry) return prev;

      const removedTurns = player.turn_log
        .slice(entryIndex)
        .filter((e) => e.state === State.NEXT_TURN).length;

      return {
        ...prev,
        currTurn: Math.max(1, prev.currTurn - removedTurns),
        players: prev.players.map((p) =>
          p.player_id !== playerId
            ? p
            : {
                ...p,
                energy: entry.snapshot_energy,
                turn_log: p.turn_log.slice(0, entryIndex),
              },
        ),
      };
    });
  }, []);

  const restartGame = useCallback(() => {
    setSession((prev) => ({
      ...prev,
      currTurn: 1,
      players: createPlayers(prev.numPlayers, prev.energyOption),
    }));
  }, []);

  const setNumPlayers = useCallback((count: number) => {
    setSession((prev) => ({
      ...prev,
      numPlayers: count,
      players: createPlayers(count, prev.energyOption),
      currTurn: 1,
    }));
  }, []);

  const setEnergyOption = useCallback((option: EnergyOption) => {
    setSession((prev) => ({
      ...prev,
      energyOption: option,
      players: createPlayers(prev.numPlayers, option),
      currTurn: 1,
    }));
  }, []);

  const setPlayerEnergyOption = useCallback(
    (playerId: string, option: EnergyOption) => {
      setSession((prev) => ({
        ...prev,
        players: prev.players.map((p) =>
          p.player_id !== playerId ? p : { ...p, energy_option: option },
        ),
      }));
    },
    [],
  );

  const setLayout = useCallback((layout: number) => {
    setSession((prev) => ({ ...prev, layout }));
  }, []);

  const advanceTurn = useCallback(() => {
    setSession((prev) => ({ ...prev, currTurn: prev.currTurn + 1 }));
  }, []);

  return {
    session,
    loaded,
    updatePlayer,
    revertToEntry,
    restartGame,
    setNumPlayers,
    setEnergyOption,
    setLayout,
    setPlayerEnergyOption,
    advanceTurn,
  };
}
