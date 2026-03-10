import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList } from 'react-native';
import { useGameStore } from '../../store/gameStore';
import { RoleId, Player } from '../../types';
import { COLORS, SPACING, FONT_SIZE } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';

interface RoleActionPanelProps {
    roleId: RoleId;
    onActionComplete: () => void;
}

export default function RoleActionPanel({ roleId, onActionComplete }: RoleActionPanelProps) {
    const { players, recordAction, updatePlayerStatus, history } = useGameStore();

    const alivePlayers = players.filter(p => p.isAlive);

    const handleAction = (target: Player) => {
        const action = {
            actorId: roleId,
            targetId: target.id,
            timestamp: new Date().toISOString(),
        };

        switch (roleId) {
            case 'WEREWOLF':
                recordAction({ ...action, actionType: 'KILL' });
                break;
            case 'SEER':
                recordAction({ ...action, actionType: 'INSPECT' });
                // In a real app, this might show an alert or update a private log
                break;
            case 'WITCH':
                // Simplified: Witch just selects a target to poison for now
                recordAction({ ...action, actionType: 'POISON' });
                break;
            case 'BLACK_WOLF':
                recordAction({ ...action, actionType: 'MUTE' });
                updatePlayerStatus(target.id, { isMuted: true });
                break;
            case 'CUPID':
                recordAction({ ...action, actionType: 'LINK' });
                updatePlayerStatus(target.id, { isLinked: true });
                break;
        }
        onActionComplete();
    };

    const getActionInstructions = () => {
        switch (roleId) {
            case 'WEREWOLF': return 'Select a player to eliminate';
            case 'SEER': return 'Select a player to inspect';
            case 'WITCH': return 'Select a player to poison (optional)';
            case 'BLACK_WOLF': return 'Select a player to mute';
            case 'CUPID': return 'Select players to link';
            default: return 'No action required';
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.instruction}>{getActionInstructions()}</Text>
            <FlatList
                data={alivePlayers}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={styles.playerCard}
                        onPress={() => handleAction(item)}
                    >
                        <Text style={styles.playerName}>{item.name}</Text>
                        <Ionicons name="radio-button-off" size={24} color={COLORS.secondary} />
                    </TouchableOpacity>
                )}
                scrollEnabled={false}
            />
            {roleId === 'WITCH' && (
                <TouchableOpacity style={styles.skipButton} onPress={onActionComplete}>
                    <Text style={styles.skipText}>Pass / No Action</Text>
                </TouchableOpacity>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        padding: SPACING.md,
    },
    instruction: {
        color: COLORS.text,
        fontSize: FONT_SIZE.md,
        marginBottom: SPACING.md,
        textAlign: 'center',
        fontWeight: '600',
    },
    playerCard: {
        backgroundColor: COLORS.surface,
        padding: SPACING.md,
        borderRadius: 12,
        marginBottom: SPACING.sm,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.secondary + '40',
    },
    playerName: {
        color: COLORS.text,
        fontSize: FONT_SIZE.md,
    },
    skipButton: {
        marginTop: SPACING.md,
        padding: SPACING.md,
        alignItems: 'center',
    },
    skipText: {
        color: COLORS.textSecondary,
        fontSize: FONT_SIZE.md,
        textDecorationLine: 'underline',
    },
});
