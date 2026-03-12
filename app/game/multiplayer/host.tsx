import { ThemedText as Text } from '../../../components/ui/ThemedText';
/**
 * Host Lobby — Leader creates a room and sees players join in real-time.
 */
import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Animated, FlatList, Alert, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../../constants/theme';
import { useMultiplayerStore } from '../../../store/multiplayerStore';
import { useGameStore } from '../../../store/gameStore';
import { startServer, stopServer, kickPlayer, broadcastRoles, getConnectedPlayers } from '../../../utils/server';
import { ROLE_MAP, SELECTABLE_ROLES } from '../../../data/roles';
import { assignRolesToPlayers } from '../../../utils/gameLogic';
import { Button } from '../../../components/ui/Button';
import { useTranslation, TranslationKey } from '../../../hooks/useTranslation';

export default function HostLobbyScreen() {
    const { t, isRTL } = useTranslation();
    const router = useRouter();
    const { connectedPlayers, roomCode, hostIp, setHostMode, updatePlayerList, reset: resetMultiplayer } = useMultiplayerStore();
    const { resetGame, setGameMode } = useGameStore();
    const [isStarting, setIsStarting] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);

    // Entry animation
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(20)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
            Animated.timing(slideAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
        ]).start();
    }, []);

    // Start server on mount
    useEffect(() => {
        let mounted = true;

        async function init() {
            try {
                const { ip, port, roomCode: code } = await startServer((players) => {
                    if (mounted) {
                        updatePlayerList(players);
                    }
                });
                if (mounted) {
                    setHostMode(code, ip);
                }
            } catch (e: any) {
                if (mounted) {
                    setServerError(e?.message || 'Failed to start server');
                }
            }
        }

        init();

        return () => {
            mounted = false;
            stopServer();
        };
    }, []);

    const handleBack = () => {
        stopServer();
        resetMultiplayer();
        router.back();
    };

    const handleKick = (playerId: string) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        kickPlayer(playerId);
    };

    const handleShareCode = async () => {
        try {
            await Share.share({
                message: t('multiplayer.share_invite' as TranslationKey, { code: roomCode, ip: hostIp }),
            });
        } catch {}
    };

    const handleStartGame = () => {
        if (connectedPlayers.length < 4) {
            Alert.alert(t('multiplayer.not_enough_players' as TranslationKey), t('multiplayer.need_min_4' as TranslationKey));
            return;
        }

        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setIsStarting(true);

        // Navigate to role selection with multiplayer context
        resetGame();
        setGameMode('multiplayer');

        // Add all connected players to the game store
        const { addPlayer } = useGameStore.getState();
        connectedPlayers.forEach(p => {
            addPlayer(p.name);
        });

        // Navigate to roles selection screen
        router.push('/game/roles');
    };

    return (
        <SafeAreaView style={styles.container}>
            <Animated.View style={{ flex: 1, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
                {/* Header */}
                <View style={[styles.header, isRTL && { flexDirection: 'row-reverse' }]}>
                    <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
                        <Ionicons name={isRTL ? 'chevron-forward' : 'chevron-back'} size={24} color={Colors.primary} />
                    </TouchableOpacity>
                    <View style={[styles.headerText, isRTL && { alignItems: 'flex-end' }]}>
                        <Text style={styles.headerTitle}>{t('multiplayer.host_title' as TranslationKey)}</Text>
                        <Text style={styles.headerSubtitle}>{t('multiplayer.host_waiting' as TranslationKey)}</Text>
                    </View>
                </View>

                {/* Room Code Card */}
                <View style={styles.codeCard}>
                    <View style={[styles.codeCardInner, isRTL && { flexDirection: 'row-reverse' }]}>
                        <View style={styles.codeIconWrap}>
                            <Ionicons name="wifi" size={28} color={Colors.primary} />
                        </View>
                        <View style={[styles.codeTextBlock, isRTL && { alignItems: 'flex-end' }]}>
                            <Text style={styles.codeLabel}>{t('multiplayer.room_code_label' as TranslationKey)}</Text>
                            <Text style={styles.codeValue}>{roomCode || '----'}</Text>
                        </View>
                    </View>
                    <View style={[styles.ipRow, isRTL && { flexDirection: 'row-reverse' }]}>
                        <Ionicons name="globe-outline" size={14} color={Colors.textMuted} />
                        <Text style={[styles.ipText, isRTL && { textAlign: 'right' }]}>{hostIp}:8888</Text>
                        <TouchableOpacity onPress={handleShareCode} style={[styles.shareBtn, isRTL && { flexDirection: 'row-reverse' }]}>
                            <Ionicons name="share-outline" size={16} color={Colors.primary} />
                            <Text style={styles.shareBtnText}>{t('multiplayer.share' as TranslationKey)}</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {serverError && (
                    <View style={styles.errorBanner}>
                        <Ionicons name="warning" size={16} color={Colors.error} />
                        <Text style={styles.errorText}>{serverError}</Text>
                    </View>
                )}

                {/* Players List */}
                <View style={styles.playersSection}>
                    <View style={[styles.playersSectionHeader, isRTL && { flexDirection: 'row-reverse' }]}>
                        <Text style={styles.sectionLabel}>{t('multiplayer.connected_players' as TranslationKey)}</Text>
                        <View style={styles.countBadge}>
                            <Text style={styles.countText}>{connectedPlayers.length}</Text>
                        </View>
                    </View>

                    {connectedPlayers.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Ionicons name="people-outline" size={48} color={Colors.textMuted} />
                            <Text style={styles.emptyTitle}>{t('multiplayer.empty_title' as TranslationKey)}</Text>
                            <Text style={styles.emptyDesc}>
                                {t('multiplayer.empty_desc' as TranslationKey)}
                            </Text>
                        </View>
                    ) : (
                        <FlatList
                            data={connectedPlayers}
                            keyExtractor={item => item.id}
                            renderItem={({ item, index }) => (
                                <View style={[styles.playerRow, isRTL && { flexDirection: 'row-reverse' }]}>
                                    <View style={[styles.playerAvatar, { backgroundColor: [Colors.primary, Colors.secondary, Colors.accent, Colors.info][index % 4] + '20' }]}>
                                        <Text style={[styles.playerAvatarText, { color: [Colors.primary, Colors.secondary, Colors.accent, Colors.info][index % 4] }]}>
                                            {item.name.charAt(0).toUpperCase()}
                                        </Text>
                                    </View>
                                    <Text style={[styles.playerName, isRTL && { textAlign: 'right' }]}>{item.name}</Text>
                                    <TouchableOpacity onPress={() => handleKick(item.id)} style={styles.kickBtn}>
                                        <Ionicons name="close-circle" size={22} color={Colors.error} />
                                    </TouchableOpacity>
                                </View>
                            )}
                            contentContainerStyle={{ gap: Spacing.sm }}
                        />
                    )}
                </View>

                {/* Bottom Bar */}
                <View style={styles.bottomBar}>
                    <Button
                        title={t('multiplayer.start_game' as TranslationKey, { count: connectedPlayers.length })}
                        onPress={handleStartGame}
                        variant="primary"
                        size="lg"
                        disabled={connectedPlayers.length < 4 || isStarting}
                        icon={<Ionicons name="play" size={20} color={Colors.textPrimary} />}
                    />
                </View>
            </Animated.View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    header: {
        flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, gap: Spacing.md,
    },
    backBtn: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center',
        borderWidth: 1, borderColor: Colors.border,
    },
    headerText: { flex: 1 },
    headerTitle: { fontSize: FontSize.xl, fontWeight: '800', color: Colors.textPrimary },
    headerSubtitle: { fontSize: FontSize.sm, color: Colors.textSecondary },

    codeCard: {
        marginHorizontal: Spacing.lg, marginBottom: Spacing.md,
        backgroundColor: Colors.surface, borderRadius: BorderRadius.xl,
        borderWidth: 1, borderColor: Colors.primary + '30',
        padding: Spacing.lg, ...Shadow.lg,
    },
    codeCardInner: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
    codeIconWrap: {
        width: 56, height: 56, borderRadius: BorderRadius.lg,
        backgroundColor: Colors.primary + '15', alignItems: 'center', justifyContent: 'center',
    },
    codeTextBlock: { flex: 1 },
    codeLabel: {
        fontSize: FontSize.xs, fontWeight: '700', color: Colors.textMuted,
        letterSpacing: 1.5, textTransform: 'uppercase',
    },
    codeValue: {
        fontSize: 36, fontWeight: '900', color: Colors.primary,
        letterSpacing: 6,
    },
    ipRow: {
        flexDirection: 'row', alignItems: 'center', gap: 6,
        marginTop: Spacing.sm, paddingTop: Spacing.sm,
        borderTopWidth: 1, borderTopColor: Colors.border,
    },
    ipText: { fontSize: FontSize.sm, color: Colors.textMuted, flex: 1 },
    shareBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    shareBtnText: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.primary },

    errorBanner: {
        flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
        marginHorizontal: Spacing.lg, marginBottom: Spacing.sm,
        backgroundColor: Colors.error + '15', borderRadius: BorderRadius.md,
        paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    },
    errorText: { fontSize: FontSize.sm, color: Colors.error, flex: 1 },

    playersSection: { flex: 1, paddingHorizontal: Spacing.lg },
    playersSectionHeader: {
        flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.md,
    },
    sectionLabel: {
        fontSize: FontSize.xs, fontWeight: '700', color: Colors.textMuted,
        letterSpacing: 1.2, textTransform: 'uppercase',
    },
    countBadge: {
        backgroundColor: Colors.primary + '20', borderRadius: 10,
        paddingHorizontal: 8, paddingVertical: 2,
    },
    countText: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.primary },

    emptyState: {
        flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.sm,
        paddingBottom: 60,
    },
    emptyTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.textSecondary },
    emptyDesc: {
        fontSize: FontSize.sm, color: Colors.textMuted, textAlign: 'center',
        maxWidth: 280, lineHeight: 20,
    },

    playerRow: {
        flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
        backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
        padding: Spacing.md, borderWidth: 1, borderColor: Colors.border,
    },
    playerAvatar: {
        width: 40, height: 40, borderRadius: 20,
        alignItems: 'center', justifyContent: 'center',
    },
    playerAvatarText: { fontSize: FontSize.lg, fontWeight: '800' },
    playerName: { flex: 1, fontSize: FontSize.md, fontWeight: '600', color: Colors.textPrimary },
    kickBtn: { padding: 4 },

    bottomBar: {
        paddingHorizontal: Spacing.lg, paddingVertical: Spacing.lg,
        borderTopWidth: 1, borderTopColor: Colors.border, backgroundColor: Colors.background,
    },
});
