import { ThemedText as Text } from '../../components/ui/ThemedText';
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { View, TextInput, FlatList, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useGameStore } from '../../store/gameStore';
import { Button } from '../../components/ui/Button';
import { PlayerCard } from '../../components/game/PlayerCard';
import { FactionCounter } from '../../components/game/FactionCounter';
import { calculateFactionCounts } from '../../utils/gameLogic';
import { SELECTABLE_ROLES } from '../../data/roles';
import { useTranslation, TranslationKey } from '../../hooks/useTranslation';

const CHARGE_OPTIONS = [0, 1, 2, 3, 4];

export default function SetupScreen() {
    const router = useRouter();
    const { t, isRTL } = useTranslation();
    const {
        players, addPlayer, removePlayer, selectedRoles, assignedRoles,
        witchPotions, setWitchCharges,
        voleurSpareCards, setVoleurSpareCards,
        gameMode,
    } = useGameStore();
    const [nameInput, setNameInput] = useState('');
    const [showConfig, setShowConfig] = useState(false);

    // Screen entry animation
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(20)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
            Animated.timing(slideAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
        ]).start();
    }, []);

    const handleAddPlayer = () => {
        const input = nameInput.trim();
        if (!input) return;

        const num = parseInt(input, 10);
        if (!isNaN(num) && num > 0 && num <= 40) {
            const startIdx = players.length;
            for (let i = 0; i < Math.min(num, 40 - startIdx); i++) {
                addPlayer(`${t('common.player')} ${startIdx + i + 1}`);
            }
        } else if (players.length < 40) {
            addPlayer(input);
        }
        setNameInput('');
    };

    const canProceed = players.length >= 4;

    const factionCounts = useMemo(
        () => calculateFactionCounts(players, assignedRoles),
        [players, assignedRoles]
    );

    const hasWitch = selectedRoles.includes('witch');
    const hasVoleur = selectedRoles.includes('voleur') || selectedRoles.includes('thief');

    const [spareSlot1, setSpareSlot1] = useState(voleurSpareCards[0] || '');
    const [spareSlot2, setSpareSlot2] = useState(voleurSpareCards[1] || '');

    const roleOptions = SELECTABLE_ROLES.filter(r => r.id !== 'voleur' && r.id !== 'thief');

    return (
        <SafeAreaView style={styles.container}>
            <Animated.View style={{ flex: 1, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
                {/* Header */}
                <View style={[styles.header, isRTL && { flexDirection: 'row-reverse' }]}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                        <Ionicons name={isRTL ? 'chevron-forward' : 'chevron-back'} size={24} color={Colors.primary} />
                    </TouchableOpacity>
                    <View style={[styles.headerTextBlock, isRTL && { alignItems: 'flex-end' }]}>
                        <Text style={[styles.headerTitle, isRTL && { textAlign: 'right' }]}>{t('setup.title')}</Text>
                        <Text style={[styles.headerSubtitle, isRTL && { textAlign: 'right' }]}>
                            {gameMode === 'physical' ? t('setup.subtitle_physical') : t('setup.subtitle_digital')} · {t('setup.players_count', { count: players.length })}
                        </Text>
                    </View>
                    <View style={styles.countBadge}>
                        <Text style={styles.countText}>{players.length}/40</Text>
                    </View>
                </View>

                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
                    {/* Name Input */}
                    <View style={[styles.inputRow, isRTL && { flexDirection: 'row-reverse' }]}>
                        <View style={[styles.inputContainer, isRTL && { flexDirection: 'row-reverse' }]}>
                            <Ionicons name="person-add" size={20} color={Colors.textMuted} />
                            <TextInput
                                style={styles.input}
                                placeholder={t('setup.input_placeholder')}
                                placeholderTextColor={Colors.textMuted}
                                value={nameInput}
                                onChangeText={setNameInput}
                                onSubmitEditing={handleAddPlayer}
                                returnKeyType="done"
                                autoCapitalize="words"
                                maxLength={20}
                            />
                        </View>
                        <TouchableOpacity
                            style={[styles.addBtn, !nameInput.trim() && styles.addBtnDisabled]}
                            onPress={handleAddPlayer}
                            disabled={!nameInput.trim()}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="add" size={28} color={Colors.textPrimary} />
                        </TouchableOpacity>
                    </View>

                    {/* Quick Generate Row */}
                    <View style={[styles.quickGenRow, isRTL && { flexDirection: 'row-reverse' }]}>
                        <TouchableOpacity
                            style={styles.quickGenBtn}
                            onPress={() => {
                                const count = 5;
                                const startIdx = players.length;
                                for (let i = 0; i < Math.min(count, 40 - startIdx); i++) {
                                    addPlayer(`${t('common.player')} ${startIdx + i + 1}`);
                                }
                                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                            }}
                        >
                            <Text style={styles.quickGenText}>{t('setup.add_5')}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.quickGenBtn}
                            onPress={() => {
                                const count = 10;
                                const startIdx = players.length;
                                for (let i = 0; i < Math.min(count, 40 - startIdx); i++) {
                                    addPlayer(`${t('common.player')} ${startIdx + i + 1}`);
                                }
                                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                            }}
                        >
                            <Text style={styles.quickGenText}>{t('setup.add_10')}</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Live faction count */}
                    {players.length > 0 && (
                        <View style={styles.factionRow}>
                            <FactionCounter
                                werewolves={factionCounts.werewolves}
                                villagers={factionCounts.villagers}
                                total={factionCounts.total}
                            />
                        </View>
                    )}

                    {/* Session Config Banner */}
                    {(hasWitch || hasVoleur) && (
                        <TouchableOpacity
                            style={[styles.configBanner, isRTL && { flexDirection: 'row-reverse' }]}
                            onPress={() => setShowConfig(!showConfig)}
                            activeOpacity={0.8}
                        >
                            <Ionicons name="settings" size={18} color={Colors.accent} />
                            <Text style={styles.configBannerText}>{t('setup.config_session')}</Text>
                            <Ionicons name={showConfig ? 'chevron-up' : 'chevron-down'} size={18} color={Colors.textMuted} />
                        </TouchableOpacity>
                    )}

                    {showConfig && (
                        <View style={styles.configPanel}>
                            {hasWitch && (
                                <View style={styles.configSection}>
                                    <Text style={styles.configTitle}>{t('setup.witch_charges')}</Text>
                                    <View style={[styles.chargeRow, isRTL && { flexDirection: 'row-reverse' }]}>
                                        <Text style={styles.chargeLabel}>{t('setup.heal_label')}</Text>
                                        <View style={styles.chargeOptions}>
                                            {CHARGE_OPTIONS.map(n => (
                                                <TouchableOpacity
                                                    key={n}
                                                    style={[styles.chargePill, witchPotions.healCharges === n && styles.chargePillActive]}
                                                    onPress={() => setWitchCharges(n, witchPotions.poisonCharges)}
                                                    activeOpacity={0.7}
                                                >
                                                    <Text style={[styles.chargeVal, witchPotions.healCharges === n && styles.chargeValActive]}>{n}</Text>
                                                </TouchableOpacity>
                                            ))}
                                        </View>
                                    </View>
                                    <View style={[styles.chargeRow, isRTL && { flexDirection: 'row-reverse' }]}>
                                        <Text style={styles.chargeLabel}>{t('setup.poison_label')}</Text>
                                        <View style={styles.chargeOptions}>
                                            {CHARGE_OPTIONS.map(n => (
                                                <TouchableOpacity
                                                    key={n}
                                                    style={[styles.chargePill, witchPotions.poisonCharges === n && styles.chargePillActive]}
                                                    onPress={() => setWitchCharges(witchPotions.healCharges, n)}
                                                    activeOpacity={0.7}
                                                >
                                                    <Text style={[styles.chargeVal, witchPotions.poisonCharges === n && styles.chargeValActive]}>{n}</Text>
                                                </TouchableOpacity>
                                            ))}
                                        </View>
                                    </View>
                                </View>
                            )}

                            {hasVoleur && (
                                <View style={styles.configSection}>
                                    <Text style={styles.configTitle}>{t('setup.thief_spares')}</Text>
                                    {[
                                        { label: t('setup.card_1'), val: spareSlot1, set: (v: string) => { setSpareSlot1(v); setVoleurSpareCards([v, spareSlot2]); } },
                                        { label: t('setup.card_2'), val: spareSlot2, set: (v: string) => { setSpareSlot2(v); setVoleurSpareCards([spareSlot1, v]); } },
                                    ].map(slot => (
                                        <View key={slot.label} style={styles.spareRow}>
                                            <Text style={styles.spareLabel}>{slot.label}</Text>
                                            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.spareScroll}>
                                                {roleOptions.map(r => (
                                                    <TouchableOpacity
                                                        key={r.id}
                                                        style={[styles.sparePill, slot.val === r.id && styles.sparePillActive]}
                                                        onPress={() => slot.set(r.id)}
                                                        activeOpacity={0.7}
                                                    >
                                                        <Text style={[styles.sparePillText, slot.val === r.id && styles.sparePillTextActive]}>
                                                            {t(`roles.${r.id}.name` as TranslationKey)}
                                                        </Text>
                                                    </TouchableOpacity>
                                                ))}
                                            </ScrollView>
                                        </View>
                                    ))}
                                </View>
                            )}
                        </View>
                    )}

                    {/* Player List */}
                    <FlatList
                        data={players}
                        keyExtractor={item => item.id}
                        contentContainerStyle={styles.list}
                        showsVerticalScrollIndicator={false}
                        renderItem={({ item, index }) => (
                            <View style={styles.playerRow}>
                                <Text style={styles.playerIndex}>{index + 1}</Text>
                                <PlayerCard
                                    player={item}
                                    compact
                                    style={styles.playerCard}
                                />
                                <TouchableOpacity
                                    onPress={() => removePlayer(item.id)}
                                    style={styles.removeBtn}
                                    activeOpacity={0.7}
                                >
                                    <Ionicons name="close-circle" size={24} color={Colors.danger} />
                                </TouchableOpacity>
                            </View>
                        )}
                        ListEmptyComponent={
                            <View style={styles.emptyState}>
                                <View style={styles.emptyIcon}>
                                    <Ionicons name="people-outline" size={48} color={Colors.textMuted} />
                                </View>
                                <Text style={styles.emptyTitle}>{t('setup.no_players')}</Text>
                                <Text style={styles.emptyDesc}>{t('setup.add_min_4')}</Text>
                            </View>
                        }
                    />

                    {/* Bottom CTA */}
                    <View style={styles.bottomBar}>
                        <Button
                            title={canProceed ? t('setup.assign_roles', { count: players.length }) : t('setup.need_roles')}
                            onPress={() => router.push('/game/roles')}
                            variant="primary"
                            size="lg"
                            fullWidth
                            disabled={!canProceed}
                            icon={<Ionicons name="arrow-forward" size={20} color={Colors.textPrimary} />}
                        />
                        {!canProceed && (
                            <Text style={styles.minWarning}>{t('setup.need_roles')}</Text>
                        )}
                    </View>
                </KeyboardAvoidingView>
            </Animated.View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    flex: { flex: 1 },
    header: {
        flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, gap: Spacing.md,
    },
    backBtn: {
        width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.surface,
        alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.border,
    },
    headerTextBlock: { flex: 1 },
    headerTitle: { fontSize: FontSize.xl, fontWeight: '800', color: Colors.textPrimary },
    headerSubtitle: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 1 },
    countBadge: {
        backgroundColor: Colors.primary + '20', paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs, borderRadius: BorderRadius.full,
    },
    countText: { color: Colors.primary, fontSize: FontSize.sm, fontWeight: '700' },
    inputRow: {
        flexDirection: 'row', paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md, gap: Spacing.sm,
    },
    inputContainer: {
        flex: 1, flexDirection: 'row', alignItems: 'center',
        backgroundColor: Colors.surfaceElevated, borderRadius: BorderRadius.md,
        borderWidth: 1, borderColor: Colors.border,
        paddingHorizontal: Spacing.md, gap: Spacing.sm,
    },
    input: { flex: 1, color: Colors.textPrimary, fontSize: FontSize.md, paddingVertical: 14 },
    addBtn: {
        width: 52, height: 52, borderRadius: 14, backgroundColor: Colors.primary,
        alignItems: 'center', justifyContent: 'center', ...Shadow.primary,
    },
    addBtnDisabled: { opacity: 0.4 },
    quickGenRow: {
        flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm, paddingHorizontal: Spacing.xl,
    },
    quickGenBtn: {
        flex: 1, backgroundColor: Colors.surface, padding: Spacing.md,
        borderRadius: BorderRadius.md, alignItems: 'center', borderWidth: 1, borderColor: Colors.border,
    },
    quickGenText: { color: Colors.textSecondary, fontWeight: '600', fontSize: FontSize.sm },
    factionRow: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.sm, marginTop: Spacing.sm },
    configBanner: {
        flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
        marginHorizontal: Spacing.lg, backgroundColor: Colors.surfaceHighlight,
        borderRadius: BorderRadius.md, paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md,
        borderWidth: 1, borderColor: Colors.accent + '30', marginBottom: Spacing.xs,
    },
    configBannerText: { flex: 1, color: Colors.accent, fontWeight: '700', fontSize: FontSize.sm },
    configPanel: {
        marginHorizontal: Spacing.lg, backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.border,
        padding: Spacing.md, gap: Spacing.md, marginBottom: Spacing.sm,
    },
    configSection: { gap: Spacing.sm },
    configTitle: { fontSize: FontSize.sm, fontWeight: '800', color: Colors.textPrimary },
    chargeRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
    chargeLabel: { width: 32, fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: '700' },
    chargeOptions: { flexDirection: 'row', gap: Spacing.xs },
    chargePill: {
        width: 36, height: 36, borderRadius: 18,
        backgroundColor: Colors.surfaceElevated, alignItems: 'center', justifyContent: 'center',
        borderWidth: 1, borderColor: Colors.border,
    },
    chargePillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
    chargeVal: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.textMuted },
    chargeValActive: { color: '#fff' },
    spareRow: { gap: Spacing.xs },
    spareLabel: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.textMuted, textTransform: 'uppercase' },
    spareScroll: { maxHeight: 40 },
    sparePill: {
        paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.full, backgroundColor: Colors.surfaceElevated,
        borderWidth: 1, borderColor: Colors.border, marginRight: Spacing.xs,
    },
    sparePillActive: { backgroundColor: Colors.primary + '30', borderColor: Colors.primary },
    sparePillText: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.textMuted },
    sparePillTextActive: { color: Colors.primary },
    list: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.lg, gap: Spacing.sm },
    playerRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
    playerIndex: { width: 24, fontSize: FontSize.sm, color: Colors.textMuted, fontWeight: '700', textAlign: 'center' },
    playerCard: { flex: 1 },
    removeBtn: { padding: Spacing.xs },
    emptyState: {
        alignItems: 'center', justifyContent: 'center',
        paddingVertical: Spacing.xxl * 2, gap: Spacing.sm,
    },
    emptyIcon: {
        width: 80, height: 80, borderRadius: 40,
        backgroundColor: Colors.surfaceElevated,
        alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm,
    },
    emptyTitle: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.textSecondary },
    emptyDesc: { fontSize: FontSize.md, color: Colors.textMuted },
    bottomBar: {
        paddingHorizontal: Spacing.lg, paddingVertical: Spacing.lg,
        borderTopWidth: 1, borderTopColor: Colors.border,
        backgroundColor: Colors.background, gap: Spacing.sm,
    },
    minWarning: { textAlign: 'center', fontSize: FontSize.sm, color: Colors.warning },
});
