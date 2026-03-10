import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Player } from '../../types';
import { ROLE_MAP } from '../../data/roles';
import { Colors, BorderRadius, FontSize, Spacing, Shadow } from '../../constants/theme';
import { getRoleImage } from '../../constants/roleImages';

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
        return Colors.alive;
    };

    const initials = player.name.substring(0, 2).toUpperCase();

    if (compact) {
        return (
            <TouchableOpacity
                onPress={handlePress}
                onLongPress={onLongPress}
                activeOpacity={0.7}
                disabled={!onPress}
                style={[styles.compactContainer, { borderColor: getBorderColor() }, !player.isAlive && styles.deadCard, selected && styles.selected, style]}
            >
                <View style={[styles.compactAvatar, { backgroundColor: getStatusColor() + '30' }]}>
                    <Text style={[styles.compactInitials, { color: getStatusColor() }]}>{initials}</Text>
                </View>
                <Text style={[styles.compactName, !player.isAlive && styles.deadText]} numberOfLines={1}>
                    {player.name}
                </Text>
                {player.isMayor && <Ionicons name="star" size={12} color={Colors.mayor} />}
                {player.isLover && <Ionicons name="heart" size={12} color={Colors.lover} />}
                {!player.isAlive && <Ionicons name="close-circle" size={14} color={Colors.deadRed} />}
            </TouchableOpacity>
        );
    }

    return (
        <TouchableOpacity
            onPress={handlePress}
            onLongPress={onLongPress}
            activeOpacity={0.7}
            disabled={!onPress}
            style={[
                styles.container,
                { borderColor: getBorderColor() },
                !player.isAlive && styles.deadCard,
                selected && styles.selected,
                style,
            ]}
        >
            {/* Avatar */}
            <View style={[styles.avatar, { backgroundColor: getStatusColor() + '30' }]}>
                <Text style={[styles.initials, { color: getStatusColor() }]}>{initials}</Text>
                {player.isMayor && (
                    <View style={styles.mayorBadge}>
                        <Ionicons name="star" size={14} color={Colors.mayor} />
                    </View>
                )}
                {player.isLover && (
                    <View style={styles.loverBadge}>
                        <Ionicons name="heart" size={10} color={Colors.lover} />
                    </View>
                )}
            </View>

            {/* Name */}
            <Text style={[styles.name, !player.isAlive && styles.deadText]} numberOfLines={1}>
                {player.name}
            </Text>

            {/* v3.0: Badges Row */}
            <View style={styles.badgesRow}>
                {player.isProtected && <Ionicons name="shield-checkmark" size={12} color={Colors.alive} />}
                {player.isInfected && <Ionicons name="bug" size={12} color={Colors.werewolf} />}
                {player.ravenMark && <Ionicons name="flash" size={12} color={Colors.warning} />}
                {player.isCharmed && <Ionicons name="musical-notes" size={12} color={Colors.lover} />}
                {player.canVote === false && <Ionicons name="ban" size={12} color={Colors.deadRed} />}
            </View>

            {/* Dead overlay */}
            {!player.isAlive && (
                <View style={styles.deadOverlay}>
                    <Ionicons name="skull" size={20} color={Colors.deadRed} />
                </View>
            )}

            {/* v3.0: Role Image Overlay (replacing small chip) */}
            {showRole && role && (
                <View style={[styles.roleOverlay, !player.isAlive && { opacity: 0.5 }]}>
                    <Image 
                        source={getRoleImage(role.id, role.faction === 'werewolf' ? 'wolf' : 'village')} 
                        style={styles.roleOverlayImage} 
                        resizeMode="cover"
                    />
                </View>
            )}

            {/* Dead overlay */}
            {!player.isAlive && (
                <View style={styles.deadOverlay}>
                    <Ionicons name="skull" size={20} color={Colors.deadRed} />
                </View>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.md,
        borderWidth: 2,
        padding: Spacing.sm,
        alignItems: 'center',
        justifyContent: 'center',
        width: 90,
        height: 110,
        position: 'relative',
    },
    selected: {
        backgroundColor: Colors.primary + '15',
        ...Shadow.glow(Colors.primary),
    },
    deadCard: {
        opacity: 0.6,
    },
    avatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.xs,
        position: 'relative',
    },
    initials: {
        fontSize: FontSize.md,
        fontWeight: '800',
    },
    mayorBadge: {
        position: 'absolute',
        top: -4,
        right: -4,
        backgroundColor: Colors.surface,
        borderRadius: 10,
        width: 20,
        height: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    loverBadge: {
        position: 'absolute',
        bottom: -2,
        right: -4,
        backgroundColor: Colors.surface,
        borderRadius: 8,
        width: 16,
        height: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    name: {
        color: Colors.textPrimary,
        fontSize: FontSize.xs,
        fontWeight: '600',
        textAlign: 'center',
    },
    deadText: {
        color: Colors.dead,
        textDecorationLine: 'line-through',
    },
    badgesRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 2,
        marginTop: 4,
        paddingHorizontal: 2,
    },
    roleOverlay: {
        ...StyleSheet.absoluteFillObject,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0,0,0,0.6)',
        borderRadius: BorderRadius.md,
    },
    roleOverlayImage: {
        width: 48,
        height: 48,
        borderRadius: 8,
    },
    deadOverlay: {
        position: 'absolute',
        top: 4,
        right: 4,
    },
    // Compact variant
    compactContainer: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.sm,
        borderWidth: 1.5,
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.md,
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    compactAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    compactInitials: {
        fontSize: FontSize.sm,
        fontWeight: '800',
    },
    compactName: {
        flex: 1,
        color: Colors.textPrimary,
        fontSize: FontSize.md,
        fontWeight: '600',
    },
});
