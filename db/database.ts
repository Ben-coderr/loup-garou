import * as SQLite from 'expo-sqlite';
import { Session, SessionPlayer, Faction } from '../types';

let db: SQLite.SQLiteDatabase | null = null;

// ──────────────────────────────────────
// DB Version tracking for migrations
// ──────────────────────────────────────
const DB_VERSION = 2; // v3.0 schema = version 2

let initPromise: Promise<void> | null = null;

export async function initDB(): Promise<void> {
    if (initPromise) return initPromise;

    initPromise = (async () => {
        const _db = await SQLite.openDatabaseAsync('loupgarou.db');

        // Create version table
        await _db.execAsync(`
        CREATE TABLE IF NOT EXISTS db_meta (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        );
      `);

        const versionRow = await _db.getFirstAsync<{ value: string }>(
            'SELECT value FROM db_meta WHERE key = ?', ['version']
        );
        const currentVersion = versionRow ? parseInt(versionRow.value, 10) : 0;

        // ─── Base schema (v1) ───
        await _db.execAsync(`
        CREATE TABLE IF NOT EXISTS sessions (
          id TEXT PRIMARY KEY,
          date TEXT NOT NULL,
          player_count INTEGER NOT NULL,
          round_count INTEGER NOT NULL,
          duration INTEGER NOT NULL,
          winner TEXT NOT NULL,
          game_mode TEXT NOT NULL DEFAULT 'physical'
        );
      `);

        await _db.execAsync(`
        CREATE TABLE IF NOT EXISTS session_players (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          session_id TEXT NOT NULL,
          name TEXT NOT NULL,
          role_id TEXT NOT NULL,
          survived INTEGER NOT NULL DEFAULT 0,
          was_mayor INTEGER NOT NULL DEFAULT 0,
          was_infected INTEGER NOT NULL DEFAULT 0,
          was_charmed INTEGER NOT NULL DEFAULT 0,
          FOREIGN KEY (session_id) REFERENCES sessions(id)
        );
      `);

        // ─── v2 migrations (additive only) ───
        if (currentVersion < 2) {
            // Add columns if missing (ALTER TABLE on existing DBs from v1)
            try { await _db.execAsync(`ALTER TABLE sessions ADD COLUMN game_mode TEXT NOT NULL DEFAULT 'physical'`); } catch (_) { /* already exists */ }
            try { await _db.execAsync(`ALTER TABLE session_players ADD COLUMN was_infected INTEGER NOT NULL DEFAULT 0`); } catch (_) { /* already exists */ }
            try { await _db.execAsync(`ALTER TABLE session_players ADD COLUMN was_charmed INTEGER NOT NULL DEFAULT 0`); } catch (_) { /* already exists */ }

            await _db.runAsync(
                `INSERT OR REPLACE INTO db_meta (key, value) VALUES (?, ?)`,
                ['version', String(DB_VERSION)]
            );
        }

        db = _db;
    })();

    return initPromise;
}

export async function saveSession(session: Session): Promise<void> {
    if (!db) await initDB();

    await db!.runAsync(
        `INSERT INTO sessions (id, date, player_count, round_count, duration, winner, game_mode)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [session.id, session.date, session.playerCount, session.roundCount, session.duration, session.winner, session.gameMode ?? 'physical']
    );

    for (const sp of session.players) {
        await db!.runAsync(
            `INSERT INTO session_players (session_id, name, role_id, survived, was_mayor, was_infected, was_charmed)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                session.id, sp.name, sp.roleId,
                sp.survived ? 1 : 0,
                sp.wasMayor ? 1 : 0,
                sp.wasInfected ? 1 : 0,
                sp.wasCharmed ? 1 : 0,
            ]
        );
    }
}

export async function getSessions(): Promise<Session[]> {
    if (!db) await initDB();

    const rows = await db!.getAllAsync<{
        id: string; date: string; player_count: number;
        round_count: number; duration: number; winner: string; game_mode: string;
    }>('SELECT * FROM sessions ORDER BY date DESC');

    const sessions: Session[] = [];

    for (const row of rows) {
        const playerRows = await db!.getAllAsync<{
            name: string; role_id: string; survived: number;
            was_mayor: number; was_infected: number; was_charmed: number;
        }>('SELECT * FROM session_players WHERE session_id = ?', [row.id]);

        sessions.push({
            id: row.id,
            date: row.date,
            playerCount: row.player_count,
            roundCount: row.round_count,
            duration: row.duration,
            winner: row.winner as Faction,
            gameMode: (row.game_mode ?? 'physical') as 'physical' | 'digital',
            players: playerRows.map(p => ({
                name: p.name,
                roleId: p.role_id,
                survived: p.survived === 1,
                wasMayor: p.was_mayor === 1,
                wasInfected: p.was_infected === 1,
                wasCharmed: p.was_charmed === 1,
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
