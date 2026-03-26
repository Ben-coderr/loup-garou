import { Player, Difficulty, Faction } from '../types';
import { ROLES, ROLE_MAP, SELECTABLE_ROLES } from '../data/roles';

// ──────────────────────────────────────
// Auto-Balance: suggest role composition
// ──────────────────────────────────────

interface RoleAllocation {
    roleId: string;
    count: number;
}

export function autoBalance(playerCount: number, difficulty: Difficulty): RoleAllocation[] {
    const result: RoleAllocation[] = [];
    const wwCount = Math.max(1, Math.floor(playerCount / 4));
    result.push({ roleId: 'werewolf', count: wwCount });
    result.push({ roleId: 'seer', count: 1 });
    let assigned = wwCount + 1;

    if (difficulty === 'beginner') {
        if (playerCount >= 8 && assigned < playerCount) { result.push({ roleId: 'witch', count: 1 }); assigned++; }
        if (playerCount >= 10 && assigned < playerCount) { result.push({ roleId: 'hunter', count: 1 }); assigned++; }
    } else if (difficulty === 'standard') {
        const standardRoles = ['witch', 'hunter', 'cupid', 'salvateur', 'little_girl'];
        for (const roleId of standardRoles) {
            if (assigned >= playerCount) break;
            result.push({ roleId, count: 1 });
            assigned++;
        }
    } else if (difficulty === 'chaos') {
        const uniqueRoles = SELECTABLE_ROLES.filter(r => r.id !== 'villager' && r.id !== 'werewolf');
        for (const role of uniqueRoles) {
            if (assigned >= playerCount) break;
            result.push({ roleId: role.id, count: 1 });
            assigned++;
        }
    } else {
        const expertRoles = ['witch', 'hunter', 'cupid', 'salvateur', 'little_girl', 'fox', 'ancien', 'voleur', 'wild_child', 'corbeau', 'joueur_de_flute'];
        for (const roleId of expertRoles) {
            if (assigned >= playerCount) break;
            result.push({ roleId, count: 1 });
            assigned++;
        }
    }

    if (assigned < playerCount) {
        // First fill required werewolves if they are missing (for chaos)
        const currentWW = result.find(r => r.roleId === 'werewolf')?.count || 0;
        const targetWW = Math.max(1, Math.floor(playerCount / 4));
        if (currentWW < targetWW) {
            const needed = targetWW - currentWW;
            const extra = Math.min(needed, playerCount - assigned);
            if (currentWW === 0) {
                result.push({ roleId: 'werewolf', count: extra });
            } else {
                const wwIdx = result.findIndex(r => r.roleId === 'werewolf');
                result[wwIdx].count += extra;
            }
            assigned += extra;
        }

        if (assigned < playerCount) {
            result.push({ roleId: 'villager', count: playerCount - assigned });
        }
    }
    return result;
}

// ──────────────────────────────────────
// Shuffle & Assign Roles
// ──────────────────────────────────────

export function shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

export function assignRolesToPlayers(
    players: Player[],
    roleAllocations: RoleAllocation[]
): Record<string, string> {
    const rolePool: string[] = [];
    for (const alloc of roleAllocations) {
        for (let i = 0; i < alloc.count; i++) rolePool.push(alloc.roleId);
    }
    const shuffledRoles = shuffleArray(rolePool);
    const assignments: Record<string, string> = {};
    players.forEach((player, index) => {
        if (index < shuffledRoles.length) assignments[player.id] = shuffledRoles[index];
    });
    return assignments;
}

// ──────────────────────────────────────
// Night Wake Order (v3.0)
// ──────────────────────────────────────

export function generateNightOrder(
    roleIds: string[],
    round: number,
    grandMechantLoupEnabled: boolean = true
): string[] {
    const uniqueRoles = [...new Set(roleIds)];
    const nightRoles = uniqueRoles
        .map(id => ROLE_MAP[id])
        .filter(r => r && r.nightOrder > 0)
        .filter(r => {
            // Night-1-only roles
            if (round > 1 && (
                r.id === 'cupid' || r.id === 'wild_child' || r.id === 'wolfhound' || 
                r.id === 'thief' || r.id === 'voleur' ||
                r.id === 'two_sisters' || r.id === 'three_brothers' || r.id === 'loup_bleu'
            )) {
                return false;
            }
            // White Werewolf only acts on even rounds
            if ((r.id === 'white_werewolf' || r.id === 'loup_blanc') && round % 2 !== 0) {
                return false;
            }
            // Grand Méchant Loup auto-disabled
            if (r.id === 'grand_mechant_loup' && !grandMechantLoupEnabled) {
                return false;
            }
            return true;
        })
        .sort((a, b) => a.nightOrder - b.nightOrder);

    return nightRoles.map(r => r.id);
}

// ──────────────────────────────────────
// Faction Counts (v3.0 — infected players count as werewolf)
// ──────────────────────────────────────

export function calculateFactionCounts(
    players: Player[],
    assignments: Record<string, string>
): { werewolves: number; villagers: number; solo: number; total: number } {
    let werewolves = 0;
    let villagers = 0;
    let solo = 0;

    for (const player of players) {
        if (!player.isAlive) continue;
        // v3.0: infected players count as werewolves regardless of their card
        if (player.isInfected) { werewolves++; continue; }
        const roleId = assignments[player.id];
        const role = roleId ? ROLE_MAP[roleId] : undefined;
        if (!role) continue;
        if (role.faction === 'werewolf') werewolves++;
        else if (role.faction === 'solo') solo++;
        else villagers++;
    }

    return { werewolves, villagers, solo, total: werewolves + villagers + solo };
}

// ──────────────────────────────────────
// Victory Check (v3.0)
// ──────────────────────────────────────

export interface VictoryResult {
    faction: Faction;
    roleId?: string; // set for solo victories
}

export function checkVictory(
    players: Player[],
    assignments: Record<string, string>,
    charmedPlayers: string[] = []
): VictoryResult | null {
    const alivePlayers = players.filter(p => p.isAlive);
    const counts = calculateFactionCounts(alivePlayers, assignments);

    // ─── Joueur de Flûte / Pied Piper solo win ───
    // All alive players are charmed
    if (alivePlayers.length > 0 && alivePlayers.every(p => charmedPlayers.includes(p.id))) {
        return { faction: 'solo', roleId: 'joueur_de_flute' };
    }

    // ─── Loup Blanc / White Werewolf solo win ───
    // Only one player left alive and they are the White Werewolf
    if (alivePlayers.length === 1) {
        const last = alivePlayers[0];
        const lastRoleId = assignments[last.id];
        if (lastRoleId === 'white_werewolf' || lastRoleId === 'loup_blanc') {
            return { faction: 'solo', roleId: lastRoleId };
        }
    }

    // ─── Werewolves win ───
    if (counts.werewolves >= counts.villagers + counts.solo && counts.werewolves > 0) {
        return { faction: 'werewolf' };
    }

    // ─── Villagers win ───
    if (counts.werewolves === 0 && alivePlayers.length > 0) {
        return { faction: 'villager' };
    }

    return null;
}

// ──────────────────────────────────────
// Unique ID Generator
// ──────────────────────────────────────

export function generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
}
