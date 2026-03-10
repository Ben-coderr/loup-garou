import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useGameStore } from '../../store/gameStore';
import { ROLE_MAP } from '../../data/roles';
import { PlayerCard } from '../../components/game/PlayerCard';
import { Button } from '../../components/ui/Button';

export default function NightScreen() {
    const router = useRouter();
    const {
        players, assignedRoles, currentRound, getNightQueue,
        nightActionIndex, advanceNightAction, recordNightAction,
        setWerewolfVictim, werewolfVictimId,
        witchPotions, useWitchHeal, useWitchPoison,
        setLovers, lovers,
        startDay, addEvent,
    } = useGameStore();

    const [selectedTarget, setSelectedTarget] = useState<string | null>(null);

    const nightQueue = useMemo(() => getNightQueue(), [players, assignedRoles, currentRound]);
    const currentRoleId = nightQueue[nightActionIndex];
    const currentRole = currentRoleId ? ROLE_MAP[currentRoleId] : null;
    const isFinished = nightActionIndex >= nightQueue.length;

    const alivePlayers = players.filter(p => p.isAlive);

    const handleSelectPlayer = (playerId: string) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setSelectedTarget(prev => prev === playerId ? null : playerId);
    };

    const handleConfirmAction = () => {
        if (!currentRole) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

        // Handle specific roles
        if (currentRole.id === 'werewolf' || currentRole.id === 'alpha_werewolf' || currentRole.id === 'wolf_cub') {
            if (selectedTarget) {
                setWerewolfVictim(selectedTarget);
                recordNightAction(currentRole.id, selectedTarget, 'chose victim');
                addEvent({
                    round: currentRound,
                    phase: 'night',
                    type: 'night_action',
                    description: `Werewolves chose their victim.`,
                    playerId: selectedTarget,
                    isPublic: false,
                });
            }
        } else if (currentRole.id === 'seer') {
            if (selectedTarget) {
                const targetRole = ROLE_MAP[assignedRoles[selectedTarget]];
                const faction = targetRole?.faction || 'villager';
                recordNightAction(currentRole.id, selectedTarget, `faction: ${faction}`);
                addEvent({
                    round: currentRound,
                    phase: 'night',
                    type: 'night_action',
                    description: `Seer investigated ${players.find(p => p.id === selectedTarget)?.name}: ${faction}`,
                    playerId: selectedTarget,
                    isPublic: false,
                });
            }
        } else if (currentRole.id === 'cupid') {
            // For Cupid, we'd need two selections. Simplified: first and second tap.
            if (selectedTarget) {
                recordNightAction(currentRole.id, selectedTarget, 'linked lovers');
            }
        } else if (currentRole.id === 'bodyguard') {
            if (selectedTarget) {
                recordNightAction(currentRole.id, selectedTarget, 'protected');
                addEvent({
                    round: currentRound,
                    phase: 'night',
                    type: 'night_action',
                    description: `Bodyguard protected ${players.find(p => p.id === selectedTarget)?.name}.`,
                    isPublic: false,
                });
            }
        } else {
            // Generic role action
            if (selectedTarget) {
                recordNightAction(currentRole.id, selectedTarget);
            }
        }

        setSelectedTarget(null);
        advanceNightAction();
    };

    const handleSkipRole = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setSelectedTarget(null);
        advanceNightAction();
    };

    const handleEndNight = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        addEvent({
            round: currentRound,
            phase: 'night',
            type: 'phase_change',
            description: `Night ${currentRound} ends. The sun rises on the village.`,
            isPublic: true,
        });
        startDay();
        router.push('/game/day');
    };

    // Night finished — transition
    if (isFinished) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.centered}>
                    <View style={[styles.phaseIcon, { backgroundColor: Colors.mayor + '20' }]}>
                        <Ionicons name="sunny" size={56} color={Colors.mayor} />
                    </View>
                    <Text style={styles.phaseTitle}>Night {currentRound} Complete</Text>
                    <Text style={styles.phaseDesc}>
                        {werewolfVictimId
                            ? `The Werewolves have chosen their victim...`
                            : 'The night passes peacefully.'}
                    </Text>
                    <Button
                        title="☀️  Begin Day Phase"
                        onPress={handleEndNight}
                        variant="primary"
                        size="lg"
                    />
                    <Button
                        title="View Dashboard"
                        onPress={() => router.push('/game/dashboard')}
                        variant="ghost"
                        size="md"
                    />
                </View>
            </SafeAreaView>
        );
    }

    // Night phase UI
    const roleColor = currentRole?.faction === 'werewolf' ? Colors.werewolf : currentRole?.faction === 'solo' ? Colors.accent : Colors.villager;

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.nightHeader}>
                <View style={styles.roundBadge}>
                    <Ionicons name="moon" size={16} color={Colors.primaryLight} />
                    <Text style={styles.roundText}>Night {currentRound}</Text>
                </View>
                <Text style={styles.stepText}>
                    Step {nightActionIndex + 1} of {nightQueue.length}
                </Text>
                <TouchableOpacity
                    style={styles.dashboardBtn}
                    onPress={() => router.push('/game/dashboard')}
                >
                    <Ionicons name="grid" size={20} color={Colors.textSecondary} />
                </TouchableOpacity>
            </View>

            {/* Progress */}
            <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${((nightActionIndex + 1) / nightQueue.length) * 100}%`, backgroundColor: roleColor }]} />
            </View>

            {/* Role Action Card */}
            <View style={[styles.actionCard, { borderColor: roleColor + '50' }]}>
                <View style={[styles.actionIcon, { backgroundColor: roleColor + '20' }]}>
                    <Ionicons name={currentRole?.icon as any || 'moon'} size={36} color={roleColor} />
                </View>
                <Text style={[styles.actionRoleName, { color: roleColor }]}>{currentRole?.name}</Text>
                <Text style={styles.actionPrompt}>{currentRole?.actionPrompt}</Text>

                {/* Witch special UI */}
                {currentRole?.id === 'witch' && werewolfVictimId && (
                    <View style={styles.witchInfo}>
                        <Text style={styles.witchLabel}>Victim tonight: {players.find(p => p.id === werewolfVictimId)?.name}</Text>
                        {!witchPotions.healUsed && (
                            <Button
                                title="🧪 Use Healing Potion"
                                onPress={() => { useWitchHeal(); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); }}
                                variant="secondary"
                                size="sm"
                            />
                        )}
                    </View>
                )}
                {currentRole?.id === 'witch' && !witchPotions.poisonUsed && (
                    <Text style={styles.witchLabel}>☠️ Poison available — select a target below</Text>
                )}
            </View>

            {/* Player Selection Grid */}
            <Text style={styles.selectLabel}>Select a target:</Text>
            <ScrollView contentContainerStyle={styles.playerGrid} showsVerticalScrollIndicator={false}>
                {alivePlayers.map(player => (
                    <PlayerCard
                        key={player.id}
                        player={player}
                        roleId={assignedRoles[player.id]}
                        selected={selectedTarget === player.id}
                        onPress={() => handleSelectPlayer(player.id)}
                    />
                ))}
            </ScrollView>

            {/* Bottom Actions */}
            <View style={styles.bottomBar}>
                <Button
                    title="Skip"
                    onPress={handleSkipRole}
                    variant="ghost"
                    size="md"
                />
                <Button
                    title="Confirm"
                    onPress={handleConfirmAction}
                    variant="primary"
                    size="md"
                    disabled={!selectedTarget && currentRole?.nightOrder !== 0}
                    style={{ flex: 1 }}
                />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.nightSky,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: Spacing.xl,
        gap: Spacing.md,
    },
    phaseIcon: {
        width: 120,
        height: 120,
        borderRadius: 60,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.md,
    },
    phaseTitle: {
        fontSize: FontSize.hero,
        fontWeight: '900',
        color: Colors.textPrimary,
    },
    phaseDesc: {
        fontSize: FontSize.md,
        color: Colors.textSecondary,
        textAlign: 'center',
        marginBottom: Spacing.lg,
    },
    nightHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        gap: Spacing.md,
    },
    roundBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
        backgroundColor: Colors.primaryMuted,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.full,
    },
    roundText: {
        color: Colors.primaryLight,
        fontSize: FontSize.sm,
        fontWeight: '700',
    },
    stepText: {
        flex: 1,
        color: Colors.textMuted,
        fontSize: FontSize.sm,
        fontWeight: '600',
    },
    dashboardBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: Colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
    },
    progressBar: {
        height: 3,
        backgroundColor: Colors.surface,
        marginHorizontal: Spacing.lg,
        borderRadius: 2,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 2,
    },
    actionCard: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.xl,
        borderWidth: 1,
        margin: Spacing.lg,
        padding: Spacing.lg,
        alignItems: 'center',
        gap: Spacing.sm,
        ...Shadow.md,
    },
    actionIcon: {
        width: 72,
        height: 72,
        borderRadius: 36,
        alignItems: 'center',
        justifyContent: 'center',
    },
    actionRoleName: {
        fontSize: FontSize.xl,
        fontWeight: '900',
    },
    actionPrompt: {
        fontSize: FontSize.md,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
    },
    witchInfo: {
        backgroundColor: Colors.surfaceHighlight,
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        width: '100%',
        alignItems: 'center',
        gap: Spacing.sm,
        marginTop: Spacing.sm,
    },
    witchLabel: {
        fontSize: FontSize.sm,
        color: Colors.accent,
        fontWeight: '600',
        textAlign: 'center',
    },
    selectLabel: {
        color: Colors.textMuted,
        fontSize: FontSize.sm,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 1,
        paddingHorizontal: Spacing.lg,
        marginBottom: Spacing.sm,
    },
    playerGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: Spacing.lg,
        gap: Spacing.sm,
        paddingBottom: Spacing.md,
    },
    bottomBar: {
        flexDirection: 'row',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        gap: Spacing.md,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        backgroundColor: Colors.nightSky,
    },
});
