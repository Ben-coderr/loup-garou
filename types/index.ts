// ──────────────────────────────────────
// Loup Garou Leader — Core Type Definitions (v3.0)
// ──────────────────────────────────────

export type Faction = 'werewolf' | 'villager' | 'solo';

export type GamePhase = 'setup' | 'night' | 'day' | 'vote' | 'victory';

export type Difficulty = 'beginner' | 'standard' | 'expert' | 'chaos';

export type GameMode = 'physical' | 'digital' | 'multiplayer';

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

  // ─── v3.0 status flags ───
  isProtected: boolean;         // Salvateur shield — cleared each morning
  isInfected: boolean;          // Loup Noir infection — counts as werewolf faction
  isCharmed: boolean;           // Joueur de Flûte — toward Flûte win condition
  ravenMark: boolean;           // Corbeau mark — +2 votes next day vote (cleared after vote)
  canVote: boolean;             // false after Idiot du Village reveal
  elderLives: number;           // Ancien: starts at 2, decrements on wolf attack
  elderPowerLost: boolean;      // true after Ancien killed by village vote

  // ─── Addendum A: shared blocking system ───
  isBlockedTonight: boolean;    // cleared at start of each night
  blockedByRole: string | null; // 'loup_rouge' | 'commissaire' | null
  blockAppliedNight: number | null;

  // ─── Addendum A: mute (Loup Noir v1.1) ───
  isMuted: boolean;             // cleared after day vote resolves
  mutedByNight: number | null;  // which night the mute was applied

  // ─── Addendum A: Loup Bleu passive deception ───
  hasBeenInspectedOnce: boolean; // false until first Voyante inspection; then permanently true
  falseResultShown: boolean;     // true after first inspection returns fake Villager
}

export interface WitchPotions {
  healUsed: boolean;
  poisonUsed: boolean;
  // v3.0: configurable charges (0–4)
  healCharges: number;
  poisonCharges: number;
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
  voteCount: number; // accounts for mayor double vote + Corbeau +2
}

export type GameEventType =
  | 'elimination'
  | 'vote'
  | 'night_action'
  | 'role_reveal'
  | 'mayor_elect'
  | 'lover_link'
  | 'phase_change'
  | 'victory'
  // v3.0 new event types
  | 'infection'
  | 'white_wolf_kill'
  | 'second_kill'
  | 'charm'
  | 'raven_mark'
  | 'vote_block'
  | 'elder_hit'
  | 'thief_swap'
  | 'protection'
  // Addendum A new event types
  | 'block'          // Loup Rouge or Commissaire blocks a player
  | 'mute'           // Loup Noir mutes a player
  | 'false_inspect'  // Voyante sees Loup Bleu as Villager (first inspection)
  | 'true_inspect';  // Voyante sees Loup Bleu as Werewolf (second+ inspection)

export interface GameEvent {
  id: string;
  round: number;
  phase: GamePhase;
  type: GameEventType;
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
  gameMode: GameMode; // v3.0: physical cards or full digital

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

  // v3.0 mechanics
  voleurSpareCards: string[];              // 2 spare role IDs for Voleur Night 1
  salvageurLastProtected: string | null;   // no-consecutive-repeat guard
  grandMechantLoupEnabled: boolean;        // auto-disabled when a Wolf dies
  charmedPlayers: string[];               // player IDs charmed by Joueur de Flûte
  borisDesignatedVoters: string[] | null; // Bouc Émissaire post-death voter list
  whiteWolfActedThisRound: boolean;       // Loup Blanc every-other-night tracking
  secondKillTargetId: string | null;      // Grand Méchant Loup's second kill target

  // Addendum A mechanics
  muteTargetId: string | null;            // Loup Noir v1.1 — who is muted this night
  muteUsedCount: number;                  // total times Loup Noir has used mute (unlimited)
  blockTargetId: string | null;           // Loup Rouge — who is blocked this night
  interrogationTargetId: string | null;   // Commissaire — who is interrogated this night

  // Records
  nightActions: NightAction[];
  voteRecords: VoteRecord[];
  events: GameEvent[];

  // Undo
  undoStack: GameSnapshot[];

  // Victory
  winningFaction: Faction | null;
  winnerRoleId: string | null; // for solo wins (Loup Blanc, Joueur de Flûte)
  pendingEliminationReveals: string[];
  pendingHunterKill: string | null;
  voyanteInspections: Record<string, string>;
  seerInspectionDetails: SeerInspection[]; // Addendum A: full inspection history including fake results
}

// Addendum A: full seer inspection record
export interface SeerInspection {
  targetId: string;
  roleSlug: string;
  faction: string;
  nightNumber: number;
  isFake: boolean;
}

export interface GameSnapshot {
  players: Player[];
  events: GameEvent[];
  currentPhase: GamePhase;
  currentRound: number;
  witchPotions: WitchPotions;
  lovers: [string, string] | null;
  mayorId: string | null;
  // v3.0
  charmedPlayers: string[];
  grandMechantLoupEnabled: boolean;
  salvageurLastProtected: string | null;
  pendingEliminationReveals: string[];
  pendingHunterKill: string | null;
  voyanteInspections?: Record<string, string>;
}

export interface Session {
  id: string;
  date: string;
  playerCount: number;
  roundCount: number;
  duration: number; // seconds
  winner: Faction;
  gameMode: GameMode; // v3.0
  players: SessionPlayer[];
}

export interface SessionPlayer {
  name: string;
  roleId: string;
  survived: boolean;
  wasMayor: boolean;
  wasInfected: boolean; // v3.0
  wasCharmed: boolean;  // v3.0
}
