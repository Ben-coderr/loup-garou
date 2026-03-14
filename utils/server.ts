/**
 * Loup Garou — Local Multiplayer TCP Server
 * Runs on the leader's device. Players connect over LAN/hotspot.
 * 
 * Protocol: newline-delimited JSON messages.
 * Each message has { type, payload } structure.
 */

import TcpSocket from 'react-native-tcp-socket';
import * as Network from 'expo-network';

// ── Message Types ──
export type ServerMessageType =
    | 'PLAYER_LIST'      // broadcast updated player list
    | 'GAME_STARTING'    // game is starting
    | 'ROLE_ASSIGNED'    // individual role assignment
    | 'PLAYER_KICKED'    // player was kicked
    | 'ROOM_CLOSED'      // leader closed room
    | 'PONG';            // response to a discovery ping

export type ClientMessageType =
    | 'JOIN'             // player wants to join
    | 'LEAVE'            // player leaves
    | 'PING';            // player checking if this IP is the host

export interface NetworkMessage {
    type: ServerMessageType | ClientMessageType;
    payload: any;
}

export interface ConnectedPlayer {
    id: string;
    name: string;
    socket: any; // TcpSocket reference
}

// ── Server State ──
let server: any = null;
let connectedPlayers: ConnectedPlayer[] = [];
let onPlayerListChange: ((players: { id: string; name: string }[]) => void) | null = null;
let activeRoomCode: string | null = null;

const SERVER_PORT = 8888;

// ── Helpers ──
function generatePlayerId(): string {
    return 'mp_' + Math.random().toString(36).substring(2, 9);
}

function broadcastToAll(message: NetworkMessage) {
    const raw = JSON.stringify(message) + '\n';
    connectedPlayers.forEach(p => {
        try {
            p.socket.write(raw);
        } catch (e) {
            console.warn(`Failed to send to ${p.name}:`, e);
        }
    });
}

function sendToPlayer(player: ConnectedPlayer, message: NetworkMessage) {
    try {
        const raw = JSON.stringify(message) + '\n';
        player.socket.write(raw);
    } catch (e) {
        console.warn(`Failed to send to ${player.name}:`, e);
    }
}

function notifyPlayerListChange() {
    const list = connectedPlayers.map(p => ({ id: p.id, name: p.name }));
    broadcastToAll({ type: 'PLAYER_LIST', payload: list });
    onPlayerListChange?.(list);
}

// ── Public API ──

/** Get the device's local IP address. */
export async function getLocalIp(): Promise<string> {
    try {
        const ip = await Network.getIpAddressAsync();
        return ip;
    } catch {
        return '0.0.0.0';
    }
}

/** Generate a random 4-digit room code. */
export function generateRoomCode(): string {
    return Math.floor(1000 + Math.random() * 9000).toString();
}

/** Start the TCP server on the leader's device. */
export function startServer(
    onPlayersChanged: (players: { id: string; name: string }[]) => void
): Promise<{ ip: string; port: number; roomCode: string }> {
    return new Promise(async (resolve, reject) => {
        try {
            connectedPlayers = [];
            onPlayerListChange = onPlayersChanged;

            const ip = await getLocalIp();
            activeRoomCode = generateRoomCode();

            server = TcpSocket.createServer((socket: any) => {
                let buffer = '';
                const playerId = generatePlayerId();

                socket.on('data', (data: any) => {
                    buffer += data.toString();
                    const lines = buffer.split('\n');
                    buffer = lines.pop() || '';

                    lines.forEach(line => {
                        if (!line.trim()) return;
                        try {
                            const msg: NetworkMessage = JSON.parse(line);
                            handleClientMessage(playerId, socket, msg);
                        } catch (e) {
                            console.warn('Bad message from client:', line);
                        }
                    });
                });

                socket.on('error', (err: any) => {
                    console.warn('Client socket error:', err);
                    removePlayer(playerId);
                });

                socket.on('close', () => {
                    removePlayer(playerId);
                });
            });

            server.listen({ port: SERVER_PORT, host: '0.0.0.0' }, () => {
                resolve({ ip, port: SERVER_PORT, roomCode: activeRoomCode! });
            });

            server.on('error', (err: any) => {
                console.error('Server error:', err);
                reject(err);
            });
        } catch (e) {
            reject(e);
        }
    });
}

function handleClientMessage(playerId: string, socket: any, msg: NetworkMessage) {
    switch (msg.type) {
        case 'PING': {
            const requestedCode = msg.payload?.code;
            const match = requestedCode === activeRoomCode;
            try {
                const response: NetworkMessage = { type: 'PONG', payload: { match } };
                socket.write(JSON.stringify(response) + '\n');
                if (!match) {
                    // Close the socket if they were looking for a different room
                    setTimeout(() => { try { socket.destroy(); } catch {} }, 500);
                }
            } catch (e) {}
            break;
        }
        case 'JOIN': {
            const name = msg.payload?.name || 'Player';
            // Check if already connected
            const existing = connectedPlayers.find(p => p.id === playerId);
            if (!existing) {
                connectedPlayers.push({ id: playerId, name, socket });
                notifyPlayerListChange();
            }
            break;
        }
        case 'LEAVE': {
            removePlayer(playerId);
            break;
        }
    }
}

function removePlayer(playerId: string) {
    const idx = connectedPlayers.findIndex(p => p.id === playerId);
    if (idx !== -1) {
        connectedPlayers.splice(idx, 1);
        notifyPlayerListChange();
    }
}

/** Kick a player by their multiplayer ID. */
export function kickPlayer(playerId: string) {
    const player = connectedPlayers.find(p => p.id === playerId);
    if (player) {
        sendToPlayer(player, { type: 'PLAYER_KICKED', payload: {} });
        try { player.socket.destroy(); } catch {}
        removePlayer(playerId);
    }
}

/** Send role assignments to all connected players. */
export function broadcastRoles(assignments: Record<string, { roleId: string; roleName: string; faction: string; description: string }>) {
    connectedPlayers.forEach(player => {
        const assignment = assignments[player.id];
        if (assignment) {
            sendToPlayer(player, {
                type: 'ROLE_ASSIGNED',
                payload: assignment,
            });
        }
    });

    broadcastToAll({ type: 'GAME_STARTING', payload: {} });
}

/** Stop the server and disconnect all clients. */
export function stopServer() {
    broadcastToAll({ type: 'ROOM_CLOSED', payload: {} });
    connectedPlayers.forEach(p => {
        try { p.socket.destroy(); } catch {}
    });
    connectedPlayers = [];
    onPlayerListChange = null;

    if (server) {
        try { server.close(); } catch {}
        server = null;
    }
    activeRoomCode = null;
}

/** Get current connected players. */
export function getConnectedPlayers(): { id: string; name: string }[] {
    return connectedPlayers.map(p => ({ id: p.id, name: p.name }));
}
