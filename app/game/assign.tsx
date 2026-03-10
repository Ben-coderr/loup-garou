import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useGameStore } from '../../store/gameStore';
import { ROLE_MAP } from '../../data/roles';
import { Button } from '../../components/ui/Button';

export default function AssignScreen() {
    const router = useRouter();
    const { players, assignedRoles, assignRoles, startGame } = useGameStore();
    const [currentPlayerIdx, setCurrentPlayerIdx] = useState(-1); // -1 = not started
    const [showingRole, setShowingRole] = useState(false);
    const [allAssigned, setAllAssigned] = useState(false);

    // Assign roles on mount
    React.useEffect(() => {
        assignRoles();
    }, []);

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
                    <Text style={styles.bigTitle}>Roles Assigned!</Text>
                    <Text style={styles.bigDesc}>
                        Pass the phone to each player so they can secretly view their role.
                    </Text>
                    <Text style={styles.instruction}>
                        Each player will tap to peek at their role, then pass the phone to the next player.
                    </Text>
                    <Button
                        title="Begin Distribution"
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
                    <Text style={styles.bigTitle}>All Ready!</Text>
                    <Text style={styles.bigDesc}>
                        All {players.length} players have seen their roles.{'\n'}The night falls on the village...
                    </Text>
                    <Button
                        title="Start Night 1"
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
                <View style={[styles.progressFill, { width: `${((currentPlayerIdx + 1) / players.length) * 100}%` }]} />
            </View>
            <Text style={styles.progressText}>
                Player {currentPlayerIdx + 1} of {players.length}
            </Text>

            <View style={styles.centered}>
                {!showingRole ? (
                    // "Pass to player" screen
                    <>
                        <View style={styles.passIcon}>
                            <Ionicons name="hand-left" size={48} color={Colors.primary} />
                        </View>
                        <Text style={styles.passTitle}>Pass to</Text>
                        <Text style={styles.playerName}>{currentPlayer?.name}</Text>
                        <Text style={styles.passInstruction}>
                            Only {currentPlayer?.name} should see the next screen.
                        </Text>
                        <Button
                            title="Peek at Role"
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
                            borderColor: currentRole?.faction === 'werewolf' ? Colors.werewolf : currentRole?.faction === 'solo' ? Colors.accent : Colors.villager,
                        }]}>
                            <View style={[styles.roleIconBig, {
                                backgroundColor: (currentRole?.faction === 'werewolf' ? Colors.werewolf : currentRole?.faction === 'solo' ? Colors.accent : Colors.villager) + '20',
                            }]}>
                                <Ionicons
                                    name={currentRole?.icon as any || 'person'}
                                    size={48}
                                    color={currentRole?.faction === 'werewolf' ? Colors.werewolf : currentRole?.faction === 'solo' ? Colors.accent : Colors.villager}
                                />
                            </View>
                            <Text style={styles.roleTitle}>{currentRole?.name}</Text>
                            <Text style={[styles.roleFaction, {
                                color: currentRole?.faction === 'werewolf' ? Colors.werewolf : currentRole?.faction === 'solo' ? Colors.accent : Colors.villager,
                            }]}>
                                {currentRole?.faction.toUpperCase()}
                            </Text>
                            <Text style={styles.roleDescription}>{currentRole?.description}</Text>
                        </View>
                        <Button
                            title={currentPlayerIdx < players.length - 1 ? 'Got it — Next Player' : 'Got it — All Done!'}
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
        ...Shadow.md,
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
