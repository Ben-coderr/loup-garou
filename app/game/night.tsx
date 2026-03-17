import { ThemedText as Text } from '../../components/ui/ThemedText';
import React, { useMemo, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useGameStore } from '../../store/gameStore';
import { ROLE_MAP } from '../../data/roles';
import { PlayerCard } from '../../components/game/PlayerCard';
import { VoyanteCard } from '../../components/game/VoyanteCard';
import { Button } from '../../components/ui/Button';
import { getRoleImage } from '../../constants/roleImages';
import { GameOverlays } from '../../components/game/GameOverlays';
import { useTranslation, TranslationKey } from '../../hooks/useTranslation';

export default function NightScreen() {
    const router = useRouter();
    const { t, isRTL } = useTranslation();
    const {
        players, assignedRoles, currentRound, getNightQueue,
        nightActionIndex, advanceNightAction, recordNightAction,
        setWerewolfVictim, werewolfVictimId,
        witchPotions, useWitchHeal, useWitchPoison,
        setLovers, lovers,
        startDay, addEvent,
        salvageurLastProtected, protectPlayer,
        pendingEliminationReveals,
        infectPlayer, charmPlayer, markWithRaven,
        setSecondKillTarget, triggerWhiteWolfKill,
        swapPlayerRole, voleurSpareCards,
        grandMechantLoupEnabled, charmedPlayers,
        disableGrandMechantLoup, winningFaction,
        voyanteInspections, addVoyanteInspection,
    } = useGameStore();

    // Auto-win routing
    React.useEffect(() => {
        if (winningFaction) {
            router.replace('/game/victory');
        }
    }, [winningFaction, router]);

    const [selectedTarget, setSelectedTarget] = useState<string | null>(null);
    const [selectedTarget2, setSelectedTarget2] = useState<string | null>(null); // Cupidon / Joueur de Flûte 2nd pick
    const [infectMode, setInfectMode] = useState(false); // Loup Noir: infect vs kill
    const [muteActive, setMuteActive] = useState(false); // Loup Noir: mute toggle
    const [deathsProcessed, setDeathsProcessed] = useState(false);
    const [showRoles, setShowRoles] = useState(false); // Leader visibility toggle

    const nightQueue = useMemo(() => getNightQueue(), [players, assignedRoles, currentRound, grandMechantLoupEnabled]);
    const currentRoleId = nightQueue[nightActionIndex];
    const currentRole = currentRoleId ? ROLE_MAP[currentRoleId] : null;
    const isFinished = nightActionIndex >= nightQueue.length;

    const alivePlayers = players.filter(p => p.isAlive);

    const handleSelectPlayer = (playerId: string) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setSelectedTarget(prev => prev === playerId ? null : playerId);
    };

    const handleSelectPlayer2 = (playerId: string) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setSelectedTarget2(prev => prev === playerId ? null : playerId);
    };

    const handleConfirmAction = () => {
        if (!currentRole) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

        switch (currentRole.id) {
            // ─── WEREWOLVES ───
            case 'werewolf':
            case 'alpha_werewolf':
            case 'wolf_cub': {
                if (selectedTarget) {
                    setWerewolfVictim(selectedTarget);
                    recordNightAction(currentRole.id, selectedTarget, 'chose victim');
                    addEvent({
                        round: currentRound, phase: 'night', type: 'night_action',
                        description: t('night_screen.wolves_chose_victim'),
                        playerId: selectedTarget, isPublic: false,
                    });
                }
                break;
            }

            // ─── LOUP NOIR ───
            case 'loup_noir': {
                if (infectMode && werewolfVictimId) {
                    infectPlayer(werewolfVictimId);
                    recordNightAction(currentRole.id, werewolfVictimId, 'infected');
                } else {
                    // No action — victim stays as chosen by wolves
                    recordNightAction(currentRole.id, undefined, muteActive ? 'muted' : 'skip');
                }
                setInfectMode(false);
                setMuteActive(false);
                break;
            }

            // ─── LOUP BLANC ───
            case 'loup_blanc':
            case 'white_werewolf': {
                if (selectedTarget) {
                    triggerWhiteWolfKill(selectedTarget);
                    recordNightAction(currentRole.id, selectedTarget, 'solo kill');
                }
                break;
            }

            // ─── GRAND MÉCHANT LOUP ───
            case 'grand_mechant_loup': {
                if (selectedTarget) {
                    setSecondKillTarget(selectedTarget);
                    recordNightAction(currentRole.id, selectedTarget, 'second kill');
                    addEvent({
                        round: currentRound, phase: 'night', type: 'second_kill',
                        description: t('night_screen.gml_second_target'),
                        playerId: selectedTarget, isPublic: false,
                    });
                }
                break;
            }

            // ─── VOYANTE / SEER ───
            case 'seer':
            case 'mystic_wolf': {
                if (selectedTarget) {
                    const targetRole = ROLE_MAP[assignedRoles[selectedTarget]];
                    const faction = targetRole?.faction || 'villager';
                    recordNightAction(currentRole.id, selectedTarget, `faction: ${faction}`);
                    // v3.0: Add inspection to tracking for next night if skipped
                    if (!voyanteInspections[selectedTarget]) {
                        addVoyanteInspection(selectedTarget, assignedRoles[selectedTarget]);
                    }
                    addEvent({
                        round: currentRound, phase: 'night', type: 'night_action',
                        description: t('night_screen.investigate_log', { roleName: t(`roles.${currentRole.id}.name` as TranslationKey), playerName: players.find(p => p.id === selectedTarget)?.name || '', faction }),
                        playerId: selectedTarget, isPublic: false,
                    });
                }
                break;
            }

            // ─── SALVATEUR (Bodyguard) ───
            case 'bodyguard':
            case 'salvateur': {
                if (selectedTarget) {
                    protectPlayer(selectedTarget);
                    recordNightAction(currentRole.id, selectedTarget, 'protected');
                }
                break;
            }

            // ─── CUPIDON ───
            case 'cupid': {
                if (selectedTarget && selectedTarget2) {
                    setLovers(selectedTarget, selectedTarget2);
                    recordNightAction(currentRole.id, selectedTarget, `linked with ${selectedTarget2}`);
                }
                break;
            }

            // ─── VOLEUR ───
            case 'thief':
            case 'voleur': {
                if (selectedTarget && currentRound === 1) {
                    const thiefPlayer = players.find(p => assignedRoles[p.id] === 'voleur' || assignedRoles[p.id] === 'thief');
                    if (thiefPlayer) {
                        swapPlayerRole(thiefPlayer.id, selectedTarget);
                        recordNightAction(currentRole.id, selectedTarget, `swapped card to ${selectedTarget}`);
                    }
                }
                break;
            }

            // ─── WITCH ───
            case 'witch': {
                if (selectedTarget) {
                    useWitchPoison(selectedTarget);
                    recordNightAction(currentRole.id, selectedTarget, 'poisoned victim');
                    addEvent({
                        round: currentRound, phase: 'night', type: 'night_action',
                        description: t('night_screen.investigate_log', {
                            roleName: t(`roles.witch.name` as TranslationKey),
                            playerName: players.find(p => p.id === selectedTarget)?.name || '',
                            faction: 'poisoned'
                        }),
                        playerId: selectedTarget, isPublic: false,
                    });
                }
                break;
            }

            // ─── CORBEAU ───
            case 'corbeau': {
                if (selectedTarget) {
                    markWithRaven(selectedTarget);
                    recordNightAction(currentRole.id, selectedTarget, 'raven mark');
                }
                break;
            }

            // ─── JOUEUR DE FLÛTE / PIED PIPER ───
            case 'joueur_de_flute':
            case 'pied_piper': {
                if (selectedTarget) charmPlayer(selectedTarget);
                if (selectedTarget2) charmPlayer(selectedTarget2);
                if (selectedTarget) recordNightAction(currentRole.id, selectedTarget, 'charmed 2');
                break;
            }

            // ─── GENERIC ───
            default: {
                if (selectedTarget) recordNightAction(currentRole.id, selectedTarget);
            }
        }

        setSelectedTarget(null);
        setSelectedTarget2(null);
        advanceNightAction();
    };

    const handleSkipRole = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setSelectedTarget(null);
        setSelectedTarget2(null);
        setInfectMode(false);
        setMuteActive(false);
        advanceNightAction();
    };

    const handleEndNight = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        
        if (!deathsProcessed) {
            addEvent({
                round: currentRound, phase: 'night', type: 'phase_change',
                description: t('night_screen.night_end_log', { round: currentRound }),
                isPublic: true,
            });
            startDay(); // Process overnight deaths, adds to pendingEliminationReveals
            setDeathsProcessed(true);
        } else {
            router.push('/game/day');
        }
    };

    // ─── Night finished transition ───
    if (isFinished) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.centered}>
                    <View style={[styles.phaseIcon, { backgroundColor: Colors.mayor + '20' }]}>
                        <Ionicons name="sunny" size={56} color={Colors.mayor} />
                    </View>
                    <Text style={styles.phaseTitle}>{t('night_screen.night_end_title', { round: currentRound })}</Text>
                    <Text style={styles.phaseDesc}>
                        {werewolfVictimId
                            ? t('night_screen.wolves_victim_chosen')
                            : t('night_screen.night_peaceful')}
                    </Text>
                    <Button 
                        title={!deathsProcessed ? t('night_screen.start_day') : t('common.continue')} 
                        onPress={handleEndNight} 
                        variant="primary" 
                        size="lg" 
                        disabled={deathsProcessed && pendingEliminationReveals.length > 0}
                    />
                    <Button title={t('night_screen.dashboard')} onPress={() => router.push('/game/dashboard')} variant="ghost" size="md" />
                </View>
                <GameOverlays />
            </SafeAreaView>
        );
    }

    const roleColor = currentRole?.faction === 'werewolf' ? Colors.werewolf : currentRole?.faction === 'solo' ? Colors.secondary : Colors.villager;
    const roleImg = getRoleImage(currentRole?.id, currentRole?.faction === 'werewolf' ? 'wolf' : 'village');

    // ─── Per-role special UI helpers ───
    const isLoupNoir = currentRole?.id === 'loup_noir';
    const isLoupBlanc = currentRole?.id === 'loup_blanc' || currentRole?.id === 'white_werewolf';
    const isGML = currentRole?.id === 'grand_mechant_loup';
    const isWerewolfFaction = currentRole?.id === 'werewolf' || currentRole?.id === 'alpha_werewolf' || currentRole?.id === 'wolf_cub';
    const isSalvateur = currentRole?.id === 'bodyguard' || currentRole?.id === 'salvateur';
    const isCorbeau = currentRole?.id === 'corbeau';
    const isVoleur = currentRole?.id === 'voleur' || currentRole?.id === 'thief';
    const isFlute = currentRole?.id === 'joueur_de_flute' || currentRole?.id === 'pied_piper';
    const isCupid = currentRole?.id === 'cupid';
    const isWitch = currentRole?.id === 'witch';
    const isSeer = currentRole?.id === 'seer' || currentRole?.id === 'mystic_wolf';
    const needsTwoTargets = isCupid || isFlute;

    // Salvateur: filtered players (can't repeat last night)
    const salvateurAvailable = alivePlayers.filter(p => p.id !== salvageurLastProtected);
    // Loup Blanc: only alive werewolves (excluding self)
    const loupBlancTargets = alivePlayers.filter(p => {
        const roleId = assignedRoles[p.id];
        const role = ROLE_MAP[roleId];
        return role?.faction === 'werewolf' && !(roleId === 'loup_blanc' || roleId === 'white_werewolf');
    });
    // Werewolves: only non-werewolf players
    const werewolfTargets = alivePlayers.filter(p => {
        const roleId = assignedRoles[p.id];
        const role = ROLE_MAP[roleId];
        return role?.faction !== 'werewolf';
    });
    // Voleur: spare cards
    const spareCardOptions = voleurSpareCards.filter(Boolean).map(id => ROLE_MAP[id]).filter(Boolean);

    const targetPool = isSalvateur ? salvateurAvailable
        : isLoupBlanc ? loupBlancTargets
        : isWerewolfFaction ? werewolfTargets
        : isWitch ? alivePlayers.filter(p => !witchPotions.poisonUsed && witchPotions.poisonCharges > 0)
        : alivePlayers;

    // Confirm disabled logic
    const canConfirm = (() => {
        if (isLoupNoir) return true; // always can confirm (infect or skip)
        if (isCupid || isFlute) return !!selectedTarget && !!selectedTarget2;
        return !!selectedTarget;
    })();

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={[styles.nightHeader, isRTL && { flexDirection: 'row-reverse' }]}>
                <View style={[styles.roundBadge, isRTL && { flexDirection: 'row-reverse' }]}>
                    <Ionicons name="moon" size={16} color={Colors.primaryLight} />
                    <Text style={styles.roundText}>{t('night_screen.night_badge', { round: currentRound })}</Text>
                </View>
                <Text style={[styles.stepText, isRTL && { textAlign: 'right' }]}>{t('night_screen.step_badge', { current: nightActionIndex + 1, total: nightQueue.length })}</Text>
                <View style={[styles.headerActions, isRTL && { flexDirection: 'row-reverse' }]}>
                    <TouchableOpacity 
                        onPress={() => setShowRoles(!showRoles)} 
                        style={styles.leaderToggle}
                    >
                        <Ionicons name={showRoles ? "eye-off" : "eye"} size={18} color={Colors.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.dashboardBtn} onPress={() => router.push('/game/dashboard')}>
                        <Ionicons name="grid" size={20} color={Colors.textSecondary} />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Progress */}
            <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${((nightActionIndex + 1) / nightQueue.length) * 100}%`, backgroundColor: roleColor }, isRTL && { right: 0, position: 'absolute' }]} />
            </View>

            {/* Role Action Card with image banner */}
            <View style={[styles.actionCard, { borderColor: roleColor + '50' }]}>
                {/* 128×128 role image banner */}
                <Image source={roleImg} style={styles.roleBanner} resizeMode="cover" />

                <View style={styles.actionMeta}>
                    <Text style={[styles.actionRoleName, { color: roleColor }]}>{t(`roles.${currentRole?.id}.name` as TranslationKey)}</Text>
                    <Text style={styles.actionPrompt}>{t(`roles.${currentRole?.id}.action_prompt` as TranslationKey)}</Text>
                </View>

                {/* ─── Witch special UI ─── */}
                {isWitch && werewolfVictimId && (
                    <View style={styles.specialPanel}>
                        <Text style={styles.specialLabel}>{t('night_action.witch_victim', { name: players.find(p => p.id === werewolfVictimId)?.name || '' })}</Text>
                        {!witchPotions.healUsed && witchPotions.healCharges > 0 && (
                            <Button title={t('night_action.witch_heal_btn', { charges: witchPotions.healCharges })}
                                onPress={() => { useWitchHeal(); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); }}
                                variant="secondary" size="sm" />
                        )}
                        {witchPotions.healCharges === 0 && (
                            <Text style={styles.exhaustedLabel}>{t('night_action.witch_heal_empty')}</Text>
                        )}
                    </View>
                )}
                {isWitch && !witchPotions.poisonUsed && witchPotions.poisonCharges > 0 && (
                    <Text style={styles.specialLabel}>{t('night_action.witch_poison', { charges: witchPotions.poisonCharges })}</Text>
                )}

                {/* ─── Loup Noir special UI ─── */}
                {isLoupNoir && (
                    <View style={styles.specialPanel}>
                        {werewolfVictimId ? (
                            <>
                                <Text style={styles.specialLabel}>
                                    {t('night_action.wolf_victim', { name: players.find(p => p.id === werewolfVictimId)?.name || '' })}
                                </Text>
                                <View style={[styles.toggleRow, isRTL && { flexDirection: 'row-reverse' }]}>
                                    <TouchableOpacity
                                        style={[styles.togglePill, !infectMode && styles.togglePillActive]}
                                        onPress={() => setInfectMode(false)}
                                    >
                                        <Text style={[styles.toggleText, !infectMode && styles.toggleTextActive]}>{t('night_action.wolf_kill_btn')}</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.togglePill, infectMode && { backgroundColor: Colors.danger + '30', borderColor: Colors.danger }]}
                                        onPress={() => setInfectMode(true)}
                                    >
                                        <Text style={[styles.toggleText, infectMode && { color: Colors.danger }]}>{t('night_action.wolf_infect_btn')}</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={styles.toggleRow}>
                                    <TouchableOpacity
                                        style={[styles.togglePill, muteActive && styles.togglePillActive]}
                                        onPress={() => setMuteActive(!muteActive)}
                                    >
                                        <Text style={[styles.toggleText, muteActive && styles.toggleTextActive]}>
                                            {muteActive ? t('night_action.mute_on') : t('night_action.mute_off')}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                                {infectMode && (
                                    <Text style={[styles.specialLabel, { color: Colors.danger }]}>
                                        {t('night_action.infect_warning')}
                                    </Text>
                                )}
                            </>
                        ) : (
                            <Text style={styles.specialLabel}>{t('night_action.no_wolf_victim')}</Text>
                        )}
                    </View>
                )}

                {/* ─── Salvateur no-repeat warning ─── */}
                {isSalvateur && salvageurLastProtected && (
                    <View style={styles.specialPanel}>
                        <Text style={styles.specialLabel}>
                            {t('night_action.salvateur_no_repeat', { name: players.find(p => p.id === salvageurLastProtected)?.name || '' })}
                        </Text>
                    </View>
                )}

                {/* ─── Loup Blanc info ─── */}
                {isLoupBlanc && (
                    <View style={styles.specialPanel}>
                        <Text style={styles.specialLabel}>
                            {t('night_action.white_wolf_targets', { count: loupBlancTargets.length })}
                            {loupBlancTargets.length === 0 ? t('night_action.white_wolf_none') : ''}
                        </Text>
                    </View>
                )}

                {/* ─── Grand Méchant Loup ─── */}
                {isGML && (
                    <View style={styles.specialPanel}>
                        <Text style={[styles.specialLabel, { color: Colors.werewolf }]}>
                            {t('night_action.gml_warning')}
                        </Text>
                        <Text style={styles.specialLabel}>{t('night_action.gml_prompt')}</Text>
                    </View>
                )}

                {/* ─── Joueur de Flûte charm tracker ─── */}
                {isFlute && (
                    <View style={styles.specialPanel}>
                        <Text style={styles.specialLabel}>
                            {t('night_action.flute_tracker', { charmed: charmedPlayers.length, total: alivePlayers.length })}
                        </Text>
                        <Text style={styles.specialLabel}>{t('night_action.flute_prompt')}</Text>
                    </View>
                )}

                {/* ─── Voleur spare cards ─── */}
                {isVoleur && currentRound === 1 && (
                    <View style={styles.specialPanel}>
                        <Text style={styles.specialLabel}>{t('night_action.thief_spare')}</Text>
                        {spareCardOptions.map(role => (
                            <TouchableOpacity
                                key={role.id}
                                style={[styles.sparePill, selectedTarget === role.id && styles.sparePillActive]}
                                onPress={() => setSelectedTarget(prev => prev === role.id ? null : role.id)}
                            >
                                <Text style={[styles.sparePillText, selectedTarget === role.id && styles.sparePillTextActive]}>
                                    {t(`roles.${role.id}.name` as TranslationKey)}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}

                {/* ─── Two-target label ─── */}
                {needsTwoTargets && (
                    <Text style={styles.specialLabel}>
                        {t('night_action.target_12', { t1: players.find(p => p.id === selectedTarget)?.name ?? '—', t2: players.find(p => p.id === selectedTarget2)?.name ?? '—' })}
                    </Text>
                )}
            </View>

            {/* Player Selection */}
            {!isLoupNoir && !isVoleur && (
                <>
                    <View style={{flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.xl, marginBottom: Spacing.sm}}>
                        <Text style={[styles.selectLabel, {marginBottom: 0, paddingHorizontal: 0}, isRTL && { textAlign: 'right' }]}>
                            {needsTwoTargets
                                ? selectedTarget ? t('night_action.select_target_2') : t('night_action.select_target_1')
                                : t('night_action.select_target')}
                        </Text>
                    </View>
                    <ScrollView contentContainerStyle={isSeer ? [styles.playerGrid, { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }] : styles.playerGrid} showsVerticalScrollIndicator={false}>
                        {targetPool.map(player => {
                            if (isSeer) {
                                const isInspected = !!voyanteInspections[player.id];
                                const isSelected = selectedTarget === player.id;
                                const isFlipped = isInspected || isSelected;
                                const isDisabled = !!selectedTarget && !isSelected; // Lock others if one is selected

                                return (
                                    <View key={player.id} style={styles.gridItemWrapper}>
                                        <VoyanteCard
                                            player={player}
                                            roleId={assignedRoles[player.id]}
                                            isSelected={selectedTarget === player.id}
                                            wasInspected={isInspected}
                                            isSeerCard={assignedRoles[player.id] === currentRoleId}
                                            isDisabled={isDisabled}
                                            onFlip={() => {
                                                handleSelectPlayer(player.id);
                                            }}
                                        />
                                    </View>
                                );
                            } else {
                                return (
                                    <View key={player.id} style={styles.gridItemWrapper}>
                                        <PlayerCard
                                            player={player}
                                            roleId={showRoles ? assignedRoles[player.id] : undefined}
                                            showRole={showRoles}
                                            selected={selectedTarget === player.id || selectedTarget2 === player.id}
                                            onPress={() => {
                                                if (needsTwoTargets && selectedTarget && selectedTarget !== player.id) {
                                                    handleSelectPlayer2(player.id);
                                                } else {
                                                    handleSelectPlayer(player.id);
                                                }
                                            }}
                                        />
                                    </View>
                                );
                            }
                        })}
                        {targetPool.length === 0 && (
                            <Text style={styles.noTargetText}>{t('common.no_target')}</Text>
                        )}
                    </ScrollView>
                </>
            )}
            {isLoupNoir && <View style={styles.flex} />}

            {/* Bottom Actions */}
            <View style={[styles.bottomBar, isRTL && { flexDirection: 'row-reverse' }]}>
                <Button title={t('common.skip')} onPress={handleSkipRole} variant="ghost" size="md" />
                <Button
                    title={t('common.confirm')}
                    onPress={handleConfirmAction}
                    variant="primary"
                    size="md"
                    disabled={!canConfirm && !isLoupNoir}
                    style={{ flex: 1 }}
                />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.nightSky },
    flex: { flex: 1 },
    centered: {
        flex: 1, justifyContent: 'center', alignItems: 'center',
        paddingHorizontal: Spacing.xl, gap: Spacing.md,
    },
    phaseIcon: {
        width: 120, height: 120, borderRadius: 60,
        alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md,
    },
    phaseTitle: { fontSize: FontSize.hero, fontWeight: '900', color: Colors.textPrimary },
    phaseDesc: {
        fontSize: FontSize.md, color: Colors.textSecondary,
        textAlign: 'center', marginBottom: Spacing.lg,
    },
    nightHeader: {
        flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, gap: Spacing.md,
    },
    roundBadge: {
        flexDirection: 'row', alignItems: 'center', gap: Spacing.xs,
        backgroundColor: Colors.primaryMuted, paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs, borderRadius: BorderRadius.full,
    },
    roundText: { color: Colors.primaryLight, fontSize: FontSize.sm, fontWeight: '700' },
    stepText: { flex: 1, color: Colors.textMuted, fontSize: FontSize.sm, fontWeight: '600' },
    dashboardBtn: {
        width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.surface,
        alignItems: 'center', justifyContent: 'center',
    },
    progressBar: {
        height: 3, backgroundColor: Colors.surface,
        marginHorizontal: Spacing.lg, borderRadius: 2, overflow: 'hidden',
    },
    progressFill: { height: '100%', borderRadius: 2 },
    actionCard: {
        backgroundColor: Colors.surface, borderRadius: BorderRadius.xl,
        borderWidth: 1, margin: Spacing.lg,
        alignItems: 'center', gap: Spacing.sm, ...Shadow.md,
        overflow: 'hidden',
    },
    roleBanner: {
        width: 128, height: 128, borderRadius: 8,
        marginTop: Spacing.lg,
    },
    actionMeta: { paddingHorizontal: Spacing.lg, alignItems: 'center', gap: Spacing.xs },
    actionRoleName: { fontSize: FontSize.xl, fontWeight: '900' },
    actionPrompt: {
        fontSize: FontSize.md, color: Colors.textSecondary,
        textAlign: 'center', lineHeight: 22,
    },
    specialPanel: {
        backgroundColor: Colors.surfaceHighlight, borderRadius: BorderRadius.md,
        padding: Spacing.md, width: '100%', alignItems: 'center',
        gap: Spacing.sm, marginHorizontal: Spacing.lg,
        marginBottom: Spacing.md,
    },
    specialLabel: {
        fontSize: FontSize.sm, color: Colors.accent, fontWeight: '600', textAlign: 'center',
    },
    exhaustedLabel: {
        fontSize: FontSize.xs, color: Colors.textMuted, textAlign: 'center',
    },
    toggleRow: { flexDirection: 'row', gap: Spacing.sm, flexWrap: 'wrap', justifyContent: 'center' },
    togglePill: {
        paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.full, backgroundColor: Colors.surfaceElevated,
        borderWidth: 1, borderColor: Colors.border,
    },
    togglePillActive: { backgroundColor: Colors.primary + '30', borderColor: Colors.primary },
    toggleText: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.textMuted },
    toggleTextActive: { color: Colors.primary },
    sparePill: {
        paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.full, backgroundColor: Colors.surfaceElevated,
        borderWidth: 1, borderColor: Colors.border, marginBottom: Spacing.xs,
    },
    sparePillActive: { backgroundColor: Colors.primary + '30', borderColor: Colors.primary },
    sparePillText: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.textMuted },
    sparePillTextActive: { color: Colors.primary },
    selectLabel: {
        color: Colors.textMuted, fontSize: FontSize.sm, fontWeight: '600',
        textTransform: 'uppercase', letterSpacing: 1,
        paddingHorizontal: Spacing.lg, marginBottom: Spacing.sm,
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
    noTargetText: {
        color: Colors.textMuted, fontSize: FontSize.md,
        textAlign: 'center', paddingVertical: Spacing.lg, width: '100%',
    },
    bottomBar: {
        flexDirection: 'row', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
        gap: Spacing.md, borderTopWidth: 1, borderTopColor: Colors.border,
        backgroundColor: Colors.nightSky,
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        ...Shadow.md,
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
    dashboardPlaceholder: { width: 36 },
});
