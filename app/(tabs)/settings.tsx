import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius } from '../../constants/theme';
import { useSettingsStore } from '../../store/settingsStore';
import { Card } from '../../components/ui/Card';
import { useTranslation } from '../../hooks/useTranslation';

export default function SettingsScreen() {
    const { t, isRTL } = useTranslation();
    const {
        theme, soundEnabled, hapticsEnabled, language, discussionTimerMinutes, tieBreakRule,
        defaultGameMode, wakeOrder, sorcierePots,
        setTheme, toggleSound, toggleHaptics, setLanguage, setDiscussionTimer, setTieBreakRule,
        setDefaultGameMode, setWakeOrder, setSorcierePots
    } = useSettingsStore();

    const languages = [
        { key: 'en' as const, label: 'English', flag: '🇬🇧' },
        { key: 'fr' as const, label: 'Français', flag: '🇫🇷' },
        { key: 'ar' as const, label: 'العربية', flag: '🇸🇦' },
    ];

    const timerOptions = [3, 5, 7, 10];

    const tieRules: { key: typeof tieBreakRule; label: string }[] = [
        { key: 'revote', label: t('settings.revote') },
        { key: 'no-elimination', label: t('settings.no_elimination') },
        { key: 'scapegoat', label: t('settings.scapegoat') },
    ];

    return (
        <SafeAreaView style={[styles.container, isRTL && { direction: 'rtl' }]}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>{t('settings.title')}</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {/* Sound & Haptics */}
                <Card>
                    <Text style={styles.sectionTitle}>{t('settings.experience')}</Text>
                    <View style={styles.settingRow}>
                        <Ionicons name="volume-high" size={20} color={Colors.primary} />
                        <Text style={styles.settingLabel}>{t('settings.sound_effects')}</Text>
                        <Switch
                            value={soundEnabled}
                            onValueChange={toggleSound}
                            trackColor={{ true: Colors.primary, false: Colors.surfaceHighlight }}
                            thumbColor={Colors.textPrimary}
                        />
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.settingRow}>
                        <Ionicons name="phone-portrait" size={20} color={Colors.primary} />
                        <Text style={styles.settingLabel}>{t('settings.haptic_feedback')}</Text>
                        <Switch
                            value={hapticsEnabled}
                            onValueChange={toggleHaptics}
                            trackColor={{ true: Colors.primary, false: Colors.surfaceHighlight }}
                            thumbColor={Colors.textPrimary}
                        />
                    </View>
                    <View style={styles.divider} />
                    <Text style={styles.settingLabel}>{t('settings.theme')}</Text>
                    <View style={styles.optionsRow}>
                        <TouchableOpacity style={[styles.optionBtn, theme === 'dark' && styles.optionBtnActive]} onPress={() => setTheme('dark')} activeOpacity={0.7}>
                            <Text style={[styles.optionLabel, theme === 'dark' && styles.optionLabelActive]}>{t('settings.theme_dark')}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.optionBtn, theme === 'light' && styles.optionBtnActive]} onPress={() => setTheme('light')} activeOpacity={0.7}>
                            <Text style={[styles.optionLabel, theme === 'light' && styles.optionLabelActive]}>{t('settings.theme_light')}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.optionBtn, theme === 'high-contrast' && styles.optionBtnActive]} onPress={() => setTheme('high-contrast')} activeOpacity={0.7}>
                            <Text style={[styles.optionLabel, theme === 'high-contrast' && styles.optionLabelActive]}>{t('settings.theme_high_contrast')}</Text>
                        </TouchableOpacity>
                    </View>
                </Card>

                {/* Language */}
                <Card>
                    <Text style={styles.sectionTitle}>{t('settings.language')}</Text>
                    <View style={styles.optionsRow}>
                        {languages.map(l => (
                            <TouchableOpacity
                                key={l.key}
                                style={[styles.optionBtn, language === l.key && styles.optionBtnActive]}
                                onPress={() => setLanguage(l.key)}
                                activeOpacity={0.7}
                            >
                                <Text style={styles.flag}>{l.flag}</Text>
                                <Text style={[styles.optionLabel, language === l.key && styles.optionLabelActive]}>{l.label}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </Card>

                {/* Game Rules */}
                <Card>
                    <Text style={styles.sectionTitle}>{t('settings.game_rules')}</Text>

                    <Text style={styles.settingLabel}>{t('settings.discussion_timer')}</Text>
                    <View style={styles.optionsRow}>
                        {timerOptions.map(mins => (
                            <TouchableOpacity
                                key={mins}
                                style={[styles.chipBtn, discussionTimerMinutes === mins && styles.chipBtnActive]}
                                onPress={() => setDiscussionTimer(mins)}
                                activeOpacity={0.7}
                            >
                                <Text style={[styles.chipText, discussionTimerMinutes === mins && styles.chipTextActive]}>
                                    {mins} min
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <View style={styles.divider} />

                    <Text style={styles.settingLabel}>{t('settings.tie_break_rule')}</Text>
                    <View style={styles.optionsRow}>
                        {tieRules.map(r => (
                            <TouchableOpacity
                                key={r.key}
                                style={[styles.chipBtn, tieBreakRule === r.key && styles.chipBtnActive]}
                                onPress={() => setTieBreakRule(r.key)}
                                activeOpacity={0.7}
                            >
                                <Text style={[styles.chipText, tieBreakRule === r.key && styles.chipTextActive]}>
                                    {r.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <View style={styles.divider} />
                    <Text style={styles.settingLabel}>{t('settings.default_mode')}</Text>
                    <View style={styles.optionsRow}>
                        <TouchableOpacity style={[styles.optionBtn, defaultGameMode === 'physical' && styles.optionBtnActive]} onPress={() => setDefaultGameMode('physical')}>
                            <Text style={[styles.optionLabel, defaultGameMode === 'physical' && styles.optionLabelActive]}>{t('settings.mode_physical')}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.optionBtn, defaultGameMode === 'digital' && styles.optionBtnActive]} onPress={() => setDefaultGameMode('digital')}>
                            <Text style={[styles.optionLabel, defaultGameMode === 'digital' && styles.optionLabelActive]}>{t('settings.mode_digital')}</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.divider} />
                    <Text style={styles.settingLabel}>{t('settings.wake_order')}</Text>
                    <View style={styles.optionsRow}>
                        <TouchableOpacity style={[styles.optionBtn, wakeOrder === 'standard' && styles.optionBtnActive]} onPress={() => setWakeOrder('standard')}>
                            <Text style={[styles.optionLabel, wakeOrder === 'standard' && styles.optionLabelActive]}>{t('settings.wake_standard')}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.optionBtn, wakeOrder === 'custom' && styles.optionBtnActive]} onPress={() => setWakeOrder('custom')}>
                            <Text style={[styles.optionLabel, wakeOrder === 'custom' && styles.optionLabelActive]}>{t('settings.wake_custom')}</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.divider} />
                    <Text style={styles.settingLabel}>{t('settings.sorciere_defaults')}</Text>
                    <View style={styles.settingSubRow}>
                        <Text style={styles.settingLabelSmall}>{t('settings.heal_potions')}</Text>
                        <View style={styles.counterControl}>
                            <TouchableOpacity onPress={() => setSorcierePots({ ...sorcierePots, heal: Math.max(0, sorcierePots.heal - 1) })} style={styles.counterBtn}><Ionicons name="remove" size={16} color={Colors.textPrimary} /></TouchableOpacity>
                            <Text style={styles.counterValue}>{sorcierePots.heal}</Text>
                            <TouchableOpacity onPress={() => setSorcierePots({ ...sorcierePots, heal: sorcierePots.heal + 1 })} style={styles.counterBtn}><Ionicons name="add" size={16} color={Colors.textPrimary} /></TouchableOpacity>
                        </View>
                    </View>
                    <View style={styles.settingSubRow}>
                        <Text style={styles.settingLabelSmall}>{t('settings.poison_potions')}</Text>
                        <View style={styles.counterControl}>
                            <TouchableOpacity onPress={() => setSorcierePots({ ...sorcierePots, poison: Math.max(0, sorcierePots.poison - 1) })} style={styles.counterBtn}><Ionicons name="remove" size={16} color={Colors.textPrimary} /></TouchableOpacity>
                            <Text style={styles.counterValue}>{sorcierePots.poison}</Text>
                            <TouchableOpacity onPress={() => setSorcierePots({ ...sorcierePots, poison: sorcierePots.poison + 1 })} style={styles.counterBtn}><Ionicons name="add" size={16} color={Colors.textPrimary} /></TouchableOpacity>
                        </View>
                    </View>

                </Card>

                {/* Backup / Restore */}
                <Card>
                    <Text style={styles.sectionTitle}>{t('settings.backup_restore')}</Text>
                    <View style={styles.optionsRow}>
                        <TouchableOpacity style={styles.actionBtn}>
                            <Ionicons name="download" size={18} color={Colors.textPrimary} />
                            <Text style={styles.actionBtnLabel}>{t('settings.export_game')}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.actionBtn}>
                            <Ionicons name="push" size={18} color={Colors.textPrimary} />
                            <Text style={styles.actionBtnLabel}>{t('settings.import_game')}</Text>
                        </TouchableOpacity>
                    </View>
                </Card>

                {/* About */}
                <Card>
                    <Text style={styles.sectionTitle}>{t('settings.about')}</Text>
                    <View style={styles.aboutRow}>
                        <Text style={styles.aboutLabel}>{t('settings.app')}</Text>
                        <Text style={styles.aboutValue}>Loup Garou Leader</Text>
                    </View>
                    <View style={styles.aboutRow}>
                        <Text style={styles.aboutLabel}>{t('settings.version')}</Text>
                        <Text style={styles.aboutValue}>1.0.0</Text>
                    </View>
                    <View style={styles.aboutRow}>
                        <Text style={styles.aboutLabel}>{t('settings.built_with')}</Text>
                        <Text style={styles.aboutValue}>React Native + Expo</Text>
                    </View>
                </Card>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing.xl,
        paddingBottom: Spacing.md,
    },
    headerTitle: {
        fontSize: FontSize.xxl,
        fontWeight: '900',
        color: Colors.textPrimary,
    },
    content: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.xxl,
        gap: Spacing.md,
    },
    sectionTitle: {
        fontSize: FontSize.lg,
        fontWeight: '800',
        color: Colors.textPrimary,
        marginBottom: Spacing.md,
    },
    settingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        paddingVertical: Spacing.sm,
    },
    settingLabel: {
        flex: 1,
        fontSize: FontSize.md,
        color: Colors.textPrimary,
        fontWeight: '600',
        marginBottom: Spacing.sm,
        textAlign: 'left',
    },
    divider: {
        height: 1,
        backgroundColor: Colors.divider,
        marginVertical: Spacing.sm,
    },
    optionsRow: {
        flexDirection: 'row',
        gap: Spacing.sm,
        flexWrap: 'wrap',
    },
    optionBtn: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: Spacing.md,
        borderRadius: BorderRadius.md,
        backgroundColor: Colors.surfaceHighlight,
        borderWidth: 1,
        borderColor: Colors.border,
        gap: Spacing.xs,
        minWidth: 80,
    },
    optionBtnActive: {
        backgroundColor: Colors.primary + '15',
        borderColor: Colors.primary + '40',
    },
    flag: {
        fontSize: 24,
    },
    optionLabel: {
        fontSize: FontSize.xs,
        fontWeight: '600',
        color: Colors.textMuted,
    },
    optionLabelActive: {
        color: Colors.primary,
    },
    chipBtn: {
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.md,
        borderRadius: BorderRadius.full,
        backgroundColor: Colors.surfaceHighlight,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    chipBtnActive: {
        backgroundColor: Colors.primary + '20',
        borderColor: Colors.primary,
    },
    chipText: {
        fontSize: FontSize.sm,
        fontWeight: '600',
        color: Colors.textMuted,
    },
    chipTextActive: {
        color: Colors.primary,
    },
    aboutRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: Spacing.sm,
    },
    aboutLabel: {
        fontSize: FontSize.md,
        color: Colors.textMuted,
    },
    aboutValue: {
        fontSize: FontSize.md,
        fontWeight: '600',
        color: Colors.textPrimary,
    },
    settingSubRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: Spacing.xs,
    },
    settingLabelSmall: {
        fontSize: FontSize.md,
        color: Colors.textMuted,
        fontWeight: '500',
    },
    counterControl: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surfaceHighlight,
        borderRadius: BorderRadius.full,
        paddingHorizontal: Spacing.sm,
        paddingVertical: 2,
        minWidth: 90,
        justifyContent: 'space-between',
    },
    counterBtn: {
        padding: Spacing.xs,
    },
    counterValue: {
        fontSize: FontSize.md,
        fontWeight: '800',
        color: Colors.textPrimary,
        marginHorizontal: Spacing.sm,
    },
    actionBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.sm,
        backgroundColor: Colors.surfaceHighlight,
        paddingVertical: Spacing.md,
        borderRadius: BorderRadius.lg,
    },
    actionBtnLabel: {
        fontSize: FontSize.md,
        fontWeight: '700',
        color: Colors.textPrimary,
    },
});
