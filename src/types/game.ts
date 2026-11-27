export enum State {
  GAIN_ENERGY,
  LOSS_ENERGY,
  BLAST_ENERGY,
  NEXT_TURN,
}

export type Turn = {
  no: number;
  at?: number; // epoch ms when logged; used to order actions across players
  state: State;
  value: number; // Added/subracted energy
  description?: string;
  snapshot_energy: number; // prev energy of this action
};

export type Player = {
  player_id: string;
  playerName: string;
  energy: number;
  turn_log: Turn[];
  energy_option: EnergyOption;
};

export type EnergyOption = {
  init_energy: number;
  inc_energy: number;
  dec_energy: number;
  blast_energy: number;
  charge_energy: number;
  max_energy: number;
};
