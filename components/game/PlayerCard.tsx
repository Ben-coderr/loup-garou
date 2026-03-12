import { ThemedText as Text } from '../ui/ThemedText';
import React from 'react';
import { View, TouchableOpacity, StyleSheet, ViewStyle, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Player } from '../../types';
import { ROLE_MAP } from '../../data/roles';
import { Colors, BorderRadius, FontSize, Spacing, Shadow } from '../../constants/theme';
import { getRoleImage } from '../../constants/roleImages';
import { useTranslation } from '../../hooks/useTranslation';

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
    const { isRTL } = useTranslation();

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

    const initials = player.name.substring(0, 2).toUpperCase();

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
            <View style={[styles.header, isRTL && { flexDirection: 'row-reverse' }]}>
                <View style={styles.avatarContainer}>
                    {showRole && roleId ? (
                        <Image
                            source={getRoleImage(roleId, role?.faction === 'werewolf' ? 'wolf' : 'village')}
                            style={styles.roleImage}
                        />
                    ) : (
                        <View style={[styles.initialsCircle, { backgroundColor: getStatusColor() + '20' }]}>
                            <Text style={[styles.initialsText, { color: getStatusColor() }]}>{initials}</Text>
                        </View>
                    )}
                </View>

                <View style={[styles.info, isRTL && { alignItems: 'flex-end' }]}>
                    <Text style={[styles.name, !player.isAlive && styles.deadText, isRTL && { textAlign: 'right' }]} numberOfLines={1}>
                        {player.name}
                    </Text>
                    {showRole && role && (
                        <Text style={[styles.roleName, { color: role.faction === 'werewolf' ? Colors.werewolf : Colors.villager }, isRTL && { textAlign: 'right' }]}>
                            {role.name}
                        </Text>
                    )}
                </View>

                <View style={[styles.badges, isRTL && { flexDirection: 'row-reverse' }]}>
                    {player.isMayor && (
                        <View style={[styles.badge, { backgroundColor: Colors.mayor + '20' }]}>
                            <Ionicons name="star" size={14} color={Colors.mayor} />
                        </View>
                    )}
                    {player.isLover && (
                        <View style={[styles.badge, { backgroundColor: Colors.lover + '20' }]}>
                            <Ionicons name="heart" size={14} color={Colors.lover} />
                        </View>
                    )}
                    {!player.isAlive && (
                        <View style={[styles.badge, { backgroundColor: Colors.dead + '20' }]}>
                            <Ionicons name="skull" size={14} color={Colors.dead} />
                        </View>
                    )}
                </View>
            </View>

            {selected && (
                <View style={styles.selectionIndicator}>
                    <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
                </View>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        padding: Spacing.md,
        ...Shadow.sm,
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
        backgroundColor: Colors.primary + '05',
    },
    deadCard: {
        opacity: 0.7,
        backgroundColor: Colors.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatarContainer: {
        marginRight: Spacing.md,
    },
    initialsCircle: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    initialsText: {
        fontSize: FontSize.lg,
        fontWeight: 'bold',
    },
    roleImage: {
        width: 48,
        height: 48,
        borderRadius: 24,
    },
    info: {
        flex: 1,
    },
    name: {
        color: Colors.textPrimary,
        fontSize: FontSize.md,
        fontWeight: '700',
    },
    roleName: {
        fontSize: FontSize.sm,
        fontWeight: '600',
        marginTop: 2,
    },
    deadText: {
        color: Colors.textMuted,
        textDecorationLine: 'line-through',
    },
    badges: {
        flexDirection: 'row',
        gap: Spacing.xs,
    },
    badge: {
        width: 24,
        height: 24,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    selectionIndicator: {
        position: 'absolute',
        top: -8,
        right: -8,
        backgroundColor: Colors.surface,
        borderRadius: 10,
    },
});
