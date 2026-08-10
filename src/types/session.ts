import type { Player, EnergyOption } from "./game"

export type GameSession = {
    players: Player[],
    energyOption: EnergyOption,
    currTurn: number,
    layout: number,
    numPlayers: number
}