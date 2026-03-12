import { ThemedText as Text } from '../../components/ui/ThemedText';
import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useGameStore } from '../../store/gameStore';
import { ROLE_MAP } from '../../data/roles';
import { Button } from '../../components/ui/Button';
import { getRoleImage } from '../../constants/roleImages';
import { Image } from 'react-native';
import { useTranslation, TranslationKey } from '../../hooks/useTranslation';
import { broadcastRoles, getConnectedPlayers } from '../../utils/server';
import { useMultiplayerStore } from '../../store/multiplayerStore';

export default function AssignScreen() {
    const router = useRouter();
    const { t, isRTL } = useTranslation();
    const { players, assignedRoles, assignRoles, startGame, gameMode } = useGameStore();
    const { isHost, connectedPlayers: mpPlayers } = useMultiplayerStore();
    const [currentPlayerIdx, setCurrentPlayerIdx] = useState(-1); // -1 = not started
    const [showingRole, setShowingRole] = useState(false);
    const [allAssigned, setAllAssigned] = useState(false);

    // Assign roles on mount
    React.useEffect(() => {
        assignRoles();
    }, []);

    // In multiplayer mode: broadcast roles to all connected players and skip the pass-the-phone flow
    React.useEffect(() => {
        if (gameMode === 'multiplayer' && isHost && Object.keys(assignedRoles).length > 0) {
            // Build the assignment map: mpPlayerId -> role info
            const assignments: Record<string, { roleId: string; roleName: string; faction: string; description: string }> = {};
            const mpPlayersList = getConnectedPlayers();
            
            // Map game store players (by index) to multiplayer players (by index)
            players.forEach((player, index) => {
                const roleId = assignedRoles[player.id];
                const role = roleId ? ROLE_MAP[roleId] : null;
                const mpPlayer = mpPlayersList[index];
                if (role && mpPlayer) {
                    assignments[mpPlayer.id] = {
                        roleId: role.id,
                        roleName: t(`roles.${role.id}.name` as TranslationKey),
                        faction: role.faction,
                        description: t(`roles.${role.id}.description` as TranslationKey),
                    };
                }
            });

            broadcastRoles(assignments);
            
            // Skip the pass-the-phone flow; go straight to game start
            setAllAssigned(true);
        }
    }, [assignedRoles, gameMode, isHost]);

    const currentPlayer = currentPlayerIdx >= 0 ? players[currentPlayerIdx] : null;
    const currentRole = currentPlayer ? ROLE_MAP[assignedRoles[currentPlayer.id]] : null;

    const handleStart = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setCurrentPlayerIdx(0);
    };

    const handlePeek = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        setShowingRole(true);
    };

    const handleNext = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setShowingRole(false);

        if (currentPlayerIdx < players.length - 1) {
            setCurrentPlayerIdx(prev => prev + 1);
        } else {
            setAllAssigned(true);
        }
    };

    const handleStartGame = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        startGame();
        router.push('/game/night');
    };

    // Pre-start screen
    if (currentPlayerIdx === -1) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.centered}>
                    <View style={styles.bigIcon}>
                        <Ionicons name="shuffle" size={64} color={Colors.primary} />
                    </View>
                    <Text style={styles.bigTitle}>{t('roles_assign.ready_title')}</Text>
                    <Text style={styles.bigDesc}>
                        {t('roles_assign.ready_desc')}
                    </Text>
                    <Text style={styles.instruction}>
                        {t('roles_assign.ready_instr')}
                    </Text>
                    <Button
                        title={t('roles_assign.begin_btn')}
                        onPress={handleStart}
                        variant="primary"
                        size="lg"
                        icon={<Ionicons name="play" size={20} color={Colors.textPrimary} />}
                    />
                </View>
            </SafeAreaView>
        );
    }

    // All assigned — ready to start
    if (allAssigned) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.centered}>
                    <View style={[styles.bigIcon, { backgroundColor: Colors.alive + '20' }]}>
                        <Ionicons name="checkmark-circle" size={64} color={Colors.alive} />
                    </View>
                    <Text style={styles.bigTitle}>{t('roles_assign.all_ready')}</Text>
                    <Text style={styles.bigDesc}>
                        {t('roles_assign.night_falls', { count: players.length })}
                    </Text>
                    <Button
                        title={t('roles_assign.start_night_1')}
                        onPress={handleStartGame}
                        variant="primary"
                        size="lg"
                        icon={<Ionicons name="moon" size={20} color={Colors.textPrimary} />}
                    />
                </View>
            </SafeAreaView>
        );
    }

    // Role peek screen
    return (
        <SafeAreaView style={styles.container}>
            {/* Progress */}
            <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${((currentPlayerIdx + 1) / players.length) * 100}%` }, isRTL && { right: 0, position: 'absolute' }]} />
            </View>
            <Text style={styles.progressText}>
                {t('roles_assign.progress', { current: currentPlayerIdx + 1, total: players.length })}
            </Text>

            <View style={styles.centered}>
                {!showingRole ? (
                    // "Pass to player" screen
                    <>
                        <View style={styles.passIcon}>
                            <Ionicons name="hand-left" size={48} color={Colors.primary} />
                        </View>
                        <Text style={styles.passTitle}>{t('roles_assign.pass_to')}</Text>
                        <Text style={styles.playerName}>{currentPlayer?.name}</Text>
                        <Text style={styles.passInstruction}>
                            {t('roles_assign.secret_warning', { name: currentPlayer?.name || '' })}
                        </Text>
                        <Button
                            title={t('roles_assign.peek_btn')}
                            onPress={handlePeek}
                            variant="primary"
                            size="lg"
                            icon={<Ionicons name="eye" size={20} color={Colors.textPrimary} />}
                        />
                    </>
                ) : (
                    // Role reveal
                    <>
                        <View style={[styles.roleRevealCard, {
                            borderColor: currentRole?.faction === 'werewolf' ? Colors.werewolf : currentRole?.faction === 'solo' ? Colors.secondary : Colors.villager,
                        }]}>
                            <Image 
                                source={getRoleImage(currentRole?.id, currentRole?.faction === 'werewolf' ? 'wolf' : 'village')}
                                style={{ width: 140, height: 140, borderRadius: 16, marginBottom: Spacing.sm }}
                            />
                            <Text style={styles.roleTitle}>{t(`roles.${currentRole?.id}.name` as TranslationKey)}</Text>
                            <Text style={[styles.roleFaction, {
                                color: currentRole?.faction === 'werewolf' ? Colors.werewolf : currentRole?.faction === 'solo' ? Colors.secondary : Colors.villager,
                            }]}>
                                {currentRole?.faction === 'werewolf' ? t('roles_setup.faction_werewolf').toUpperCase() : currentRole?.faction === 'solo' ? t('roles_setup.faction_solo').toUpperCase() : t('roles_setup.faction_villager').toUpperCase()}
                            </Text>
                            <Text style={styles.roleDescription}>{t(`roles.${currentRole?.id}.description` as TranslationKey)}</Text>
                        </View>
                        <Button
                            title={currentPlayerIdx < players.length - 1 ? t('roles_assign.next_player') : t('roles_assign.all_done')}
                            onPress={handleNext}
                            variant="secondary"
                            size="lg"
                        />
                    </>
                )}
            </View>
        </SafeAreaView>
    );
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
    bigIcon: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: Colors.primary + '15',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.md,
    },
    bigTitle: {
        fontSize: FontSize.hero,
        fontWeight: '900',
        color: Colors.textPrimary,
        textAlign: 'center',
    },
    bigDesc: {
        fontSize: FontSize.md,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
    },
    instruction: {
        fontSize: FontSize.sm,
        color: Colors.textMuted,
        textAlign: 'center',
        marginBottom: Spacing.lg,
    },
    progressBar: {
        height: 4,
        backgroundColor: Colors.surface,
        marginHorizontal: Spacing.lg,
        marginTop: Spacing.md,
        borderRadius: 2,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: Colors.primary,
        borderRadius: 2,
    },
    progressText: {
        textAlign: 'center',
        color: Colors.textMuted,
        fontSize: FontSize.sm,
        fontWeight: '600',
        marginTop: Spacing.sm,
    },
    passIcon: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: Colors.primary + '15',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.md,
    },
    passTitle: {
        fontSize: FontSize.xl,
        color: Colors.textSecondary,
        fontWeight: '600',
    },
    playerName: {
        fontSize: 36,
        fontWeight: '900',
        color: Colors.textPrimary,
        marginBottom: Spacing.sm,
    },
    passInstruction: {
        fontSize: FontSize.md,
        color: Colors.textMuted,
        textAlign: 'center',
        marginBottom: Spacing.lg,
    },
    roleRevealCard: {
        backgroundColor: Colors.surfaceElevated,
        borderRadius: BorderRadius.xl,
        borderWidth: 2,
        padding: Spacing.xl,
        alignItems: 'center',
        gap: Spacing.md,
        width: '100%',
        ...Shadow.lg,
    },
    roleIconBig: {
        width: 96,
        height: 96,
        borderRadius: 48,
        alignItems: 'center',
        justifyContent: 'center',
    },
    roleTitle: {
        fontSize: FontSize.xxl,
        fontWeight: '900',
        color: Colors.textPrimary,
    },
    roleFaction: {
        fontSize: FontSize.sm,
        fontWeight: '800',
        letterSpacing: 3,
    },
    roleDescription: {
        fontSize: FontSize.md,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
    },
});
