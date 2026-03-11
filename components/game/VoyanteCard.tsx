import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { Player } from '../../types';
import { ROLE_MAP } from '../../data/roles';
import { useTranslation, TranslationKey } from '../../hooks/useTranslation';
import * as Haptics from 'expo-haptics';

interface VoyanteCardProps {
    player: Player;
    roleId?: string; // If known/inspected
    isFlipped: boolean;
    isDisabled: boolean;
    onFlip: () => void;
}

export function VoyanteCard({ player, roleId, isFlipped, isDisabled, onFlip }: VoyanteCardProps) {
    const { t } = useTranslation();
    const flipAnim = useRef(new Animated.Value(isFlipped ? 180 : 0)).current;

    useEffect(() => {
        if (isFlipped) {
            Animated.spring(flipAnim, {
                toValue: 180,
                friction: 8,
                tension: 40,
                useNativeDriver: true,
            }).start();
        } else {
            flipAnim.setValue(0);
        }
    }, [isFlipped, flipAnim]);

    const handlePress = () => {
        if (isDisabled || isFlipped) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        onFlip();
    };

    const frontInterpolate = flipAnim.interpolate({
        inputRange: [0, 180],
        outputRange: ['0deg', '180deg'],
    });

    const backInterpolate = flipAnim.interpolate({
        inputRange: [0, 180],
        outputRange: ['180deg', '360deg'],
    });

    const frontAnimatedStyle = {
        transform: [{ rotateY: frontInterpolate }]
    };

    const backAnimatedStyle = {
        transform: [{ rotateY: backInterpolate }]
    };

    const roleData = roleId ? ROLE_MAP[roleId] : undefined;
    
    let factionColor = Colors.surfaceElevated;
    if (roleData) {
        if (roleData.faction === 'villager') factionColor = 'rgba(59, 130, 246, 0.15)'; // Blue tint
        else if (roleData.faction === 'werewolf') factionColor = 'rgba(239, 68, 68, 0.15)'; // Red tint
        else factionColor = 'rgba(168, 85, 247, 0.15)'; // Purple/Solo tint
    }

    return (
        <TouchableOpacity
            style={styles.cardContainer}
            activeOpacity={0.8}
            onPress={handlePress}
            disabled={isDisabled || isFlipped}
        >
            <View style={styles.cardInner}>
                {/* BACK OF CARD (Hidden State) */}
                <Animated.View style={[styles.cardSurface, styles.cardFaceDown, frontAnimatedStyle]}>
                    <Ionicons name="help-circle-outline" size={48} color={Colors.textMuted} />
                    <Text style={styles.hiddenText}>{player.name}</Text>
                </Animated.View>

                {/* FRONT OF CARD (Revealed State) */}
                <Animated.View style={[styles.cardSurface, styles.cardFaceUp, { backgroundColor: factionColor }, backAnimatedStyle]}>
                    <Text style={styles.revealedName} numberOfLines={1}>{player.name}</Text>
                    {roleData ? (
                        <>
                            <Ionicons name={roleData.icon as any} size={40} color={roleData.faction === 'werewolf' ? Colors.werewolf : roleData.faction === 'solo' ? Colors.accent : Colors.villager} />
                            <Text style={styles.revealedRole}>{t(`roles.${roleId}.name` as TranslationKey)}</Text>
                        </>
                    ) : (
                        <Text style={styles.revealedRole}>???</Text>
                    )}
                </Animated.View>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    cardContainer: {
        width: '48%',
        aspectRatio: 0.8,
        marginBottom: Spacing.md,
    },
    cardInner: {
        flex: 1,
        position: 'relative',
    },
    cardSurface: {
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        borderRadius: BorderRadius.lg,
        backfaceVisibility: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
        padding: Spacing.md,
        borderWidth: 1,
        borderColor: Colors.border,
        ...Shadow.md,
    },
    cardFaceDown: {
        backgroundColor: Colors.surfaceElevated,
    },
    cardFaceUp: {
        // backgroundColor set dynamically based on faction
    },
    hiddenText: {
        color: Colors.textMuted,
        fontSize: FontSize.md,
        fontWeight: '600',
        marginTop: Spacing.md,
        textAlign: 'center',
    },
    revealedName: {
        color: Colors.textPrimary,
        fontSize: FontSize.md,
        fontWeight: '700',
        marginBottom: Spacing.sm,
        textAlign: 'center',
    },
    revealedRole: {
        color: Colors.textPrimary,
        fontSize: FontSize.sm,
        fontWeight: '600',
        marginTop: Spacing.sm,
        textAlign: 'center',
    },
});
