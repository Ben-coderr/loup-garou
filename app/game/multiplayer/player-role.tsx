import { ThemedText as Text } from '../../../components/ui/ThemedText';
/**
 * Player Role Reveal — Shows the player their assigned role after the leader starts the game.
 */
import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../../constants/theme';
import { useMultiplayerStore } from '../../../store/multiplayerStore';
import { getRoleImage } from '../../../constants/roleImages';
import { Image } from 'react-native';
import { useTranslation, TranslationKey } from '../../../hooks/useTranslation';

export default function PlayerRoleScreen() {
    const { t, isRTL } = useTranslation();
    const { myRole, myName } = useMultiplayerStore();

    // Entry animation
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.8)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
            Animated.spring(scaleAnim, { toValue: 1, tension: 80, friction: 8, useNativeDriver: true }),
        ]).start();
    }, []);

    if (!myRole) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.centered}>
                    <Ionicons name="hourglass-outline" size={48} color={Colors.textMuted} />
                    <Text style={styles.waitingText}>{t('multiplayer.role_waiting' as TranslationKey)}</Text>
                </View>
            </SafeAreaView>
        );
    }

    const factionColor = myRole.faction === 'werewolf' ? Colors.werewolf
        : myRole.faction === 'solo' ? Colors.secondary
        : Colors.villager;

    const factionLabel = myRole.faction === 'werewolf' ? t('multiplayer.faction_wolf' as TranslationKey)
        : myRole.faction === 'solo' ? t('multiplayer.faction_solo' as TranslationKey)
        : t('multiplayer.faction_village' as TranslationKey);

    const roleImage = getRoleImage(myRole.roleId, myRole.faction === 'werewolf' ? 'wolf' : 'village');

    return (
        <SafeAreaView style={styles.container}>
            <Animated.View style={[styles.centered, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
                {/* Player Name */}
                <Text style={styles.playerLabel}>{t('multiplayer.your_role_label' as TranslationKey, { name: myName })}</Text>

                {/* Role Card */}
                <View style={[styles.roleCard, { borderColor: factionColor }]}>
                    {/* Ambient glow */}
                    <View style={[styles.glowOrb, { backgroundColor: factionColor }]} />

                    {roleImage && (
                        <Image
                            source={roleImage}
                            style={styles.roleImage}
                        />
                    )}

                    <Text style={styles.roleName}>{myRole.roleName}</Text>

                    <View style={[styles.factionBadge, { backgroundColor: factionColor + '20' }]}>
                        <Text style={[styles.factionText, { color: factionColor }]}>
                            {factionLabel}
                        </Text>
                    </View>

                    <Text style={styles.roleDescription}>{myRole.description}</Text>
                </View>

                {/* Warning */}
                <View style={[styles.warningCard, isRTL && { flexDirection: 'row-reverse' }]}>
                    <Ionicons name="eye-off" size={18} color={Colors.warning} />
                    <Text style={[styles.warningText, isRTL && { textAlign: 'right' }]}>
                        {t('multiplayer.warning_secret' as TranslationKey)}
                    </Text>
                </View>
            </Animated.View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    centered: {
        flex: 1, justifyContent: 'center', alignItems: 'center',
        paddingHorizontal: Spacing.xl, gap: Spacing.lg,
    },
    waitingText: {
        fontSize: FontSize.lg, color: Colors.textMuted, fontWeight: '600',
        marginTop: Spacing.md,
    },

    playerLabel: {
        fontSize: FontSize.lg, fontWeight: '600', color: Colors.textSecondary,
    },

    roleCard: {
        backgroundColor: Colors.surfaceElevated,
        borderRadius: BorderRadius.xl,
        borderWidth: 2,
        padding: Spacing.xl,
        alignItems: 'center',
        gap: Spacing.md,
        width: '100%',
        overflow: 'hidden',
        ...Shadow.lg,
    },
    glowOrb: {
        position: 'absolute', top: -40, right: -40,
        width: 120, height: 120, borderRadius: 60,
        opacity: 0.1,
    },
    roleImage: {
        width: 140, height: 140, borderRadius: 16,
    },
    roleName: {
        fontSize: FontSize.xxl, fontWeight: '900', color: Colors.textPrimary,
        textAlign: 'center',
    },
    factionBadge: {
        paddingHorizontal: Spacing.md, paddingVertical: 4,
        borderRadius: 999,
    },
    factionText: {
        fontSize: FontSize.sm, fontWeight: '800', letterSpacing: 3,
    },
    roleDescription: {
        fontSize: FontSize.md, color: Colors.textSecondary,
        textAlign: 'center', lineHeight: 22,
    },

    warningCard: {
        flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
        backgroundColor: Colors.warning + '10', borderRadius: BorderRadius.lg,
        padding: Spacing.md, borderWidth: 1, borderColor: Colors.warning + '20',
        width: '100%',
    },
    warningText: {
        fontSize: FontSize.sm, color: Colors.textSecondary, flex: 1, lineHeight: 18,
    },
});
