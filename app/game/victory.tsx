import { ThemedText as Text } from '../../components/ui/ThemedText';
import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, ScrollView, Animated, Easing, Image } from 'react-native';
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
import { getRoleImage } from '../../constants/roleImages';
import { useTranslation } from '../../hooks/useTranslation';

export default function VictoryScreen() {
    const router = useRouter();
    const {
        players, assignedRoles, winningFaction, winnerRoleId, currentRound,
        startedAt, endedAt, newGameSamePlayers, resetGame, gameMode,
    } = useGameStore();
    const { t, isRTL } = useTranslation();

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
            gameMode,
            players: players.map(p => ({
                name: p.name,
                roleId: assignedRoles[p.id] || 'villager',
                survived: p.isAlive,
                wasMayor: p.isMayor,
                wasInfected: p.isInfected,
                wasCharmed: p.isCharmed,
            })),
        }).catch(console.error);
    }, []);

    let winColor = Colors.villager;
    let winIcon = 'sunny';
    let winText = t('victory.village_wins');
    let winDesc = t('victory.village_desc');

    if (winningFaction === 'werewolf') {
        winColor = Colors.werewolf;
        winIcon = 'moon';
        winText = t('victory.wolves_win');
        winDesc = t('victory.wolves_desc');
    } else if (winningFaction === 'solo' && winnerRoleId === 'loup_blanc') {
        winColor = Colors.secondary;
        winIcon = 'skull';
        winText = t('victory.white_wolf_wins');
        winDesc = t('victory.white_wolf_desc');
    } else if (winningFaction === 'solo' && winnerRoleId === 'joueur_de_flute') {
        winColor = Colors.lover;
        winIcon = 'musical-notes';
        winText = t('victory.flute_wins');
        winDesc = t('victory.flute_desc');
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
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
                        <Text style={styles.revealTitle}>{t('victory.roles_reveal')}</Text>
                        {players.map(player => {
                            const role = ROLE_MAP[assignedRoles[player.id]];
                            const factionColor = role?.faction === 'werewolf' ? Colors.werewolf : role?.faction === 'solo' ? Colors.secondary : Colors.villager;
                            return (
                                <View key={player.id} style={[styles.revealRow, isRTL && { flexDirection: 'row-reverse' }]}>
                                    <View style={[styles.statusDot, { backgroundColor: player.isAlive ? Colors.alive : Colors.dead }]} />
                                    <Image source={getRoleImage(role?.id, role?.faction === 'werewolf' ? 'wolf' : 'village')} style={styles.revealRoleImage} />
                                    <Text style={[styles.revealName, !player.isAlive && styles.deadName]}>{player.name}</Text>
                                    <View style={[styles.revealBadge, { backgroundColor: factionColor + '20' }, isRTL && { flexDirection: 'row-reverse' }]}>
                                        <Ionicons name={role?.icon as any || 'person'} size={14} color={factionColor} />
                                        <Text style={[styles.revealRole, { color: factionColor }]}>{role ? t(`roles.${role.id}.name` as any) : t('victory.unknown')}</Text>
                                    </View>
                                </View>
                            );
                        })}
                    </View>

                    {/* Stats */}
                    <View style={[styles.statsRow, isRTL && { flexDirection: 'row-reverse' }]}>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{currentRound}</Text>
                            <Text style={styles.statLabel}>{t('victory.rounds')}</Text>
                        </View>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{players.length}</Text>
                            <Text style={styles.statLabel}>{t('victory.players')}</Text>
                        </View>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{players.filter(p => p.isAlive).length}</Text>
                            <Text style={styles.statLabel}>{t('victory.survivors')}</Text>
                        </View>
                    </View>
                </Animated.View>
            </ScrollView>

            {/* Bottom Actions */}
            <Animated.View style={[styles.bottomBar, { opacity: fadeAnim }]}>
                <Button
                    title={t('victory.replay')}
                    onPress={() => {
                        newGameSamePlayers();
                        router.replace('/game/roles');
                    }}
                    variant="primary"
                    size="lg"
                    fullWidth
                    icon={<Ionicons name="refresh" size={20} color={Colors.textPrimary} />}
                />
                <Button
                    title={t('victory.new_game')}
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
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing.xl,
        paddingBottom: Spacing.lg,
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
    revealRoleImage: {
        width: 28,
        height: 28,
        borderRadius: 4,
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
        backgroundColor: Colors.background,
        zIndex: 10,
    },
});
