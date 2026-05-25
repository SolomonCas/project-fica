export type Turn = {
    no: number;
    init_energy: number;
    final_energy: number;
}

export type Player = {
    player_id: string;
    energy: number;
    turn_log: Turn[];

}