// ──────────────────────────────────────
// Loup Garou Leader — Core Type Definitions
// ──────────────────────────────────────

export type Faction = 'werewolf' | 'villager' | 'solo';

export type GamePhase = 'setup' | 'night' | 'day' | 'vote' | 'victory';

export type Difficulty = 'beginner' | 'standard' | 'expert';

export interface Role {
  id: string;
  name: string;
  nameKey: string; // i18n key
  faction: Faction;
  nightOrder: number; // 0 = no night action, 1+ = wake order
  description: string;
  actionPrompt: string; // what the Leader sees during night
  icon: string; // Ionicons name
  maxCount: number; // max instances per game
}

export interface Player {
  id: string;
  name: string;
  avatar?: string;
  roleId?: string;
  isAlive: boolean;
  isLover: boolean;
  isMayor: boolean;
  eliminatedRound?: number;
  eliminatedPhase?: 'night' | 'day';
}

export interface WitchPotions {
  healUsed: boolean;
  poisonUsed: boolean;
}

export interface NightAction {
  round: number;
  roleId: string;
  actorPlayerId?: string;
  targetPlayerId?: string;
  result?: string;
}

export interface VoteRecord {
  round: number;
  candidateId: string;
  voterIds: string[];
  voteCount: number; // accounts for mayor double vote
}

export interface GameEvent {
  id: string;
  round: number;
  phase: GamePhase;
  type: 'elimination' | 'vote' | 'night_action' | 'role_reveal' | 'mayor_elect' | 'lover_link' | 'phase_change' | 'victory';
  description: string;
  timestamp: number;
  playerId?: string;
  roleId?: string;
  isPublic: boolean; // visible to players or leader-only
}

export interface GameState {
  // Session info
  gameId: string;
  startedAt: number;
  endedAt?: number;

  // Configuration
  playerCount: number;
  difficulty: Difficulty;

  // Players & roles
  players: Player[];
  selectedRoles: string[]; // role IDs selected for the game
  assignedRoles: Record<string, string>; // playerId → roleId

  // Game progression
  currentPhase: GamePhase;
  currentRound: number;
  nightActionIndex: number; // current step in night queue

  // Mechanics
  witchPotions: WitchPotions;
  lovers: [string, string] | null; // pair of player IDs
  mayorId: string | null;
  werewolfVictimId: string | null; // who werewolves chose this night

  // Records
  nightActions: NightAction[];
  voteRecords: VoteRecord[];
  events: GameEvent[];

  // Undo
  undoStack: GameSnapshot[];

  // Victory
  winningFaction: Faction | null;
}

export interface GameSnapshot {
  players: Player[];
  events: GameEvent[];
  currentPhase: GamePhase;
  currentRound: number;
  witchPotions: WitchPotions;
  lovers: [string, string] | null;
  mayorId: string | null;
}

export interface Session {
  id: string;
  date: string;
  playerCount: number;
  roundCount: number;
  duration: number; // seconds
  winner: Faction;
  players: SessionPlayer[];
}

export interface SessionPlayer {
  name: string;
  roleId: string;
  survived: boolean;
  wasMayor: boolean;
}
