import { ThemedText as Text } from '../../components/ui/ThemedText';
import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Animated, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useGameStore } from '../../store/gameStore';
import { useSettingsStore } from '../../store/settingsStore';
import { GameMode } from '../../types';
import { useTranslation } from '../../hooks/useTranslation';
import { TranslationKey } from '../../hooks/useTranslation';

const MODES: {
    key: GameMode;
    icon: string;
    titleKey: TranslationKey;
    subtitleKey: TranslationKey;
    descKey: TranslationKey;
    color: string;
}[] = [
    {
        key: 'physical',
        icon: 'card',
        titleKey: 'game_mode.physical_title',
        subtitleKey: 'game_mode.physical_subtitle',
        descKey: 'game_mode.physical_desc',
        color: Colors.primary,
    },
    {
        key: 'digital',
        icon: 'phone-portrait',
        titleKey: 'game_mode.digital_title',
        subtitleKey: 'game_mode.digital_subtitle',
        descKey: 'game_mode.digital_desc',
        color: Colors.accent,
    },
    {
        key: 'multiplayer',
        icon: 'wifi',
        titleKey: 'game_mode.multi_title',
        subtitleKey: 'game_mode.multi_subtitle',
        descKey: 'game_mode.multi_desc',
        color: Colors.secondary,
    },
];

export default function GameModeScreen() {
    const router = useRouter();
    const { t, isRTL } = useTranslation();
    const { setGameMode, resetGame, gameMode } = useGameStore();
    const { defaultGameMode } = useSettingsStore();

    const [selected, setSelected] = React.useState<GameMode | null>(defaultGameMode);
    const scalePhysical = useRef(new Animated.Value(defaultGameMode === 'physical' ? 0.96 : 1)).current;
    const scaleDigital = useRef(new Animated.Value(defaultGameMode === 'digital' ? 0.96 : 1)).current;

    // Screen entry animation
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(20)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
            Animated.timing(slideAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
        ]).start();
    }, []);

    const handleSelect = (mode: GameMode) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setSelected(mode);
        const scale = mode === 'physical' ? scalePhysical : scaleDigital;
        Animated.sequence([
            Animated.timing(scale, { toValue: 0.96, duration: 80, useNativeDriver: true }),
            Animated.spring(scale, { toValue: 1, tension: 200, friction: 8, useNativeDriver: true }),
        ]).start();
    };

    const handleConfirm = () => {
        if (!selected) return;
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        if (selected === 'multiplayer') {
            router.push('/game/multiplayer/host');
            return;
        }

        // Only reset if changing mode, to preserve player list if just backtracking
        if (gameMode !== selected) {
            resetGame();
            setGameMode(selected);
        }
        
        router.push('/game/setup');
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
                        <Text style={[styles.headerTitle, isRTL && { textAlign: 'right' }]}>{t('game_mode.title')}</Text>
                        <Text style={[styles.headerSubtitle, isRTL && { textAlign: 'right' }]}>{t('game_mode.subtitle')}</Text>
                    </View>
                </View>

                <ScrollView 
                    style={styles.content} 
                    contentContainerStyle={styles.contentContainer}
                    showsVerticalScrollIndicator={false}
                >
                    <Text style={[styles.sectionLabel, isRTL && { textAlign: 'right' }]}>{t('game_mode.question')}</Text>

                    {MODES.map(m => {
                        const scale = m.key === 'physical' ? scalePhysical : scaleDigital;
                        const isSelected = selected === m.key;
                        return (
                            <Animated.View key={m.key} style={{ transform: [{ scale }] }}>
                                <TouchableOpacity
                                    style={[
                                        styles.modeCard,
                                        { borderColor: isSelected ? m.color : Colors.border },
                                        isSelected && { backgroundColor: m.color + '12' },
                                        isRTL && { flexDirection: 'row-reverse' }
                                    ]}
                                    onPress={() => handleSelect(m.key)}
                                    activeOpacity={0.85}
                                >
                                    {/* Selection indicator */}
                                    <View style={[styles.selectRing, isRTL && { right: undefined, left: Spacing.md }]}>
                                        {isSelected && <Ionicons name="checkmark" size={16} color="#fff" />}
                                    </View>

                                    <View style={[styles.modeIcon, { backgroundColor: m.color + '20' }]}>
                                        <Ionicons name={m.icon as any} size={28} color={m.color} />
                                    </View>

                                    <View style={[styles.modeText, isRTL && { alignItems: 'flex-end' }]}>
                                        <Text style={[styles.modeTitle, isSelected && { color: m.color }]}>
                                            {t(m.titleKey as TranslationKey)}
                                        </Text>
                                        <Text style={[styles.modeSubtitle, isSelected && { color: m.color + 'CC' }]}>
                                            {t(m.subtitleKey as TranslationKey)}
                                        </Text>
                                        <Text style={styles.modeDesc}>{t(m.descKey as TranslationKey)}</Text>
                                    </View>
                                </TouchableOpacity>
                            </Animated.View>
                        );
                    })}
                </ScrollView>

                {/* CTA */}
                <View style={styles.bottomBar}>
                    <TouchableOpacity
                        style={[styles.confirmBtn, !selected && styles.confirmBtnDisabled, isRTL && { flexDirection: 'row-reverse' }]}
                        onPress={handleConfirm}
                        disabled={!selected}
                        activeOpacity={0.85}
                    >
                        <Text style={styles.confirmText}>
                            {selected
                                ? `${t('game_mode.continue')}${t(MODES.find(m => m.key === selected)?.titleKey as TranslationKey)}`
                                : t('game_mode.select_mode')}
                        </Text>
                        <Ionicons name={isRTL ? 'arrow-back' : 'arrow-forward'} size={20} color={Colors.textPrimary} />
                    </TouchableOpacity>
                </View>
            </Animated.View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        gap: Spacing.md,
    },
    backBtn: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: Colors.surface,
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 1, borderColor: Colors.border,
    },
    headerText: { flex: 1 },
    headerTitle: {
        fontSize: FontSize.xl, fontWeight: '800', color: Colors.textPrimary,
    },
    headerSubtitle: {
        fontSize: FontSize.sm, color: Colors.textSecondary,
    },
    content: {
        flex: 1, 
    },
    contentContainer: {
        paddingHorizontal: Spacing.lg, 
        gap: Spacing.md, 
        paddingTop: Spacing.sm,
        paddingBottom: Spacing.xl,
    },
    sectionLabel: {
        fontSize: FontSize.sm, fontWeight: '700', color: Colors.textMuted,
        textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: Spacing.xs,
    },
    modeCard: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.xl,
        borderWidth: 2,
        borderColor: Colors.border,
        padding: Spacing.lg,
        flexDirection: 'row',
        gap: Spacing.md,
        alignItems: 'flex-start',
        ...Shadow.lg,
        position: 'relative',
    },
    selectRing: {
        position: 'absolute', top: Spacing.md, right: Spacing.md,
        width: 24, height: 24, borderRadius: 12,
        backgroundColor: Colors.border,
        alignItems: 'center', justifyContent: 'center',
    },
    modeIcon: {
        width: 56, height: 56, borderRadius: BorderRadius.lg,
        alignItems: 'center', justifyContent: 'center',
    },
    modeText: { flex: 1, gap: 3 },
    modeTitle: {
        fontSize: FontSize.lg, fontWeight: '800', color: Colors.textPrimary,
    },
    modeSubtitle: {
        fontSize: FontSize.xs, fontWeight: '700',
        color: Colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.8,
    },
    modeDesc: {
        fontSize: FontSize.sm, color: Colors.textSecondary,
        lineHeight: 20, marginTop: Spacing.xs,
    },
    bottomBar: {
        paddingHorizontal: Spacing.lg, paddingVertical: Spacing.lg,
        borderTopWidth: 1, borderTopColor: Colors.border,
        backgroundColor: Colors.background,
    },
    confirmBtn: {
        backgroundColor: Colors.primary,
        borderRadius: 14,
        paddingVertical: 14,
        paddingHorizontal: Spacing.lg,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.sm,
        ...Shadow.primary,
    },
    confirmBtnDisabled: { opacity: 0.35 },
    confirmText: {
        fontSize: FontSize.md, fontWeight: '700', color: Colors.textPrimary, flex: 1,
        textAlign: 'center',
    },
});
