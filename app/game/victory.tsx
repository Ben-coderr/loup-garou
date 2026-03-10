import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useGameStore } from '../../store/gameStore';
import { ROLE_MAP } from '../../data/roles';
import { Button } from '../../components/ui/Button';
import { saveSession } from '../../db/database';
import { generateId } from '../../utils/gameLogic';

export default function VictoryScreen() {
    const router = useRouter();
    const {
        players, assignedRoles, winningFaction, currentRound,
        startedAt, endedAt, newGameSamePlayers, resetGame,
    } = useGameStore();

    const scaleAnim = useRef(new Animated.Value(0)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        Animated.sequence([
            Animated.spring(scaleAnim, {
                toValue: 1,
                tension: 50,
                friction: 3,
                useNativeDriver: true,
            }),
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                easing: Easing.ease,
                useNativeDriver: true,
            }),
        ]).start();

        // Save session
        const duration = endedAt ? Math.floor((endedAt - startedAt) / 1000) : 0;
        saveSession({
            id: generateId(),
            date: new Date().toISOString(),
            playerCount: players.length,
            roundCount: currentRound,
            duration,
            winner: winningFaction || 'villager',
            players: players.map(p => ({
                name: p.name,
                roleId: assignedRoles[p.id] || 'villager',
                survived: p.isAlive,
                wasMayor: p.isMayor,
            })),
        }).catch(console.error);
    }, []);

    const isWerewolvesWin = winningFaction === 'werewolf';
    const winColor = isWerewolvesWin ? Colors.werewolf : Colors.villager;
    const winIcon = isWerewolvesWin ? 'moon' : 'sunny';
    const winText = isWerewolvesWin ? 'Werewolves Win!' : 'Village Wins!';
    const winDesc = isWerewolvesWin
        ? 'The werewolves have devoured enough villagers to take over the village.'
        : 'The villagers have identified and eliminated all the werewolves!';

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                {/* Victory Animation */}
                <Animated.View style={[styles.trophyContainer, { transform: [{ scale: scaleAnim }] }]}>
                    <View style={[styles.trophyCircle, { backgroundColor: winColor + '20', ...Shadow.glow(winColor) }]}>
                        <Ionicons name="trophy" size={64} color={winColor} />
                    </View>
                </Animated.View>

                <Animated.View style={[styles.textContainer, { opacity: fadeAnim }]}>
                    <Text style={[styles.winTitle, { color: winColor }]}>{winText}</Text>
                    <Text style={styles.winDesc}>{winDesc}</Text>

                    {/* Role Reveal */}
                    <View style={styles.revealSection}>
                        <Text style={styles.revealTitle}>Full Role Reveal</Text>
                        {players.map(player => {
                            const role = ROLE_MAP[assignedRoles[player.id]];
                            const factionColor = role?.faction === 'werewolf' ? Colors.werewolf : role?.faction === 'solo' ? Colors.accent : Colors.villager;
                            return (
                                <View key={player.id} style={styles.revealRow}>
                                    <View style={[styles.statusDot, { backgroundColor: player.isAlive ? Colors.alive : Colors.dead }]} />
                                    <Text style={[styles.revealName, !player.isAlive && styles.deadName]}>{player.name}</Text>
                                    <View style={[styles.revealBadge, { backgroundColor: factionColor + '20' }]}>
                                        <Ionicons name={role?.icon as any || 'person'} size={14} color={factionColor} />
                                        <Text style={[styles.revealRole, { color: factionColor }]}>{role?.name || 'Unknown'}</Text>
                                    </View>
                                </View>
                            );
                        })}
                    </View>

                    {/* Stats */}
                    <View style={styles.statsRow}>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{currentRound}</Text>
                            <Text style={styles.statLabel}>Rounds</Text>
                        </View>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{players.length}</Text>
                            <Text style={styles.statLabel}>Players</Text>
                        </View>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{players.filter(p => p.isAlive).length}</Text>
                            <Text style={styles.statLabel}>Survived</Text>
                        </View>
                    </View>
                </Animated.View>
            </View>

            {/* Bottom Actions */}
            <Animated.View style={[styles.bottomBar, { opacity: fadeAnim }]}>
                <Button
                    title="🔄 Replay (Same Players)"
                    onPress={() => {
                        newGameSamePlayers();
                        router.replace('/game/roles');
                    }}
                    variant="primary"
                    size="lg"
                    fullWidth
                />
                <Button
                    title="New Game"
                    onPress={() => {
                        resetGame();
                        router.replace('/');
                    }}
                    variant="secondary"
                    size="md"
                    fullWidth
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
    content: {
        flex: 1,
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing.xl,
    },
    trophyContainer: {
        marginBottom: Spacing.lg,
    },
    trophyCircle: {
        width: 140,
        height: 140,
        borderRadius: 70,
        alignItems: 'center',
        justifyContent: 'center',
    },
    textContainer: {
        alignItems: 'center',
        width: '100%',
        gap: Spacing.md,
    },
    winTitle: {
        fontSize: FontSize.hero,
        fontWeight: '900',
        textAlign: 'center',
    },
    winDesc: {
        fontSize: FontSize.md,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
        paddingHorizontal: Spacing.md,
    },
    revealSection: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: Colors.border,
        padding: Spacing.md,
        width: '100%',
        gap: Spacing.sm,
        marginTop: Spacing.md,
    },
    revealTitle: {
        fontSize: FontSize.lg,
        fontWeight: '800',
        color: Colors.textPrimary,
        textAlign: 'center',
        marginBottom: Spacing.xs,
    },
    revealRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        paddingVertical: Spacing.xs,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    revealName: {
        flex: 1,
        fontSize: FontSize.md,
        fontWeight: '600',
        color: Colors.textPrimary,
    },
    deadName: {
        color: Colors.dead,
        textDecorationLine: 'line-through',
    },
    revealBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: BorderRadius.sm,
    },
    revealRole: {
        fontSize: FontSize.xs,
        fontWeight: '700',
    },
    statsRow: {
        flexDirection: 'row',
        gap: Spacing.lg,
        marginTop: Spacing.md,
    },
    statItem: {
        alignItems: 'center',
        gap: 2,
    },
    statValue: {
        fontSize: FontSize.xxl,
        fontWeight: '900',
        color: Colors.primary,
    },
    statLabel: {
        fontSize: FontSize.xs,
        fontWeight: '600',
        color: Colors.textMuted,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    bottomBar: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.lg,
        gap: Spacing.sm,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },
});
