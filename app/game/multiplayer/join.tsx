import { ThemedText as Text } from '../../../components/ui/ThemedText';
/**
 * Join Screen — Player enters a room code and their name to join a game.
 */
import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, TextInput, Animated, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../../constants/theme';
import { useMultiplayerStore } from '../../../store/multiplayerStore';
import { connectToServer, leaveRoom } from '../../../utils/client';
import { NetworkMessage } from '../../../utils/server';
import { Button } from '../../../components/ui/Button';
import { useTranslation, TranslationKey } from '../../../hooks/useTranslation';

export default function JoinScreen() {
    const { t, isRTL } = useTranslation();
    const router = useRouter();
    const {
        setClientMode, setConnected, setMyName, setMyRole,
        updatePlayerList, setWasKicked, setGamePhase, reset: resetMultiplayer,
        myName, connectedPlayers, gamePhase, myRole, wasKicked,
    } = useMultiplayerStore();

    const [codeInput, setCodeInput] = useState('');
    const [nameInput, setNameInput] = useState('');
    const [isConnecting, setIsConnecting] = useState(false);
    const [isJoined, setIsJoined] = useState(false);
    const [connectionError, setConnectionError] = useState<string | null>(null);

    // Entry animation
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(20)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
            Animated.timing(slideAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
        ]).start();
    }, []);

    // Navigate to role reveal when role is assigned
    useEffect(() => {
        if (myRole) {
            router.replace('/game/multiplayer/player-role');
        }
    }, [myRole]);

    // Handle being kicked
    useEffect(() => {
        if (wasKicked) {
            Alert.alert(t('multiplayer.alert_kicked' as TranslationKey), t('multiplayer.alert_kicked_desc' as TranslationKey));
            handleBack();
        }
    }, [wasKicked]);

    const handleBack = () => {
        leaveRoom();
        resetMultiplayer();
        router.back();
    };

    const handleJoin = async () => {
        const code = codeInput.trim();
        const name = nameInput.trim();

        if (!code) {
            setConnectionError(t('multiplayer.err_enter_code' as TranslationKey));
            return;
        }
        if (!name) {
            setConnectionError(t('multiplayer.err_enter_name' as TranslationKey));
            return;
        }

        setIsConnecting(true);
        setConnectionError(null);

        try {
            setClientMode();
            setMyName(name);

            await connectToServer(code, name, handleServerMessage, handleDisconnect);

            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setConnected(true);
            setIsJoined(true);
        } catch (e: any) {
            setConnectionError(t('multiplayer.err_connection' as TranslationKey));
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        } finally {
            setIsConnecting(false);
        }
    };

    const handleServerMessage = (msg: NetworkMessage) => {
        switch (msg.type) {
            case 'PLAYER_LIST':
                updatePlayerList(msg.payload);
                break;
            case 'ROLE_ASSIGNED':
                setMyRole(msg.payload);
                break;
            case 'GAME_STARTING':
                setGamePhase('playing');
                break;
            case 'PLAYER_KICKED':
                setWasKicked(true);
                break;
            case 'ROOM_CLOSED':
                Alert.alert(t('multiplayer.alert_closed' as TranslationKey), t('multiplayer.alert_closed_desc' as TranslationKey));
                handleBack();
                break;
        }
    };

    const handleDisconnect = () => {
        if (!wasKicked) {
            setConnected(false);
        }
    };

    // ── Lobby Waiting State ──
    if (isJoined) {
        return (
            <SafeAreaView style={styles.container}>
                <Animated.View style={{ flex: 1, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
                    <View style={[styles.header, isRTL && { flexDirection: 'row-reverse' }]}>
                        <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
                            <Ionicons name={isRTL ? 'chevron-forward' : 'chevron-back'} size={24} color={Colors.primary} />
                        </TouchableOpacity>
                        <View style={[styles.headerText, isRTL && { alignItems: 'flex-end' }]}>
                            <Text style={styles.headerTitle}>{t('multiplayer.game_room_title' as TranslationKey)}</Text>
                            <Text style={styles.headerSubtitle}>{t('multiplayer.waiting_leader' as TranslationKey)}</Text>
                        </View>
                    </View>

                    <View style={styles.waitingContent}>
                        <View style={styles.waitingIcon}>
                            <Ionicons name="hourglass-outline" size={56} color={Colors.primary} />
                        </View>
                        <Text style={styles.waitingTitle}>{t('multiplayer.in_room_title' as TranslationKey)}</Text>
                        <Text style={styles.waitingName}>{myName}</Text>
                        <Text style={styles.waitingDesc}>
                            {t('multiplayer.in_room_desc' as TranslationKey)}
                        </Text>

                        <View style={[styles.playerCountCard, isRTL && { flexDirection: 'row-reverse' }]}>
                            <Ionicons name="people" size={20} color={Colors.accent} />
                            <Text style={styles.playerCountText}>
                                {t('multiplayer.players_connected' as TranslationKey, { count: connectedPlayers.length })}
                            </Text>
                        </View>

                        <ActivityIndicator color={Colors.primary} size="large" style={{ marginTop: Spacing.xl }} />
                    </View>

                    <View style={styles.bottomBar}>
                        <TouchableOpacity style={[styles.leaveBtn, isRTL && { flexDirection: 'row-reverse' }]} onPress={handleBack}>
                            <Ionicons name="exit-outline" size={20} color={Colors.error} />
                            <Text style={styles.leaveBtnText}>{t('multiplayer.leave_room' as TranslationKey)}</Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </SafeAreaView>
        );
    }

    // ── Join Form ──
    return (
        <SafeAreaView style={styles.container}>
            <Animated.View style={{ flex: 1, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
                <View style={[styles.header, isRTL && { flexDirection: 'row-reverse' }]}>
                    <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
                        <Ionicons name={isRTL ? 'chevron-forward' : 'chevron-back'} size={24} color={Colors.primary} />
                    </TouchableOpacity>
                    <View style={[styles.headerText, isRTL && { alignItems: 'flex-end' }]}>
                        <Text style={styles.headerTitle}>{t('multiplayer.join_title' as TranslationKey)}</Text>
                        <Text style={styles.headerSubtitle}>{t('multiplayer.join_subtitle' as TranslationKey)}</Text>
                    </View>
                </View>

                <View style={styles.formContent}>
                    {/* Code Input */}
                    <View style={[styles.inputGroup, isRTL && { alignItems: 'flex-end' }]}>
                        <Text style={styles.inputLabel}>{t('multiplayer.room_code_label' as TranslationKey)}</Text>
                        <View style={[styles.inputRow, isRTL && { flexDirection: 'row-reverse' }]}>
                            <Ionicons name="key-outline" size={20} color={Colors.textMuted} />
                            <TextInput
                                style={[styles.input, isRTL && { textAlign: 'right' }]}
                                placeholder={t('multiplayer.code_placeholder' as TranslationKey)}
                                placeholderTextColor={Colors.textMuted}
                                value={codeInput}
                                onChangeText={(text) => setCodeInput(text.replace(/[^0-9]/g, '').slice(0, 4))}
                                autoCapitalize="none"
                                keyboardType="number-pad"
                                selectionColor={Colors.primary}
                            />
                        </View>
                    </View>

                    {/* Name Input */}
                    <View style={[styles.inputGroup, isRTL && { alignItems: 'flex-end' }]}>
                        <Text style={styles.inputLabel}>{t('multiplayer.your_name_label' as TranslationKey)}</Text>
                        <View style={[styles.inputRow, isRTL && { flexDirection: 'row-reverse' }]}>
                            <Ionicons name="person-outline" size={20} color={Colors.textMuted} />
                            <TextInput
                                style={[styles.input, isRTL && { textAlign: 'right' }]}
                                placeholder={t('multiplayer.name_placeholder' as TranslationKey)}
                                placeholderTextColor={Colors.textMuted}
                                value={nameInput}
                                onChangeText={setNameInput}
                                autoCapitalize="words"
                                selectionColor={Colors.primary}
                                maxLength={20}
                            />
                        </View>
                    </View>

                    {connectionError && (
                        <View style={styles.errorBanner}>
                            <Ionicons name="alert-circle" size={16} color={Colors.error} />
                            <Text style={styles.errorText}>{connectionError}</Text>
                        </View>
                    )}

                    {/* Info Card */}
                    <View style={[styles.infoCard, isRTL && { flexDirection: 'row-reverse' }]}>
                        <Ionicons name="information-circle-outline" size={20} color={Colors.info} />
                        <View style={{ flex: 1 }}>
                            <Text style={[styles.infoText, isRTL && { textAlign: 'right' }]}>
                                {t('multiplayer.info_desc' as TranslationKey)}
                            </Text>
                        </View>
                    </View>
                </View>

                <View style={styles.bottomBar}>
                    <Button
                        title={isConnecting ? t('multiplayer.connecting' as TranslationKey) : t('multiplayer.join_btn' as TranslationKey)}
                        onPress={handleJoin}
                        variant="primary"
                        size="lg"
                        disabled={isConnecting || !codeInput.trim() || !nameInput.trim()}
                        icon={isConnecting ? <ActivityIndicator color={Colors.textPrimary} size="small" /> : <Ionicons name="enter-outline" size={20} color={Colors.textPrimary} />}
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

    formContent: {
        flex: 1, paddingHorizontal: Spacing.lg, paddingTop: Spacing.lg, gap: Spacing.lg,
    },
    inputGroup: { gap: Spacing.sm },
    inputLabel: {
        fontSize: FontSize.xs, fontWeight: '700', color: Colors.textMuted,
        letterSpacing: 1.2, textTransform: 'uppercase',
    },
    inputRow: {
        flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
        backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
        borderWidth: 1, borderColor: Colors.border,
        paddingHorizontal: Spacing.md, height: 52,
    },
    input: {
        flex: 1, fontSize: FontSize.md, color: Colors.textPrimary,
        fontWeight: '600',
    },

    errorBanner: {
        flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
        backgroundColor: Colors.error + '15', borderRadius: BorderRadius.md,
        paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    },
    errorText: { fontSize: FontSize.sm, color: Colors.error, flex: 1 },

    infoCard: {
        flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm,
        backgroundColor: Colors.info + '10', borderRadius: BorderRadius.lg,
        padding: Spacing.md, borderWidth: 1, borderColor: Colors.info + '20',
    },
    infoText: { fontSize: FontSize.sm, color: Colors.textSecondary, flex: 1, lineHeight: 20 },

    waitingContent: {
        flex: 1, justifyContent: 'center', alignItems: 'center',
        paddingHorizontal: Spacing.xl, gap: Spacing.md,
    },
    waitingIcon: {
        width: 100, height: 100, borderRadius: 50,
        backgroundColor: Colors.primary + '15',
        alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm,
    },
    waitingTitle: { fontSize: FontSize.xl, fontWeight: '800', color: Colors.textPrimary },
    waitingName: { fontSize: 32, fontWeight: '900', color: Colors.primary },
    waitingDesc: {
        fontSize: FontSize.md, color: Colors.textMuted, textAlign: 'center',
        maxWidth: 280,
    },
    playerCountCard: {
        flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
        backgroundColor: Colors.accent + '15', borderRadius: BorderRadius.lg,
        paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
        marginTop: Spacing.md,
    },
    playerCountText: { fontSize: FontSize.md, fontWeight: '600', color: Colors.accent },

    bottomBar: {
        paddingHorizontal: Spacing.lg, paddingVertical: Spacing.lg,
        borderTopWidth: 1, borderTopColor: Colors.border, backgroundColor: Colors.background,
    },
    leaveBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        gap: Spacing.sm, paddingVertical: 14,
        backgroundColor: Colors.error + '15', borderRadius: BorderRadius.lg,
    },
    leaveBtnText: { fontSize: FontSize.md, fontWeight: '700', color: Colors.error },
});
