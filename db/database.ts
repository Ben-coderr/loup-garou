import * as SQLite from 'expo-sqlite';
import { Player, Faction } from '../types';

let db: SQLite.SQLiteDatabase | null = null;

export async function initDB(): Promise<void> {
    db = await SQLite.openDatabaseAsync('loupgarou_v2.db');

    await db.execAsync(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      start_time TEXT NOT NULL,
      winner TEXT,
      round_count INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS session_players (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      name TEXT NOT NULL,
      role_id TEXT NOT NULL,
      is_alive INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY (session_id) REFERENCES sessions(id)
    );

    CREATE TABLE IF NOT EXISTS session_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      actor_id TEXT NOT NULL,
      target_id TEXT NOT NULL,
      action_type TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      FOREIGN KEY (session_id) REFERENCES sessions(id)
    );
  `);
}

export async function saveGameSession(
    sessionId: string,
    players: Player[],
    roundCount: number,
    winner: Faction | null
): Promise<void> {
    if (!db) await initDB();

    await db!.runAsync(
        'INSERT OR REPLACE INTO sessions (id, start_time, winner, round_count) VALUES (?, ?, ?, ?)',
        [sessionId, new Date().toISOString(), winner, roundCount]
    );

    for (const p of players) {
        await db!.runAsync(
            'INSERT INTO session_players (session_id, name, role_id, is_alive) VALUES (?, ?, ?, ?)',
            [sessionId, p.name, p.roleId, p.isAlive ? 1 : 0]
        );
    }
}
