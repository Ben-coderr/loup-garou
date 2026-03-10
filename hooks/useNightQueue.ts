import { useMemo } from 'react';
import { useGameStore } from '../store/gameStore';
import { ROLES } from '../constants/roles';
import { RoleId } from '../types';

export function useNightQueue() {
    const { players } = useGameStore();

    const queue = useMemo(() => {
        const rolesInGame = Array.from(new Set(players.map((p) => p.roleId)));

        // Sort roles by wakeOrder, filter out passive roles (order 0)
        return rolesInGame
            .map((id) => ROLES[id])
            .filter((role) => role.wakeOrder > 0)
            .sort((a, b) => a.wakeOrder - b.wakeOrder)
            .map((role) => role.id);
    }, [players]);

    return queue;
}
