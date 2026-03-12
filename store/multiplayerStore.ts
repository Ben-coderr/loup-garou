/**
 * Loup Garou — Multiplayer Store
 * Manages all multiplayer state for both host (leader) and client (player).
 */

import { create } from 'zustand';

export interface MultiplayerPlayer {
    id: string;
    name: string;
}

export interface RoleAssignment {
    roleId: string;
    roleName: string;
    faction: string;
    description: string;
}

interface MultiplayerState {
    // ── Common ──
    isHost: boolean;
    isConnected: boolean;
    roomCode: string;
    hostIp: string;
    gamePhase: 'idle' | 'lobby' | 'playing' | 'ended';

    // ── Host ──
    connectedPlayers: MultiplayerPlayer[];

    // ── Client ──
    myName: string;
    myRole: RoleAssignment | null;
    wasKicked: boolean;

    // ── Actions ──
    setHostMode: (roomCode: string, ip: string) => void;
    setClientMode: () => void;
    setConnected: (connected: boolean) => void;
    setRoomCode: (code: string) => void;
    setHostIp: (ip: string) => void;
    setMyName: (name: string) => void;
    updatePlayerList: (players: MultiplayerPlayer[]) => void;
    setMyRole: (role: RoleAssignment) => void;
    setGamePhase: (phase: 'idle' | 'lobby' | 'playing' | 'ended') => void;
    setWasKicked: (kicked: boolean) => void;
    reset: () => void;
}

const initialState = {
    isHost: false,
    isConnected: false,
    roomCode: '',
    hostIp: '',
    gamePhase: 'idle' as const,
    connectedPlayers: [],
    myName: '',
    myRole: null,
    wasKicked: false,
};

export const useMultiplayerStore = create<MultiplayerState>((set) => ({
    ...initialState,

    setHostMode: (roomCode, ip) => set({
        isHost: true,
        isConnected: true,
        roomCode,
        hostIp: ip,
        gamePhase: 'lobby',
        connectedPlayers: [],
    }),

    setClientMode: () => set({
        isHost: false,
        gamePhase: 'lobby',
    }),

    setConnected: (connected) => set({ isConnected: connected }),
    setRoomCode: (code) => set({ roomCode: code }),
    setHostIp: (ip) => set({ hostIp: ip }),
    setMyName: (name) => set({ myName: name }),

    updatePlayerList: (players) => set({ connectedPlayers: players }),

    setMyRole: (role) => set({ myRole: role, gamePhase: 'playing' }),

    setGamePhase: (phase) => set({ gamePhase: phase }),

    setWasKicked: (kicked) => set({ wasKicked: kicked }),

    reset: () => set(initialState),
}));
