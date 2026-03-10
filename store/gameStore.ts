import { create } from 'zustand';
import { Player, GameSession, RoleId, Faction, NightAction } from '../types';
import { ROLES } from '../constants/roles';

interface GameState extends GameSession {
    addPlayer: (name: string) => void;
    removePlayer: (id: string) => void;
    assignRole: (playerId: string, roleId: RoleId) => void;
    recordAction: (action: NightAction) => void;
    updatePlayerStatus: (playerId: string, updates: Partial<Player>) => void;
    setPhase: (phase: GameSession['currentPhase']) => void;
    nextRound: () => void;
    resetGame: () => void;
}

export const useGameStore = create<GameState>((set) => ({
    id: Math.random().toString(36).substr(2, 9),
    players: [],
    currentPhase: 'SETUP',
    currentRound: 1,
    history: [],
    winner: null,
    startTime: new Date().toISOString(),

    addPlayer: (name) => set((state) => ({
        players: [
            ...state.players,
            {
                id: Math.random().toString(36).substr(2, 9),
                name,
                roleId: 'VILLAGER',
                isAlive: true,
                isMuted: false,
                isLinked: false,
                isProtected: false,
                isMayor: false,
            },
        ],
    })),

    removePlayer: (id) => set((state) => ({
        players: state.players.filter((p) => p.id !== id),
    })),

    assignRole: (playerId, roleId) => set((state) => ({
        players: state.players.map((p) =>
            p.id === playerId ? { ...p, roleId } : p
        ),
    })),

    recordAction: (action: NightAction) => set((state) => ({
        history: [...state.history, action]
    })),

    updatePlayerStatus: (playerId: string, updates: Partial<Player>) => set((state) => ({
        players: state.players.map((p) =>
            p.id === playerId ? { ...p, ...updates } : p
        )
    })),

    setPhase: (phase) => set({ currentPhase: phase }),

    nextRound: () => set((state) => ({ currentRound: state.currentRound + 1 })),

    resetGame: () => set({
        players: [],
        currentPhase: 'SETUP',
        currentRound: 1,
        history: [],
        winner: null,
        startTime: new Date().toISOString(),
    }),
}));
