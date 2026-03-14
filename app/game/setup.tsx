import { ThemedText as Text } from '../../components/ui/ThemedText';
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { View, TextInput, FlatList, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, Animated, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useGameStore } from '../../store/gameStore';
import { useSettingsStore } from '../../store/settingsStore';
import { Button } from '../../components/ui/Button';
import { PlayerCard } from '../../components/game/PlayerCard';
import { FactionCounter } from '../../components/game/FactionCounter';
import { calculateFactionCounts } from '../../utils/gameLogic';
import { SELECTABLE_ROLES } from '../../data/roles';
import { Player } from '../../types';
import { useTranslation, TranslationKey } from '../../hooks/useTranslation';

const CHARGE_OPTIONS = [0, 1, 2, 3, 4];

const RosterHeader = React.memo(({
    nameInput, setNameInput, handleAddPlayer,
    players, usualPlayers, handleSelectAllUsual,
    setShowUsualModal, addUsualPlayer, addUsualPlayers, removePlayer, addPlayer, addPlayers, clearPlayers, removeUsualPlayer,
    factionCounts, hasWitch, hasVoleur,
    showConfig, setShowConfig,
    witchPotions, setWitchCharges,
    spareSlot1, setSpareSlot1, spareSlot2, setSpareSlot2,
    roleOptions, isRTL, t
}: any) => {
    return (
        <View style={styles.headerComponent}>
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
                        const names = [];
                        for (let i = 0; i < Math.min(count, 50 - startIdx); i++) {
                            names.push(`${t('common.player')} ${startIdx + i + 1}`);
                        }
                        addPlayers(names);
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
                        const names = [];
                        for (let i = 0; i < Math.min(count, 50 - startIdx); i++) {
                            names.push(`${t('common.player')} ${startIdx + i + 1}`);
                        }
                        addPlayers(names);
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    }}
                >
                    <Text style={styles.quickGenText}>{t('setup.add_10')}</Text>
                </TouchableOpacity>
            </View>

            {/* Usual Players Section */}
            <View style={styles.usualContainer}>
                {/* Title and Hint Row */}
                <View style={[styles.usualTitleRow, isRTL && { flexDirection: 'row-reverse' }]}>
                    <Text style={styles.usualTitle}>{t('setup.usual_players')}</Text>
                    <Text style={styles.usualHint}>{t('setup.usual_hint')}</Text>
                </View>
                
                {/* Actions Row */}
                <View style={[styles.usualHeaderActions, isRTL && { flexDirection: 'row-reverse' }]}>
                    {usualPlayers.length > 0 && (
                        <TouchableOpacity 
                            style={styles.headerActionBtn}
                            onPress={handleSelectAllUsual}
                        >
                            <Ionicons name="people-outline" size={14} color={Colors.primary} />
                            <Text style={styles.headerActionText}>{t('setup.select_all')}</Text>
                        </TouchableOpacity>
                    )}

                    {players.length > 0 && (
                        <TouchableOpacity 
                            style={styles.headerActionBtn}
                            onPress={() => {
                                clearPlayers();
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                            }}
                        >
                            <Ionicons name="close-circle-outline" size={14} color={Colors.danger} />
                            <Text style={[styles.headerActionText, { color: Colors.danger }]}>{t('setup.deselect_all')}</Text>
                        </TouchableOpacity>
                    )}

                    <TouchableOpacity 
                        style={styles.headerActionBtn}
                        onPress={() => setShowUsualModal(true)}
                    >
                        <Ionicons name="list-outline" size={14} color={Colors.primary} />
                        <Text style={styles.headerActionText}>{t('setup.manage_usual')}</Text>
                    </TouchableOpacity>

                    {players.length > 0 && (
                        <TouchableOpacity 
                            style={styles.saveUsualBtn}
                            onPress={() => {
                                const names = players.map((p: Player) => p.name);
                                addUsualPlayers(names);
                                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                            }}
                        >
                            <Ionicons name="save-outline" size={14} color={Colors.primary} />
                            <Text style={styles.saveUsualText}>{t('setup.save_usual')}</Text>
                        </TouchableOpacity>
                    )}
                </View>
                
                <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false} 
                    contentContainerStyle={[styles.usualScroll, isRTL && { flexDirection: 'row-reverse' }]}
                >
                    {usualPlayers.length === 0 ? (
                        <Text style={styles.noUsualText}>— {t('setup.no_usual_saved' as TranslationKey)}</Text>
                    ) : (
                        usualPlayers.map((name: string) => {
                            const isInGame = players.some((p: Player) => p.name === name);
                            return (
                                <TouchableOpacity
                                    key={name}
                                    style={[styles.usualPill, isInGame && styles.usualPillActive]}
                                    onPress={() => {
                                        if (isInGame) {
                                            const p = players.find((player: Player) => player.name === name);
                                            if (p) removePlayer(p.id);
                                        } else if (players.length < 50) {
                                            addPlayer(name);
                                        }
                                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                    }}
                                    onLongPress={() => {
                                        removeUsualPlayer(name);
                                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                                    }}
                                    activeOpacity={0.7}
                                >
                                    <Text style={[styles.usualPillText, isInGame && styles.usualPillTextActive]}>{name}</Text>
                                    {isInGame && <Ionicons name="checkmark-circle" size={14} color={Colors.primary} style={{ marginLeft: 4 }} />}
                                </TouchableOpacity>
                            );
                        })
                    )}
                </ScrollView>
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
                                { label: t('setup.card_1'), val: spareSlot1, set: (v: string) => { setSpareSlot1(v); } },
                                { label: t('setup.card_2'), val: spareSlot2, set: (v: string) => { setSpareSlot2(v); } },
                            ].map(slot => (
                                <View key={slot.label} style={styles.spareRow}>
                                    <Text style={styles.spareLabel}>{slot.label}</Text>
                                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.spareScroll}>
                                        {roleOptions.map((r: any) => (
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
        </View>
    );
});

export default function SetupScreen() {
    const router = useRouter();
    const { t, isRTL } = useTranslation();
    const {
        players, addPlayer, addPlayers, removePlayer, setPlayers, clearPlayers, selectedRoles, assignedRoles,
        witchPotions, setWitchCharges,
        voleurSpareCards, setVoleurSpareCards,
        gameMode,
    } = useGameStore();
    const { 
        usualPlayers, 
        addUsualPlayer, 
        addUsualPlayers,
        removeUsualPlayer, 
        setUsualPlayers 
    } = useSettingsStore();

    const [nameInput, setNameInput] = useState('');
    const [showConfig, setShowConfig] = useState(false);
    const [showUsualModal, setShowUsualModal] = useState(false);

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
        if (!isNaN(num) && num > 0 && num <= 50) {
            const startIdx = players.length;
            const names = [];
            for (let i = 0; i < Math.min(num, 50 - startIdx); i++) {
                names.push(`${t('common.player')} ${startIdx + i + 1}`);
            }
            addPlayers(names);
        } else if (players.length < 50) {
            addPlayer(input);
        }
        setNameInput('');
    };

    const handleSelectAllUsual = () => {
        const toAdd = usualPlayers.filter(name => !players.some(p => p.name === name));
        if (toAdd.length === 0) return;
        
        const availableSlots = 50 - players.length;
        const actualToAdd = toAdd.slice(0, availableSlots);
        
        addPlayers(actualToAdd);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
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

    // Sync store with local state for spares
    useEffect(() => {
        setVoleurSpareCards([spareSlot1, spareSlot2]);
    }, [spareSlot1, spareSlot2]);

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
                        <Text style={styles.countText}>{players.length}/50</Text>
                    </View>
                </View>

                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
                    {/* Main Roster List */}
                    <FlatList
                        data={players}
                        keyExtractor={item => item.id}
                        style={styles.playerList}
                        contentContainerStyle={styles.list}
                        ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }} />}
                        showsVerticalScrollIndicator={false}
                        ListHeaderComponent={
                            <RosterHeader
                                nameInput={nameInput}
                                setNameInput={setNameInput}
                                handleAddPlayer={handleAddPlayer}
                                players={players}
                                usualPlayers={usualPlayers}
                                handleSelectAllUsual={handleSelectAllUsual}
                                setShowUsualModal={setShowUsualModal}
                                addUsualPlayer={addUsualPlayer}
                                addUsualPlayers={addUsualPlayers}
                                removePlayer={removePlayer}
                                addPlayer={addPlayer}
                                addPlayers={addPlayers}
                                clearPlayers={clearPlayers}
                                removeUsualPlayer={removeUsualPlayer}
                                factionCounts={factionCounts}
                                hasWitch={hasWitch}
                                hasVoleur={hasVoleur}
                                showConfig={showConfig}
                                setShowConfig={setShowConfig}
                                witchPotions={witchPotions}
                                setWitchCharges={setWitchCharges}
                                spareSlot1={spareSlot1}
                                setSpareSlot1={setSpareSlot1}
                                spareSlot2={spareSlot2}
                                setSpareSlot2={setSpareSlot2}
                                roleOptions={roleOptions}
                                isRTL={isRTL}
                                t={t}
                            />
                        }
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

                    {/* Bottom CTA stays outside for fixed positioning if desired, 
                        or can be part of ListFooterComponent. Moving outside for better stability. */}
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

            <UsualPlayersModal 
                visible={showUsualModal}
                onClose={() => setShowUsualModal(false)}
                usualPlayers={usualPlayers}
                players={players}
                addPlayer={addPlayer}
                removePlayer={removePlayer}
                removeUsualPlayer={removeUsualPlayer}
                isRTL={isRTL}
                t={t}
            />
        </SafeAreaView>
    );
}

interface UsualModalProps {
    visible: boolean;
    onClose: () => void;
    usualPlayers: string[];
    players: Player[];
    addPlayer: (name: string) => void;
    removePlayer: (id: string) => void;
    removeUsualPlayer: (name: string) => void;
    isRTL: boolean;
    t: any;
}

const UsualPlayersModal = ({ visible, onClose, usualPlayers, players, addPlayer, removePlayer, removeUsualPlayer, isRTL, t }: UsualModalProps) => {
    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <View style={[styles.modalHeader, isRTL && { flexDirection: 'row-reverse' }]}>
                        <Text style={styles.modalTitle}>{t('setup.manage_usual')}</Text>
                        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                            <Ionicons name="close" size={24} color={Colors.textPrimary} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.modalList} contentContainerStyle={styles.modalListContent}>
                        {usualPlayers.length === 0 ? (
                            <View style={styles.emptyUsualContent}>
                                <Ionicons name="people-outline" size={48} color={Colors.textMuted + '40'} />
                                <Text style={styles.emptyUsualText}>{t('setup.no_usual_saved' as TranslationKey)}</Text>
                            </View>
                        ) : (
                            usualPlayers.map(name => {
                                const isInGame = players.some(p => p.name === name);
                                return (
                                    <View 
                                        key={name} 
                                        style={[styles.modalItem, isRTL && { flexDirection: 'row-reverse' }]}
                                    >
                                        <TouchableOpacity
                                            style={[styles.modalItemLeft, isRTL && { flexDirection: 'row-reverse' }]}
                                            onPress={() => {
                                                if (isInGame) {
                                                    const p = players.find(player => player.name === name);
                                                    if (p) removePlayer(p.id);
                                                } else if (players.length < 50) {
                                                    addPlayer(name);
                                                }
                                            }}
                                        >
                                            <View style={[styles.itemIcon, isInGame && styles.itemIconActive]}>
                                                <Ionicons 
                                                    name={isInGame ? "checkmark" : "person-outline"} 
                                                    size={18} 
                                                    color={isInGame ? Colors.primary : Colors.textMuted} 
                                                />
                                            </View>
                                            <Text style={[styles.itemName, isInGame && styles.itemNameActive]}>{name}</Text>
                                        </TouchableOpacity>
                                        
                                        <TouchableOpacity 
                                            onPress={() => {
                                                removeUsualPlayer(name);
                                                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                                            }}
                                            style={styles.itemDeleteBtn}
                                        >
                                            <Ionicons name="trash-outline" size={18} color={Colors.danger} />
                                        </TouchableOpacity>
                                    </View>
                                );
                            })
                        )}
                    </ScrollView>

                    <Button 
                        title={t('common.close')} 
                        onPress={onClose} 
                        variant="primary"
                        style={styles.modalCloseButton}
                    />
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    flex: { flex: 1 },
    header: {
        flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, gap: Spacing.md,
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
        flexDirection: 'row', paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm, gap: Spacing.sm,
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
        flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.xs, paddingHorizontal: Spacing.md,
    },
    quickGenBtn: {
        flex: 1, backgroundColor: Colors.surface, paddingVertical: Spacing.md, paddingHorizontal: Spacing.sm,
        borderRadius: BorderRadius.md, alignItems: 'center', borderWidth: 1, borderColor: Colors.border,
    },
    quickGenText: { color: Colors.textSecondary, fontWeight: '600', fontSize: FontSize.xs },
    factionRow: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.xs, marginTop: Spacing.xs },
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
    list: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.lg },
    playerList: { flex: 1 },
    headerComponent: { paddingBottom: Spacing.sm },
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
    usualContainer: {
        marginTop: Spacing.sm,
        paddingHorizontal: Spacing.md,
        gap: Spacing.xs,
    },
    usualTitleRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: Spacing.sm,
        marginBottom: 2,
    },
    usualTitle: {
        fontSize: FontSize.sm,
        fontWeight: '700',
        color: Colors.textPrimary,
    },
    usualHint: {
        fontSize: 10,
        color: Colors.textMuted,
        marginTop: 2,
    },
    saveUsualBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingVertical: 4,
        paddingHorizontal: 8,
        borderRadius: 8,
        backgroundColor: Colors.primary + '10',
    },
    saveUsualText: {
        fontSize: 10,
        fontWeight: '700',
        color: Colors.primary,
    },
    usualScroll: {
        paddingVertical: Spacing.xs,
        gap: Spacing.xs,
    },
    usualPill: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
        flexDirection: 'row',
        alignItems: 'center',
    },
    usualPillActive: {
        backgroundColor: Colors.primary + '15',
        borderColor: Colors.primary,
    },
    usualPillText: {
        fontSize: FontSize.xs,
        fontWeight: '600',
        color: Colors.textSecondary,
    },
    usualPillTextActive: {
        color: Colors.primary,
    },
    noUsualText: {
        fontSize: FontSize.xs,
        color: Colors.textMuted,
        fontStyle: 'italic',
        paddingVertical: 8,
    },
    usualHeaderActions: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 6,
    },
    headerActionBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingVertical: 4,
        paddingHorizontal: 8,
        borderRadius: 8,
        backgroundColor: Colors.primary + '10',
    },
    headerActionText: {
        fontSize: 10,
        fontWeight: '700',
        color: Colors.primary,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: Colors.background,
        borderTopLeftRadius: BorderRadius.xl,
        borderTopRightRadius: BorderRadius.xl,
        maxHeight: '80%',
        paddingBottom: Spacing.xl,
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: Spacing.lg,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    modalTitle: {
        fontSize: FontSize.lg,
        fontWeight: '700',
        color: Colors.textPrimary,
    },
    closeBtn: {
        padding: Spacing.xs,
    },
    modalList: {
        maxHeight: 400,
    },
    modalListContent: {
        padding: Spacing.md,
    },
    modalItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.sm,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border + '40',
    },
    modalItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
    },
    itemIcon: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: Colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: Colors.border,
    },
    itemIconActive: {
        backgroundColor: Colors.primary + '10',
        borderColor: Colors.primary,
    },
    itemName: {
        fontSize: FontSize.md,
        color: Colors.textSecondary,
        fontWeight: '500',
    },
    itemNameActive: {
        color: Colors.primary,
        fontWeight: '700',
    },
    itemDeleteBtn: {
        padding: Spacing.sm,
    },
    emptyUsualContent: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.xl,
        gap: Spacing.md,
    },
    emptyUsualText: {
        fontSize: FontSize.md,
        color: Colors.textMuted,
        fontStyle: 'italic',
    },
    modalCloseButton: {
        marginHorizontal: Spacing.lg,
        marginTop: Spacing.md,
    },
});
