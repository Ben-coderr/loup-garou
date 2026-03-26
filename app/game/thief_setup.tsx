import { ThemedText as Text } from '../../components/ui/ThemedText';
import React, { useState, useMemo } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Animated, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useGameStore } from '../../store/gameStore';
import { useMultiplayerStore } from '../../store/multiplayerStore';
import { Button } from '../../components/ui/Button';
import { SELECTABLE_ROLES, ROLE_MAP } from '../../data/roles';
import { getRoleImage } from '../../constants/roleImages';
import { useTranslation, TranslationKey } from '../../hooks/useTranslation';

export default function ThiefSetupScreen() {
    const router = useRouter();
    const { t, isRTL } = useTranslation();
    const { 
        voleurSpareCards, setVoleurSpareCards, 
        gameMode, assignRoles, startGame 
    } = useGameStore();
    
    const [spareSlot1, setSpareSlot1] = useState(voleurSpareCards[0] || '');
    const [spareSlot2, setSpareSlot2] = useState(voleurSpareCards[1] || '');

    const roleOptions = SELECTABLE_ROLES.filter(r => r.id !== 'voleur');
    const isValid = !!spareSlot1 && !!spareSlot2;

    const handleContinue = () => {
        if (!isValid) return;
        
        setVoleurSpareCards([spareSlot1, spareSlot2]);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        const state = useGameStore.getState();
        
        // If Witch (Sorcière) is selected, proceed to witch setup
        if (state.selectedRoles.includes('witch')) {
            router.push('/game/witch_setup');
            return;
        }

        // Following same logic as roles.tsx proceed
        if (state.gameMode === 'multiplayer' && useMultiplayerStore.getState().isHost) {
            state.assignRoles();
            state.startGame();
            router.push('/game/night');
        } else {
            router.push('/game/assign');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={[styles.header, isRTL && { flexDirection: 'row-reverse' }]}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name={isRTL ? 'chevron-forward' : 'chevron-back'} size={24} color={Colors.primary} />
                </TouchableOpacity>
                <View style={[styles.headerText, isRTL && { alignItems: 'flex-end' }]}>
                    <Text style={[styles.headerTitle, isRTL && { textAlign: 'right' }]}>{t('setup.configure_thief')}</Text>
                    <Text style={[styles.headerSubtitle, isRTL && { textAlign: 'right' }]}>{t('setup.thief_spares_desc')}</Text>
                </View>
            </View>

            <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
                <View style={styles.infoCard}>
                    <Ionicons name="information-circle-outline" size={24} color={Colors.primary} />
                    <Text style={styles.infoText}>{t('setup.thief_spares_desc')}</Text>
                </View>

                {/* Slot 1 */}
                <View style={styles.slotSection}>
                    <View style={[styles.slotHeader, isRTL && { flexDirection: 'row-reverse' }]}>
                        <View style={styles.slotCircle}><Text style={styles.slotNumber}>1</Text></View>
                        <Text style={styles.slotTitle}>{t('setup.card_1')}</Text>
                    </View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.roleScroll}>
                        {roleOptions.map(r => (
                            <TouchableOpacity
                                key={`s1-${r.id}`}
                                style={[styles.rolePill, spareSlot1 === r.id && styles.rolePillActive]}
                                onPress={() => {
                                    setSpareSlot1(r.id);
                                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                }}
                            >
                                <Image 
                                    source={getRoleImage(r.id, r.faction === 'werewolf' ? 'wolf' : 'village')} 
                                    style={styles.roleIcon}
                                />
                                <Text style={[styles.rolePillText, spareSlot1 === r.id && styles.rolePillTextActive]}>
                                    {t(`roles.${r.id}.name` as TranslationKey)}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Slot 2 */}
                <View style={[styles.slotSection, { marginTop: Spacing.xl }]}>
                    <View style={[styles.slotHeader, isRTL && { flexDirection: 'row-reverse' }]}>
                        <View style={styles.slotCircle}><Text style={styles.slotNumber}>2</Text></View>
                        <Text style={styles.slotTitle}>{t('setup.card_2')}</Text>
                    </View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.roleScroll}>
                        {roleOptions.map(r => (
                            <TouchableOpacity
                                key={`s2-${r.id}`}
                                style={[styles.rolePill, spareSlot2 === r.id && styles.rolePillActive]}
                                onPress={() => {
                                    setSpareSlot2(r.id);
                                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                }}
                            >
                                <Image 
                                    source={getRoleImage(r.id, r.faction === 'werewolf' ? 'wolf' : 'village')} 
                                    style={styles.roleIcon}
                                />
                                <Text style={[styles.rolePillText, spareSlot2 === r.id && styles.rolePillTextActive]}>
                                    {t(`roles.${r.id}.name` as TranslationKey)}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            </ScrollView>

            <View style={styles.bottomBar}>
                <Button
                    title={isValid ? t('common.continue') : t('setup.required')}
                    onPress={handleContinue}
                    variant="primary"
                    size="lg"
                    fullWidth
                    disabled={!isValid}
                    icon={<Ionicons name="arrow-forward" size={20} color={Colors.textPrimary} />}
                />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    header: {
        flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, gap: Spacing.md,
    },
    backBtn: {
        width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.surface,
        alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.border,
    },
    headerText: { flex: 1 },
    headerTitle: { fontSize: FontSize.xl, fontWeight: '800', color: Colors.textPrimary },
    headerSubtitle: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
    content: { flex: 1 },
    scrollContent: { padding: Spacing.lg },
    infoCard: {
        flexDirection: 'row', backgroundColor: Colors.primary + '10',
        padding: Spacing.md, borderRadius: BorderRadius.md, gap: Spacing.sm,
        alignItems: 'center', marginBottom: Spacing.xl,
    },
    infoText: { flex: 1, fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 20 },
    slotSection: { gap: Spacing.md },
    slotHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
    slotCircle: {
        width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.primary,
        alignItems: 'center', justifyContent: 'center',
    },
    slotNumber: { color: Colors.textPrimary, fontSize: FontSize.sm, fontWeight: '800' },
    slotTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.textPrimary },
    roleScroll: { paddingVertical: Spacing.xs },
    rolePill: {
        paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
        backgroundColor: Colors.surface, borderRadius: BorderRadius.md,
        borderWidth: 1, borderColor: Colors.border, marginRight: Spacing.sm,
        alignItems: 'center', gap: Spacing.xs, width: 100,
    },
    rolePillActive: { backgroundColor: Colors.primary + '20', borderColor: Colors.primary },
    roleIcon: { width: 48, height: 48, borderRadius: 8, marginBottom: 4 },
    rolePillText: { fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: '600', textAlign: 'center' },
    rolePillTextActive: { color: Colors.primary, fontWeight: '700' },
    bottomBar: {
        padding: Spacing.lg, borderTopWidth: 1, borderTopColor: Colors.border,
        backgroundColor: Colors.background,
    },
});
