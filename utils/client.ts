/**
 * Loup Garou — Local Multiplayer TCP Client
 * Runs on player devices. Connects to the leader's server over LAN/hotspot.
 * 
 * Protocol: newline-delimited JSON messages (same as server.ts).
 */

import TcpSocket from 'react-native-tcp-socket';
import { NetworkMessage, ServerMessageType } from './server';

// ── Client State ──
let clientSocket: any = null;
let messageHandler: ((msg: NetworkMessage) => void) | null = null;
let disconnectHandler: (() => void) | null = null;

const SERVER_PORT = 8888;

// ── Public API ──

/**
 * Decode a room code back to an IP address.
 * Room code = last 2 octets encoded as 4 digits.
 * Since we don't know the first 2 octets, the player
 * must be on the same subnet (hotspot usually 192.168.x.y).
 * We'll try common prefixes: 192.168.
 */
export function roomCodeToIp(code: string): string {
    if (code.includes('.')) {
        // User typed a full IP address
        return code;
    }
    const padded = code.padStart(4, '0');
    const thirdOctet = parseInt(padded.substring(0, 2), 10);
    const fourthOctet = parseInt(padded.substring(2, 4), 10);
    return `192.168.${thirdOctet}.${fourthOctet}`;
}

/**
 * Connect to the leader's server.
 */
export function connectToServer(
    hostIp: string,
    playerName: string,
    onMessage: (msg: NetworkMessage) => void,
    onDisconnect: () => void
): Promise<void> {
    return new Promise((resolve, reject) => {
        try {
            messageHandler = onMessage;
            disconnectHandler = onDisconnect;

            clientSocket = TcpSocket.createConnection(
                { host: hostIp, port: SERVER_PORT },
                () => {
                    // Connected! Send join message
                    const joinMsg: NetworkMessage = {
                        type: 'JOIN',
                        payload: { name: playerName },
                    };
                    clientSocket.write(JSON.stringify(joinMsg) + '\n');
                    resolve();
                }
            );

            let buffer = '';

            clientSocket.on('data', (data: any) => {
                buffer += data.toString();
                const lines = buffer.split('\n');
                buffer = lines.pop() || '';

                lines.forEach((line: string) => {
                    if (!line.trim()) return;
                    try {
                        const msg: NetworkMessage = JSON.parse(line);
                        messageHandler?.(msg);
                    } catch (e) {
                        console.warn('Bad message from server:', line);
                    }
                });
            });

            clientSocket.on('error', (err: any) => {
                console.warn('Client socket error:', err);
                reject(err);
            });

            clientSocket.on('close', () => {
                disconnectHandler?.();
            });
        } catch (e) {
            reject(e);
        }
    });
}

/** Leave the room gracefully. */
export function leaveRoom() {
    if (clientSocket) {
        try {
            const msg: NetworkMessage = { type: 'LEAVE', payload: {} };
            clientSocket.write(JSON.stringify(msg) + '\n');
        } catch {}
        try { clientSocket.destroy(); } catch {}
        clientSocket = null;
    }
    messageHandler = null;
    disconnectHandler = null;
}

/** Check if currently connected. */
export function isConnected(): boolean {
    return clientSocket !== null;
}
