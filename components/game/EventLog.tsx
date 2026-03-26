import { ThemedText as Text } from '../ui/ThemedText';
import React, { useState, useMemo } from 'react';
import { View, StyleSheet, TouchableOpacity, LayoutAnimation, Platform, UIManager, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GameEvent } from '../../types';
import { Colors, BorderRadius, FontSize, Spacing, Shadow } from '../../constants/theme';
import { useTranslation } from '../../hooks/useTranslation';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface EventLogProps {
    events: GameEvent[];
    maxHeight?: number;
}

const EVENT_ICONS: Record<string, { name: string; color: string }> = {
    elimination: { name: 'skull', color: Colors.danger },
    vote: { name: 'hand-left', color: Colors.primary },
    night_action: { name: 'moon', color: Colors.primaryLight },
    role_reveal: { name: 'eye', color: Colors.secondary },
    mayor_elect: { name: 'star', color: Colors.mayor },
    lover_link: { name: 'heart', color: Colors.lover },
    phase_change: { name: 'swap-horizontal', color: Colors.textSecondary },
    victory: { name: 'trophy', color: Colors.mayor },
    infection: { name: 'bug', color: Colors.werewolf },
    charm: { name: 'musical-notes', color: Colors.lover },
    protection: { name: 'shield-checkmark', color: Colors.alive },
};

export function EventLog({ events, maxHeight = 400 }: EventLogProps) {
    const { t, isRTL } = useTranslation();
    const [expandedRounds, setExpandedRounds] = useState<Record<number, boolean>>({});

    const groupedEvents = useMemo(() => {
        const groups: Record<number, GameEvent[]> = {};
        events.forEach(event => {
            if (!groups[event.round]) groups[event.round] = [];
            groups[event.round].push(event);
        });
        // Sort rounds descending (newest first)
        return Object.keys(groups)
            .map(Number)
            .sort((a, b) => b - a)
            .map(round => ({
                round,
                events: [...groups[round]].reverse(), // latest events in round first
            }));
    }, [events]);

    const toggleRound = (round: number) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setExpandedRounds(prev => ({ ...prev, [round]: !prev[round] }));
    };

    if (events.length === 0) {
        return (
            <View style={styles.emptyContainer}>
                <Ionicons name="document-text-outline" size={32} color={Colors.textMuted} />
                <Text style={styles.emptyText}>{t('dashboard.no_events')}</Text>
            </View>
        );
    }

    return (
        <ScrollView 
            style={[styles.container, { maxHeight }]}
            nestedScrollEnabled={true}
            showsVerticalScrollIndicator={true}
        >
            {groupedEvents.map((group, groupIdx) => {
                const isExpanded = expandedRounds[group.round] ?? (groupIdx === 0); // Expand latest by default
                
                return (
                    <View key={group.round} style={[styles.roundSection, groupIdx > 0 && styles.roundSectionBorder]}>
                        <TouchableOpacity 
                            style={[styles.roundHeader, isRTL && { flexDirection: 'row-reverse' }]} 
                            onPress={() => toggleRound(group.round)}
                            activeOpacity={0.7}
                        >
                            <View style={[styles.roundTitleRow, isRTL && { flexDirection: 'row-reverse' }]}>
                                <Ionicons 
                                    name={isExpanded ? "chevron-down" : (isRTL ? "chevron-back" : "chevron-forward")} 
                                    size={16} 
                                    color={Colors.textMuted} 
                                />
                                <Text style={styles.roundTitle}>
                                    {t('dashboard.round_group', { round: group.round })}
                                </Text>
                            </View>
                            <Text style={styles.toggleText}>
                                {isExpanded ? t('dashboard.hide_round') : t('dashboard.show_round')}
                            </Text>
                        </TouchableOpacity>

                        {isExpanded && (
                            <View style={styles.eventList}>
                                {group.events.map((item, index) => {
                                    const iconDef = EVENT_ICONS[item.type] || { name: 'information-circle', color: Colors.textMuted };
                                    return (
                                        <View key={item.id} style={[styles.eventRow, index > 0 && { marginTop: Spacing.sm }, isRTL && { flexDirection: 'row-reverse' }]}>
                                            <View style={[styles.iconDot, { backgroundColor: iconDef.color + '20' }]}>
                                                <Ionicons name={iconDef.name as any} size={14} color={iconDef.color} />
                                            </View>
                                            <View style={[styles.eventContent, isRTL && { alignItems: 'flex-end' }]}>
                                                <Text style={styles.eventText}>{item.description}</Text>
                                                <Text style={[styles.eventMeta, isRTL && { textAlign: 'right' }]}>
                                                    {item.phase === 'night' ? '🌙' : '☀️'} {item.phase.charAt(0).toUpperCase() + item.phase.slice(1)}
                                                </Text>
                                            </View>
                                        </View>
                                    );
                                })}
                            </View>
                        )}
                    </View>
                );
            })}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: Colors.border,
        overflow: 'hidden',
        ...Shadow.lg,
    },
    roundSection: {
        backgroundColor: Colors.surface,
    },
    roundSectionBorder: {
        borderTopWidth: 1,
        borderTopColor: Colors.border + '50',
    },
    roundHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.md,
        backgroundColor: Colors.surface,
    },
    roundTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
    },
    roundTitle: {
        fontSize: FontSize.md,
        fontWeight: '700',
        color: Colors.textPrimary,
    },
    toggleText: {
        fontSize: FontSize.xs,
        color: Colors.primary,
        fontWeight: '600',
    },
    eventList: {
        paddingHorizontal: Spacing.md,
        paddingBottom: Spacing.md,
        gap: Spacing.xs,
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
