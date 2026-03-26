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
    GameMode,
    GameEventType,
    SeerInspection,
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
import { useSettingsStore } from './settingsStore';

// ──────────────────────────────────────
// Default player factory
// ──────────────────────────────────────

function makePlayer(name: string): Player {
    return {
        id: generateId(),
        name,
        isAlive: true,
        isLover: false,
        isMayor: false,
        isProtected: false,
        isInfected: false,
        isCharmed: false,
        ravenMark: false,
        canVote: true,
        elderLives: 2,
        elderPowerLost: false,
        // Addendum A: blocking system
        isBlockedTonight: false,
        blockedByRole: null,
        blockAppliedNight: null,
        // Addendum A: mute
        isMuted: false,
        mutedByNight: null,
        // Addendum A: Loup Bleu
        hasBeenInspectedOnce: false,
        falseResultShown: false,
    };
}

// ──────────────────────────────────────
// Initial state
// ──────────────────────────────────────

const initialState: GameState = {
    gameId: '',
    startedAt: 0,
    endedAt: undefined,
    playerCount: 0,
    difficulty: 'standard',
    gameMode: 'physical',
    players: [],
    selectedRoles: [],
    assignedRoles: {},
    currentPhase: 'setup',
    currentRound: 0,
    nightActionIndex: 0,
    witchPotions: { healUsed: false, poisonUsed: false, healCharges: 1, poisonCharges: 1 },
    lovers: null,
    mayorId: null,
    werewolfVictimId: null,
    voleurSpareCards: [],
    salvageurLastProtected: null,
    grandMechantLoupEnabled: true,
    charmedPlayers: [],
    borisDesignatedVoters: null,
    whiteWolfActedThisRound: false,
    secondKillTargetId: null,
    // Addendum A mechanics
    muteTargetId: null,
    muteUsedCount: 0,
    blockTargetId: null,
    interrogationTargetId: null,
    seerInspectionDetails: [],
    nightActions: [],
    voteRecords: [],
    events: [],
    undoStack: [],
    winningFaction: null,
    winnerRoleId: null,
    pendingEliminationReveals: [],
    pendingHunterKill: null,
    voyanteInspections: {},
};

// ──────────────────────────────────────
// Store interface
// ──────────────────────────────────────

interface GameActions {
    // Setup
    addPlayer: (name: string) => void;
    addPlayers: (names: string[]) => void;
    removePlayer: (id: string) => void;
    setPlayers: (players: Player[]) => void;
    clearPlayers: () => void;
    reorderPlayers: (players: Player[]) => void;
    setDifficulty: (d: Difficulty) => void;
    setSelectedRoles: (roleIds: string[]) => void;
    setGameMode: (mode: GameMode) => void;
    setWitchCharges: (heal: number, poison: number) => void;
    setVoleurSpareCards: (roles: string[]) => void;

    // Role assignment
    assignRoles: () => void;
    setPlayerRole: (playerId: string, roleId: string | null) => void;
    swapPlayerRole: (playerId: string, newRoleId: string) => void; // Voleur Night 1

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

    // v3.0 Night mechanics
    protectPlayer: (playerId: string) => void;
    infectPlayer: (playerId: string) => void;          // Loup Noir
    charmPlayer: (playerId: string) => void;            // Joueur de Flûte
    markWithRaven: (playerId: string) => void;          // Corbeau
    setSecondKillTarget: (playerId: string | null) => void; // Grand Méchant Loup
    triggerWhiteWolfKill: (playerId: string) => void;   // Loup Blanc solo kill
    clearNightStatuses: () => void;                     // Clear isProtected + block flags at night start

    // Addendum A Night mechanics
    blockPlayer: (targetId: string, byRole: string) => void; // Loup Rouge / Commissaire
    mutePlayer: (targetId: string, night: number) => void;   // Loup Noir v1.1
    clearMuteAfterVote: () => void;                           // Called at end of day vote phase
    setMuteTarget: (targetId: string | null) => void;
    setBlockTarget: (targetId: string | null) => void;
    setInterrogationTarget: (targetId: string | null) => void;
    addSeerInspectionDetail: (inspection: SeerInspection) => void;
    setLoupBleuInspected: (targetId: string) => void;        // Marks Loup Bleu after first inspection

    // Day / Vote
    recordVote: (candidateId: string, voterIds: string[]) => void;
    eliminatePlayer: (playerId: string, phase: 'night' | 'day', revealRole: boolean) => void;
    setMayor: (playerId: string) => void;

    // v3.0 Vote mechanics
    disableVote: (playerId: string) => void;            // Idiot du Village survival
    triggerBoucEmissaire: (tiedCandidateIds: string[]) => void;
    hitElder: (playerId: string) => void;               // Wolf attack on Ancien
    loseElderPower: () => void;                         // Ancien village-voted dead
    disableGrandMechantLoup: () => void;                // Auto-disable when a wolf dies
    clearRavenMark: () => void;                         // After each vote

    // Game flow
    undo: () => void;
    addEvent: (event: Omit<GameEvent, 'id' | 'timestamp'>) => void;
    checkAndHandleVictory: () => Faction | null;
    shiftEliminationReveal: () => void;
    clearHunterKill: () => void;
    addVoyanteInspection: (playerId: string, roleId: string) => void;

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
        players: state.players ? JSON.parse(JSON.stringify(state.players)) : [],
        events: state.events ? [...state.events] : [],
        currentPhase: state.currentPhase,
        currentRound: state.currentRound,
        witchPotions: { ...state.witchPotions },
        lovers: state.lovers ? [...state.lovers] : null,
        mayorId: state.mayorId,
        charmedPlayers: [...state.charmedPlayers],
        grandMechantLoupEnabled: state.grandMechantLoupEnabled,
        salvageurLastProtected: state.salvageurLastProtected,
        pendingEliminationReveals: [...state.pendingEliminationReveals],
        pendingHunterKill: state.pendingHunterKill,
    };
}

// ──────────────────────────────────────
// Zustand game store
// ──────────────────────────────────────

export const useGameStore = create<GameStore>((set, get) => ({
    ...initialState,

    // ─── SETUP ───

    addPlayer: (name: string) => {
        const player = makePlayer(name);
        set(s => ({
            players: [...s.players, player],
            playerCount: s.players.length + 1,
        }));
    },

    addPlayers: (names: string[]) => {
        const newPlayers = names.map(name => makePlayer(name));
        set(s => ({
            players: [...s.players, ...newPlayers],
            playerCount: s.players.length + newPlayers.length,
        }));
    },

    removePlayer: (id: string) => {
        set(s => ({
            players: s.players.filter(p => p.id !== id),
            playerCount: s.players.length - 1,
        }));
    },

    setPlayers: (players: Player[]) => {
        set({ players, playerCount: players.length });
    },

    clearPlayers: () => {
        set({ players: [], playerCount: 0 });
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

    setGameMode: (mode: GameMode) => {
        set({ gameMode: mode });
    },

    setWitchCharges: (heal: number, poison: number) => {
        set(s => ({
            witchPotions: { ...s.witchPotions, healCharges: heal, poisonCharges: poison },
        }));
    },

    setVoleurSpareCards: (roles: string[]) => {
        set({ voleurSpareCards: roles });
    },

    // ─── ROLE ASSIGNMENT ───

    assignRoles: () => {
        const { players, selectedRoles } = get();
        const countMap: Record<string, number> = {};
        selectedRoles.forEach(id => { countMap[id] = (countMap[id] || 0) + 1; });
        const allocations = Object.entries(countMap).map(([roleId, count]) => ({ roleId, count }));
        const assignments = assignRolesToPlayers(players, allocations);
        set({ assignedRoles: assignments });
    },

    setPlayerRole: (playerId: string, roleId: string | null) => {
        set(s => {
            const nextRoles = { ...s.assignedRoles };
            if (roleId) {
                nextRoles[playerId] = roleId;
            } else {
                delete nextRoles[playerId];
            }
            return { assignedRoles: nextRoles };
        });
    },

    swapPlayerRole: (playerId: string, newRoleId: string) => {
        const { assignedRoles, currentRound } = get();
        if (currentRound !== 1) return; // Voleur only Night 1
        const oldRoleId = assignedRoles[playerId];
        set(s => ({
            assignedRoles: { ...s.assignedRoles, [playerId]: newRoleId },
            players: s.players.map(p => p.id === playerId ? { ...p, roleId: newRoleId } : p)
        }));
        get().addEvent({
            round: currentRound,
            phase: 'night',
            type: 'thief_swap',
            description: `Voleur swapped their card.`,
            playerId,
            roleId: newRoleId,
            isPublic: false,
        });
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
        // Clear per-night statuses
        set({
            currentPhase: 'night',
            currentRound: state.currentRound + (state.currentPhase === 'day' || state.currentPhase === 'vote' ? 1 : 0),
            nightActionIndex: 0,
            werewolfVictimId: null,
            secondKillTargetId: null,
            whiteWolfActedThisRound: false,
        });
        // Clear nightly protection flags
        get().clearNightStatuses();
    },

    startDay: () => {
        const state = get();
        // Apply werewolf kill if not healed
        if (state.werewolfVictimId) {
            const victim = state.players.find(p => p.id === state.werewolfVictimId);
            if (victim) {
                const roleId = state.assignedRoles[state.werewolfVictimId];
                // Check if Ancien and has lives remaining
                if (roleId === 'elder' || roleId === 'ancien') {
                    get().hitElder(state.werewolfVictimId);
                } else {
                    get().eliminatePlayer(state.werewolfVictimId, 'night', true);
                }
            }
        }
        // Apply Grand Méchant Loup second kill
        if (state.secondKillTargetId) {
            const victim2 = state.players.find(p => p.id === state.secondKillTargetId && p.isAlive);
            if (victim2) {
                get().eliminatePlayer(state.secondKillTargetId, 'night', true);
                get().addEvent({
                    round: state.currentRound,
                    phase: 'night',
                    type: 'second_kill',
                    description: `Grand Méchant Loup claims a second victim: ${victim2.name}.`,
                    playerId: state.secondKillTargetId,
                    isPublic: true,
                });
            }
        }
        set({ currentPhase: 'day' });
    },

    startVote: () => {
        set({ currentPhase: 'vote' });
    },

    // ─── NIGHT ACTIONS ───

    getNightQueue: () => {
        const { selectedRoles, currentRound, players, assignedRoles, grandMechantLoupEnabled } = get();
        const aliveRoleIds = players
            .filter(p => p.isAlive)
            .map(p => assignedRoles[p.id])
            .filter(Boolean);
        return generateNightOrder(aliveRoleIds, currentRound, grandMechantLoupEnabled);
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
        set(s => ({ nightActions: [...s.nightActions, action] }));
    },

    setWerewolfVictim: (playerId: string | null) => {
        set({ werewolfVictimId: playerId });
    },

    useWitchHeal: () => {
        set(s => ({
            witchPotions: {
                ...s.witchPotions,
                healUsed: true,
                healCharges: Math.max(0, s.witchPotions.healCharges - 1),
            },
            werewolfVictimId: null,
        }));
    },

    useWitchPoison: (targetId: string) => {
        set(s => ({
            witchPotions: {
                ...s.witchPotions,
                poisonUsed: true,
                poisonCharges: Math.max(0, s.witchPotions.poisonCharges - 1),
            },
        }));
        get().eliminatePlayer(targetId, 'night', true);
    },

    setLovers: (p1: string, p2: string) => {
        set(s => ({
            lovers: [p1, p2],
            players: s.players.map(p =>
                p.id === p1 || p.id === p2 ? { ...p, isLover: true } : p
            ),
        }));
    },

    // ─── v3.0 NIGHT MECHANICS ───

    protectPlayer: (playerId: string) => {
        set(s => ({
            salvageurLastProtected: playerId,
            players: s.players.map(p =>
                p.id === playerId ? { ...p, isProtected: true } : p
            ),
        }));
        const player = get().players.find(p => p.id === playerId);
        get().addEvent({
            round: get().currentRound,
            phase: 'night',
            type: 'protection',
            description: `Salvateur protects ${player?.name}.`,
            playerId,
            isPublic: false,
        });
    },

    infectPlayer: (playerId: string) => {
        set(s => ({
            players: s.players.map(p =>
                p.id === playerId ? { ...p, isInfected: true } : p
            ),
            // Infected player is saved (not killed tonight)
            werewolfVictimId: null,
        }));
        const player = get().players.find(p => p.id === playerId);
        get().addEvent({
            round: get().currentRound,
            phase: 'night',
            type: 'infection',
            description: `Loup Noir infects ${player?.name}. They secretly join the werewolf faction.`,
            playerId,
            isPublic: false,
        });
    },

    charmPlayer: (playerId: string) => {
        set(s => ({
            charmedPlayers: s.charmedPlayers.includes(playerId)
                ? s.charmedPlayers
                : [...s.charmedPlayers, playerId],
            players: s.players.map(p =>
                p.id === playerId ? { ...p, isCharmed: true } : p
            ),
        }));
        const player = get().players.find(p => p.id === playerId);
        get().addEvent({
            round: get().currentRound,
            phase: 'night',
            type: 'charm',
            description: `Joueur de Flûte charms ${player?.name}.`,
            playerId,
            isPublic: false,
        });
    },

    markWithRaven: (playerId: string) => {
        set(s => ({
            players: s.players.map(p =>
                p.id === playerId ? { ...p, ravenMark: true } : p
            ),
        }));
        const player = get().players.find(p => p.id === playerId);
        get().addEvent({
            round: get().currentRound,
            phase: 'night',
            type: 'raven_mark',
            description: `Corbeau marks ${player?.name} (+2 votes tomorrow).`,
            playerId,
            isPublic: false,
        });
    },

    setSecondKillTarget: (playerId: string | null) => {
        set({ secondKillTargetId: playerId });
    },

    triggerWhiteWolfKill: (playerId: string) => {
        const state = get();
        const player = state.players.find(p => p.id === playerId);
        get().eliminatePlayer(playerId, 'night', true);
        get().addEvent({
            round: state.currentRound,
            phase: 'night',
            type: 'white_wolf_kill',
            description: `Loup Blanc eliminates ${player?.name} (a werewolf).`,
            playerId,
            isPublic: true,
        });
        set({ whiteWolfActedThisRound: true });
    },

    clearNightStatuses: () => {
        // Resets all per-night status flags at the start of every night.
        // BLOCK state is cleared here (startNight calls this) — it is never cleared at day_start.
        // The day dashboard always renders AFTER this runs on the FOLLOWING night, so
        // isBlockedTonight is always false by the time the day dashboard shows.
        set(s => ({
            players: s.players.map(p => ({
                ...p,
                isProtected: false,
                isBlockedTonight: false,
                blockedByRole: null,
                blockAppliedNight: null,
            })),
            blockTargetId: null,
            interrogationTargetId: null,
            muteTargetId: null,
        }));
    },

    // ─── Addendum A: BLOCKING SYSTEM ───

    blockPlayer: (targetId: string, byRole: string) => {
        const state = get();
        const target = state.players.find(p => p.id === targetId);
        if (!target) return;
        // If already blocked (by another role), is_blocked_tonight is already true.
        // Second block write is a no-op on the boolean, but we still log the event separately.
        set(s => ({
            players: s.players.map(p =>
                p.id === targetId
                    ? {
                        ...p,
                        isBlockedTonight: true,
                        // Only set blockedByRole if not already set (first blocker wins for display)
                        blockedByRole: p.blockedByRole ?? byRole,
                        blockAppliedNight: s.currentRound,
                    }
                    : p
            ),
        }));
        get().addEvent({
            round: get().currentRound,
            phase: 'night',
            type: 'block',
            description: `${target.name} was blocked by ${byRole}.`,
            playerId: targetId,
            roleId: byRole,
            isPublic: false, // PRIVATE — never shown in public Night Summary lines
        });
    },

    mutePlayer: (targetId: string, night: number) => {
        const target = get().players.find(p => p.id === targetId);
        if (!target) return;
        set(s => ({
            muteTargetId: targetId,
            muteUsedCount: s.muteUsedCount + 1,
            players: s.players.map(p =>
                p.id === targetId ? { ...p, isMuted: true, mutedByNight: night } : p
            ),
        }));
        get().addEvent({
            round: get().currentRound,
            phase: 'night',
            type: 'mute',
            description: `${target.name} has been silenced and may not speak today.`,
            playerId: targetId,
            isPublic: true, // PUBLIC — shown at start of Day Summary
        });
    },

    clearMuteAfterVote: () => {
        // Called at the END of the day phase, after vote resolves.
        // Mute clears at end-of-day, NOT at start of next night.
        set(s => ({
            muteTargetId: null,
            players: s.players.map(p => ({
                ...p,
                isMuted: false,
                mutedByNight: null,
            })),
        }));
    },

    setMuteTarget: (targetId: string | null) => {
        set({ muteTargetId: targetId });
    },

    setBlockTarget: (targetId: string | null) => {
        set({ blockTargetId: targetId });
    },

    setInterrogationTarget: (targetId: string | null) => {
        set({ interrogationTargetId: targetId });
    },

    addSeerInspectionDetail: (inspection: SeerInspection) => {
        set(s => ({ seerInspectionDetails: [...s.seerInspectionDetails, inspection] }));
    },

    setLoupBleuInspected: (targetId: string) => {
        set(s => ({
            players: s.players.map(p =>
                p.id === targetId
                    ? { ...p, hasBeenInspectedOnce: true, falseResultShown: true }
                    : p
            ),
        }));
    },

    // ─── DAY / VOTE ───

    recordVote: (candidateId: string, voterIds: string[]) => {
        const { mayorId, currentRound, players } = get();
        let count = voterIds.length;
        if (mayorId && voterIds.includes(mayorId)) count += 1;
        // Corbeau +2 modifier
        const candidate = players.find(p => p.id === candidateId);
        if (candidate?.ravenMark) count += 2;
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
        // Check Salvateur protection
        const player = state.players.find(p => p.id === playerId);
        if (player?.isProtected && phase === 'night') {
            // Protected — skip elimination
            if (state.werewolfVictimId === playerId) {
                set({ werewolfVictimId: null });
            }
            get().addEvent({
                round: state.currentRound,
                phase: 'night',
                type: 'protection',
                description: `${player.name} was protected by the Salvateur tonight.`,
                playerId,
                isPublic: false,
            });
            return;
        }

        const snapshot = takeSnapshot(state);
        set(s => ({
            undoStack: [...s.undoStack.slice(-4), snapshot],
            players: s.players.map(p =>
                p.id === playerId
                    ? { ...p, isAlive: false, eliminatedRound: s.currentRound, eliminatedPhase: phase }
                    : p
            ),
        }));

        const role = state.assignedRoles[playerId];
        if (revealRole) {
            set(s => ({
                pendingEliminationReveals: [...s.pendingEliminationReveals, playerId],
            }));
        }

        // CHASSEUR EXCEPTION: The Hunter's last-shot trigger is a DEATH-triggered ability,
        // not a proactive night action. It fires regardless of is_blocked_tonight.
        // Loup Rouge and Commissaire cannot suppress this — the Hunter always shoots on death.
        if (role === 'hunter' || role === 'chasseur') {
            set({ pendingHunterKill: playerId });
        }

        get().addEvent({
            round: state.currentRound,
            phase: phase === 'night' ? 'night' : 'day',
            type: 'elimination',
            description: `${state.players.find(p => p.id === playerId)?.name} was eliminated.${revealRole && role ? ` Role: ${ROLE_MAP[role]?.name}` : ''}`,
            playerId,
            roleId: revealRole ? role : undefined,
            isPublic: true,
        });

        // Grand Méchant Loup auto-disable when a wolf is eliminated
        const eliminatedRole = state.assignedRoles[playerId];
        if (eliminatedRole) {
            const roleData = ROLE_MAP[eliminatedRole];
            if (roleData?.faction === 'werewolf') {
                get().disableGrandMechantLoup();
            }
        }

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
                    if (revealRole) {
                        set(s => ({
                            pendingEliminationReveals: [...s.pendingEliminationReveals, otherLoverId],
                        }));
                    }
                    const otherRole = state.assignedRoles[otherLoverId];
                    if (otherRole === 'hunter' || otherRole === 'chasseur') {
                        set(s => ({ pendingHunterKill: otherLoverId }));
                    }
                }
            }
        }

        if (state.mayorId === playerId) {
            set({ mayorId: null });
        }

        get().checkAndHandleVictory();
    },

    setMayor: (playerId: string) => {
        set(s => ({
            mayorId: playerId,
            players: s.players.map(p => ({ ...p, isMayor: p.id === playerId })),
        }));
    },

    // ─── v3.0 VOTE MECHANICS ───

    disableVote: (playerId: string) => {
        set(s => ({
            players: s.players.map(p =>
                p.id === playerId ? { ...p, canVote: false } : p
            ),
        }));
        const player = get().players.find(p => p.id === playerId);
        get().addEvent({
            round: get().currentRound,
            phase: 'day',
            type: 'vote_block',
            description: `${player?.name} (Idiot du Village) revealed their role and survives — but loses voting rights.`,
            playerId,
            isPublic: true,
        });
    },

    triggerBoucEmissaire: (tiedCandidateIds: string[]) => {
        const state = get();
        const boucPlayer = state.players.find(p => {
            const roleId = state.assignedRoles[p.id];
            return p.isAlive && (roleId === 'scapegoat' || roleId === 'bouc_emissaire');
        });
        if (!boucPlayer) return;
        get().eliminatePlayer(boucPlayer.id, 'day', true);
        get().addEvent({
            round: state.currentRound,
            phase: 'day',
            type: 'elimination',
            description: `${boucPlayer.name} (Bouc Émissaire) is sacrificed to break the tie between ${tiedCandidateIds.length} candidates.`,
            playerId: boucPlayer.id,
            isPublic: true,
        });
    },

    hitElder: (playerId: string) => {
        const state = get();
        const player = state.players.find(p => p.id === playerId);
        if (!player) return;
        if (player.elderLives > 1) {
            // First hit — survives
            set(s => ({
                players: s.players.map(p =>
                    p.id === playerId ? { ...p, elderLives: p.elderLives - 1 } : p
                ),
                werewolfVictimId: null,
            }));
            get().addEvent({
                round: state.currentRound,
                phase: 'night',
                type: 'elder_hit',
                description: `${player.name} (Ancien) absorbs the wolf attack — ${player.elderLives - 1} life remaining.`,
                playerId,
                isPublic: false,
            });
        } else {
            // No lives left — eliminate normally
            get().eliminatePlayer(playerId, 'night', true);
        }
    },

    loseElderPower: () => {
        set(s => ({
            players: s.players.map(p => ({ ...p, elderPowerLost: true })),
        }));
        get().addEvent({
            round: get().currentRound,
            phase: 'day',
            type: 'elder_hit',
            description: `The Ancien was killed by the village vote. All villager special powers are lost.`,
            isPublic: true,
        });
    },

    disableGrandMechantLoup: () => {
        if (get().grandMechantLoupEnabled) {
            set({ grandMechantLoupEnabled: false });
        }
    },

    clearRavenMark: () => {
        set(s => ({
            players: s.players.map(p => ({ ...p, ravenMark: false })),
        }));
    },

    // ─── UNDO ───

    undo: () => {
        const { undoStack } = get();
        if (undoStack.length === 0) return;
        const snapshot = undoStack[undoStack.length - 1];
        set({
            players: snapshot.players || [],
            events: snapshot.events || [],
            currentPhase: snapshot.currentPhase,
            currentRound: snapshot.currentRound,
            witchPotions: snapshot.witchPotions,
            lovers: snapshot.lovers || null,
            mayorId: snapshot.mayorId || null,
            charmedPlayers: snapshot.charmedPlayers || [],
            grandMechantLoupEnabled: snapshot.grandMechantLoupEnabled,
            salvageurLastProtected: snapshot.salvageurLastProtected || null,
            pendingEliminationReveals: snapshot.pendingEliminationReveals ? [...snapshot.pendingEliminationReveals] : [],
            pendingHunterKill: snapshot.pendingHunterKill || null,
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
        const { players, assignedRoles, charmedPlayers } = get();
        const result = checkVictory(players, assignedRoles, charmedPlayers);
        if (result) {
            set({
                winningFaction: result.faction,
                winnerRoleId: result.roleId ?? null,
                currentPhase: 'victory',
                endedAt: Date.now(),
            });
        }
        return result?.faction ?? null;
    },

    shiftEliminationReveal: () => {
        set(s => ({
            pendingEliminationReveals: s.pendingEliminationReveals.slice(1),
        }));
    },

    clearHunterKill: () => {
        set({ pendingHunterKill: null });
    },

    addVoyanteInspection: (playerId: string, roleId: string) => {
        set(s => ({
            voyanteInspections: { ...s.voyanteInspections, [playerId]: roleId },
        }));
    },

    // ─── RESET ───

    resetGame: () => {
        const { sorcierePots } = useSettingsStore.getState();
        set({ 
            ...initialState,
            witchPotions: { healUsed: false, poisonUsed: false, healCharges: sorcierePots.heal, poisonCharges: sorcierePots.poison }
        });
    },

    newGameSamePlayers: () => {
        const { players } = get();
        const { sorcierePots } = useSettingsStore.getState();
        const resetPlayers = players.map(p => ({
            ...p,
            isAlive: true,
            isLover: false,
            isMayor: false,
            roleId: undefined,
            eliminatedRound: undefined,
            eliminatedPhase: undefined,
            isProtected: false,
            isInfected: false,
            isCharmed: false,
            ravenMark: false,
            canVote: true,
            elderLives: 2,
            elderPowerLost: false,
        }));
        set({
            ...initialState,
            players: resetPlayers,
            playerCount: resetPlayers.length,
            witchPotions: { healUsed: false, poisonUsed: false, healCharges: sorcierePots.heal, poisonCharges: sorcierePots.poison },
            pendingEliminationReveals: [],
            pendingHunterKill: null,
            winningFaction: null,
            winnerRoleId: null,
            voyanteInspections: {},
        });
    },
}));
