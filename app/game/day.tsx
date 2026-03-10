import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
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
import { getRoleImage } from '../../constants/roleImages';
import { ROLE_MAP } from '../../data/roles';

type DaySubPhase = 'announcement' | 'discussion' | 'nomination' | 'voting' | 'elimination';

export default function DayScreen() {
    const router = useRouter();
    const {
        players, currentRound, werewolfVictimId, assignedRoles,
        eliminatePlayer, recordVote, startNight,
        addEvent, checkAndHandleVictory, mayorId, events,
        triggerBoucEmissaire, disableVote, clearRavenMark
    } = useGameStore();
    const { discussionTimerMinutes } = useSettingsStore();

    const [subPhase, setSubPhase] = useState<DaySubPhase>('announcement');
    const [nominations, setNominations] = useState<string[]>([]);
    const [votes, setVotes] = useState<Record<string, string[]>>({});
    const [activeCandidate, setActiveCandidate] = useState<string | null>(null);
    const [confirmElim, setConfirmElim] = useState<string | null>(null);
    const [revealRole, setRevealRole] = useState(true);
    const [isTie, setIsTie] = useState(false);
    const [tiedCandidates, setTiedCandidates] = useState<string[]>([]);

    const alivePlayers = players.filter(p => p.isAlive);

    const timer = useTimer({
        initialSeconds: discussionTimerMinutes * 60,
        onHalf: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
        onEnd: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
    });

    // ─── Announcement Phase ───
    if (subPhase === 'announcement') {
        const nightEvents = events.filter(e => e.round === currentRound && e.phase === 'night' && e.isPublic);

        return (
            <SafeAreaView style={styles.container}>
                <ScrollView contentContainerStyle={styles.centered} showsVerticalScrollIndicator={false}>
                    <View style={[styles.phaseIcon, { backgroundColor: Colors.mayor + '20' }]}>
                        <Ionicons name="sunny" size={56} color={Colors.mayor} />
                    </View>
                    <Text style={styles.phaseTitle}>Jour {currentRound}</Text>
                    
                    <View style={styles.summaryBox}>
                        <Text style={styles.summaryTitle}>Bilan de la Nuit</Text>
                        {nightEvents.length > 0 ? (
                            nightEvents.map((event, idx) => {
                                let iconSource = null;
                                if (event.roleId) {
                                    const role = ROLE_MAP[event.roleId];
                                    iconSource = getRoleImage(event.roleId, role?.faction === 'werewolf' ? 'wolf' : 'village');
                                } else if (event.type === 'elimination' || event.type === 'white_wolf_kill' || event.type === 'second_kill') {
                                    iconSource = getRoleImage('werewolf', 'wolf'); // generic
                                }

                                return (
                                    <View key={idx} style={styles.summaryRow}>
                                        {iconSource ? (
                                            <Image source={iconSource} style={styles.summaryIcon} />
                                        ) : (
                                            <View style={styles.summaryIconPlaceholder} />
                                        )}
                                        <Text style={styles.summaryText}>{event.description}</Text>
                                    </View>
                                );
                            })
                        ) : (
                            <Text style={styles.announcement}>La nuit s'est passée paisiblement. Aucune victime.</Text>
                        )}
                    </View>

                    <Button
                        title="Commencer la Discussion"
                        onPress={() => { setSubPhase('discussion'); timer.start(); }}
                        variant="primary"
                        size="lg"
                        style={{ marginTop: Spacing.md }}
                    />
                    <Button
                        title="Passer aux Nominations"
                        onPress={() => setSubPhase('nomination')}
                        variant="ghost"
                        size="md"
                    />
                </ScrollView>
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
                        <Text style={[styles.roundText, { color: Colors.mayor }]}>Jour {currentRound}</Text>
                    </View>
                    <TouchableOpacity
                        style={styles.dashboardBtn}
                        onPress={() => router.push('/game/dashboard')}
                    >
                        <Ionicons name="grid" size={20} color={Colors.textSecondary} />
                    </TouchableOpacity>
                </View>

                <View style={[styles.centered, { flex: 1 }]}>
                    <Text style={styles.timerLabel}>Temps de Discussion</Text>
                    <Text style={[styles.timerDisplay, timer.progress < 0.25 && { color: Colors.danger }]}>
                        {timer.display}
                    </Text>

                    <View style={styles.timerBar}>
                        <View style={[styles.timerFill, { width: `${timer.progress * 100}%`, backgroundColor: timer.progress < 0.25 ? Colors.danger : Colors.primary }]} />
                    </View>

                    <View style={styles.timerControls}>
                        <Button
                            title={timer.isRunning ? 'Pause' : 'Reprendre'}
                            onPress={timer.isRunning ? timer.pause : timer.start}
                            variant="secondary"
                            size="md"
                            icon={<Ionicons name={timer.isRunning ? 'pause' : 'play'} size={18} color={Colors.textPrimary} />}
                        />
                        <Button
                            title="Réinitialiser"
                            onPress={timer.reset}
                            variant="ghost"
                            size="md"
                        />
                    </View>

                    <Button
                        title="Passer aux Nominations"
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
                    <Text style={styles.stepText}>{nominations.length} nominé(s)</Text>
                </View>

                <Text style={styles.selectLabel}>Sélectionnez les suspects :</Text>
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
                        title="Passer au Vote"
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
            const candidateInfo = players.find(p => p.id === candidateId);
            // v3.0: Corbeau mark adds 2 votes
            if (candidateInfo?.ravenMark) count += 2;
            return count;
        };

        const handleNextCandidate = () => {
            if (activeCandidate) {
                recordVote(activeCandidate, votes[activeCandidate] || []);
            }
            if (currentCandidateIndex < nominations.length - 1) {
                setActiveCandidate(nominations[currentCandidateIndex + 1]);
            } else {
                // All candidates voted — tally totals
                let maxVotes = 0;
                let ties: string[] = [];
                nominations.forEach(id => {
                    const count = getVoteCount(id);
                    if (count > maxVotes) {
                        maxVotes = count;
                        ties = [id];
                    } else if (count === maxVotes) {
                        ties.push(id);
                    }
                });

                // Check Bouc Émissaire alive on tie
                if (ties.length > 1) {
                    const bouc = players.find(p => p.isAlive && (assignedRoles[p.id] === 'scapegoat' || assignedRoles[p.id] === 'bouc_emissaire'));
                    if (bouc) {
                        setIsTie(true);
                        setTiedCandidates(ties);
                        setConfirmElim(bouc.id);
                        setSubPhase('elimination');
                        return;
                    }
                }

                setIsTie(false);
                setConfirmElim(ties[0]); // fallback to first if absolute tie and no Bouc
                setSubPhase('elimination');
            }
        };

        // v3.0: Idiot du village loses vote rights if revealed
        const eligibleVoters = alivePlayers.filter(p => p.id !== activeCandidate && p.canVote !== false);

        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.nightHeader}>
                    <View style={[styles.roundBadge, { backgroundColor: Colors.danger + '20' }]}>
                        <Ionicons name="hand-left" size={16} color={Colors.danger} />
                        <Text style={[styles.roundText, { color: Colors.danger }]}>Vote</Text>
                    </View>
                    <Text style={styles.stepText}>
                        Candidat {currentCandidateIndex + 1}/{nominations.length}
                    </Text>
                </View>

                <View style={styles.votingHeader}>
                    <Text style={styles.votingFor}>Votes contre :</Text>
                    <Text style={styles.candidateName}>{currentCandidate?.name}</Text>
                    <Text style={styles.voteTotal}>{getVoteCount(activeCandidate || '')} voix</Text>
                </View>

                <Text style={styles.selectLabel}>Sélectionnez les votants :</Text>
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
                        title={currentCandidateIndex < nominations.length - 1 ? 'Candidat Suivant' : 'Dépouiller les Votes'}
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
        const roleId = assignedRoles[confirmElim];
        const isIdiot = roleId === 'village_idiot' || roleId === 'idiot_du_village';

        const proceedToNextPhase = () => {
            const winner = checkAndHandleVictory();
            if (winner) {
                router.replace('/game/victory');
            } else {
                addEvent({
                    round: currentRound,
                    phase: 'day',
                    type: 'phase_change',
                    description: `Jour ${currentRound} terminé. La nuit tombe...`,
                    isPublic: true,
                });
                clearRavenMark(); // v3.0: clear marked player
                startNight();
                router.replace('/game/night');
            }
        };

        const handleConfirmElimination = () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);

            if (isTie) {
                triggerBoucEmissaire(tiedCandidates);
            } else {
                eliminatePlayer(confirmElim, 'day', revealRole);
                addEvent({
                    round: currentRound,
                    phase: 'day',
                    type: 'vote',
                    description: `Le village a voté pour éliminer ${eliminatedPlayer?.name}.`,
                    playerId: confirmElim,
                    isPublic: true,
                });
            }

            proceedToNextPhase();
        };

        const handleSaveIdiot = () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            disableVote(confirmElim); // Reveals role, survives, loses vote
            proceedToNextPhase();
        };

        return (
            <SafeAreaView style={styles.container}>
                <ConfirmModal
                    visible={true}
                    title={isTie ? "Égalité !" : "Confirmer l'Élimination"}
                    message={isTie 
                        ? `Égalité ! Le Bouc Émissaire (${eliminatedPlayer?.name}) est sacrifié à la place.`
                        : `Le village a voté pour éliminer ${eliminatedPlayer?.name}. Confirmer ?`}
                    confirmText="Éliminer"
                    cancelText="Annuler"
                    variant="danger"
                    onConfirm={handleConfirmElimination}
                    onCancel={() => { setSubPhase('voting'); setIsTie(false); }}
                />
                <View style={styles.centered}>
                    <Text style={styles.phaseTitle}>Résultat du Vote</Text>
                    <View style={styles.eliminationCard}>
                        <Text style={styles.eliminationName}>{eliminatedPlayer?.name}</Text>
                        <Text style={styles.eliminationVotes}>
                            {isTie ? "Sacrifié (Bouc Émissaire)" : "a reçu le plus de voix"}
                        </Text>
                    </View>

                    {!isTie && isIdiot && (
                        <Button 
                            title="Révéler l'Idiot du Village (Survit)" 
                            onPress={handleSaveIdiot} 
                            variant="secondary" 
                            size="md" 
                            style={{ marginVertical: Spacing.sm }}
                        />
                    )}

                    <TouchableOpacity
                        style={styles.revealToggle}
                        onPress={() => setRevealRole(!revealRole)}
                    >
                        <Ionicons name={revealRole ? 'eye' : 'eye-off'} size={20} color={Colors.textSecondary} />
                        <Text style={styles.revealText}>{revealRole ? 'Rôle sera révélé' : 'Rôle masqué'}</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return null;
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    centered: { paddingVertical: Spacing.xl, alignItems: 'center', paddingHorizontal: Spacing.xl, gap: Spacing.md },
    phaseIcon: {
        width: 120, height: 120, borderRadius: 60,
        alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md,
    },
    phaseTitle: { fontSize: FontSize.hero, fontWeight: '900', color: Colors.textPrimary },
    announcement: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center', marginBottom: Spacing.md },
    summaryBox: {
        width: '100%', backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
        padding: Spacing.lg, borderWidth: 1, borderColor: Colors.border, gap: Spacing.sm,
        marginVertical: Spacing.sm,
    },
    summaryTitle: { fontSize: FontSize.md, fontWeight: '800', color: Colors.textPrimary, marginBottom: Spacing.xs },
    summaryRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
    summaryIcon: { width: 32, height: 32, borderRadius: 8 },
    summaryIconPlaceholder: { width: 32, height: 32, borderRadius: 8, backgroundColor: Colors.border },
    summaryText: { flex: 1, fontSize: FontSize.sm, color: Colors.textSecondary },
    nightHeader: {
        flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, gap: Spacing.md,
    },
    roundBadge: {
        flexDirection: 'row', alignItems: 'center', gap: Spacing.xs,
        paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: BorderRadius.full,
    },
    roundText: { fontSize: FontSize.sm, fontWeight: '700' },
    stepText: { flex: 1, color: Colors.textMuted, fontSize: FontSize.sm, fontWeight: '600' },
    dashboardBtn: {
        width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.surface,
        alignItems: 'center', justifyContent: 'center',
    },
    timerLabel: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.textSecondary, textTransform: 'uppercase', letterSpacing: 2 },
    timerDisplay: { fontSize: 72, fontWeight: '900', color: Colors.primary, fontVariant: ['tabular-nums'] },
    timerBar: { width: '100%', height: 6, backgroundColor: Colors.surface, borderRadius: 3, overflow: 'hidden' },
    timerFill: { height: '100%', borderRadius: 3 },
    timerControls: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.md },
    selectLabel: {
        color: Colors.textMuted, fontSize: FontSize.sm, fontWeight: '600', textTransform: 'uppercase',
        letterSpacing: 1, paddingHorizontal: Spacing.lg, marginBottom: Spacing.sm,
    },
    playerGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: Spacing.lg, gap: Spacing.sm, paddingBottom: Spacing.md },
    bottomBar: {
        paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
        borderTopWidth: 1, borderTopColor: Colors.border, backgroundColor: Colors.background,
    },
    votingHeader: { alignItems: 'center', paddingVertical: Spacing.md, gap: Spacing.xs },
    votingFor: { fontSize: FontSize.sm, color: Colors.textMuted, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1 },
    candidateName: { fontSize: FontSize.xxl, fontWeight: '900', color: Colors.danger },
    voteTotal: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.primary },
    eliminationCard: {
        backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, borderWidth: 1,
        borderColor: Colors.danger + '30', padding: Spacing.lg, alignItems: 'center', gap: Spacing.sm,
    },
    eliminationName: { fontSize: FontSize.xxl, fontWeight: '900', color: Colors.danger },
    eliminationVotes: { fontSize: FontSize.md, color: Colors.textMuted },
    revealToggle: {
        flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: Colors.surface,
    },
    revealText: { color: Colors.textSecondary, fontSize: FontSize.sm, fontWeight: '600' },
});
