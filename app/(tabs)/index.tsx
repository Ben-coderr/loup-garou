import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useGameStore } from '../../store/gameStore';
import { useTranslation } from '../../hooks/useTranslation';
import { Button } from '../../components/ui/Button';

export default function PlayScreen() {
    const router = useRouter();
    const { t } = useTranslation();
    const { currentPhase, players } = useGameStore();
    const hasActiveGame = currentPhase !== 'setup' && currentPhase !== 'victory';

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.subtitle}>{t('home.title')}</Text>
                <Text style={styles.title}>{t('home.subtitle')}</Text>
                <Text style={styles.tagline}>{t('home.tagline')}</Text>
            </View>

            {/* Main Action */}
            <View style={styles.content}>
                <TouchableOpacity
                    style={styles.newGameButton}
                    activeOpacity={0.85}
                    onPress={() => router.push('/game/mode')}
                >
                    <View style={styles.newGameGlow} />
                    <View style={styles.newGameInner}>
                        <View style={styles.newGameIcon}>
                            <Ionicons name="add-circle" size={48} color={Colors.primary} />
                        </View>
                        <Text style={styles.newGameTitle}>{t('home.new_game')}</Text>
                        <Text style={styles.newGameDesc}>{t('home.new_game_desc')}</Text>
                    </View>
                </TouchableOpacity>

                {/* Continue Game */}
                {hasActiveGame && (
                    <TouchableOpacity
                        style={styles.continueButton}
                        activeOpacity={0.85}
                        onPress={() => router.push('/game/dashboard')}
                    >
                        <View style={styles.continueInner}>
                            <Ionicons name="play-circle" size={32} color={Colors.alive} />
                            <View style={styles.continueText}>
                                <Text style={styles.continueTitle}>{t('home.continue')}</Text>
                                <Text style={styles.continueMeta}>
                                    {t('home.players_alive', { alive: players.filter(p => p.isAlive).length, total: players.length })}
                                </Text>
                            </View>
                            <Ionicons name="chevron-forward" size={20} color={Colors.textMuted} />
                        </View>
                    </TouchableOpacity>
                )}

                {/* Quick Stats */}
                <View style={styles.statsRow}>
                    <View style={styles.statBox}>
                        <Ionicons name="moon" size={24} color={Colors.primaryLight} />
                        <Text style={styles.statLabel}>{t('home.stat_night')}</Text>
                        <Text style={styles.statDesc}>{t('home.stat_night_desc')}</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Ionicons name="sunny" size={24} color={Colors.mayor} />
                        <Text style={styles.statLabel}>{t('home.stat_day')}</Text>
                        <Text style={styles.statDesc}>{t('home.stat_day_desc')}</Text>
                    </View>
                </View>

                <View style={styles.statsRow}>
                    <View style={styles.statBox}>
                        <Ionicons name="grid" size={24} color={Colors.alive} />
                        <Text style={styles.statLabel}>{t('home.stat_dashboard')}</Text>
                        <Text style={styles.statDesc}>{t('home.stat_dashboard_desc')}</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Ionicons name="trophy" size={24} color={Colors.accent} />
                        <Text style={styles.statLabel}>{t('home.stat_victory')}</Text>
                        <Text style={styles.statDesc}>{t('home.stat_victory_desc')}</Text>
                    </View>
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing.xl,
        paddingBottom: Spacing.lg,
        alignItems: 'center',
    },
    subtitle: {
        fontSize: FontSize.sm,
        fontWeight: '800',
        color: Colors.primary,
        letterSpacing: 4,
        marginBottom: Spacing.xs,
    },
    title: {
        fontSize: 44,
        fontWeight: '900',
        color: Colors.textPrimary,
        letterSpacing: -1,
    },
    tagline: {
        fontSize: FontSize.md,
        color: Colors.textMuted,
        marginTop: Spacing.xs,
    },
    content: {
        flex: 1,
        paddingHorizontal: Spacing.lg,
        gap: Spacing.md,
    },
    newGameButton: {
        borderRadius: BorderRadius.xl,
        overflow: 'hidden',
        backgroundColor: Colors.surfaceElevated,
        borderWidth: 1,
        borderColor: Colors.primary + '40',
        position: 'relative',
        ...Shadow.md,
    },
    newGameGlow: {
        position: 'absolute',
        top: -50,
        left: '30%',
        width: 150,
        height: 150,
        borderRadius: 75,
        backgroundColor: Colors.primary + '15',
    },
    newGameInner: {
        padding: Spacing.xl,
        alignItems: 'center',
        gap: Spacing.sm,
    },
    newGameIcon: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: Colors.primary + '15',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.sm,
    },
    newGameTitle: {
        fontSize: FontSize.xxl,
        fontWeight: '800',
        color: Colors.textPrimary,
    },
    newGameDesc: {
        fontSize: FontSize.md,
        color: Colors.textSecondary,
        textAlign: 'center',
    },
    continueButton: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: Colors.alive + '30',
        ...Shadow.sm,
    },
    continueInner: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.md,
        gap: Spacing.md,
    },
    continueText: {
        flex: 1,
    },
    continueTitle: {
        fontSize: FontSize.lg,
        fontWeight: '700',
        color: Colors.textPrimary,
    },
    continueMeta: {
        fontSize: FontSize.sm,
        color: Colors.alive,
        marginTop: 2,
    },
    statsRow: {
        flexDirection: 'row',
        gap: Spacing.md,
    },
    statBox: {
        flex: 1,
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.border,
        padding: Spacing.md,
        gap: Spacing.xs,
    },
    statLabel: {
        fontSize: FontSize.sm,
        fontWeight: '700',
        color: Colors.textPrimary,
    },
    statDesc: {
        fontSize: FontSize.xs,
        color: Colors.textMuted,
        lineHeight: 16,
    },
});
