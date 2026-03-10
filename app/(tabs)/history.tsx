import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius } from '../../constants/theme';
import { getSessions } from '../../db/database';
import { Session } from '../../types';
import { ROLE_MAP } from '../../data/roles';
import { Card } from '../../components/ui/Card';

export default function HistoryScreen() {
    const [sessions, setSessions] = useState<Session[]>([]);
    const [expandedId, setExpandedId] = useState<string | null>(null);

    useEffect(() => {
        loadSessions();
    }, []);

    const loadSessions = async () => {
        try {
            const data = await getSessions();
            setSessions(data);
        } catch (err) {
            console.error(err);
        }
    };

    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}m ${secs}s`;
    };

    const renderSession = ({ item }: { item: Session }) => {
        const isExpanded = expandedId === item.id;
        const isWWWin = item.winner === 'werewolf';
        const winColor = isWWWin ? Colors.werewolf : Colors.villager;

        return (
            <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setExpandedId(isExpanded ? null : item.id)}
            >
                <Card style={styles.sessionCard}>
                    <View style={styles.sessionRow}>
                        <View style={[styles.winIndicator, { backgroundColor: winColor + '20' }]}>
                            <Ionicons name={isWWWin ? 'moon' : 'sunny'} size={20} color={winColor} />
                        </View>
                        <View style={styles.sessionInfo}>
                            <Text style={styles.sessionTitle}>
                                {isWWWin ? '🐺 Werewolves Won' : '🏘️ Village Won'}
                            </Text>
                            <Text style={styles.sessionMeta}>
                                {new Date(item.date).toLocaleDateString()} · {item.playerCount} players · {item.roundCount} rounds
                            </Text>
                        </View>
                        <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={18} color={Colors.textMuted} />
                    </View>

                    {isExpanded && (
                        <View style={styles.expandedContent}>
                            <View style={styles.divider} />
                            <View style={styles.statsRow}>
                                <View style={styles.miniStat}>
                                    <Text style={styles.miniStatValue}>{formatDuration(item.duration)}</Text>
                                    <Text style={styles.miniStatLabel}>Duration</Text>
                                </View>
                                <View style={styles.miniStat}>
                                    <Text style={styles.miniStatValue}>{item.players.filter(p => p.survived).length}</Text>
                                    <Text style={styles.miniStatLabel}>Survived</Text>
                                </View>
                            </View>
                            {item.players.map((p, i) => {
                                const role = ROLE_MAP[p.roleId];
                                const fColor = role?.faction === 'werewolf' ? Colors.werewolf : role?.faction === 'solo' ? Colors.accent : Colors.villager;
                                return (
                                    <View key={i} style={styles.playerRow}>
                                        <View style={[styles.dot, { backgroundColor: p.survived ? Colors.alive : Colors.dead }]} />
                                        <Text style={[styles.playerName, !p.survived && styles.deadText]}>{p.name}</Text>
                                        <Text style={[styles.playerRole, { color: fColor }]}>
                                            {p.wasMayor ? '👑 ' : ''}{role?.name || p.roleId}
                                        </Text>
                                    </View>
                                );
                            })}
                        </View>
                    )}
                </Card>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>📜 History</Text>
                <Text style={styles.headerSubtitle}>{sessions.length} session{sessions.length !== 1 ? 's' : ''}</Text>
            </View>

            <FlatList
                data={sessions}
                keyExtractor={item => item.id}
                renderItem={renderSession}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <Ionicons name="time-outline" size={64} color={Colors.textMuted} />
                        <Text style={styles.emptyTitle}>No games yet</Text>
                        <Text style={styles.emptyDesc}>Complete a game and it will appear here</Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing.xl,
        paddingBottom: Spacing.md,
    },
    headerTitle: {
        fontSize: FontSize.xxl,
        fontWeight: '900',
        color: Colors.textPrimary,
    },
    headerSubtitle: {
        fontSize: FontSize.sm,
        color: Colors.textMuted,
        marginTop: Spacing.xs,
    },
    list: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.xxl,
        gap: Spacing.md,
    },
    sessionCard: {
        padding: Spacing.md,
    },
    sessionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
    },
    winIndicator: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    sessionInfo: {
        flex: 1,
    },
    sessionTitle: {
        fontSize: FontSize.md,
        fontWeight: '700',
        color: Colors.textPrimary,
    },
    sessionMeta: {
        fontSize: FontSize.xs,
        color: Colors.textMuted,
        marginTop: 2,
    },
    expandedContent: {
        marginTop: Spacing.md,
        gap: Spacing.sm,
    },
    divider: {
        height: 1,
        backgroundColor: Colors.divider,
    },
    statsRow: {
        flexDirection: 'row',
        gap: Spacing.lg,
    },
    miniStat: {
        gap: 2,
    },
    miniStatValue: {
        fontSize: FontSize.md,
        fontWeight: '800',
        color: Colors.primary,
    },
    miniStatLabel: {
        fontSize: FontSize.xs,
        color: Colors.textMuted,
    },
    playerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        paddingVertical: 2,
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    playerName: {
        flex: 1,
        fontSize: FontSize.sm,
        color: Colors.textPrimary,
        fontWeight: '500',
    },
    deadText: {
        color: Colors.dead,
        textDecorationLine: 'line-through',
    },
    playerRole: {
        fontSize: FontSize.xs,
        fontWeight: '700',
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.xxl * 3,
        gap: Spacing.sm,
    },
    emptyTitle: {
        fontSize: FontSize.xl,
        fontWeight: '700',
        color: Colors.textSecondary,
    },
    emptyDesc: {
        fontSize: FontSize.md,
        color: Colors.textMuted,
    },
});
