import { ThemedText as Text } from '../../components/ui/ThemedText';
import React, { useEffect, useRef, useState } from 'react';
import { View, FlatList, StyleSheet, TouchableOpacity, Animated, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { getSessions } from '../../db/database';
import { Session } from '../../types';
import { ROLE_MAP } from '../../data/roles';
import { SkeletonGroup } from '../../components/ui/Skeleton';
import { useTranslation, TranslationKey } from '../../hooks/useTranslation';

export default function HistoryScreen() {
    const { t, isRTL } = useTranslation();
    const [sessions, setSessions] = useState<Session[]>([]);
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    // Screen entry animation
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;

    // Ambient floating orb
    const orbAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
            Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
        ]).start();

        Animated.loop(
            Animated.sequence([
                Animated.timing(orbAnim, { toValue: 1, duration: 6000, useNativeDriver: true }),
                Animated.timing(orbAnim, { toValue: 0, duration: 6000, useNativeDriver: true }),
            ])
        ).start();

        loadSessions();
    }, []);

    const loadSessions = async () => {
        try {
            const data = await getSessions();
            setSessions(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}m ${secs}s`;
    };

    const renderSession = ({ item, index }: { item: Session; index: number }) => {
        const isExpanded = expandedId === item.id;
        const isWWWin = item.winner === 'werewolf';
        const winColor = isWWWin ? Colors.werewolf : Colors.villager;
        const winIcon = isWWWin ? 'moon' : 'home';
        const winLabel = isWWWin ? t('history.ww_win' as TranslationKey) : t('history.village_win' as TranslationKey);

        return (
            <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => setExpandedId(isExpanded ? null : item.id)}
                    style={styles.cardContainer}
                >
                    <View style={styles.sessionCard}>
                         {/* Winner Accent Line */}
                         {/* We handle accent line side purely through direction: rtl on parent */}
                        <View style={[styles.cardAccentLine, { backgroundColor: winColor }, isRTL && { left: undefined, right: 0 }]} />
                        
                        <View style={[styles.sessionRow, isRTL && { flexDirection: 'row-reverse' }]}>
                            <View style={[styles.winIndicator, { backgroundColor: winColor + '15' }]}>
                                <Ionicons name={winIcon} size={22} color={winColor} />
                            </View>
                            <View style={[styles.sessionInfo, isRTL && { alignItems: 'flex-end' }]}>
                                <Text style={styles.sessionTitle}>{winLabel}</Text>
                                <View style={[styles.sessionMetaRow, isRTL && { flexDirection: 'row-reverse' }]}>
                                    <Ionicons name="calendar-outline" size={12} color={Colors.textMuted} />
                                    <Text style={styles.sessionMetaText}>
                                        {new Date(item.date).toLocaleDateString()}
                                    </Text>
                                    <Text style={styles.metaDot}>·</Text>
                                    <Ionicons name="people-outline" size={12} color={Colors.textMuted} />
                                    <Text style={styles.sessionMetaText}>
                                        {item.playerCount}
                                    </Text>
                                    <Text style={styles.metaDot}>·</Text>
                                    <Ionicons name="refresh-outline" size={12} color={Colors.textMuted} />
                                    <Text style={styles.sessionMetaText}>
                                        {item.roundCount} {t('history.turns' as TranslationKey)}
                                    </Text>
                                </View>
                            </View>
                            <View style={styles.expandButton}>
                                <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={20} color={Colors.textSecondary} />
                            </View>
                        </View>

                        {isExpanded && (
                            <View style={styles.expandedContent}>
                                <View style={[styles.statsGrid, isRTL && { flexDirection: 'row-reverse' }]}>
                                    <View style={styles.statBox}>
                                        <Text style={styles.statBoxValue}>{formatDuration(item.duration)}</Text>
                                        <Text style={styles.statBoxLabel}>{t('history.duration' as TranslationKey)}</Text>
                                    </View>
                                    <View style={styles.statBox}>
                                        <Text style={styles.statBoxValue}>{item.players.filter(p => p.survived).length}</Text>
                                        <Text style={styles.statBoxLabel}>{t('history.survivors' as TranslationKey)}</Text>
                                    </View>
                                </View>

                                <View style={styles.playerList}>
                                    {item.players.map((p, i) => {
                                        const role = ROLE_MAP[p.roleId];
                                        const fColor = role?.faction === 'werewolf' ? Colors.werewolf : role?.faction === 'solo' ? Colors.secondary : Colors.villager;
                                        return (
                                            <View key={i} style={[styles.playerRow, isRTL && { flexDirection: 'row-reverse' }]}>
                                                <View style={styles.playerStatusWrap}>
                                                    <View style={[styles.dot, { backgroundColor: p.survived ? Colors.accent : Colors.dead }]} />
                                                </View>
                                                <View style={[styles.playerNameInfo, isRTL && { flexDirection: 'row-reverse' }]}>
                                                    <Text style={[styles.playerName, !p.survived && styles.deadText]}>
                                                        {p.name}
                                                    </Text>
                                                    {p.wasMayor && (
                                                        <View style={styles.mayorBadge}>
                                                            <Ionicons name="star" size={10} color="#FFD166" />
                                                            <Text style={styles.mayorText}>{t('history.mayor' as TranslationKey)}</Text>
                                                        </View>
                                                    )}
                                                </View>
                                                <View style={[styles.roleBadge, { backgroundColor: fColor + '15' }]}>
                                                    <Text style={[styles.playerRole, { color: fColor }]}>
                                                        {role?.name || p.roleId}
                                                    </Text>
                                                </View>
                                            </View>
                                        );
                                    })}
                                </View>
                            </View>
                        )}
                    </View>
                </TouchableOpacity>
            </Animated.View>
        );
    };

    const orb1TranslateY = orbAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -40] });

    return (
        <View style={styles.container}>
            {/* Ambient Background Orb */}
            <Animated.View style={[styles.ambientOrb, isRTL ? { left: -200, right: undefined } : { right: -200 }, { transform: [{ translateY: orb1TranslateY }] }]} />

            <SafeAreaView style={{ flex: 1 }}>
                <Animated.View style={{ flex: 1, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
                    <View style={[styles.header, isRTL && { alignItems: 'flex-end' }]}>
                        <View style={[styles.headerTopDrop, isRTL && { flexDirection: 'row-reverse' }]}>
                            <Text style={styles.titlePrefix}>{t('history.archives' as TranslationKey)}</Text>
                            <Ionicons name="book" size={18} color={Colors.primary} />
                        </View>
                        <Text style={[styles.headerTitle, isRTL && { textAlign: 'right' }]}>{t('history.title' as TranslationKey)}</Text>
                        <Text style={[styles.headerSubtitle, isRTL && { textAlign: 'right' }]}>
                            {sessions.length === 0 ? t('history.games_played_zero' as TranslationKey) : sessions.length === 1 ? t('history.games_played_one' as TranslationKey) : t('history.games_played_other' as TranslationKey, { count: sessions.length })}
                        </Text>
                    </View>

                    {loading ? (
                        <View style={styles.list}>
                            <SkeletonGroup count={4} itemHeight={90} />
                        </View>
                    ) : (
                        <FlatList
                            data={sessions}
                            keyExtractor={item => item.id}
                            renderItem={renderSession}
                            contentContainerStyle={styles.list}
                            showsVerticalScrollIndicator={false}
                            ListEmptyComponent={
                                <View style={styles.emptyState}>
                                    <View style={styles.emptyIcon}>
                                        <Ionicons name="file-tray-outline" size={48} color={Colors.textMuted} />
                                    </View>
                                    <Text style={styles.emptyTitle}>{t('history.empty_title' as TranslationKey)}</Text>
                                    <Text style={styles.emptyDesc}>{t('history.empty_desc' as TranslationKey)}</Text>
                                </View>
                            }
                        />
                    )}
                </Animated.View>
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    ambientOrb: {
        position: 'absolute',
        width: 400,
        height: 400,
        borderRadius: 200,
        backgroundColor: Colors.primary,
        opacity: 0.08,
        top: -150,
        right: -200,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 1,
        shadowRadius: 80,
        elevation: 10,
    },

    header: {
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.xl,
        paddingBottom: Spacing.lg,
    },
    headerTopDrop: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        marginBottom: 4,
    },
    titlePrefix: {
        fontSize: FontSize.sm,
        fontWeight: '900',
        color: Colors.primary,
        letterSpacing: 4,
    },
    headerTitle: {
        fontSize: 48,
        fontWeight: '900',
        color: Colors.textPrimary,
        letterSpacing: -1,
        marginBottom: Spacing.xs,
    },
    headerSubtitle: {
        fontSize: FontSize.md,
        color: Colors.textSecondary,
        fontWeight: '500',
    },

    list: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: 100, 
        gap: Spacing.md,
    },

    cardContainer: {
        marginBottom: Spacing.sm,
    },
    sessionCard: {
        backgroundColor: Colors.surface,
        borderRadius: 24,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: Colors.border,
        ...Shadow.md,
    },
    cardAccentLine: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: 0,
        width: 4,
    },
    sessionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.lg,
        gap: Spacing.md,
    },
    winIndicator: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    sessionInfo: {
        flex: 1,
    },
    sessionTitle: {
        fontSize: FontSize.lg,
        fontWeight: '800',
        color: Colors.textPrimary,
        marginBottom: 6,
    },
    sessionMetaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    sessionMetaText: {
        fontSize: 13,
        fontWeight: '600',
        color: Colors.textMuted,
    },
    metaDot: {
        fontSize: 13,
        color: Colors.borderLight,
        fontWeight: '900',
    },
    expandButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: Colors.surfaceElevated,
        alignItems: 'center',
        justifyContent: 'center',
    },

    expandedContent: {
        padding: Spacing.lg,
        paddingTop: 0,
        borderTopWidth: 1,
        borderTopColor: Colors.border + '50',
    },
    statsGrid: {
        flexDirection: 'row',
        gap: Spacing.md,
        marginTop: Spacing.md,
        marginBottom: Spacing.lg,
    },
    statBox: {
        flex: 1,
        backgroundColor: Colors.surfaceElevated,
        borderRadius: 16,
        padding: Spacing.md,
        alignItems: 'flex-start',
    },
    statBoxValue: {
        fontSize: FontSize.xl,
        fontWeight: '900',
        color: Colors.textPrimary,
        marginBottom: 2,
    },
    statBoxLabel: {
        fontSize: FontSize.xs,
        color: Colors.textMuted,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },

    playerList: {
        backgroundColor: Colors.surfaceElevated,
        borderRadius: 16,
        padding: Spacing.md,
        gap: Spacing.sm,
    },
    playerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        paddingVertical: 4,
    },
    playerStatusWrap: {
        width: 16,
        alignItems: 'center',
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    playerNameInfo: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    playerName: {
        fontSize: FontSize.sm,
        color: Colors.textPrimary,
        fontWeight: '700',
    },
    deadText: {
        color: Colors.dead,
        textDecorationLine: 'line-through',
        opacity: 0.6,
    },
    mayorBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFD16615',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
        gap: 4,
    },
    mayorText: {
        fontSize: 10,
        fontWeight: '800',
        color: '#FFD166',
        textTransform: 'uppercase',
    },
    roleBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    playerRole: {
        fontSize: 11,
        fontWeight: '800',
        textTransform: 'uppercase',
    },

    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.xxl * 2,
        paddingHorizontal: Spacing.xl,
        gap: Spacing.md,
    },
    emptyIcon: {
        width: 88,
        height: 88,
        borderRadius: 44,
        backgroundColor: Colors.surfaceElevated,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.sm,
    },
    emptyTitle: {
        fontSize: FontSize.xl,
        fontWeight: '800',
        color: Colors.textPrimary,
    },
    emptyDesc: {
        fontSize: FontSize.md,
        color: Colors.textMuted,
        textAlign: 'center',
        lineHeight: 22,
    },
});
