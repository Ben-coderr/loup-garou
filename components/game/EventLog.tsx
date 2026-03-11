import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GameEvent } from '../../types';
import { Colors, BorderRadius, FontSize, Spacing } from '../../constants/theme';
import { useTranslation } from '../../hooks/useTranslation';

interface EventLogProps {
    events: GameEvent[];
    maxHeight?: number;
}

const EVENT_ICONS: Record<string, { name: string; color: string }> = {
    elimination: { name: 'skull', color: Colors.deadRed },
    vote: { name: 'hand-left', color: Colors.primary },
    night_action: { name: 'moon', color: Colors.primaryLight },
    role_reveal: { name: 'eye', color: Colors.accent },
    mayor_elect: { name: 'star', color: Colors.mayor },
    lover_link: { name: 'heart', color: Colors.lover },
    phase_change: { name: 'swap-horizontal', color: Colors.textSecondary },
    victory: { name: 'trophy', color: Colors.mayor },
};

export function EventLog({ events, maxHeight = 300 }: EventLogProps) {
    const { t } = useTranslation();
    const reversedEvents = [...events].reverse();

    if (events.length === 0) {
        return (
            <View style={styles.emptyContainer}>
                <Ionicons name="document-text-outline" size={32} color={Colors.textMuted} />
                <Text style={styles.emptyText}>{t('dashboard.no_events')}</Text>
            </View>
        );
    }

    return (
        <View style={[styles.container, { maxHeight }]}>
            {reversedEvents.map((item, index) => {
                const iconDef = EVENT_ICONS[item.type] || { name: 'information-circle', color: Colors.textMuted };
                return (
                    <React.Fragment key={item.id}>
                        <View style={styles.eventRow}>
                            <View style={[styles.iconDot, { backgroundColor: iconDef.color + '20' }]}>
                                <Ionicons name={iconDef.name as any} size={14} color={iconDef.color} />
                            </View>
                            <View style={styles.eventContent}>
                                <Text style={styles.eventText}>{item.description}</Text>
                                <Text style={styles.eventMeta}>
                                    {t('dashboard.round', { icon: item.phase === 'night' ? '🌙' : '☀️', round: item.round })}
                                </Text>
                            </View>
                        </View>
                        {index < reversedEvents.length - 1 && <View style={styles.separator} />}
                    </React.Fragment>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: Colors.border,
        padding: Spacing.md,
    },
    eventRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: Spacing.sm,
        paddingVertical: Spacing.xs,
    },
    iconDot: {
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 2,
    },
    eventContent: {
        flex: 1,
    },
    eventText: {
        color: Colors.textPrimary,
        fontSize: FontSize.sm,
        lineHeight: 18,
    },
    eventMeta: {
        color: Colors.textMuted,
        fontSize: FontSize.xs,
        marginTop: 2,
    },
    separator: {
        height: 1,
        backgroundColor: Colors.divider,
        marginVertical: Spacing.xs,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: Spacing.xl,
        gap: Spacing.sm,
    },
    emptyText: {
        color: Colors.textMuted,
        fontSize: FontSize.md,
    },
});
