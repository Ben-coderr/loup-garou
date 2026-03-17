import { ThemedText as Text } from '../ui/ThemedText';
import React from 'react';
import { View, TouchableOpacity, StyleSheet, ViewStyle, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Player } from '../../types';
import { ROLE_MAP } from '../../data/roles';
import { Colors, BorderRadius, FontSize, Spacing, Shadow } from '../../constants/theme';
import { getRoleImage } from '../../constants/roleImages';
import { useTranslation, TranslationKey } from '../../hooks/useTranslation';

interface PlayerCardProps {
    player: Player;
    roleId?: string;
    showRole?: boolean;
    selected?: boolean;
    onPress?: () => void;
    onLongPress?: () => void;
    compact?: boolean;
    style?: ViewStyle;
}

export function PlayerCard({
    player,
    roleId,
    showRole = false,
    selected = false,
    onPress,
    onLongPress,
    compact = false,
    style,
}: PlayerCardProps) {
    const role = roleId ? ROLE_MAP[roleId] : undefined;
    const { t, isRTL } = useTranslation();

    const handlePress = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress?.();
    };

    const getBorderColor = () => {
        if (selected) return Colors.primary;
        if (!player.isAlive) return Colors.dead;
        if (player.isLover) return Colors.lover;
        return Colors.border;
    };

    const getStatusColor = () => {
        if (!player.isAlive) return Colors.dead;
        return Colors.accent;
    };

    const initials = player.name ? player.name.substring(0, 2).toUpperCase() : '??';

    if (compact) {
        return (
            <TouchableOpacity
                onPress={handlePress}
                onLongPress={onLongPress}
                activeOpacity={0.7}
                disabled={!onPress}
                style={[
                    styles.compactContainer,
                    isRTL && styles.compactContainerRTL,
                    { borderColor: getBorderColor() },
                    !player.isAlive && styles.deadCard,
                    selected && styles.selected,
                    style
                ]}
            >
                <View style={[styles.compactAvatar, { backgroundColor: getStatusColor() + '30' }]}>
                    <Text style={[styles.compactInitials, { color: getStatusColor() }]}>{initials}</Text>
                </View>
                <Text style={[styles.compactName, !player.isAlive && styles.deadText]} numberOfLines={1}>
                    {player.name}
                </Text>
                {player.isMayor && <Ionicons name="star" size={12} color={Colors.mayor} />}
                {player.isLover && <Ionicons name="heart" size={12} color={Colors.lover} />}
                {!player.isAlive && <Ionicons name="close-circle" size={14} color={Colors.danger} />}
            </TouchableOpacity>
        );
    }

    return (
        <TouchableOpacity
            onPress={handlePress}
            onLongPress={onLongPress}
            activeOpacity={0.9}
            style={[
                styles.container,
                { borderColor: getBorderColor() },
                !player.isAlive && styles.deadCard,
                selected && styles.selected,
                style
            ]}
        >
            {/* Background Glow when selected */}
            {selected && <View style={styles.selectedGlow} />}

            <View style={[styles.header, isRTL && { flexDirection: 'row-reverse' }]}>
                <View style={[styles.avatarContainer, isRTL ? { marginLeft: Spacing.sm, marginRight: 0 } : { marginRight: Spacing.sm }]}>
                    {showRole && roleId ? (
                        <Image
                            source={getRoleImage(roleId, role?.faction === 'werewolf' ? 'wolf' : 'village')}
                            style={[styles.roleImage, !player.isAlive && styles.deadImage]}
                            resizeMode="cover"
                        />
                    ) : (
                        <View style={[styles.initialsCircle, { backgroundColor: getStatusColor() + '15', borderColor: getStatusColor() + '40', borderWidth: 1 }]}>
                            <Text style={[styles.initialsText, { color: getStatusColor() }]}>{initials}</Text>
                        </View>
                    )}
                </View>

                <View style={[styles.info, isRTL && { alignItems: 'flex-end' }]}>
                    <Text style={[styles.name, !player.isAlive && styles.deadText, isRTL && { textAlign: 'right' }]} numberOfLines={1}>
                        {player.name}
                    </Text>
                    {showRole && role && (
                        <View style={[styles.roleContainer, isRTL && { alignSelf: 'flex-end' }]}>

                            <Text style={[styles.roleName, { color: role.faction === 'werewolf' ? Colors.werewolf : Colors.villager }, isRTL && { textAlign: 'right' }]} numberOfLines={1}>
                                {t(`roles.${role.id}.name` as TranslationKey)}
                            </Text>
                        </View>
                    )}
                </View>
            </View>

            {/* Badges row moved to the bottom right for a cleaner look */}
            <View style={[styles.badgesContainer, isRTL ? { left: Spacing.sm } : { right: Spacing.sm }]}>
                {player.isMayor && (
                    <View style={[styles.badge, { backgroundColor: Colors.mayor + '20', borderColor: Colors.mayor + '50' }]}>
                        <Ionicons name="star" size={12} color={Colors.mayor} />
                    </View>
                )}
                {player.isLover && (
                    <View style={[styles.badge, { backgroundColor: Colors.lover + '20', borderColor: Colors.lover + '50' }]}>
                        <Ionicons name="heart" size={12} color={Colors.lover} />
                    </View>
                )}
                {!player.isAlive && (
                    <View style={[styles.badge, { backgroundColor: Colors.dead + '20', borderColor: Colors.dead + '50' }]}>
                        <Ionicons name="skull" size={12} color={Colors.dead} />
                    </View>
                )}
                {player.isMuted && player.isAlive && (
                    <View style={[styles.badge, { backgroundColor: '#6366f120', borderColor: '#6366f150' }]}>
                        <Ionicons name="volume-mute" size={12} color="#6366f1" />
                    </View>
                )}
            </View>

            {selected && (
                <View style={styles.selectionIndicator}>
                    <Ionicons name="checkmark-circle" size={22} color={Colors.primary} />
                </View>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        borderWidth: 1.5,
        padding: Spacing.sm,
        // Critical fix: prevent flex items from stretching to the tallest item in the row
        marginBottom: Spacing.md,
        ...Shadow.sm,
        position: 'relative',
        overflow: 'hidden',
    },
    compactContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        padding: Spacing.sm,
        gap: Spacing.sm,
        ...Shadow.sm,
    },
    compactContainerRTL: {
        flexDirection: 'row-reverse',
    },
    compactAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    compactInitials: {
        fontSize: FontSize.xs,
        fontWeight: 'bold',
    },
    compactName: {
        flex: 1,
        color: Colors.textPrimary,
        fontSize: FontSize.sm,
        fontWeight: '600',
    },
    selected: {
        borderColor: Colors.primary,
        backgroundColor: Colors.surfaceHighlight, // Slightly lighter surface
        transform: [{ scale: 1.02 }], // Subtle pop
        ...Shadow.md,
    },
    selectedGlow: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: Colors.primary + '10', // 10% opacity primary color
        borderRadius: BorderRadius.lg,
    },
    deadCard: {
        opacity: 0.65,
        backgroundColor: Colors.background,
        borderColor: Colors.border,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatarContainer: {
        // Fix for image distortion
        alignItems: 'center',
        justifyContent: 'center',
    },
    initialsCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
    },
    initialsText: {
        fontSize: FontSize.md,
        fontWeight: '800',
        letterSpacing: 1,
    },
    roleImage: {
        width: 44,
        height: 44,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    deadImage: {
        tintColor: 'gray',
        opacity: 0.8,
    },
    info: {
        flex: 1,
        justifyContent: 'center',
    },
    name: {
        color: Colors.textPrimary,
        fontSize: FontSize.sm + 1,
        fontWeight: '800',
        marginBottom: 2,
    },
    roleContainer: {
        backgroundColor: Colors.background,
        paddingHorizontal: Spacing.xs,
        paddingVertical: 2,
        borderRadius: BorderRadius.sm,
        alignSelf: 'flex-start',
    },
    roleName: {
        fontSize: FontSize.xs,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    deadText: {
        color: Colors.textMuted,
        textDecorationLine: 'line-through',
    },
    badgesContainer: {
        position: 'absolute',
        bottom: Spacing.xs,
        flexDirection: 'row',
        gap: Spacing.xs,
        backgroundColor: Colors.surface + 'E6', // Slight transparency for glass effect over border
        padding: 2,
        borderRadius: BorderRadius.md,
    },
    badge: {
        width: 20,
        height: 20,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
    },
    selectionIndicator: {
        position: 'absolute',
        top: -10,
        right: -10,
        backgroundColor: Colors.surface,
        borderRadius: 12,
        padding: 2,
        ...Shadow.sm,
    },
});

