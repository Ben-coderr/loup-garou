// ──────────────────────────────────────
// BlockedUI — Reusable Blocked Panel Overlay
// Addendum A: shown when any role's panel opens with is_blocked_tonight = true.
// Called by Loup Rouge, Loup Noir, Commissaire, Voyante, Sorcière, Salvateur, etc.
// ──────────────────────────────────────

import React from 'react';
import { View, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText as Text } from '../ui/ThemedText';
import { Button } from '../ui/Button';
import { Colors, FontSize, Spacing, BorderRadius } from '../../constants/theme';
import { getRoleImage } from '../../constants/roleImages';
import { useTranslation } from '../../hooks/useTranslation';

interface BlockedUIProps {
    /** The role ID whose panel is now blocked (used to show the correct header image) */
    roleId: string;
    /** The role's display name (already translated by the caller) */
    roleName: string;
    /** Faction — used for the role name colour ('werewolf' | 'villager' | 'solo') */
    faction: string;
    /** Called when the Leader taps Close */
    onClose: () => void;
}

export function BlockedUI({ roleId, roleName, faction, onClose }: BlockedUIProps) {
    const { t } = useTranslation();

    const roleColor =
        faction === 'werewolf' ? Colors.werewolf
        : faction === 'solo'    ? Colors.secondary
        :                         Colors.villager;

    const roleImg = getRoleImage(roleId, faction === 'werewolf' ? 'wolf' : 'village');

    return (
        <View style={styles.container}>
            {/* Role header — unchanged (role image + name) */}
            <Image source={roleImg} style={styles.roleBanner} resizeMode="cover" />
            <Text style={[styles.roleName, { color: roleColor }]}>{roleName}</Text>

            {/* Block indicator — large ✕ centred over the action area */}
            <View style={styles.blockArea}>
                <View style={styles.blockIconWrap}>
                    <Ionicons name="close-circle" size={72} color={Colors.danger} />
                </View>
                <Text style={styles.blockMessage}>{t('night_action.blocked_message')}</Text>
            </View>

            {/* Only a Close button — no action buttons */}
            <View style={styles.footer}>
                <Button title={t('common.close')} onPress={onClose} variant="ghost" size="md" />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.xl,
        borderWidth: 1,
        borderColor: Colors.danger + '40',
        margin: Spacing.lg,
        overflow: 'hidden',
        gap: Spacing.sm,
    },
    roleBanner: {
        width: 128,
        height: 128,
        borderRadius: 8,
        marginTop: Spacing.lg,
    },
    roleName: {
        fontSize: FontSize.xl,
        fontWeight: '900',
    },
    blockArea: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.md,
        paddingHorizontal: Spacing.xl,
    },
    blockIconWrap: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: Colors.danger + '18',
        alignItems: 'center',
        justifyContent: 'center',
    },
    blockMessage: {
        fontSize: FontSize.lg,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 26,
        fontWeight: '600',
    },
    footer: {
        width: '100%',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },
});
