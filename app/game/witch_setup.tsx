import { ThemedText as Text } from '../../components/ui/ThemedText';
import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useGameStore } from '../../store/gameStore';
import { useMultiplayerStore } from '../../store/multiplayerStore';
import { Button } from '../../components/ui/Button';
import { useTranslation } from '../../hooks/useTranslation';

export default function WitchSetupScreen() {
    const router = useRouter();
    const { t, isRTL } = useTranslation();
    const { 
        witchPotions, setWitchCharges, 
    } = useGameStore();
    
    const [healCharges, setHealCharges] = useState(witchPotions.healCharges);
    const [poisonCharges, setPoisonCharges] = useState(witchPotions.poisonCharges);

    const handleContinue = () => {
        setWitchCharges(healCharges, poisonCharges);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        const state = useGameStore.getState();
        // Following same logic as roles.tsx proceed
        if (state.gameMode === 'multiplayer' && useMultiplayerStore.getState().isHost) {
            state.assignRoles();
            state.startGame();
            router.push('/game/night');
        } else {
            router.push('/game/assign');
        }
    };

    const renderChargeSelector = (label: string, icon: string, current: number, setter: (val: number) => void) => (
        <View style={styles.slotSection}>
            <View style={[styles.slotHeader, isRTL && { flexDirection: 'row-reverse' }]}>
                <View style={styles.slotCircle}>
                    <Ionicons name={icon as any} size={18} color={Colors.textPrimary} />
                </View>
                <Text style={styles.slotTitle}>{label}</Text>
            </View>
            <View style={[styles.chargeRow, isRTL && { flexDirection: 'row-reverse' }]}>
                {[0, 1, 2, 3].map(val => (
                    <TouchableOpacity
                        key={`${label}-${val}`}
                        style={[styles.chargePill, current === val && styles.chargePillActive]}
                        onPress={() => {
                            setter(val);
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        }}
                    >
                        <Text style={[styles.chargeText, current === val && styles.chargeTextActive]}>
                            {val}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={[styles.header, isRTL && { flexDirection: 'row-reverse' }]}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name={isRTL ? 'chevron-forward' : 'chevron-back'} size={24} color={Colors.primary} />
                </TouchableOpacity>
                <View style={[styles.headerText, isRTL && { alignItems: 'flex-end' }]}>
                    <Text style={[styles.headerTitle, isRTL && { textAlign: 'right' }]}>{t('setup.configure_witch')}</Text>
                    <Text style={[styles.headerSubtitle, isRTL && { textAlign: 'right' }]}>{t('setup.witch_potions_desc')}</Text>
                </View>
            </View>

            <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
                <View style={styles.infoCard}>
                    <Ionicons name="information-circle-outline" size={24} color={Colors.primary} />
                    <Text style={styles.infoText}>{t('setup.witch_potions_desc')}</Text>
                </View>

                {renderChargeSelector(t('setup.heal_charges'), "flask-outline", healCharges, setHealCharges)}
                <View style={{ height: Spacing.xl }} />
                {renderChargeSelector(t('setup.poison_charges'), "skull-outline", poisonCharges, setPoisonCharges)}
            </ScrollView>

            <View style={styles.bottomBar}>
                <Button
                    title={t('common.continue')}
                    onPress={handleContinue}
                    variant="primary"
                    size="lg"
                    fullWidth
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
        width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.primary,
        alignItems: 'center', justifyContent: 'center',
    },
    slotTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.textPrimary },
    chargeRow: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.sm },
    chargePill: {
        flex: 1, height: 50, borderRadius: BorderRadius.md, backgroundColor: Colors.surface,
        borderWidth: 1, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center',
    },
    chargePillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
    chargeText: { fontSize: FontSize.lg, fontWeight: '800', color: Colors.textSecondary },
    chargeTextActive: { color: Colors.textPrimary },
    bottomBar: {
        padding: Spacing.lg, borderTopWidth: 1, borderTopColor: Colors.border,
        backgroundColor: Colors.background,
    },
});
