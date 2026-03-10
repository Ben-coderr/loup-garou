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

    // Werewolf count based on player count
    const wwCount = Math.max(1, Math.floor(playerCount / 4));

    // Always include werewolves
    result.push({ roleId: 'werewolf', count: wwCount });

    // Always include seer
    result.push({ roleId: 'seer', count: 1 });

    let assigned = wwCount + 1;

    if (difficulty === 'beginner') {
        // Simple roles only
        if (playerCount >= 8 && assigned < playerCount) {
            result.push({ roleId: 'witch', count: 1 });
            assigned++;
        }
        if (playerCount >= 10 && assigned < playerCount) {
            result.push({ roleId: 'hunter', count: 1 });
            assigned++;
        }
    } else if (difficulty === 'standard') {
        // Add medium-complexity roles
        const standardRoles = ['witch', 'hunter', 'cupid', 'bodyguard', 'little_girl'];
        for (const roleId of standardRoles) {
            if (assigned >= playerCount) break;
            result.push({ roleId, count: 1 });
            assigned++;
        }
    } else {
        // Expert: add advanced roles
        const expertRoles = ['witch', 'hunter', 'cupid', 'bodyguard', 'little_girl', 'fox', 'elder', 'thief', 'wild_child', 'pied_piper'];
        for (const roleId of expertRoles) {
            if (assigned >= playerCount) break;
            result.push({ roleId, count: 1 });
            assigned++;
        }
    }

    // Fill remaining slots with villagers
    if (assigned < playerCount) {
        result.push({ roleId: 'villager', count: playerCount - assigned });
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
    // Expand allocations into a flat list of role IDs
    const rolePool: string[] = [];
    for (const alloc of roleAllocations) {
        for (let i = 0; i < alloc.count; i++) {
            rolePool.push(alloc.roleId);
        }
    }

    // Shuffle and assign
    const shuffledRoles = shuffleArray(rolePool);
    const assignments: Record<string, string> = {};

    players.forEach((player, index) => {
        if (index < shuffledRoles.length) {
            assignments[player.id] = shuffledRoles[index];
        }
    });

    return assignments;
}

// ──────────────────────────────────────
// Night Wake Order
// ──────────────────────────────────────

export function generateNightOrder(roleIds: string[], round: number): string[] {
    // Get unique roles that have night actions
    const uniqueRoles = [...new Set(roleIds)];
    const nightRoles = uniqueRoles
        .map(id => ROLE_MAP[id])
        .filter(r => r && r.nightOrder > 0)
        // Some roles only act on night 1 (Cupid, Wild Child)
        .filter(r => {
            if (round > 1 && (r.id === 'cupid' || r.id === 'wild_child' || r.id === 'wolfhound')) {
                return false;
            }
            return true;
        })
        .sort((a, b) => a.nightOrder - b.nightOrder);

    return nightRoles.map(r => r.id);
}

// ──────────────────────────────────────
// Faction Counts
// ──────────────────────────────────────

export function calculateFactionCounts(players: Player[], assignments: Record<string, string>): { werewolves: number; villagers: number; solo: number; total: number } {
    let werewolves = 0;
    let villagers = 0;
    let solo = 0;

    for (const player of players) {
        if (!player.isAlive) continue;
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
// Victory Check
// ──────────────────────────────────────

export function checkVictory(players: Player[], assignments: Record<string, string>): Faction | null {
    const counts = calculateFactionCounts(players, assignments);

    // Werewolves win: werewolves >= villagers + solo
    if (counts.werewolves >= counts.villagers + counts.solo && counts.werewolves > 0) {
        return 'werewolf';
    }

    // Villagers win: all werewolves eliminated
    if (counts.werewolves === 0) {
        return 'villager';
    }

    return null; // game continues
}

// ──────────────────────────────────────
// Unique ID Generator
// ──────────────────────────────────────

export function generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
}
