/**
 * Loup Garou — Local Multiplayer TCP Client
 * Runs on player devices. Connects to the leader's server over LAN/hotspot.
 * 
 * Protocol: newline-delimited JSON messages (same as server.ts).
 */

import TcpSocket from 'react-native-tcp-socket';
import * as Network from 'expo-network';
import { NetworkMessage, ServerMessageType } from './server';

// ── Client State ──
let clientSocket: any = null;
let messageHandler: ((msg: NetworkMessage) => void) | null = null;
let disconnectHandler: (() => void) | null = null;

const SERVER_PORT = 8888;

// ── Public API ──

/**
 * Decode a room code back to an IP address. (Legacy, still used if code contains '.')
 */
export function roomCodeToIp(code: string): string {
    return code;
}

/**
 * Connect to the leader's server.
 * Scans the local subnet for the server hosting the matching 4-digit Room Code.
 */
export async function connectToServer(
    code: string,
    playerName: string,
    onMessage: (msg: NetworkMessage) => void,
    onDisconnect: () => void
): Promise<void> {
    const ipsToTry: string[] = [];

    if (code.includes('.')) {
        ipsToTry.push(code);
    } else {
        // High priority targets (Gateway IPs)
        ipsToTry.push('192.168.43.1');
        ipsToTry.push('192.168.49.1');
        ipsToTry.push('172.20.10.1');

        try {
            const myIp = await Network.getIpAddressAsync();
            if (myIp && myIp.includes('.')) {
                const parts = myIp.split('.');
                const prefix = `${parts[0]}.${parts[1]}.${parts[2]}`;
                ipsToTry.push(`${prefix}.1`); // prioritize own gateway
                // Add remainder of subnet
                for (let i = 2; i <= 254; i++) {
                    ipsToTry.push(`${prefix}.${i}`);
                }
            }
        } catch (e) {}
    }

    const uniqueIps = Array.from(new Set(ipsToTry));

    return new Promise(async (resolve, reject) => {
        messageHandler = onMessage;
        disconnectHandler = onDisconnect;

        const batchSize = 40;
        let foundSocket: any = null;

        for (let i = 0; i < uniqueIps.length; i += batchSize) {
            const batch = uniqueIps.slice(i, i + batchSize);
            
            const result = await new Promise((resBatch) => {
                let pending = batch.length;
                let batchResolved = false;

                const checkDone = () => {
                    if (!batchResolved && pending === 0) {
                        batchResolved = true;
                        resBatch(null);
                    }
                };

                batch.forEach(ip => {
                    let isDone = false;
                    let timeoutId: any;
                    let socket: any;

                    const markDone = () => {
                        if (isDone) return;
                        isDone = true;
                        clearTimeout(timeoutId);
                        pending--;
                        checkDone();
                    };

                    timeoutId = setTimeout(() => {
                        if (!batchResolved) {
                            try { socket?.destroy(); } catch {}
                            markDone();
                        }
                    }, 1200);

                    socket = TcpSocket.createConnection({ host: ip, port: SERVER_PORT }, () => {
                        if (batchResolved) {
                            try { socket.destroy(); } catch {}
                            return;
                        }

                        // connected, now ping
                        const pingMsg: NetworkMessage = { type: 'PING', payload: { code } };
                        try {
                            socket.write(JSON.stringify(pingMsg) + '\n');
                        } catch {}
                        
                        clearTimeout(timeoutId);
                        timeoutId = setTimeout(() => {
                            if (!batchResolved) {
                                try { socket.destroy(); } catch {}
                                markDone();
                            }
                        }, 1000);
                    });

                    let buffer = '';
                    socket.on('data', (data: any) => {
                        buffer += data.toString();
                        const lines = buffer.split('\n');
                        buffer = lines.pop() || '';

                        lines.forEach((line: string) => {
                            if (!line.trim()) return;
                            try {
                                const msg: NetworkMessage = JSON.parse(line);
                                if (msg.type === 'PONG') {
                                    if (msg.payload?.match) {
                                        // FOUND IT!
                                        if (!batchResolved) {
                                            batchResolved = true;
                                            clearTimeout(timeoutId);
                                            resBatch(socket);
                                        }
                                    } else {
                                        // Wrong room
                                        if (!batchResolved) {
                                            try { socket.destroy(); } catch {}
                                            markDone();
                                        }
                                    }
                                }
                            } catch (e) {}
                        });
                    });

                    socket.on('error', () => {
                        if (!batchResolved) {
                            try { socket.destroy(); } catch {}
                            markDone();
                        }
                    });
                });
            });

            if (result) {
                foundSocket = result;
                break;
            }
        }

        if (!foundSocket) {
            reject(new Error("Impossible de trouver le salon. Vérifiez le code ou le WiFi/Hotspot."));
            return;
        }

        clientSocket = foundSocket;

        // Set up infinite listeners for the winning socket
        let buffer = '';
        clientSocket.removeAllListeners();

        clientSocket.on('data', (data: any) => {
            buffer += data.toString();
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            lines.forEach((line: string) => {
                if (!line.trim()) return;
                try {
                    const msg: NetworkMessage = JSON.parse(line);
                    if (msg.type !== 'PONG') {
                        messageHandler?.(msg);
                    }
                } catch (e) {}
            });
        });

        clientSocket.on('error', (err: any) => {
            console.warn('Connected socket error:', err);
            disconnectHandler?.();
        });

        clientSocket.on('close', () => {
            disconnectHandler?.();
        });

        // Send JOIN
        const joinMsg: NetworkMessage = {
            type: 'JOIN',
            payload: { name: playerName },
        };
        clientSocket.write(JSON.stringify(joinMsg) + '\n');
        resolve();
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
