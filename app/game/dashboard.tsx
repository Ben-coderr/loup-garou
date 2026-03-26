import { ThemedText as Text } from '../../components/ui/ThemedText';
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useGameStore } from '../../store/gameStore';
import { useTranslation } from '../../hooks/useTranslation';
import { calculateFactionCounts } from '../../utils/gameLogic';
import { PlayerCard } from '../../components/game/PlayerCard';
import { FactionCounter } from '../../components/game/FactionCounter';
import { EventLog } from '../../components/game/EventLog';
import { Button } from '../../components/ui/Button';
import { ConfirmModal } from '../../components/ui/ConfirmModal';

export default function DashboardScreen() {
    const router = useRouter();
    const { t, isRTL } = useTranslation();
    const {
        players, assignedRoles, currentPhase, currentRound,
        events, lovers, mayorId, undo, undoStack,
        setMayor, checkAndHandleVictory,
    } = useGameStore();

    const [showRoles, setShowRoles] = useState(false);
    const [showEndConfirm, setShowEndConfirm] = useState(false);

    // Screen entry animation
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(20)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
            Animated.timing(slideAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
        ]).start();
    }, []);

    const factionCounts = useMemo(
        () => calculateFactionCounts(players, assignedRoles),
        [players, assignedRoles]
    );

    const phaseLabel = currentPhase === 'night'
        ? t('dashboard.night_phase', { round: currentRound })
        : currentPhase === 'day' || currentPhase === 'vote'
            ? t('dashboard.day_phase', { round: currentRound })
            : currentPhase === 'victory'
                ? t('dashboard.game_over')
                : t('dashboard.setup');

    return (
        <SafeAreaView style={styles.container}>
          <Animated.View style={{ flex: 1, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
            {/* Header */}
            <View style={[styles.header, isRTL && { flexDirection: 'row-reverse' }]}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name={isRTL ? 'chevron-forward' : 'chevron-back'} size={24} color={Colors.primary} />
                </TouchableOpacity>
                <View style={isRTL ? { alignItems: 'flex-end' } : undefined}>
                    <Text style={[styles.headerTitle, isRTL && { textAlign: 'right' }]}>{t('dashboard.title')}</Text>
                    <Text style={[styles.headerSubtitle, isRTL && { textAlign: 'right' }]}>{phaseLabel}</Text>
                </View>
                <View style={[styles.headerActions, isRTL && { marginLeft: 0, marginRight: 'auto', flexDirection: 'row-reverse' }]}>
                    <TouchableOpacity
                        style={styles.iconBtn}
                        onPress={() => setShowRoles(!showRoles)}
                    >
                        <Ionicons name={showRoles ? 'eye-off' : 'eye'} size={20} color={Colors.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.iconBtn, undoStack.length === 0 && { opacity: 0.3 }]}
                        onPress={() => { undo(); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); }}
                        disabled={undoStack.length === 0}
                    >
                        <Ionicons name="arrow-undo" size={20} color={Colors.warning} />
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                {/* Faction Counter */}
                <FactionCounter
                    werewolves={factionCounts.werewolves}
                    villagers={factionCounts.villagers}
                    total={factionCounts.total}
                />

                {/* Player Grid */}
                <View style={styles.section}>
                    <View style={[styles.sectionHeader, isRTL && { flexDirection: 'row-reverse' }]}>
                        <Text style={styles.sectionTitle}>{t('dashboard.players')}</Text>
                        <Text style={styles.sectionMeta}>
                            {t('dashboard.alive_count', { alive: players.filter(p => p.isAlive).length, total: players.length })}
                        </Text>
                    </View>
                    <View style={styles.playerGrid}>
                        {players.map(player => (
                            <PlayerCard
                                key={player.id}
                                player={player}
                                roleId={assignedRoles[player.id]}
                                showRole={showRoles}
                                style={styles.gridItem}
                                onPress={() => {
                                    if (player.isAlive && !player.isMayor) {
                                        setMayor(player.id);
                                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                    }
                                }}
                                onLongPress={() => {
                                    // Mayor toggle via long press
                                    if (player.isAlive) {
                                        setMayor(player.id);
                                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                                    }
                                }}
                            />
                        ))}
                    </View>
                    <Text style={styles.hint}>{t('dashboard.mayor_hint')}</Text>
                </View>

                {/* Badge Legend */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('dashboard.status_legend')}</Text>
                    <View style={styles.legendGrid}>
                        <View style={[styles.legendRow, isRTL && { flexDirection: 'row-reverse' }]}><Ionicons name="shield-checkmark" size={14} color={Colors.alive} /><Text style={styles.legendItem}>{t('dashboard.status_protected')}</Text></View>
                        <View style={[styles.legendRow, isRTL && { flexDirection: 'row-reverse' }]}><Ionicons name="bug" size={14} color={Colors.werewolf} /><Text style={styles.legendItem}>{t('dashboard.status_infected')}</Text></View>
                        <View style={[styles.legendRow, isRTL && { flexDirection: 'row-reverse' }]}><Ionicons name="flash" size={14} color={Colors.warning} /><Text style={styles.legendItem}>{t('dashboard.status_raven')}</Text></View>
                        <View style={[styles.legendRow, isRTL && { flexDirection: 'row-reverse' }]}><Ionicons name="musical-notes" size={14} color={Colors.lover} /><Text style={styles.legendItem}>{t('dashboard.status_charmed')}</Text></View>
                        <View style={[styles.legendRow, isRTL && { flexDirection: 'row-reverse' }]}><Ionicons name="ban" size={14} color={Colors.deadRed} /><Text style={styles.legendItem}>{t('dashboard.status_no_vote')}</Text></View>
                        <View style={[styles.legendRow, isRTL && { flexDirection: 'row-reverse' }]}><Ionicons name="star" size={14} color={Colors.mayor} /><Text style={styles.legendItem}>{t('dashboard.status_mayor')}</Text></View>
                    </View>
                </View>

                {/* Event Log */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('dashboard.event_log')}</Text>
                    <EventLog events={events} maxHeight={400} />
                </View>

                {/* Game Controls */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('dashboard.actions')}</Text>
                    <View style={[styles.actionsRow, isRTL && { flexDirection: 'row-reverse' }]}>
                        {currentPhase === 'night' && (
                            <Button
                                title={t('dashboard.go_night')}
                                onPress={() => router.push('/game/night')}
                                variant="secondary"
                                size="md"
                                icon={<Ionicons name="moon" size={18} color={Colors.primaryLight} />}
                                style={{ flex: 1 }}
                            />
                        )}
                        {(currentPhase === 'day' || currentPhase === 'vote') && (
                            <Button
                                title={t('dashboard.go_day')}
                                onPress={() => router.push('/game/day')}
                                variant="secondary"
                                size="md"
                                icon={<Ionicons name="sunny" size={18} color={Colors.mayor} />}
                                style={{ flex: 1 }}
                            />
                        )}
                        <Button
                            title={t('dashboard.end_game')}
                            onPress={() => setShowEndConfirm(true)}
                            variant="danger"
                            size="md"
                            icon={<Ionicons name="stop-circle" size={18} color={Colors.textPrimary} />}
                            style={{ flex: 1 }}
                        />
                    </View>
                </View>
            </ScrollView>

            {/* End Game Confirmation */}
            <ConfirmModal
                visible={showEndConfirm}
                title={t('dashboard.end_game_title')}
                message={t('dashboard.end_game_msg')}
                confirmText={t('dashboard.end_game')}
                variant="danger"
                onConfirm={() => {
                    setShowEndConfirm(false);
                    checkAndHandleVictory();
                    router.replace('/game/victory');
                }}
                onCancel={() => setShowEndConfirm(false)}
            />
          </Animated.View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        gap: Spacing.md,
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: Colors.border,
    },
    headerTitle: {
        fontSize: FontSize.xl,
        fontWeight: '800',
        color: Colors.textPrimary,
    },
    headerSubtitle: {
        fontSize: FontSize.sm,
        color: Colors.textSecondary,
    },
    headerActions: {
        marginLeft: 'auto',
        flexDirection: 'row',
        gap: Spacing.sm,
    },
    iconBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: Colors.border,
    },
    content: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.xxl,
        gap: Spacing.lg,
    },
    section: {
        gap: Spacing.md,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    sectionTitle: {
        fontSize: FontSize.lg,
        fontWeight: '800',
        color: Colors.textPrimary,
    },
    sectionMeta: {
        fontSize: FontSize.sm,
        color: Colors.textMuted,
    },
    playerGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.sm,
        justifyContent: 'space-between',
    },
    gridItem: {
        width: '48%',
        marginBottom: Spacing.sm,
    },
    hint: {
        fontSize: FontSize.xs,
        color: Colors.textMuted,
        textAlign: 'center',
    },
    legendGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.sm,
        backgroundColor: Colors.surface,
        padding: Spacing.md,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    legendRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
        width: '45%',
    },
    legendItem: {
        fontSize: FontSize.sm,
        color: Colors.textSecondary,
        fontWeight: '500',
    },
    actionsRow: {
        flexDirection: 'row',
        gap: Spacing.sm,
    },
});
