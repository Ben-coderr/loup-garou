import { ThemedText as Text } from '../ui/ThemedText';
import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Animated, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { Player } from '../../types';
import { ROLE_MAP } from '../../data/roles';
import { useTranslation, TranslationKey } from '../../hooks/useTranslation';
import * as Haptics from 'expo-haptics';
import { getRoleImage } from '../../constants/roleImages';

interface VoyanteCardProps {
    player: Player;
    roleId?: string;
    isFlipped?: boolean; 
    isSelected?: boolean;
    isDisabled?: boolean;
    wasInspected?: boolean;
    isSeerCard?: boolean;
    onFlip: () => void;
}

export function VoyanteCard({ player, roleId, isSelected, isDisabled, wasInspected, isSeerCard, onFlip }: VoyanteCardProps) {
    const { t } = useTranslation();
    const roleData = roleId ? ROLE_MAP[roleId] : undefined;
    const roleImg = getRoleImage(roleId, roleData?.faction === 'werewolf' ? 'wolf' : 'village');

    const handlePress = () => {
        if (isDisabled) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        onFlip();
    };

    let factionColor = Colors.surfaceHighlight;
    if (roleData) {
        if (roleData.faction === 'villager') factionColor = Colors.villager + '25';
        else if (roleData.faction === 'werewolf') factionColor = Colors.werewolf + '25';
        else factionColor = Colors.primary + '25';
    }

    return (
        <TouchableOpacity
            style={[
                styles.cardContainer,
                isSeerCard && styles.seerCardContainer,
                isSelected && styles.selectedCardContainer
            ]}
            activeOpacity={0.8}
            onPress={handlePress}
            disabled={isDisabled}
        >
            <View style={[
                styles.cardSurface,
                { backgroundColor: isSeerCard ? Colors.primaryDark : Colors.surface },
                isSeerCard && { borderColor: Colors.primary, borderWidth: 2 },
                isSelected && { borderColor: Colors.secondary, borderWidth: 2.5 },
                wasInspected && !isSelected && !isSeerCard && { borderColor: Colors.success + '80', borderWidth: 2 }
            ]}>
                {/* Status Badges */}
                <View style={styles.badgeContainer}>
                    {isSeerCard && (
                        <View style={styles.seerBadge}>
                            <Ionicons name="sparkles" size={12} color={Colors.textPrimary} />
                        </View>
                    )}
                    {wasInspected && !isSeerCard && (
                        <View style={styles.inspectedBadge}>
                            <Ionicons name="eye" size={12} color={Colors.success} />
                        </View>
                    )}
                </View>

                <Text style={styles.revealedName} numberOfLines={1}>{player.name}</Text>
                
                <View style={[styles.roleInfo, { backgroundColor: factionColor }]}>
                    {roleData ? (
                        <>
                            <Image 
                                source={roleImg} 
                                style={styles.roleRoleIcon} 
                                resizeMode="cover" 
                            />
                            <Text style={styles.revealedRole} numberOfLines={1}>
                                {t(`roles.${roleId}.name` as TranslationKey)}
                            </Text>
                        </>
                    ) : (
                        <Text style={styles.revealedRole}>???</Text>
                    )}
                </View>

                {isSeerCard && <Text style={styles.seerLabel}>VOUS (VOYANTE)</Text>}
                {isSelected && <Text style={styles.targetLabel}>CIBLE</Text>}
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    cardContainer: {
        width: '100%',
        aspectRatio: 0.85,
        marginBottom: Spacing.sm,
    },
    seerCardContainer: {
        ...Shadow.glow(Colors.primary),
    },
    selectedCardContainer: {
        ...Shadow.glow(Colors.secondary),
    },
    cardSurface: {
        flex: 1,
        borderRadius: BorderRadius.xl,
        alignItems: 'center',
        justifyContent: 'center',
        padding: Spacing.md,
        borderWidth: 1.5,
        borderColor: Colors.border,
        ...Shadow.md,
    },
    badgeContainer: {
        position: 'absolute',
        top: Spacing.sm,
        left: Spacing.sm,
        right: Spacing.sm,
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    inspectedBadge: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: Colors.success + '20',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: Colors.success + '40',
        marginLeft: 'auto',
    },
    seerBadge: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: Colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        ...Shadow.sm,
    },
    revealedName: {
        color: Colors.textPrimary,
        fontSize: FontSize.md,
        fontWeight: '800',
        marginBottom: 8,
        textAlign: 'center',
    },
    roleInfo: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.md,
        borderRadius: BorderRadius.lg,
        width: '100%',
        gap: 6,
    },
    roleRoleIcon: {
        width: 48,
        height: 48,
        borderRadius: 8,
    },
    revealedRole: {
        color: Colors.textPrimary,
        fontSize: FontSize.xs,
        fontWeight: '700',
        textAlign: 'center',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    seerLabel: {
        color: Colors.primaryLight,
        fontSize: FontSize.xs - 2,
        fontWeight: '900',
        marginTop: 6,
        letterSpacing: 2,
    },
    targetLabel: {
        color: Colors.secondary,
        fontSize: FontSize.xs - 2,
        fontWeight: '900',
        marginTop: 6,
        letterSpacing: 2,
    },
});
