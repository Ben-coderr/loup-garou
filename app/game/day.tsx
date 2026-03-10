import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useGameStore } from '../../store/gameStore';
import { useSettingsStore } from '../../store/settingsStore';
import { useTimer } from '../../hooks/useTimer';
import { PlayerCard } from '../../components/game/PlayerCard';
import { Button } from '../../components/ui/Button';
import { ConfirmModal } from '../../components/ui/ConfirmModal';

type DaySubPhase = 'announcement' | 'discussion' | 'nomination' | 'voting' | 'elimination';

export default function DayScreen() {
    const router = useRouter();
    const {
        players, currentRound, werewolfVictimId, assignedRoles,
        eliminatePlayer, recordVote, startNight, setMayor,
        addEvent, checkAndHandleVictory, mayorId,
    } = useGameStore();
    const { discussionTimerMinutes } = useSettingsStore();

    const [subPhase, setSubPhase] = useState<DaySubPhase>('announcement');
    const [nominations, setNominations] = useState<string[]>([]);
    const [votes, setVotes] = useState<Record<string, string[]>>({});
    const [activeCandidate, setActiveCandidate] = useState<string | null>(null);
    const [confirmElim, setConfirmElim] = useState<string | null>(null);
    const [revealRole, setRevealRole] = useState(true);

    const alivePlayers = players.filter(p => p.isAlive);
    const victim = players.find(p => p.id === werewolfVictimId);

    const timer = useTimer({
        initialSeconds: discussionTimerMinutes * 60,
        onHalf: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
        onEnd: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
    });

    // ─── Announcement Phase ───
    if (subPhase === 'announcement') {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.centered}>
                    <View style={[styles.phaseIcon, { backgroundColor: Colors.mayor + '20' }]}>
                        <Ionicons name="sunny" size={56} color={Colors.mayor} />
                    </View>
                    <Text style={styles.phaseTitle}>Day {currentRound}</Text>
                    {victim && victim.isAlive === false ? (
                        <>
                            <Text style={styles.announcement}>The village wakes to find...</Text>
                            <View style={styles.victimCard}>
                                <Ionicons name="skull" size={32} color={Colors.deadRed} />
                                <Text style={styles.victimName}>{victim.name}</Text>
                                <Text style={styles.victimNote}>was eliminated during the night</Text>
                            </View>
                        </>
                    ) : (
                        <Text style={styles.announcement}>The night passes peacefully. No one was eliminated.</Text>
                    )}
                    <Button
                        title="Begin Discussion"
                        onPress={() => { setSubPhase('discussion'); timer.start(); }}
                        variant="primary"
                        size="lg"
                    />
                    <Button
                        title="Skip to Nominations"
                        onPress={() => setSubPhase('nomination')}
                        variant="ghost"
                        size="md"
                    />
                </View>
            </SafeAreaView>
        );
    }

    // ─── Discussion Phase ───
    if (subPhase === 'discussion') {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.nightHeader}>
                    <View style={[styles.roundBadge, { backgroundColor: Colors.daySky + '30' }]}>
                        <Ionicons name="sunny" size={16} color={Colors.mayor} />
                        <Text style={[styles.roundText, { color: Colors.mayor }]}>Day {currentRound}</Text>
                    </View>
                    <TouchableOpacity
                        style={styles.dashboardBtn}
                        onPress={() => router.push('/game/dashboard')}
                    >
                        <Ionicons name="grid" size={20} color={Colors.textSecondary} />
                    </TouchableOpacity>
                </View>

                <View style={styles.centered}>
                    <Text style={styles.timerLabel}>Discussion Time</Text>
                    <Text style={[styles.timerDisplay, timer.progress < 0.25 && { color: Colors.danger }]}>
                        {timer.display}
                    </Text>

                    {/* Timer progress ring (simplified bar) */}
                    <View style={styles.timerBar}>
                        <View style={[styles.timerFill, { width: `${timer.progress * 100}%`, backgroundColor: timer.progress < 0.25 ? Colors.danger : Colors.primary }]} />
                    </View>

                    <View style={styles.timerControls}>
                        <Button
                            title={timer.isRunning ? 'Pause' : 'Resume'}
                            onPress={timer.isRunning ? timer.pause : timer.start}
                            variant="secondary"
                            size="md"
                            icon={<Ionicons name={timer.isRunning ? 'pause' : 'play'} size={18} color={Colors.textPrimary} />}
                        />
                        <Button
                            title="Reset"
                            onPress={timer.reset}
                            variant="ghost"
                            size="md"
                        />
                    </View>

                    <Button
                        title="Proceed to Nominations"
                        onPress={() => { timer.pause(); setSubPhase('nomination'); }}
                        variant="primary"
                        size="lg"
                        fullWidth
                        style={{ marginTop: Spacing.xl }}
                    />
                </View>
            </SafeAreaView>
        );
    }

    // ─── Nomination Phase ───
    if (subPhase === 'nomination') {
        const toggleNomination = (playerId: string) => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setNominations(prev =>
                prev.includes(playerId) ? prev.filter(id => id !== playerId) : [...prev, playerId]
            );
        };

        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.nightHeader}>
                    <View style={[styles.roundBadge, { backgroundColor: Colors.daySky + '30' }]}>
                        <Ionicons name="hand-left" size={16} color={Colors.primary} />
                        <Text style={[styles.roundText, { color: Colors.primary }]}>Nominations</Text>
                    </View>
                    <Text style={styles.stepText}>{nominations.length} nominated</Text>
                </View>

                <Text style={styles.selectLabel}>Tap to nominate suspects:</Text>
                <ScrollView contentContainerStyle={styles.playerGrid} showsVerticalScrollIndicator={false}>
                    {alivePlayers.map(player => (
                        <PlayerCard
                            key={player.id}
                            player={player}
                            selected={nominations.includes(player.id)}
                            onPress={() => toggleNomination(player.id)}
                        />
                    ))}
                </ScrollView>

                <View style={styles.bottomBar}>
                    <Button
                        title="Proceed to Vote"
                        onPress={() => {
                            if (nominations.length > 0) {
                                setSubPhase('voting');
                                setActiveCandidate(nominations[0]);
                            }
                        }}
                        variant="primary"
                        size="lg"
                        fullWidth
                        disabled={nominations.length === 0}
                    />
                </View>
            </SafeAreaView>
        );
    }

    // ─── Voting Phase ───
    if (subPhase === 'voting') {
        const currentCandidate = players.find(p => p.id === activeCandidate);
        const currentVoters = votes[activeCandidate || ''] || [];
        const currentCandidateIndex = nominations.indexOf(activeCandidate || '');

        const toggleVoter = (voterId: string) => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setVotes(prev => {
                const current = prev[activeCandidate || ''] || [];
                if (current.includes(voterId)) {
                    return { ...prev, [activeCandidate || '']: current.filter(id => id !== voterId) };
                }
                return { ...prev, [activeCandidate || '']: [...current, voterId] };
            });
        };

        const getVoteCount = (candidateId: string) => {
            const voterList = votes[candidateId] || [];
            let count = voterList.length;
            if (mayorId && voterList.includes(mayorId)) count += 1;
            return count;
        };

        const handleNextCandidate = () => {
            if (activeCandidate) {
                recordVote(activeCandidate, votes[activeCandidate] || []);
            }
            if (currentCandidateIndex < nominations.length - 1) {
                setActiveCandidate(nominations[currentCandidateIndex + 1]);
            } else {
                // All candidates voted — find winner
                let maxVotes = 0;
                let maxCandidateId = nominations[0];
                nominations.forEach(id => {
                    const count = getVoteCount(id);
                    if (count > maxVotes) {
                        maxVotes = count;
                        maxCandidateId = id;
                    }
                });
                recordVote(activeCandidate!, votes[activeCandidate!] || []);
                setConfirmElim(maxCandidateId);
                setSubPhase('elimination');
            }
        };

        const eligibleVoters = alivePlayers.filter(p => p.id !== activeCandidate);

        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.nightHeader}>
                    <View style={[styles.roundBadge, { backgroundColor: Colors.danger + '20' }]}>
                        <Ionicons name="hand-left" size={16} color={Colors.danger} />
                        <Text style={[styles.roundText, { color: Colors.danger }]}>Voting</Text>
                    </View>
                    <Text style={styles.stepText}>
                        Candidate {currentCandidateIndex + 1}/{nominations.length}
                    </Text>
                </View>

                <View style={styles.votingHeader}>
                    <Text style={styles.votingFor}>Votes for:</Text>
                    <Text style={styles.candidateName}>{currentCandidate?.name}</Text>
                    <Text style={styles.voteTotal}>{getVoteCount(activeCandidate || '')} votes</Text>
                </View>

                <Text style={styles.selectLabel}>Tap voters:</Text>
                <ScrollView contentContainerStyle={styles.playerGrid} showsVerticalScrollIndicator={false}>
                    {eligibleVoters.map(player => (
                        <PlayerCard
                            key={player.id}
                            player={player}
                            selected={currentVoters.includes(player.id)}
                            onPress={() => toggleVoter(player.id)}
                        />
                    ))}
                </ScrollView>

                <View style={styles.bottomBar}>
                    <Button
                        title={currentCandidateIndex < nominations.length - 1 ? 'Next Candidate' : 'Tally Votes'}
                        onPress={handleNextCandidate}
                        variant="primary"
                        size="lg"
                        fullWidth
                    />
                </View>
            </SafeAreaView>
        );
    }

    // ─── Elimination Phase ───
    if (subPhase === 'elimination' && confirmElim) {
        const eliminatedPlayer = players.find(p => p.id === confirmElim);

        const handleConfirmElimination = () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            eliminatePlayer(confirmElim, 'day', revealRole);
            addEvent({
                round: currentRound,
                phase: 'day',
                type: 'vote',
                description: `Village voted to eliminate ${eliminatedPlayer?.name}.`,
                playerId: confirmElim,
                isPublic: true,
            });

            // Check for victory
            const winner = checkAndHandleVictory();
            if (winner) {
                router.replace('/game/victory');
            } else {
                // Next night
                addEvent({
                    round: currentRound,
                    phase: 'day',
                    type: 'phase_change',
                    description: `Day ${currentRound} ends. Night falls...`,
                    isPublic: true,
                });
                startNight();
                router.replace('/game/night');
            }
        };

        return (
            <SafeAreaView style={styles.container}>
                <ConfirmModal
                    visible={true}
                    title="Confirm Elimination"
                    message={`The village has voted to eliminate ${eliminatedPlayer?.name}. Confirm?`}
                    confirmText="Eliminate"
                    cancelText="Cancel"
                    variant="danger"
                    onConfirm={handleConfirmElimination}
                    onCancel={() => setSubPhase('voting')}
                />
                <View style={styles.centered}>
                    <Text style={styles.phaseTitle}>Vote Result</Text>
                    <View style={styles.eliminationCard}>
                        <Text style={styles.eliminationName}>{eliminatedPlayer?.name}</Text>
                        <Text style={styles.eliminationVotes}>received the most votes</Text>
                    </View>
                    <TouchableOpacity
                        style={styles.revealToggle}
                        onPress={() => setRevealRole(!revealRole)}
                    >
                        <Ionicons name={revealRole ? 'eye' : 'eye-off'} size={20} color={Colors.textSecondary} />
                        <Text style={styles.revealText}>{revealRole ? 'Will reveal role' : 'Role hidden'}</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return null;
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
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
    announcement: {
        fontSize: FontSize.md,
        color: Colors.textSecondary,
        textAlign: 'center',
        marginBottom: Spacing.md,
    },
    victimCard: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: Colors.deadRed + '30',
        padding: Spacing.lg,
        alignItems: 'center',
        gap: Spacing.sm,
        marginBottom: Spacing.lg,
    },
    victimName: {
        fontSize: FontSize.xxl,
        fontWeight: '900',
        color: Colors.deadRed,
    },
    victimNote: {
        fontSize: FontSize.md,
        color: Colors.textMuted,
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
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.full,
    },
    roundText: {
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
    timerLabel: {
        fontSize: FontSize.lg,
        fontWeight: '700',
        color: Colors.textSecondary,
        textTransform: 'uppercase',
        letterSpacing: 2,
    },
    timerDisplay: {
        fontSize: 72,
        fontWeight: '900',
        color: Colors.primary,
        fontVariant: ['tabular-nums'],
    },
    timerBar: {
        width: '100%',
        height: 6,
        backgroundColor: Colors.surface,
        borderRadius: 3,
        overflow: 'hidden',
    },
    timerFill: {
        height: '100%',
        borderRadius: 3,
    },
    timerControls: {
        flexDirection: 'row',
        gap: Spacing.md,
        marginTop: Spacing.md,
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
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        backgroundColor: Colors.background,
    },
    votingHeader: {
        alignItems: 'center',
        paddingVertical: Spacing.md,
        gap: Spacing.xs,
    },
    votingFor: {
        fontSize: FontSize.sm,
        color: Colors.textMuted,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    candidateName: {
        fontSize: FontSize.xxl,
        fontWeight: '900',
        color: Colors.danger,
    },
    voteTotal: {
        fontSize: FontSize.lg,
        fontWeight: '700',
        color: Colors.primary,
    },
    eliminationCard: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: Colors.danger + '30',
        padding: Spacing.lg,
        alignItems: 'center',
        gap: Spacing.sm,
    },
    eliminationName: {
        fontSize: FontSize.xxl,
        fontWeight: '900',
        color: Colors.danger,
    },
    eliminationVotes: {
        fontSize: FontSize.md,
        color: Colors.textMuted,
    },
    revealToggle: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.md,
        borderRadius: BorderRadius.md,
        backgroundColor: Colors.surface,
    },
    revealText: {
        color: Colors.textSecondary,
        fontSize: FontSize.sm,
        fontWeight: '600',
    },
});
