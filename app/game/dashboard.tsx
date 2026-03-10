import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useGameStore } from '../../store/gameStore';
import { calculateFactionCounts } from '../../utils/gameLogic';
import { PlayerCard } from '../../components/game/PlayerCard';
import { FactionCounter } from '../../components/game/FactionCounter';
import { EventLog } from '../../components/game/EventLog';
import { Button } from '../../components/ui/Button';
import { ConfirmModal } from '../../components/ui/ConfirmModal';

export default function DashboardScreen() {
    const router = useRouter();
    const {
        players, assignedRoles, currentPhase, currentRound,
        events, lovers, mayorId, undo, undoStack,
        setMayor, checkAndHandleVictory,
    } = useGameStore();

    const [showRoles, setShowRoles] = useState(false);
    const [showEndConfirm, setShowEndConfirm] = useState(false);

    const factionCounts = useMemo(
        () => calculateFactionCounts(players, assignedRoles),
        [players, assignedRoles]
    );

    const phaseLabel = currentPhase === 'night'
        ? `🌙 Night ${currentRound}`
        : currentPhase === 'day' || currentPhase === 'vote'
            ? `☀️ Day ${currentRound}`
            : currentPhase === 'victory'
                ? '🏆 Game Over'
                : '⚙️ Setup';

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
                </TouchableOpacity>
                <View>
                    <Text style={styles.headerTitle}>Dashboard</Text>
                    <Text style={styles.headerSubtitle}>{phaseLabel}</Text>
                </View>
                <View style={styles.headerActions}>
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
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Players</Text>
                        <Text style={styles.sectionMeta}>
                            {players.filter(p => p.isAlive).length} alive / {players.length} total
                        </Text>
                    </View>
                    <View style={styles.playerGrid}>
                        {players.map(player => (
                            <PlayerCard
                                key={player.id}
                                player={player}
                                roleId={assignedRoles[player.id]}
                                showRole={showRoles}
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
                    <Text style={styles.hint}>Appuyez pour assigner le Maire · Maintenez enfoncé pour options</Text>
                </View>

                {/* Badge Legend */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Légende des Statuts</Text>
                    <View style={styles.legendGrid}>
                        <View style={styles.legendRow}><Ionicons name="shield-checkmark" size={14} color={Colors.alive} /><Text style={styles.legendItem}>Protégé</Text></View>
                        <View style={styles.legendRow}><Ionicons name="bug" size={14} color={Colors.werewolf} /><Text style={styles.legendItem}>Infecté</Text></View>
                        <View style={styles.legendRow}><Ionicons name="flash" size={14} color={Colors.warning} /><Text style={styles.legendItem}>Corbeau</Text></View>
                        <View style={styles.legendRow}><Ionicons name="musical-notes" size={14} color={Colors.lover} /><Text style={styles.legendItem}>Envoûté</Text></View>
                        <View style={styles.legendRow}><Ionicons name="ban" size={14} color={Colors.deadRed} /><Text style={styles.legendItem}>Pas de vote</Text></View>
                        <View style={styles.legendRow}><Ionicons name="star" size={14} color={Colors.mayor} /><Text style={styles.legendItem}>Maire</Text></View>
                    </View>
                </View>

                {/* Event Log */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Event Log</Text>
                    <EventLog events={events} maxHeight={400} />
                </View>

                {/* Game Controls */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Actions</Text>
                    <View style={styles.actionsRow}>
                        {currentPhase === 'night' && (
                            <Button
                                title="Night Phase"
                                onPress={() => router.push('/game/night')}
                                variant="secondary"
                                size="md"
                                icon={<Ionicons name="moon" size={18} color={Colors.primaryLight} />}
                                style={{ flex: 1 }}
                            />
                        )}
                        {(currentPhase === 'day' || currentPhase === 'vote') && (
                            <Button
                                title="Day Phase"
                                onPress={() => router.push('/game/day')}
                                variant="secondary"
                                size="md"
                                icon={<Ionicons name="sunny" size={18} color={Colors.mayor} />}
                                style={{ flex: 1 }}
                            />
                        )}
                        <Button
                            title="End Game"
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
                title="End Game?"
                message="Are you sure you want to end this game? This cannot be undone."
                confirmText="End Game"
                variant="danger"
                onConfirm={() => {
                    setShowEndConfirm(false);
                    checkAndHandleVictory();
                    router.replace('/game/victory');
                }}
                onCancel={() => setShowEndConfirm(false)}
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
