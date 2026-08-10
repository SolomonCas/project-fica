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
    energy_option,
  }));

const DEFAULT_SESSION: GameSession = {
  players: createPlayers(MIN_PLAYERS, DEFAULT_ENERGY_OPTION),
  energyOption: DEFAULT_ENERGY_OPTION,
  currTurn: 1,
  layout: 0,
  numPlayers: MIN_PLAYERS,
};

export function useGameSession() {
  const [session, setSession] = useState<GameSession>(DEFAULT_SESSION);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const raw = await AsyncStorage.getItem(SESSION_KEY);
        if (raw) setSession(JSON.parse(raw));
      } catch (e) {
        console.warn("Failed to load session", e);
      } finally {
        setLoaded(true);
      }
    };

    load();
  }, []);

  const persist = useCallback(async (next: GameSession) => {
    setSession(next);
    try {
      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(next));
    } catch (e) {
      console.warn("Failed to save session", e);
    }
  }, []);

  const updatePlayer = (
    id: string,
    transform: (p: Player) => Player,
    logEntry?: Omit<Turn, "no">, // caller provides everything except turn number
  ) => {
    setSession((prev) => {
      const next: GameSession = {
        ...prev,
        players: prev.players.map((p) => {
          if (p.player_id !== id) return p;
          const updated = transform(p);
          if (!logEntry) return updated;
          return {
            ...updated,
            turn_log: [...updated.turn_log, { no: prev.currTurn, ...logEntry }],
          };
        }),
      };
      AsyncStorage.setItem(SESSION_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  };

  const revertToEntry = useCallback((playerId: string, entryIndex: number) => {
    setSession((prev) => {
      const next: GameSession = {
        ...prev,
        players: prev.players.map((p) => {
          if (p.player_id !== playerId) return p;
          const entry = p.turn_log[entryIndex];
          if (!entry) return p;
          return {
            ...p,
            energy: entry.snapshot_energy,
            turn_log: p.turn_log.slice(0, entryIndex), // remove this and all after
          };
        }),
      };
      AsyncStorage.setItem(SESSION_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const undoLastAction = useCallback((playerId: string) => {
    setSession((prev) => {
      const player = prev.players.find((p) => p.player_id === playerId);
      if (!player || player.turn_log.length === 0) return prev;

      const lastEntry = player.turn_log[player.turn_log.length - 1];
      if (!lastEntry) return prev;
      const next: GameSession = {
        ...prev,
        currTurn:
          lastEntry.state === State.NEXT_TURN
            ? Math.max(1, prev.currTurn - 1)
            : prev.currTurn,
        players: prev.players.map((p) =>
          p.player_id !== playerId
            ? p
            : {
                ...p,
                energy: lastEntry.value,
                turn_log: p.turn_log.slice(0, -1),
              },
        ),
      };

      AsyncStorage.setItem(SESSION_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const restartGame = useCallback(() => {
    setSession((prev) => {
      const next: GameSession = {
        ...prev,
        currTurn: 1,
        players: createPlayers(prev.numPlayers, prev.energyOption),
      };
      AsyncStorage.setItem(SESSION_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const setNumPlayers = useCallback((count: number) => {
    setSession((prev) => {
      const next: GameSession = {
        ...prev,
        numPlayers: count,
        players: createPlayers(count, prev.energyOption),
        currTurn: 1,
      };
      AsyncStorage.setItem(SESSION_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const setEnergyOption = useCallback((option: EnergyOption) => {
    setSession((prev) => {
      const next: GameSession = {
        ...prev,
        energyOption: option,
        players: createPlayers(prev.numPlayers, option),
        currTurn: 1,
      };
      AsyncStorage.setItem(SESSION_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const setPlayerEnergyOption = useCallback(
    (playerId: string, option: EnergyOption) => {
      setSession((prev) => {
        const next: GameSession = {
          ...prev,
          players: prev.players.map((p) =>
            p.player_id !== playerId
              ? p
              : {
                  ...p,
                  energy_option: option,
                },
          ),
        };

        AsyncStorage.setItem(SESSION_KEY, JSON.stringify(next)).catch(() => {});
        return next;
      });
    },
    [],
  );

  const setLayout = useCallback(
    (layout: number) => {
      persist({ ...session, layout });
    },
    [session, persist],
  );

  const advanceTurn = useCallback(() => {
    setSession((prev) => {
      const next = { ...prev, currTurn: prev.currTurn + 1 };
      AsyncStorage.setItem(SESSION_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  return {
    session,
    loaded,
    updatePlayer,
    undoLastAction,
    revertToEntry,
    restartGame,
    setNumPlayers,
    setEnergyOption,
    setLayout,
    setPlayerEnergyOption,
    advanceTurn,
  };
}
