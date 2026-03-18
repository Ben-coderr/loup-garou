import { ThemedText as Text } from '../../components/ui/ThemedText';
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { View, FlatList, StyleSheet, TouchableOpacity, Image, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useGameStore } from '../../store/gameStore';
import { useMultiplayerStore } from '../../store/multiplayerStore';
import { SELECTABLE_ROLES, ROLE_MAP } from '../../data/roles';
import { autoBalance } from '../../utils/gameLogic';
import { Button } from '../../components/ui/Button';
import { Difficulty } from '../../types';
import { getRoleImage } from '../../constants/roleImages';
import { useTranslation, TranslationKey } from '../../hooks/useTranslation';

export default function RolesScreen() {
    const router = useRouter();
    const { t, isRTL } = useTranslation();
    const { players, selectedRoles, setSelectedRoles, setDifficulty, difficulty } = useGameStore();
    const [localRoles, setLocalRoles] = useState<string[]>(selectedRoles);
    const [currentDifficulty, setCurrentDifficulty] = useState<Difficulty>(difficulty);

    // Screen entry animation
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(20)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
            Animated.timing(slideAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
        ]).start();
    }, []);

    const totalSelected = localRoles.length;
    const playerCount = players.length;
    const isBalanced = totalSelected === playerCount;

    const handleAutoBalance = (diff: Difficulty) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setCurrentDifficulty(diff);
        const allocations = autoBalance(playerCount, diff);
        const roles: string[] = [];
        allocations.forEach(a => {
            for (let i = 0; i < a.count; i++) roles.push(a.roleId);
        });
        setLocalRoles(roles);
    };

    const addRole = (roleId: string) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setLocalRoles(prev => [...prev, roleId]);
    };

    const removeRole = (roleId: string) => {
        const idx = localRoles.lastIndexOf(roleId);
        if (idx >= 0) {
            setLocalRoles(prev => {
                const next = [...prev];
                next.splice(idx, 1);
                return next;
            });
        }
    };

    const roleCount = useMemo(() => {
        const counts: Record<string, number> = {};
        localRoles.forEach(id => { counts[id] = (counts[id] || 0) + 1; });
        return counts;
    }, [localRoles]);

    const handleProceed = () => {
        setSelectedRoles(localRoles);
        setDifficulty(currentDifficulty);
        const state = useGameStore.getState();
        
        // Addendum A: If Thief (Voleur) is selected, force configuration of spare cards
        if (localRoles.includes('voleur')) {
            router.push('/game/thief_setup');
            return;
        }

        // If Witch (Sorcière) is selected, force configuration of potions
        if (localRoles.includes('witch')) {
            router.push('/game/witch_setup');
            return;
        }

        // Multiplayer host skips assignment because it broadcasts directly
        if (state.gameMode === 'multiplayer' && useMultiplayerStore.getState().isHost) {
            state.assignRoles();
            state.startGame();
            router.push('/game/night');
        } else {
            // Physical mode used to skip assignment, now it goes there for manual entry
            // Digital mode also goes there for pass-the-phone
            router.push('/game/assign');
        }
    };

    const difficulties: { key: Difficulty; label: string; icon: string }[] = [
        { key: 'beginner', label: t('roles_setup.diff_beginner'), icon: 'leaf' },
        { key: 'standard', label: t('roles_setup.diff_standard'), icon: 'flash' },
        { key: 'expert', label: t('roles_setup.diff_expert'), icon: 'skull' },
        { key: 'chaos', label: t('roles_setup.diff_chaos'), icon: 'infinite' },
    ];

    const renderRole = ({ item }: { item: typeof SELECTABLE_ROLES[0] }) => {
        const count = roleCount[item.id] || 0;
        const factionColor = item.faction === 'werewolf' ? Colors.werewolf : item.faction === 'solo' ? Colors.accent : Colors.villager;

        return (
            <View style={[styles.roleRow, count > 0 && { borderColor: factionColor + '50' }, isRTL && { flexDirection: 'row-reverse' }]}>
                {/* Role image 64×64 */}
                <Image
                    source={getRoleImage(item.id, item.faction === 'werewolf' ? 'wolf' : 'village')}
                    style={styles.roleImage}
                    resizeMode="cover"
                />
                <View style={[styles.roleInfo, isRTL && { alignItems: 'flex-end' }]}>
                    <Text style={styles.roleName}>{t(`roles.${item.id}.name` as TranslationKey)}</Text>
                    <Text style={[styles.roleFaction, { color: factionColor }]}>
                        {item.faction === 'werewolf' ? t('roles_setup.faction_werewolf') : item.faction === 'solo' ? t('roles_setup.faction_solo') : t('roles_setup.faction_villager')}
                    </Text>
                </View>
                <View style={[styles.roleControls, isRTL && { flexDirection: 'row-reverse' }]}>
                    <TouchableOpacity
                        onPress={() => removeRole(item.id)}
                        disabled={count === 0}
                        style={[styles.controlBtn, count === 0 && { opacity: 0.3 }]}
                    >
                        <Ionicons name="remove-circle" size={28} color={Colors.textSecondary} />
                    </TouchableOpacity>
                    <Text style={[styles.roleCount, count > 0 && { color: factionColor }]}>{count}</Text>
                    <TouchableOpacity
                        onPress={() => addRole(item.id)}
                        disabled={count >= item.maxCount}
                        style={[styles.controlBtn, count >= item.maxCount && { opacity: 0.3 }]}
                    >
                        <Ionicons name="add-circle" size={28} color={Colors.primary} />
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
          <Animated.View style={{ flex: 1, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
            {/* Header */}
            <View style={[styles.header, isRTL && { flexDirection: 'row-reverse' }]}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name={isRTL ? 'chevron-forward' : 'chevron-back'} size={24} color={Colors.primary} />
                </TouchableOpacity>
                <View style={[styles.headerText, isRTL && { alignItems: 'flex-end' }]}>
                    <Text style={[styles.headerTitle, isRTL && { textAlign: 'right' }]}>{t('roles_setup.title')}</Text>
                    <Text style={[styles.headerSubtitle, isRTL && { textAlign: 'right' }]}>{t('roles_setup.assigned', { selected: totalSelected, total: playerCount })}</Text>
                </View>
                <View style={[styles.countBadge, isBalanced && styles.countBadgeOk]}>
                    <Text style={[styles.countText, isBalanced && styles.countTextOk]}>
                        {isBalanced ? '✓' : `${totalSelected}/${playerCount}`}
                    </Text>
                </View>
            </View>

            {/* Auto-Balance Presets */}
            <View style={[styles.presetsRow, isRTL && { flexDirection: 'row-reverse' }]}>
                {difficulties.map(d => (
                    <TouchableOpacity
                        key={d.key}
                        style={[styles.presetBtn, currentDifficulty === d.key && styles.presetBtnActive]}
                        onPress={() => handleAutoBalance(d.key)}
                        activeOpacity={0.7}
                    >
                        <Ionicons name={d.icon as any} size={16} color={currentDifficulty === d.key ? Colors.textPrimary : Colors.textMuted} />
                        <Text style={[styles.presetLabel, currentDifficulty === d.key && styles.presetLabelActive]}>{d.label}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Role List */}
            <FlatList
                data={SELECTABLE_ROLES}
                keyExtractor={item => item.id}
                renderItem={renderRole}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
            />

            {/* Bottom CTA */}
            <View style={styles.bottomBar}>
                {!isBalanced && (
                    <Text style={styles.warningText}>
                        {totalSelected < playerCount
                            ? t('roles_setup.need_more', { count: playerCount - totalSelected })
                            : t('roles_setup.too_many', { count: totalSelected - playerCount })}
                    </Text>
                )}
                <Button
                    title={t('roles_setup.assign_btn')}
                    onPress={handleProceed}
                    variant="primary"
                    size="lg"
                    fullWidth
                    disabled={!isBalanced}
                    icon={<Ionicons name="shuffle" size={20} color={Colors.textPrimary} />}
                />
            </View>
          </Animated.View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        gap: Spacing.md,
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: Colors.border,
    },
    headerText: {
        flex: 1,
    },
    headerTitle: {
        fontSize: FontSize.xl,
        fontWeight: '800',
        color: Colors.textPrimary,
    },
    headerSubtitle: {
        fontSize: FontSize.sm,
        color: Colors.textSecondary,
    },
    countBadge: {
        backgroundColor: Colors.warning + '20',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.full,
    },
    countBadgeOk: {
        backgroundColor: Colors.alive + '20',
    },
    countText: {
        color: Colors.warning,
        fontSize: FontSize.sm,
        fontWeight: '700',
    },
    countTextOk: {
        color: Colors.alive,
    },
    presetsRow: {
        flexDirection: 'row',
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.md,
        gap: Spacing.sm,
    },
    presetBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.xs,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.md,
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    presetBtnActive: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary,
    },
    presetLabel: {
        fontSize: FontSize.sm,
        fontWeight: '600',
        color: Colors.textMuted,
    },
    presetLabelActive: {
        color: Colors.textPrimary,
    },
    list: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.lg,
        gap: Spacing.sm,
    },
    roleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.border,
        padding: Spacing.md,
        gap: Spacing.md,
    },
    roleImage: {
        width: 64,
        height: 64,
        borderRadius: 8,
        overflow: 'hidden',
    },
    roleInfo: {
        flex: 1,
    },
    roleName: {
        fontSize: FontSize.md,
        fontWeight: '700',
        color: Colors.textPrimary,
    },
    roleFaction: {
        fontSize: FontSize.xs,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    roleControls: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
    },
    controlBtn: {
        padding: 2,
    },
    roleCount: {
        width: 24,
        textAlign: 'center',
        fontSize: FontSize.lg,
        fontWeight: '900',
        color: Colors.textMuted,
    },
    bottomBar: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.lg,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        backgroundColor: Colors.background,
        gap: Spacing.sm,
    },
    warningText: {
        textAlign: 'center',
        fontSize: FontSize.sm,
        color: Colors.warning,
        fontWeight: '600',
    },
});
