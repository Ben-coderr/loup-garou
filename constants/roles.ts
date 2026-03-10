import { Role } from '../types';

export const ROLES: Record<string, Role> = {
    WEREWOLF: {
        id: 'WEREWOLF',
        name: 'Werewolf',
        faction: 'WEREWOLVES',
        description: 'Wakes up at night to kill a villager.',
        wakeOrder: 10,
    },
    SEER: {
        id: 'SEER',
        name: 'Seer',
        faction: 'VILLAGE',
        description: 'Sees the true role of one player each night.',
        wakeOrder: 5,
    },
    WITCH: {
        id: 'WITCH',
        name: 'Witch',
        faction: 'VILLAGE',
        description: 'Has two potions: one to heal and one to kill.',
        wakeOrder: 20,
    },
    BLACK_WOLF: {
        id: 'BLACK_WOLF',
        name: 'Black Wolf',
        faction: 'WEREWOLVES',
        description: 'Can mute one player each night.',
        wakeOrder: 15,
    },
    CUPID: {
        id: 'CUPID',
        name: 'Cupid',
        faction: 'VILLAGE',
        description: 'Links two players together. If one dies, the other dies too.',
        wakeOrder: 1,
    },
    HUNTER: {
        id: 'HUNTER',
        name: 'Hunter',
        faction: 'VILLAGE',
        description: 'Can take a final shot when eliminated.',
        wakeOrder: 0, // Passive/Day/Trigger
    },
    MAYOR: {
        id: 'MAYOR',
        name: 'Mayor',
        faction: 'VILLAGE',
        description: 'Vote counts as double.',
        wakeOrder: 0, // Passive
    },
    VILLAGER: {
        id: 'VILLAGER',
        name: 'Villager',
        faction: 'VILLAGE',
        description: 'Has no special powers.',
        wakeOrder: 0, // Passive
    },
};
