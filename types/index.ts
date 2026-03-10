export type Faction = 'VILLAGE' | 'WEREWOLVES' | 'NEUTRAL';

export type RoleId =
  | 'WEREWOLF'
  | 'SEER'
  | 'WITCH'
  | 'BLACK_WOLF'
  | 'CUPID'
  | 'HUNTER'
  | 'MAYOR'
  | 'VILLAGER';

export interface Role {
  id: RoleId;
  name: string;
  faction: Faction;
  description: string;
  wakeOrder: number; // Order in the night phase
}

export interface Player {
  id: string;
  name: string;
  roleId: RoleId;
  isAlive: boolean;
  isMuted: boolean; // Black Wolf action
  isLinked: boolean; // Cupid action
  isProtected: boolean; // Salva/Witch action (future)
  isMayor: boolean;
}

export interface NightAction {
  actorId: RoleId;
  targetId: string | string[];
  actionType: 'KILL' | 'INSPECT' | 'MUTE' | 'HEAL' | 'POISON' | 'LINK';
  timestamp: string;
}

export interface GameSession {
  id: string;
  players: Player[];
  currentPhase: 'SETUP' | 'NIGHT' | 'SUMMARY' | 'DAY' | 'VOTE' | 'VICTORY';
  currentRound: number;
  history: NightAction[];
  winner: Faction | null;
  startTime: string;
}
