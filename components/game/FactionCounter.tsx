import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useGameStore } from '../../store/gameStore';
import { ROLES } from '../../constants/roles';
import { COLORS, SPACING, FONT_SIZE } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';

export default function FactionCounter() {
    const { players } = useGameStore();
    const alivePlayers = players.filter(p => p.isAlive);

    const villageCount = alivePlayers.filter(p => ROLES[p.roleId].faction === 'VILLAGE').length;
    const wolfCount = alivePlayers.filter(p => ROLES[p.roleId].faction === 'WEREWOLVES').length;

    return (
        <View style={styles.container}>
            <View style={[styles.badge, styles.villageBadge]}>
                <Ionicons name="home" size={16} color={COLORS.text} />
                <Text style={styles.count}>{villageCount}</Text>
                <Text style={styles.label}>Village</Text>
            </View>
            <View style={[styles.badge, styles.wolfBadge]}>
                <Ionicons name="skull" size={16} color={COLORS.text} />
                <Text style={styles.count}>{wolfCount}</Text>
                <Text style={styles.label}>Wolves</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'center',
        padding: SPACING.md,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.sm,
        paddingHorizontal: SPACING.md,
        borderRadius: 20,
        marginHorizontal: SPACING.xs,
    },
    villageBadge: {
        backgroundColor: COLORS.secondary,
    },
    wolfBadge: {
        backgroundColor: COLORS.danger,
    },
    count: {
        color: COLORS.text,
        fontSize: FONT_SIZE.lg,
        fontWeight: '900',
        marginHorizontal: 6,
    },
    label: {
        color: COLORS.textSecondary,
        fontSize: FONT_SIZE.sm,
        fontWeight: 'bold',
    },
});
