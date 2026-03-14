import { ThemedText as Text } from '../ui/ThemedText';
import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Modal, Animated, Easing, Image, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useGameStore } from '../../store/gameStore';
import { ROLE_MAP } from '../../data/roles';
import { getRoleImage } from '../../constants/roleImages';
import { Button } from '../ui/Button';
import { PlayerCard } from './PlayerCard';
import * as Haptics from 'expo-haptics';

import { useTranslation, TranslationKey } from '../../hooks/useTranslation';

export function GameOverlays() {
    const { t } = useTranslation();
    const {
        players, assignedRoles, pendingEliminationReveals, pendingHunterKill,
        shiftEliminationReveal, clearHunterKill, eliminatePlayer
    } = useGameStore();

    // ─── ELIMINATION REVEAL ───
    const currentRevealId = (pendingEliminationReveals || [])[0];
    const currentRevealPlayer = currentRevealId ? players.find(p => p.id === currentRevealId) : null;
    const currentRevealRole = (currentRevealPlayer && assignedRoles) ? ROLE_MAP[assignedRoles[currentRevealPlayer.id]] : null;

    const scaleAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (currentRevealId) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            Animated.spring(scaleAnim, {
                toValue: 1,
                tension: 50,
                friction: 5,
                useNativeDriver: true,
            }).start();
        } else {
            scaleAnim.setValue(0);
        }
    }, [currentRevealId]);

    const handleDismissReveal = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        Animated.timing(scaleAnim, {
            toValue: 0,
            duration: 200,
            easing: Easing.ease,
            useNativeDriver: true,
        }).start(() => {
            shiftEliminationReveal();
        });
    };

    // ─── HUNTER KILL ───
    const hunterPlayer = pendingHunterKill ? players.find(p => p.id === pendingHunterKill) : null;
    const [hunterTarget, setHunterTarget] = React.useState<string | null>(null);

    const handleConfirmHunterKill = () => {
        if (!hunterTarget) return;
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        eliminatePlayer(hunterTarget, 'day', true);
        clearHunterKill();
        setHunterTarget(null);
    };

    return (
        <>
            {/* Elimination Modal */}
            <Modal transparent visible={!!currentRevealId} animationType="fade">
                <View style={styles.overlayCentered}>
                    <Animated.View style={[styles.modalCard, { transform: [{ scale: scaleAnim }] }]}>
                        <View style={styles.handleBar} />
                        <View style={[styles.iconCircle, { backgroundColor: Colors.dead + '20' }]}>
                            <Ionicons name="skull" size={48} color={Colors.dead} />
                        </View>
                        <Text style={styles.modalTitle}>{t('game_overlays.eliminated_title')}</Text>
                        <Text style={styles.playerName}>{t('game_overlays.eliminated_msg', { name: currentRevealPlayer?.name || '' })}</Text>

                        <View style={[styles.roleRevealBox, { borderColor: currentRevealRole?.faction === 'werewolf' ? Colors.werewolf : currentRevealRole?.faction === 'solo' ? Colors.secondary : Colors.villager }]}>
                            <Image
                                source={getRoleImage(currentRevealRole?.id, currentRevealRole?.faction === 'werewolf' ? 'wolf' : 'village')}
                                style={styles.roleImage}
                            />
                            <Text style={styles.roleName}>
                                {currentRevealRole ? t(`roles.${currentRevealRole.id}.name` as TranslationKey) : ''}
                            </Text>
                        </View>

                        <Button title={t('common.continue')} onPress={handleDismissReveal} variant="primary" size="lg" fullWidth style={{ marginTop: Spacing.xl }} />
                    </Animated.View>
                </View>
            </Modal>

            {/* Hunter Kill Modal */}
            <Modal transparent visible={!!pendingHunterKill && !currentRevealId} animationType="slide">
                <View style={styles.overlayFullScreen}>
                    <View style={styles.hunterHeader}>
                        <Ionicons name="locate" size={40} color={Colors.primary} />
                        <Text style={styles.hunterTitle}>{t('game_overlays.hunter_title')}</Text>
                        <Text style={styles.hunterSubtitle}>
                            {t('game_overlays.hunter_msg', { name: hunterPlayer?.name || '' })}
                        </Text>
                    </View>

                    <ScrollView contentContainerStyle={styles.hunterGrid} showsVerticalScrollIndicator={false}>
                        {players.filter(p => p.isAlive).map(player => (
                            <View key={player.id} style={styles.gridItemWrapper}>
                                <PlayerCard
                                    player={player}
                                    selected={hunterTarget === player.id}
                                    onPress={() => {
                                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                        setHunterTarget(player.id);
                                    }}
                                />
                            </View>
                        ))}
                    </ScrollView>

                    <View style={styles.hunterFooter}>
                        <Button
                            title={t('game_overlays.hunter_btn')}
                            onPress={handleConfirmHunterKill}
                            variant="primary"
                            size="lg"
                            fullWidth
                            disabled={!hunterTarget}
                            icon={<Ionicons name="flash" size={20} color={Colors.textPrimary} />}
                        />
                    </View>
                </View>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    overlayCentered: {
        flex: 1,
        backgroundColor: Colors.overlay,
        justifyContent: 'center',
        alignItems: 'center',
        padding: Spacing.xl,
    },
    overlayFullScreen: {
        flex: 1,
        backgroundColor: Colors.background,
        paddingTop: 60,
    },
    modalCard: {
        backgroundColor: Colors.surface,
        width: '100%',
        borderRadius: BorderRadius.xl,
        padding: Spacing.xl,
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: Colors.border,
        ...Shadow.lg,
    },
    handleBar: {
        width: 40,
        height: 4,
        borderRadius: 2,
        backgroundColor: Colors.border,
        marginBottom: Spacing.lg,
    },
    iconCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.lg,
    },
    modalTitle: {
        fontSize: FontSize.lg,
        color: Colors.textSecondary,
        textTransform: 'uppercase',
        letterSpacing: 2,
        marginBottom: Spacing.sm,
        fontWeight: '700',
    },
    playerName: {
        fontSize: 32,
        fontWeight: '900',
        color: Colors.textPrimary,
        marginBottom: Spacing.lg,
        textAlign: 'center',
    },
    roleRevealBox: {
        alignItems: 'center',
        padding: Spacing.lg,
        borderWidth: 2,
        borderRadius: BorderRadius.xl,
        backgroundColor: Colors.background,
        width: '100%',
        gap: Spacing.sm,
    },
    roleImage: {
        width: 120,
        height: 120,
        borderRadius: BorderRadius.lg,
    },
    roleName: {
        fontSize: FontSize.xxl,
        fontWeight: '900',
        color: Colors.textPrimary,
        textAlign: 'center',
    },
    hunterHeader: {
        alignItems: 'center',
        paddingHorizontal: Spacing.xl,
        marginBottom: Spacing.lg,
    },
    hunterTitle: {
        fontSize: 36,
        fontWeight: '900',
        color: Colors.primary,
        marginTop: Spacing.sm,
        marginBottom: Spacing.xs,
        textAlign: 'center',
    },
    hunterSubtitle: {
        fontSize: FontSize.md,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
    },
    hunterGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.lg,
        paddingBottom: 40,
    },
    gridItemWrapper: {
        width: '48%',
        marginBottom: Spacing.md,
    },
    hunterFooter: {
        padding: Spacing.xl,
        backgroundColor: Colors.surface,
        borderTopWidth: 1,
        borderColor: Colors.border,
        ...Shadow.md,
    },
});
