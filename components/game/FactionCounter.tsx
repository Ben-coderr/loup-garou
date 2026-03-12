import { ThemedText as Text } from '../ui/ThemedText';
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, BorderRadius, FontSize, Spacing, Shadow } from '../../constants/theme';
import { useTranslation } from '../../hooks/useTranslation';

interface FactionCounterProps {
    werewolves: number;
    villagers: number;
    total: number;
}

export function FactionCounter({ werewolves, villagers, total }: FactionCounterProps) {
    const { t, isRTL } = useTranslation();
    return (
        <View style={[styles.container, isRTL && { flexDirection: 'row-reverse' }]}>
            {/* Villagers */}
            <View style={styles.factionBlock}>
                <View style={[styles.iconCircle, { backgroundColor: Colors.villager + '25' }]}>
                    <Ionicons name="people" size={20} color={Colors.villager} />
                </View>
                <Text style={[styles.count, { color: Colors.villager }]}>{villagers}</Text>
                <Text style={styles.label}>{t('dashboard.villagers')}</Text>
            </View>

            {/* VS */}
            <View style={styles.vsContainer}>
                <Text style={styles.vs}>VS</Text>
                <Text style={styles.totalText}>{t('dashboard.total_alive', { total: total })}</Text>
            </View>

            {/* Werewolves */}
            <View style={styles.factionBlock}>
                <View style={[styles.iconCircle, { backgroundColor: Colors.werewolf + '25' }]}>
                    <Ionicons name="moon" size={20} color={Colors.werewolf} />
                </View>
                <Text style={[styles.count, { color: Colors.werewolf }]}>{werewolves}</Text>
                <Text style={styles.label}>{t('dashboard.wolves')}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: Colors.border,
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.lg,
        gap: Spacing.lg,
        ...Shadow.lg,
    },
    factionBlock: {
        alignItems: 'center',
        gap: Spacing.xs,
    },
    iconCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
    },
    count: {
        fontSize: FontSize.xxl,
        fontWeight: '900',
    },
    label: {
        fontSize: FontSize.xs,
        color: Colors.textMuted,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    vsContainer: {
        alignItems: 'center',
        gap: 2,
    },
    vs: {
        fontSize: FontSize.lg,
        fontWeight: '900',
        color: Colors.textMuted,
        letterSpacing: 2,
    },
    totalText: {
        fontSize: FontSize.xs,
        color: Colors.textMuted,
    },
});
