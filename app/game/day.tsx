import { ThemedText as Text } from '../../components/ui/ThemedText';
import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Image, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useGameStore } from '../../store/gameStore';
import { useSettingsStore } from '../../store/settingsStore';
import { useTimer } from '../../hooks/useTimer';
import { useTranslation } from '../../hooks/useTranslation';
import { PlayerCard } from '../../components/game/PlayerCard';
import { Button } from '../../components/ui/Button';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { getRoleImage } from '../../constants/roleImages';
import { ROLE_MAP } from '../../data/roles';
import { GameOverlays } from '../../components/game/GameOverlays';

type DaySubPhase = 'announcement' | 'discussion' | 'nomination' | 'corbeau_action' | 'voting' | 'elimination';

export default function DayScreen() {
    const router = useRouter();
    const {
        players, currentRound, werewolfVictimId, assignedRoles,
        eliminatePlayer, recordVote, startNight,
        addEvent, checkAndHandleVictory, mayorId, events,
        triggerBoucEmissaire, disableVote, clearRavenMark, winningFaction,
        pendingEliminationReveals, pendingHunterKill,
        clearMuteAfterVote, markWithRaven
    } = useGameStore();
    const { discussionTimerMinutes, tieBreakRule } = useSettingsStore();
    const { t, isRTL } = useTranslation();

    // Auto-win routing
    React.useEffect(() => {
        if (winningFaction) {
            router.replace('/game/victory');
        }
    }, [winningFaction, router]);

    const [subPhase, setSubPhase] = useState<DaySubPhase>('announcement');
    const [nominations, setNominations] = useState<string[]>([]);
    const [votes, setVotes] = useState<Record<string, string[]>>({});
    const [activeCandidate, setActiveCandidate] = useState<string | null>(null);
    const [confirmElim, setConfirmElim] = useState<string | null>(null);
    const [revealRole, setRevealRole] = useState(true);
    const [eliminationConfirmed, setEliminationConfirmed] = useState(false);
    const [showRoles, setShowRoles] = useState(false); // Leader visibility toggle
    const [isTie, setIsTie] = useState(false);
    const [tiedCandidates, setTiedCandidates] = useState<string[]>([]);
    const [isSuicideSelecting, setIsSuicideSelecting] = useState(false);
    const [selectedSuicides, setSelectedSuicides] = useState<string[]>([]);
    const [isSuicideAction, setIsSuicideAction] = useState(false);

    const [corbeauTarget, setCorbeauTarget] = useState<string | null>(null);

    const alivePlayers = players.filter(p => p.isAlive);
    const hasAliveCorbeau = alivePlayers.some(p => assignedRoles[p.id] === 'corbeau');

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
                    <Text style={styles.phaseTitle}>{t('day_screen.day_badge', { round: currentRound })}</Text>
                    
                    <View style={styles.summaryBox}>
                        <Text style={styles.summaryTitle}>{t('day_screen.night_summary_title')}</Text>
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
                                    <View key={idx} style={[styles.summaryRow, isRTL && { flexDirection: 'row-reverse' }]}>
                                        {iconSource ? (
                                            <Image source={iconSource} style={styles.summaryIcon} />
                                        ) : (
                                            <View style={styles.summaryIconPlaceholder} />
                                        )}
                                        <Text style={[styles.summaryText, isRTL && { textAlign: 'right' }]}>{event.description}</Text>
                                    </View>
                                );
                            })
                        ) : (
                            <Text style={styles.announcement}>{t('day_screen.night_peaceful')}</Text>
                        )}
                    </View>

                    <Button
                        title={t('day_screen.start_discussion')}
                        onPress={() => { setSubPhase('discussion'); timer.start(); }}
                        variant="primary"
                        size="lg"
                        style={{ marginTop: Spacing.md }}
                    />
                    <Button
                        title={t('day_screen.go_to_nominations')}
                        onPress={() => setSubPhase('nomination')}
                        variant="ghost"
                        size="md"
                    />
                </ScrollView>
                <GameOverlays />
            </SafeAreaView>
        );
    }

    // ─── Discussion Phase ───
    if (subPhase === 'discussion') {
        return (
            <SafeAreaView style={styles.container}>
                <View style={[styles.nightHeader, isRTL && { flexDirection: 'row-reverse' }]}>
                    <View style={[styles.roundBadge, { backgroundColor: Colors.daySky + '30' }, isRTL && { flexDirection: 'row-reverse' }]}>
                        <Ionicons name="sunny" size={16} color={Colors.mayor} />
                        <Text style={[styles.roundText, { color: Colors.mayor }]}>{t('day_screen.day_badge', { round: currentRound })}</Text>
                    </View>
                    <View style={[styles.headerActions, isRTL && { flexDirection: 'row-reverse', marginLeft: 0, marginRight: 'auto' }]}>
                        <TouchableOpacity 
                            onPress={() => setShowRoles(!showRoles)} 
                            style={styles.leaderToggle}
                        >
                            <Ionicons name={showRoles ? "eye-off" : "eye"} size={18} color={Colors.primary} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.dashboardBtn}
                            onPress={() => router.push('/game/dashboard')}
                        >
                            <Ionicons name="grid" size={20} color={Colors.textSecondary} />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={[styles.centered, { flex: 1 }]}>
                    <Text style={styles.timerLabel}>{t('day_screen.discussion_time')}</Text>
                    <Text style={[styles.timerDisplay, timer.progress < 0.25 && { color: Colors.danger }]}>
                        {timer.display}
                    </Text>

                    <View style={styles.timerBar}>
                        <View style={[styles.timerFill, { width: `${timer.progress * 100}%`, backgroundColor: timer.progress < 0.25 ? Colors.danger : Colors.primary }, isRTL && { right: 0, position: 'absolute' }]} />
                    </View>

                    <View style={[styles.timerControls, isRTL && { flexDirection: 'row-reverse' }]}>
                        <Button
                            title={timer.isRunning ? t('day_screen.timer_pause') : t('day_screen.timer_resume')}
                            onPress={timer.isRunning ? timer.pause : timer.start}
                            variant="secondary"
                            size="md"
                            icon={<Ionicons name={timer.isRunning ? 'pause' : 'play'} size={18} color={Colors.textPrimary} />}
                        />
                        <Button
                            title={t('day_screen.timer_reset')}
                            onPress={timer.reset}
                            variant="ghost"
                            size="md"
                        />
                    </View>

                    <Button
                        title={t('day_screen.go_to_nominations')}
                        onPress={() => { timer.pause(); setSubPhase('nomination'); }}
                        variant="primary"
                        size="lg"
                        fullWidth
                        style={{ marginTop: Spacing.xl }}
                    />

                    <Button
                        title={t('day_screen.signal_suicide')}
                        onPress={() => {
                            setSelectedSuicides([]);
                            setIsSuicideSelecting(true);
                        }}
                        variant="ghost"
                        size="md"
                        style={{ marginTop: Spacing.md }}
                        icon={<Ionicons name="heart-dislike" size={18} color={Colors.danger} />}
                    />
                </View>

                {/* Suicide Selection Modal */}
                <Modal
                    visible={isSuicideSelecting}
                    animationType="slide"
                    transparent={true}
                    onRequestClose={() => setIsSuicideSelecting(false)}
                >
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <View style={[styles.modalHeader, isRTL && { flexDirection: 'row-reverse' }]}>
                                <Text style={styles.modalTitle}>{t('day_screen.suicide_title')}</Text>
                                <TouchableOpacity onPress={() => setIsSuicideSelecting(false)}>
                                    <Ionicons name="close" size={24} color={Colors.textPrimary} />
                                </TouchableOpacity>
                            </View>

                            <ScrollView contentContainerStyle={styles.playerGrid} showsVerticalScrollIndicator={false}>
                                {alivePlayers.map(player => (
                                    <View key={player.id} style={styles.gridItemWrapper}>
                                        <PlayerCard
                                            player={player}
                                            roleId={showRoles ? assignedRoles[player.id] : undefined}
                                            showRole={showRoles}
                                            selected={selectedSuicides.includes(player.id)}
                                            onPress={() => {
                                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                                                setSelectedSuicides(prev => 
                                                    prev.includes(player.id) ? prev.filter(id => id !== player.id) : [...prev, player.id]
                                                );
                                            }}
                                        />
                                    </View>
                                ))}
                            </ScrollView>

                            <View style={{ gap: Spacing.sm, paddingHorizontal: Spacing.xl, paddingBottom: Spacing.xl }}>
                                <Button
                                    title={t('day_screen.suicide_btn_confirm', { count: selectedSuicides.length })}
                                    onPress={() => {
                                        if (selectedSuicides.length === 0) return;
                                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                                        timer.pause();
                                        setIsSuicideSelecting(false);
                                        
                                        if (selectedSuicides.length === 1) {
                                            setConfirmElim(selectedSuicides[0]);
                                        } else {
                                            // For multi-suicide, we'll use a special state or just the first one for the reveal queue
                                            // The eliminatePlayer logic in gameStore handles the queueing
                                            setConfirmElim(selectedSuicides[0]);
                                        }
                                        
                                        setSubPhase('elimination');
                                        setEliminationConfirmed(false);
                                        setIsSuicideAction(true);
                                        setIsTie(false);
                                    }}
                                    variant="primary"
                                    size="lg"
                                    disabled={selectedSuicides.length === 0}
                                />
                                <Button 
                                    title={t('common.cancel')} 
                                    onPress={() => setIsSuicideSelecting(false)} 
                                    variant="ghost" 
                                    size="md" 
                                />
                            </View>
                        </View>
                    </View>
                </Modal>

                <GameOverlays />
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
                <View style={[styles.nightHeader, isRTL && { flexDirection: 'row-reverse' }]}>
                    <View style={[styles.roundBadge, { backgroundColor: Colors.daySky + '30' }, isRTL && { flexDirection: 'row-reverse' }]}>
                        <Ionicons name="hand-left" size={16} color={Colors.primary} />
                        <Text style={[styles.roundText, { color: Colors.primary }]}>{t('day_screen.nominations_title')}</Text>
                    </View>
                    <Text style={[styles.stepText, isRTL && { textAlign: 'right' }]}>{t('day_screen.nominated_count', { count: nominations.length })}</Text>
                    <View style={[styles.headerActions, isRTL && { flexDirection: 'row-reverse', marginLeft: 0, marginRight: 'auto' }]}>
                        <TouchableOpacity 
                            onPress={() => setShowRoles(!showRoles)} 
                            style={styles.leaderToggle}
                        >
                            <Ionicons name={showRoles ? "eye-off" : "eye"} size={18} color={Colors.primary} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.dashboardBtn}
                            onPress={() => router.push('/game/dashboard')}
                        >
                            <Ionicons name="grid" size={20} color={Colors.textSecondary} />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={{flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.xl, marginBottom: Spacing.sm, marginTop: Spacing.lg}}>
                    <Text style={[styles.selectLabel, {marginBottom: 0, paddingHorizontal: 0, marginTop: 0}, isRTL && { textAlign: 'right' }]}>{t('day_screen.select_suspects')}</Text>
                </View>
                <ScrollView contentContainerStyle={styles.playerGrid} showsVerticalScrollIndicator={false}>
                    {alivePlayers.map(player => (
                        <View key={player.id} style={styles.gridItemWrapper}>
                            <PlayerCard
                                player={player}
                                roleId={showRoles ? assignedRoles[player.id] : undefined}
                                showRole={showRoles}
                                selected={nominations.includes(player.id)}
                                onPress={() => toggleNomination(player.id)}
                            />
                        </View>
                    ))}
                </ScrollView>

                <View style={styles.bottomBar}>
                    <Button
                        title={t('day_screen.go_to_vote')}
                        onPress={() => {
                            if (nominations.length > 0) {
                                if (hasAliveCorbeau) {
                                    setSubPhase('corbeau_action');
                                } else {
                                    setSubPhase('voting');
                                    setActiveCandidate(nominations[0]);
                                }
                            }
                        }}
                        variant="primary"
                        size="lg"
                        fullWidth
                        disabled={nominations.length === 0}
                    />
                </View>
                <GameOverlays />
            </SafeAreaView>
        );
    }

    // ─── Corbeau Action Phase (Transition to Voting) ───
    if (subPhase === 'corbeau_action') {
        const handleCorbeauConfirm = () => {
            if (corbeauTarget) {
                markWithRaven(corbeauTarget);
            }
            setSubPhase('voting');
            setActiveCandidate(nominations[0]);
        };

        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.nightHeader}>
                    <View style={styles.roundBadge}>
                        <Ionicons name="warning" size={14} color={Colors.primaryLight} />
                        <Text style={styles.roundText}>{t('roles.corbeau.name')}</Text>
                    </View>
                    <Text style={styles.stepText}>{t('day_screen.corbeau_prompt')}</Text>
                </View>

                <ScrollView contentContainerStyle={styles.playerGrid} showsVerticalScrollIndicator={false}>
                    {alivePlayers.map(player => (
                        <View key={player.id} style={styles.gridItemWrapper}>
                            <PlayerCard
                                player={player}
                                roleId={showRoles ? assignedRoles[player.id] : undefined}
                                showRole={showRoles}
                                selected={corbeauTarget === player.id}
                                onPress={() => {
                                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                    setCorbeauTarget(prev => prev === player.id ? null : player.id);
                                }}
                            />
                        </View>
                    ))}
                </ScrollView>

                <View style={styles.bottomBar}>
                    <Button 
                        title={t('common.skip')} 
                        onPress={() => handleCorbeauConfirm()} 
                        variant="ghost" 
                        size="md" 
                    />
                    <Button
                        title={t('common.confirm')}
                        onPress={handleCorbeauConfirm}
                        variant="primary"
                        size="md"
                        disabled={!corbeauTarget}
                        style={{ flex: 1 }}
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

                if (ties.length > 1) {
                    setIsTie(true);
                    setTiedCandidates(ties);

                    if (tieBreakRule === 'scapegoat') {
                        const bouc = players.find(p => p.isAlive && (assignedRoles[p.id] === 'scapegoat' || assignedRoles[p.id] === 'bouc_emissaire'));
                        if (bouc) {
                            setConfirmElim(bouc.id);
                            setSubPhase('elimination');
                            return;
                        } else {
                            // If no bouc alive, default to no elimination
                            setConfirmElim(null);
                            setSubPhase('elimination');
                            return;
                        }
                    } else if (tieBreakRule === 'revote') {
                        // Narrow candidates to ties, reset votes, and go again
                        setNominations(ties);
                        setVotes({});
                        setActiveCandidate(ties[0]);
                        return; // stay in voting
                    } else {
                        // no-elimination
                        setConfirmElim(null);
                        setSubPhase('elimination');
                        return;
                    }
                }

                setIsTie(false);
                setConfirmElim(ties[0]); // Single winner
                setSubPhase('elimination');
            }
        };

        // v3.0: Idiot du village loses vote rights if revealed
        const eligibleVoters = alivePlayers.filter(p => p.id !== activeCandidate && p.canVote !== false);

        return (
            <SafeAreaView style={styles.container}>
                <View style={[styles.nightHeader, isRTL && { flexDirection: 'row-reverse' }]}>
                    <View style={[styles.roundBadge, { backgroundColor: Colors.danger + '20' }, isRTL && { flexDirection: 'row-reverse' }]}>
                        <Ionicons name="hand-left" size={16} color={Colors.danger} />
                        <Text style={[styles.roundText, { color: Colors.danger }]}>{t('day_screen.vote_badge')}</Text>
                    </View>
                    <Text style={[styles.stepText, isRTL && { textAlign: 'right' }]}>
                        {t('day_screen.candidate_count', { current: currentCandidateIndex + 1, total: nominations.length })}
                    </Text>
                    <View style={[styles.headerActions, isRTL && { flexDirection: 'row-reverse', marginLeft: 0, marginRight: 'auto' }]}>
                        <TouchableOpacity 
                            onPress={() => setShowRoles(!showRoles)} 
                            style={styles.leaderToggle}
                        >
                            <Ionicons name={showRoles ? "eye-off" : "eye"} size={18} color={Colors.primary} />
                        </TouchableOpacity>
                        <TouchableOpacity 
                            onPress={() => {
                                setSelectedSuicides([]);
                                setIsSuicideSelecting(true);
                            }} 
                            style={styles.leaderToggle}
                        >
                            <Ionicons name="heart-dislike" size={18} color={Colors.danger} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.dashboardBtn}
                            onPress={() => router.push('/game/dashboard')}
                        >
                            <Ionicons name="grid" size={20} color={Colors.textSecondary} />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={[styles.votingHeader, isRTL && { alignItems: 'center' }]}>
                    <Text style={styles.votingFor}>{t('day_screen.votes_against')}</Text>
                    <Text style={styles.candidateName}>{currentCandidate?.name}</Text>
                    <Text style={styles.voteTotal}>{t('day_screen.votes_total', { count: getVoteCount(activeCandidate || '') })}</Text>
                </View>

                <Text style={styles.selectLabel}>{t('day_screen.select_voters')}</Text>
                <ScrollView contentContainerStyle={styles.playerGrid} showsVerticalScrollIndicator={false}>
                    {eligibleVoters.map(player => (
                        <View key={player.id} style={styles.gridItemWrapper}>
                            <PlayerCard
                                player={player}
                                roleId={showRoles ? assignedRoles[player.id] : undefined}
                                showRole={showRoles}
                                selected={currentVoters.includes(player.id)}
                                onPress={() => toggleVoter(player.id)}
                            />
                        </View>
                    ))}
                </ScrollView>

                <View style={styles.bottomBar}>
                    <Button
                        title={currentCandidateIndex < nominations.length - 1 ? t('day_screen.next_candidate') : t('day_screen.tally_votes')}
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
    if (subPhase === 'elimination') {
        const eliminatedPlayer = confirmElim ? players.find(p => p.id === confirmElim) : null;
        const roleId = confirmElim ? assignedRoles[confirmElim] : null;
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
                    description: t('day_screen.day_end_log', { round: currentRound }),
                    isPublic: true,
                });
                clearRavenMark(); // v3.0: clear marked player
                clearMuteAfterVote(); // Addendum A: lift mute at end of day (before new night)
                startNight();
                router.replace('/game/night');
            }
        };

        const handleConfirmElimination = () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);

            if (!confirmElim) {
                addEvent({
                    round: currentRound,
                    phase: 'day',
                    type: 'vote',
                    description: t('day_screen.night_peaceful') || "Le village n'a éliminé personne.",
                    isPublic: true,
                });
            } else if (isTie) {
                triggerBoucEmissaire(tiedCandidates);
                } else {
                if (isSuicideAction && selectedSuicides.length > 1) {
                    // Batch eliminate for multi-suicide
                    selectedSuicides.forEach(pid => {
                        const p = players.find(x => x.id === pid);
                        eliminatePlayer(pid, 'day', revealRole);
                        addEvent({
                            round: currentRound,
                            phase: 'day',
                            type: 'elimination',
                            description: t('day_screen.suicide_log', { name: p?.name || '' }),
                            playerId: pid,
                            isPublic: true,
                        });
                    });
                } else {
                    eliminatePlayer(confirmElim as string, 'day', revealRole);
                    addEvent({
                        round: currentRound,
                        phase: 'day',
                        type: isSuicideAction ? 'elimination' : 'vote',
                        description: isSuicideAction 
                            ? t('day_screen.suicide_log', { name: eliminatedPlayer?.name || '' })
                            : t('day_screen.village_voted', { name: eliminatedPlayer?.name || '' }),
                        playerId: confirmElim as string,
                        isPublic: true,
                    });
                }
            }

            setEliminationConfirmed(true);
            if (revealRole && confirmElim && !isTie) {
                // Roles will be revealed via GameOverlays
            } else {
                proceedToNextPhase();
            }
        };

        const handleSaveIdiot = () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            if (confirmElim) disableVote(confirmElim as string); // Reveals role, survives, loses vote
            setEliminationConfirmed(true);
            proceedToNextPhase();
        };

        return (
            <SafeAreaView style={styles.container}>
                {!confirmElim ? (
                    <ConfirmModal
                        visible={!eliminationConfirmed}
                        title={t('day_screen.tie_title')}
                        message={t('settings.no_elimination')}
                        confirmText={t('common.continue')}
                        cancelText=""
                        variant="primary"
                        onConfirm={handleConfirmElimination}
                        onCancel={() => {}}
                    />
                ) : (
                    <ConfirmModal
                        visible={!eliminationConfirmed}
                        title={isSuicideAction ? t('day_screen.signal_suicide') : (isTie ? t('day_screen.tie_title') : t('day_screen.confirm_elim_title'))}
                        message={isSuicideAction 
                            ? (selectedSuicides.length > 1 
                                ? t('day_screen.suicide_confirm_multi', { count: selectedSuicides.length })
                                : t('day_screen.suicide_confirm', { name: eliminatedPlayer?.name || '' }))
                            : (isTie 
                                ? t('day_screen.tie_bouc', { name: eliminatedPlayer?.name || '' })
                                : t('day_screen.confirm_elim_msg', { name: eliminatedPlayer?.name || '' }))}
                        confirmText={t('day_screen.eliminate_btn')}
                        cancelText={t('common.cancel')}
                        variant="danger"
                        onConfirm={handleConfirmElimination}
                        onCancel={() => { 
                            setSubPhase(isSuicideAction ? 'discussion' : 'voting'); 
                            setIsTie(false);
                            setIsSuicideAction(false);
                        }}
                    />
                )}
                <View style={styles.centered}>
                    <Text style={styles.phaseTitle}>{t('day_screen.vote_result')}</Text>
                    <View style={styles.eliminationCard}>
                        <Text style={styles.eliminationName}>{confirmElim ? eliminatedPlayer?.name : t('settings.no_elimination')}</Text>
                        <Text style={styles.eliminationVotes}>
                            {!confirmElim ? '' : isTie ? t('day_screen.sacrificed_bouc') : t('day_screen.most_votes')}
                        </Text>
                    </View>

                    {!isTie && isIdiot && (
                        <Button 
                            title={t('day_screen.reveal_idiot')} 
                            onPress={handleSaveIdiot} 
                            variant="secondary" 
                            size="md" 
                            style={{ marginVertical: Spacing.sm }}
                        />
                    )}

                    <TouchableOpacity
                        style={styles.revealToggle}
                        onPress={() => setRevealRole(!revealRole)}
                        disabled={eliminationConfirmed}
                    >
                        <Ionicons name={revealRole ? 'eye' : 'eye-off'} size={20} color={eliminationConfirmed ? Colors.textMuted : Colors.textSecondary} />
                        <Text style={[styles.revealText, eliminationConfirmed && { color: Colors.textMuted }]}>{revealRole ? t('day_screen.role_revealed') : t('day_screen.role_hidden')}</Text>
                    </TouchableOpacity>

                    {eliminationConfirmed && (pendingEliminationReveals || []).length === 0 && !pendingHunterKill && (
                        <Button
                            title={t('common.continue')}
                            onPress={proceedToNextPhase}
                            variant="primary"
                            size="lg"
                            fullWidth
                            style={{ marginTop: Spacing.xl }}
                        />
                    )}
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
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    leaderToggle: {
        width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.surface,
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 1, borderColor: Colors.border,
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
    playerGrid: {
        flexDirection: 'row', 
        flexWrap: 'wrap', 
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.lg, 
        paddingBottom: Spacing.xl + Spacing.xxl, 
    },
    gridItemWrapper: {
        width: '48%',
        marginBottom: Spacing.md,
    },
    bottomBar: {
        flexDirection: 'row', 
        paddingHorizontal: Spacing.lg, 
        paddingVertical: Spacing.md,
        gap: Spacing.md, 
        borderTopWidth: 1, 
        borderTopColor: Colors.border, 
        backgroundColor: Colors.background,
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        ...Shadow.md,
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
    modalOverlay: {
        flex: 1,
        backgroundColor: Colors.overlay,
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: Colors.background,
        borderTopLeftRadius: BorderRadius.xl,
        borderTopRightRadius: BorderRadius.xl,
        paddingTop: Spacing.xl,
        maxHeight: '80%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.xl,
        marginBottom: Spacing.lg,
    },
    modalTitle: {
        fontSize: FontSize.xl,
        fontWeight: '800',
        color: Colors.textPrimary,
    },
});
