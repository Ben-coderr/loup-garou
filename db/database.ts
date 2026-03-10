import * as SQLite from 'expo-sqlite';
import { Session, SessionPlayer, Faction } from '../types';

let db: SQLite.SQLiteDatabase | null = null;

export async function initDB(): Promise<void> {
    db = await SQLite.openDatabaseAsync('loupgarou.db');

    await db.execAsync(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      date TEXT NOT NULL,
      player_count INTEGER NOT NULL,
      round_count INTEGER NOT NULL,
      duration INTEGER NOT NULL,
      winner TEXT NOT NULL
    );
  `);

    await db.execAsync(`
    CREATE TABLE IF NOT EXISTS session_players (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      name TEXT NOT NULL,
      role_id TEXT NOT NULL,
      survived INTEGER NOT NULL DEFAULT 0,
      was_mayor INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (session_id) REFERENCES sessions(id)
    );
  `);
}

export async function saveSession(session: Session): Promise<void> {
    if (!db) await initDB();

    await db!.runAsync(
        `INSERT INTO sessions (id, date, player_count, round_count, duration, winner)
     VALUES (?, ?, ?, ?, ?, ?)`,
        [session.id, session.date, session.playerCount, session.roundCount, session.duration, session.winner]
    );

    for (const sp of session.players) {
        await db!.runAsync(
            `INSERT INTO session_players (session_id, name, role_id, survived, was_mayor)
       VALUES (?, ?, ?, ?, ?)`,
            [session.id, sp.name, sp.roleId, sp.survived ? 1 : 0, sp.wasMayor ? 1 : 0]
        );
    }
}

export async function getSessions(): Promise<Session[]> {
    if (!db) await initDB();

    const rows = await db!.getAllAsync<{
        id: string;
        date: string;
        player_count: number;
        round_count: number;
        duration: number;
        winner: string;
    }>('SELECT * FROM sessions ORDER BY date DESC');

    const sessions: Session[] = [];

    for (const row of rows) {
        const playerRows = await db!.getAllAsync<{
            name: string;
            role_id: string;
            survived: number;
            was_mayor: number;
        }>('SELECT * FROM session_players WHERE session_id = ?', [row.id]);

        sessions.push({
            id: row.id,
            date: row.date,
            playerCount: row.player_count,
            roundCount: row.round_count,
            duration: row.duration,
            winner: row.winner as Faction,
            players: playerRows.map(p => ({
                name: p.name,
                roleId: p.role_id,
                survived: p.survived === 1,
                wasMayor: p.was_mayor === 1,
            })),
        });
    }

    return sessions;
}

export async function deleteSession(id: string): Promise<void> {
    if (!db) await initDB();
    await db!.runAsync('DELETE FROM session_players WHERE session_id = ?', [id]);
    await db!.runAsync('DELETE FROM sessions WHERE id = ?', [id]);
}
