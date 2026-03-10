import { create } from 'zustand';
import {
    Player,
    GamePhase,
    GameState,
    GameEvent,
    GameSnapshot,
    NightAction,
    VoteRecord,
    WitchPotions,
    Difficulty,
    Faction,
} from '../types';
import {
    autoBalance,
    assignRolesToPlayers,
    generateNightOrder,
    checkVictory,
    calculateFactionCounts,
    generateId,
} from '../utils/gameLogic';
import { ROLE_MAP } from '../data/roles';

// ──────────────────────────────────────
// Initial state
// ──────────────────────────────────────

const initialState: GameState = {
    gameId: '',
    startedAt: 0,
    endedAt: undefined,
    playerCount: 0,
    difficulty: 'standard',
    players: [],
    selectedRoles: [],
    assignedRoles: {},
    currentPhase: 'setup',
    currentRound: 0,
    nightActionIndex: 0,
    witchPotions: { healUsed: false, poisonUsed: false },
    lovers: null,
    mayorId: null,
    werewolfVictimId: null,
    nightActions: [],
    voteRecords: [],
    events: [],
    undoStack: [],
    winningFaction: null,
};

// ──────────────────────────────────────
// Store interface
// ──────────────────────────────────────

interface GameActions {
    // Setup
    addPlayer: (name: string) => void;
    removePlayer: (id: string) => void;
    reorderPlayers: (players: Player[]) => void;
    setDifficulty: (d: Difficulty) => void;
    setSelectedRoles: (roleIds: string[]) => void;

    // Role assignment
    assignRoles: () => void;

    // Phase management
    startGame: () => void;
    startNight: () => void;
    startDay: () => void;
    startVote: () => void;

    // Night actions
    getNightQueue: () => string[];
    advanceNightAction: () => void;
    recordNightAction: (roleId: string, targetId?: string, result?: string) => void;
    setWerewolfVictim: (playerId: string | null) => void;
    useWitchHeal: () => void;
    useWitchPoison: (targetId: string) => void;
    setLovers: (p1: string, p2: string) => void;

    // Day / Vote
    recordVote: (candidateId: string, voterIds: string[]) => void;
    eliminatePlayer: (playerId: string, phase: 'night' | 'day', revealRole: boolean) => void;
    setMayor: (playerId: string) => void;

    // Game flow
    undo: () => void;
    addEvent: (event: Omit<GameEvent, 'id' | 'timestamp'>) => void;
    checkAndHandleVictory: () => Faction | null;

    // Reset
    resetGame: () => void;
    newGameSamePlayers: () => void;
}

type GameStore = GameState & GameActions;

// ──────────────────────────────────────
// Snapshot helper
// ──────────────────────────────────────

function takeSnapshot(state: GameState): GameSnapshot {
    return {
        players: JSON.parse(JSON.stringify(state.players)),
        events: [...state.events],
        currentPhase: state.currentPhase,
        currentRound: state.currentRound,
        witchPotions: { ...state.witchPotions },
        lovers: state.lovers ? [...state.lovers] : null,
        mayorId: state.mayorId,
    };
}

// ──────────────────────────────────────
// Zustand game store
// ──────────────────────────────────────

export const useGameStore = create<GameStore>((set, get) => ({
    ...initialState,

    // ─── SETUP ───

    addPlayer: (name: string) => {
        const player: Player = {
            id: generateId(),
            name,
            isAlive: true,
            isLover: false,
            isMayor: false,
        };
        set(s => ({
            players: [...s.players, player],
            playerCount: s.players.length + 1,
        }));
    },

    removePlayer: (id: string) => {
        set(s => ({
            players: s.players.filter(p => p.id !== id),
            playerCount: s.players.length - 1,
        }));
    },

    reorderPlayers: (players: Player[]) => {
        set({ players });
    },

    setDifficulty: (d: Difficulty) => {
        set({ difficulty: d });
    },

    setSelectedRoles: (roleIds: string[]) => {
        set({ selectedRoles: roleIds });
    },

    // ─── ROLE ASSIGNMENT ───

    assignRoles: () => {
        const { players, selectedRoles } = get();

        // Build allocations from selectedRoles
        const countMap: Record<string, number> = {};
        selectedRoles.forEach(id => {
            countMap[id] = (countMap[id] || 0) + 1;
        });
        const allocations = Object.entries(countMap).map(([roleId, count]) => ({ roleId, count }));

        const assignments = assignRolesToPlayers(players, allocations);
        set({ assignedRoles: assignments });
    },

    // ─── PHASE MANAGEMENT ───

    startGame: () => {
        set({
            gameId: generateId(),
            startedAt: Date.now(),
            currentPhase: 'night',
            currentRound: 1,
            nightActionIndex: 0,
        });
    },

    startNight: () => {
        const state = get();
        set({
            currentPhase: 'night',
            currentRound: state.currentRound + (state.currentPhase === 'day' || state.currentPhase === 'vote' ? 1 : 0),
            nightActionIndex: 0,
            werewolfVictimId: null,
        });
    },

    startDay: () => {
        const state = get();
        // Apply werewolf kill if not healed
        if (state.werewolfVictimId) {
            const victim = state.players.find(p => p.id === state.werewolfVictimId);
            if (victim) {
                get().eliminatePlayer(state.werewolfVictimId, 'night', false);
            }
        }
        set({ currentPhase: 'day' });
    },

    startVote: () => {
        set({ currentPhase: 'vote' });
    },

    // ─── NIGHT ACTIONS ───

    getNightQueue: () => {
        const { selectedRoles, currentRound, players, assignedRoles } = get();
        // Only include roles of alive players
        const aliveRoleIds = players
            .filter(p => p.isAlive)
            .map(p => assignedRoles[p.id])
            .filter(Boolean);
        return generateNightOrder(aliveRoleIds, currentRound);
    },

    advanceNightAction: () => {
        set(s => ({ nightActionIndex: s.nightActionIndex + 1 }));
    },

    recordNightAction: (roleId: string, targetId?: string, result?: string) => {
        const action: NightAction = {
            round: get().currentRound,
            roleId,
            targetPlayerId: targetId,
            result,
        };
        set(s => ({
            nightActions: [...s.nightActions, action],
        }));
    },

    setWerewolfVictim: (playerId: string | null) => {
        set({ werewolfVictimId: playerId });
    },

    useWitchHeal: () => {
        set(s => ({
            witchPotions: { ...s.witchPotions, healUsed: true },
            werewolfVictimId: null, // heal cancels the kill
        }));
    },

    useWitchPoison: (targetId: string) => {
        set(s => ({
            witchPotions: { ...s.witchPotions, poisonUsed: true },
        }));
        get().eliminatePlayer(targetId, 'night', false);
    },

    setLovers: (p1: string, p2: string) => {
        set(s => ({
            lovers: [p1, p2],
            players: s.players.map(p =>
                p.id === p1 || p.id === p2 ? { ...p, isLover: true } : p
            ),
        }));
    },

    // ─── DAY / VOTE ───

    recordVote: (candidateId: string, voterIds: string[]) => {
        const { mayorId, currentRound } = get();
        let count = voterIds.length;
        if (mayorId && voterIds.includes(mayorId)) {
            count += 1; // Mayor's vote counts double
        }
        const record: VoteRecord = {
            round: currentRound,
            candidateId,
            voterIds,
            voteCount: count,
        };
        set(s => ({ voteRecords: [...s.voteRecords, record] }));
    },

    eliminatePlayer: (playerId: string, phase: 'night' | 'day', revealRole: boolean) => {
        const state = get();
        // Save snapshot for undo
        const snapshot = takeSnapshot(state);

        set(s => ({
            undoStack: [...s.undoStack.slice(-4), snapshot], // keep last 5
            players: s.players.map(p =>
                p.id === playerId
                    ? { ...p, isAlive: false, eliminatedRound: s.currentRound, eliminatedPhase: phase }
                    : p
            ),
        }));

        // Log event
        const role = state.assignedRoles[playerId];
        get().addEvent({
            round: state.currentRound,
            phase: phase === 'night' ? 'night' : 'day',
            type: 'elimination',
            description: `${state.players.find(p => p.id === playerId)?.name} was eliminated.${revealRole && role ? ` Role: ${ROLE_MAP[role]?.name}` : ''}`,
            playerId,
            roleId: revealRole ? role : undefined,
            isPublic: true,
        });

        // Check if lover dies too
        if (state.lovers) {
            const [l1, l2] = state.lovers;
            const otherLoverId = playerId === l1 ? l2 : playerId === l2 ? l1 : null;
            if (otherLoverId) {
                const otherLover = get().players.find(p => p.id === otherLoverId);
                if (otherLover?.isAlive) {
                    set(s => ({
                        players: s.players.map(p =>
                            p.id === otherLoverId
                                ? { ...p, isAlive: false, eliminatedRound: s.currentRound, eliminatedPhase: phase }
                                : p
                        ),
                    }));
                    get().addEvent({
                        round: state.currentRound,
                        phase: phase === 'night' ? 'night' : 'day',
                        type: 'elimination',
                        description: `${otherLover.name} died of grief (Lover).`,
                        playerId: otherLoverId,
                        isPublic: true,
                    });
                }
            }
        }

        // Transfer mayor if eliminated
        if (state.mayorId === playerId) {
            set({ mayorId: null });
        }
    },

    setMayor: (playerId: string) => {
        set(s => ({
            mayorId: playerId,
            players: s.players.map(p => ({
                ...p,
                isMayor: p.id === playerId,
            })),
        }));
    },

    // ─── UNDO ───

    undo: () => {
        const { undoStack } = get();
        if (undoStack.length === 0) return;

        const snapshot = undoStack[undoStack.length - 1];
        set({
            players: snapshot.players,
            events: snapshot.events,
            currentPhase: snapshot.currentPhase,
            currentRound: snapshot.currentRound,
            witchPotions: snapshot.witchPotions,
            lovers: snapshot.lovers,
            mayorId: snapshot.mayorId,
            undoStack: undoStack.slice(0, -1),
        });
    },

    // ─── EVENTS ───

    addEvent: (event) => {
        const fullEvent: GameEvent = {
            ...event,
            id: generateId(),
            timestamp: Date.now(),
        };
        set(s => ({ events: [...s.events, fullEvent] }));
    },

    // ─── VICTORY CHECK ───

    checkAndHandleVictory: () => {
        const { players, assignedRoles } = get();
        const winner = checkVictory(players, assignedRoles);
        if (winner) {
            set({
                winningFaction: winner,
                currentPhase: 'victory',
                endedAt: Date.now(),
            });
        }
        return winner;
    },

    // ─── RESET ───

    resetGame: () => {
        set({ ...initialState });
    },

    newGameSamePlayers: () => {
        const { players } = get();
        const resetPlayers = players.map(p => ({
            ...p,
            isAlive: true,
            isLover: false,
            isMayor: false,
            roleId: undefined,
            eliminatedRound: undefined,
            eliminatedPhase: undefined,
        }));
        set({
            ...initialState,
            players: resetPlayers,
            playerCount: resetPlayers.length,
        });
    },
}));
