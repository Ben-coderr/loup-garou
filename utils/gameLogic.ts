import { NightAction, Player, Faction } from '../types';
import { ROLES } from '../constants/roles';

export interface NightResult {
    eliminatedIds: string[];
    mutedIds: string[];
    linkedIds: string[];
    publicLines: string[];
    privateLines: string[];
}

export function processNightActions(actions: NightAction[], players: Player[]): NightResult {
    const eliminatedIds = new Set<string>();
    const mutedIds = new Set<string>();
    const linkedIds = new Set<string>();
    const publicLines: string[] = [];
    const privateLines: string[] = [];

    actions.forEach(action => {
        switch (action.actionType) {
            case 'KILL':
                if (typeof action.targetId === 'string') eliminatedIds.add(action.targetId);
                break;
            case 'POISON':
                if (typeof action.targetId === 'string') eliminatedIds.add(action.targetId);
                break;
            case 'MUTE':
                if (typeof action.targetId === 'string') mutedIds.add(action.targetId);
                break;
            case 'LINK':
                if (Array.isArray(action.targetId)) {
                    action.targetId.forEach(id => linkedIds.add(id));
                } else if (typeof action.targetId === 'string') {
                    linkedIds.add(action.targetId);
                }
                break;
        }
    });

    // Handle Cupid link death logic (simplified for Phase 1)
    // If one linked player dies, the other must too
    const linkedList = Array.from(linkedIds);
    if (linkedList.length === 2) {
        if (eliminatedIds.has(linkedList[0])) eliminatedIds.add(linkedList[1]);
        if (eliminatedIds.has(linkedList[1])) eliminatedIds.add(linkedList[0]);
    }

    // Generate lines
    if (eliminatedIds.size === 0) {
        publicLines.push("The sun rises. Surprisingly, everyone is still alive.");
    } else {
        eliminatedIds.forEach(id => {
            const p = players.find(player => player.id === id);
            if (p) publicLines.push(`${p.name} was found dead this morning.`);
        });
    }

    mutedIds.forEach(id => {
        const p = players.find(player => player.id === id);
        if (p) privateLines.push(`${p.name} is muted and cannot speak today.`);
    });

    return {
        eliminatedIds: Array.from(eliminatedIds),
        mutedIds: Array.from(mutedIds),
        linkedIds: Array.from(linkedIds),
        publicLines,
        privateLines,
    };
}

export function checkVictory(players: Player[]): Faction | null {
    const alivePlayers = players.filter(p => p.isAlive);
    const villageCount = alivePlayers.filter(p => ROLES[p.roleId].faction === 'VILLAGE').length;
    const wolfCount = alivePlayers.filter(p => ROLES[p.roleId].faction === 'WEREWOLVES').length;

    if (wolfCount === 0) return 'VILLAGE';
    if (wolfCount >= villageCount) return 'WEREWOLVES';

    return null;
}
