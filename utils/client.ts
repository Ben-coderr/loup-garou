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

    // 1. High priority targets (Gateway IPs)
    ipsToTry.push('192.168.43.1'); // Standard Android Hotspot
    ipsToTry.push('192.168.49.1'); // Android WiFi Direct
    ipsToTry.push('172.20.10.1');  // iOS Hotspot
    ipsToTry.push('192.168.1.1');
    ipsToTry.push('192.168.0.1');

    // 2. Discover our own subnet
    try {
        const myIp = await Network.getIpAddressAsync();
        if (myIp && myIp.includes('.')) {
            const parts = myIp.split('.');
            const prefix = `${parts[0]}.${parts[1]}.${parts[2]}`;
            // Add gateway and then whole subnet
            ipsToTry.push(`${prefix}.1`);
            for (let i = 2; i <= 254; i++) {
                ipsToTry.push(`${prefix}.${i}`);
            }
        }
    } catch (e) {
        console.warn('Discovery: Failed to get own IP, falling back to all common subnets');
    }

    // 3. Fallback common subnets if discovery is restricted
    ['192.168.43', '192.168.1', '192.168.0', '10.0.2'].forEach(pre => {
        for (let i = 1; i <= 20; i++) { // try first 20 IPs of each common subnet as fallback
            ipsToTry.push(`${pre}.${i}`);
        }
    });

    const uniqueIps = Array.from(new Set(ipsToTry));

    return new Promise(async (resolve, reject) => {
        messageHandler = onMessage;
        disconnectHandler = onDisconnect;

        const batchSize = 25; // Smaller batch size to avoid OS/Router throttling
        let foundSocket: any = null;
        let totalTried = 0;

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
                        totalTried++;
                        checkDone();
                    };

                    // Guard against fast rejection or errors
                    timeoutId = setTimeout(() => {
                        if (!batchResolved) {
                            try { socket?.destroy(); } catch {}
                            markDone();
                        }
                    }, 2500); // Increased connection timeout

                    try {
                        socket = TcpSocket.createConnection({ host: ip, port: SERVER_PORT }, () => {
                            if (batchResolved) {
                                try { socket.destroy(); } catch {}
                                return;
                            }

                            // connected! now ping
                            const pingMsg = { type: 'PING', payload: { code } };
                            try {
                                socket.write(JSON.stringify(pingMsg) + '\n');
                            } catch (e) {
                                try { socket.destroy(); } catch {}
                                markDone();
                                return;
                            }
                            
                            // Give it time to respond
                            clearTimeout(timeoutId);
                            timeoutId = setTimeout(() => {
                                if (!batchResolved) {
                                    try { socket.destroy(); } catch {}
                                    markDone();
                                }
                            }, 1500); // 1.5s for PONG
                        });

                        let buffer = '';
                        socket.on('data', (data: any) => {
                            buffer += data.toString();
                            const lines = buffer.split('\n');
                            buffer = lines.pop() || '';

                            lines.forEach((line: string) => {
                                if (!line.trim() || batchResolved) return;
                                try {
                                    const msg = JSON.parse(line);
                                    if (msg.type === 'PONG') {
                                        if (msg.payload?.match) {
                                            if (!batchResolved) {
                                                batchResolved = true;
                                                clearTimeout(timeoutId);
                                                resBatch(socket);
                                            }
                                        } else {
                                            try { socket.destroy(); } catch {}
                                            markDone();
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
                    } catch (e) {
                        markDone();
                    }
                });
            });

            if (result) {
                foundSocket = result;
                break;
            }
        }

        if (!foundSocket) {
            reject(new Error("Impossible de trouver le salon. Vérifiez le code ou connectez-vous au même Hotspot."));
            return;
        }

        clientSocket = foundSocket;

        // Clean up winning socket listeners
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
            console.warn('Winning socket error:', err);
            disconnectHandler?.();
        });

        clientSocket.on('close', () => {
            disconnectHandler?.();
        });

        // Send JOIN immediately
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
