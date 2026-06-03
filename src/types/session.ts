import type { Player, EnergyOption } from "./game"
import type { Orientation } from "./screen"

export type GameSession = {
    players: Player[],
    energyOption: EnergyOption,
    currTurn: number,
    orientation: Orientation,
    numPlayers: number
}