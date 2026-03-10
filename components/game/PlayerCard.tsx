import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Player } from '../../types';
import { ROLES } from '../../constants/roles';
import { COLORS, SPACING, FONT_SIZE } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';

interface PlayerCardProps {
    player: Player;
}

export default function PlayerCard({ player }: PlayerCardProps) {
    const role = ROLES[player.roleId];

    return (
        <View style={[styles.card, !player.isAlive && styles.deadCard]}>
            <View style={styles.row}>
                <Text style={[styles.name, !player.isAlive && styles.deadText]}>
                    {player.name}
                </Text>
                {!player.isAlive && <Ionicons name="skull-outline" size={18} color={COLORS.danger} />}
            </View>

            {player.isAlive && (
                <View style={styles.statusRow}>
                    <Text style={styles.roleName}>{role.name}</Text>
                    <View style={styles.badges}>
                        {player.isMuted && <Ionicons name="mic-off" size={14} color={COLORS.accent} style={styles.badgeIcon} />}
                        {player.isLinked && <Ionicons name="heart" size={14} color="#FF69B4" style={styles.badgeIcon} />}
                        {player.isMayor && <Ionicons name="ribbon" size={14} color={COLORS.accent} style={styles.badgeIcon} />}
                    </View>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: COLORS.surface,
        padding: SPACING.md,
        borderRadius: 12,
        marginBottom: SPACING.sm,
        width: '48%', // Approx half width for grid
        borderWidth: 1,
        borderColor: COLORS.secondary + '30',
    },
    deadCard: {
        opacity: 0.6,
        backgroundColor: '#000',
        borderColor: COLORS.neutral,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    name: {
        color: COLORS.text,
        fontSize: FONT_SIZE.md,
        fontWeight: 'bold',
    },
    deadText: {
        color: COLORS.neutral,
        textDecorationLine: 'line-through',
    },
    statusRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 6,
    },
    roleName: {
        color: COLORS.textSecondary,
        fontSize: FONT_SIZE.sm,
    },
    badges: {
        flexDirection: 'row',
    },
    badgeIcon: {
        marginLeft: 4,
    },
});
