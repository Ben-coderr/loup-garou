import { ThemedText as Text } from '../../components/ui/ThemedText';
import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Switch, Animated, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useSettingsStore } from '../../store/settingsStore';
import { Card } from '../../components/ui/Card';
import { useTranslation } from '../../hooks/useTranslation';
import { triggerLightHaptic, triggerMediumHaptic } from '../../utils/audio';

export default function SettingsScreen() {
    const { t, isRTL } = useTranslation();
    const {
        theme, soundEnabled, hapticsEnabled, language, discussionTimerMinutes, customTimers, tieBreakRule,
        defaultGameMode, wakeOrder, sorcierePots,
        setTheme, toggleSound, toggleHaptics, setLanguage, setDiscussionTimer, setCustomTimers, setTieBreakRule,
        setDefaultGameMode, setWakeOrder, setSorcierePots
    } = useSettingsStore();

    const [customTimerInput, setCustomTimerInput] = useState('');

    // Screen entry animation
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;

    // Ambient floating orb
    const orbAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
            Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
        ]).start();

        Animated.loop(
            Animated.sequence([
                Animated.timing(orbAnim, { toValue: 1, duration: 8000, useNativeDriver: true }),
                Animated.timing(orbAnim, { toValue: 0, duration: 8000, useNativeDriver: true }),
            ])
        ).start();
    }, []);

    const languages = [
        { key: 'en' as const, label: 'English', code: 'EN' },
        { key: 'fr' as const, label: 'Français', code: 'FR' },
        { key: 'ar' as const, label: 'العربية', code: 'AR' },
    ];

    const timerOptions = [3, 5, 7, 10];

    const tieRules: { key: typeof tieBreakRule; label: string }[] = [
        { key: 'revote', label: t('settings.revote') },
        { key: 'no-elimination', label: t('settings.no_elimination') },
        { key: 'scapegoat', label: t('settings.scapegoat') },
    ];

    const orb1TranslateY = orbAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -30] });
    const orb1Scale = orbAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.15] });

    return (
        <View style={styles.container}>
            {/* Ambient Background Orb */}
            <Animated.View style={[styles.ambientOrb, { transform: [{ translateY: orb1TranslateY }, { scale: orb1Scale }] }]} />

            <SafeAreaView style={{ flex: 1 }}>
                <Animated.View style={{ flex: 1, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
                    
                    <View style={[styles.header, isRTL && { alignItems: 'flex-end' }]}>
                        <View style={[styles.headerTopDrop, isRTL && { flexDirection: 'row-reverse' }]}>
                            <Text style={styles.titlePrefix}>PREFERENCES</Text>
                            <Ionicons name="settings" size={18} color={Colors.primary} />
                        </View>
                        <Text style={[styles.headerTitle, isRTL && { textAlign: 'right' }]}>{t('settings.title')}</Text>
                        <Text style={[styles.headerSubtitle, isRTL && { textAlign: 'right' }]}>Configurez votre expérience de jeu</Text>
                    </View>

                    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                        
                        {/* Experience block */}
                        <View style={styles.sectionBlock}>
                            <View style={[styles.sectionHeaderRow, isRTL && { flexDirection: 'row-reverse' }]}>
                                <Ionicons name="color-palette" size={20} color={Colors.primary} />
                                <Text style={styles.sectionTitle}>{t('settings.experience')}</Text>
                            </View>
                            <Card style={styles.cardGroup}>
                                <View style={[styles.settingRow, isRTL && { flexDirection: 'row-reverse' }]}>
                                    <View style={styles.settingIconWrap}>
                                        <Ionicons name="volume-high" size={20} color={Colors.textSecondary} />
                                    </View>
                                    <View style={styles.settingTextCol}>
                                        <Text style={styles.settingLabel}>{t('settings.sound_effects')}</Text>
                                    </View>
                                    <Switch
                                        value={soundEnabled}
                                        onValueChange={() => {
                                            triggerMediumHaptic();
                                            toggleSound();
                                        }}
                                        trackColor={{ true: Colors.primary, false: Colors.surfaceHighlight }}
                                        thumbColor={Colors.textPrimary}
                                    />
                                </View>
                                <View style={styles.divider} />
                                <View style={[styles.settingRow, isRTL && { flexDirection: 'row-reverse' }]}>
                                    <View style={styles.settingIconWrap}>
                                        <Ionicons name="phone-portrait" size={20} color={Colors.textSecondary} />
                                    </View>
                                    <View style={styles.settingTextCol}>
                                        <Text style={styles.settingLabel}>{t('settings.haptic_feedback')}</Text>
                                    </View>
                                    <Switch
                                        value={hapticsEnabled}
                                        onValueChange={() => {
                                            // Optimistically fire before toggle in case they are turning it off
                                            if (hapticsEnabled) triggerMediumHaptic(); 
                                            toggleHaptics();
                                        }}
                                        trackColor={{ true: Colors.primary, false: Colors.surfaceHighlight }}
                                        thumbColor={Colors.textPrimary}
                                    />
                                </View>
                                <View style={styles.divider} />
                                <View style={styles.settingColumn}>
                                    <Text style={styles.settingLabelColumn}>{t('settings.theme')}</Text>
                                    <View style={styles.optionsGrid}>
                                        <TouchableOpacity style={[styles.gridBtn, theme === 'dark' && styles.gridBtnActive]} onPress={() => { triggerLightHaptic(); setTheme('dark'); }} activeOpacity={0.7}>
                                            <Ionicons name="moon" size={16} color={theme === 'dark' ? Colors.primary : Colors.textMuted} />
                                            <Text style={[styles.gridLabel, theme === 'dark' && styles.gridLabelActive]}>{t('settings.theme_dark')}</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity style={[styles.gridBtn, theme === 'light' && styles.gridBtnActive]} onPress={() => { triggerLightHaptic(); setTheme('light'); }} activeOpacity={0.7}>
                                            <Ionicons name="sunny" size={16} color={theme === 'light' ? Colors.primary : Colors.textMuted} />
                                            <Text style={[styles.gridLabel, theme === 'light' && styles.gridLabelActive]}>{t('settings.theme_light')}</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity style={[styles.gridBtn, theme === 'high-contrast' && styles.gridBtnActive]} onPress={() => { triggerLightHaptic(); setTheme('high-contrast'); }} activeOpacity={0.7}>
                                            <Ionicons name="contrast" size={16} color={theme === 'high-contrast' ? Colors.primary : Colors.textMuted} />
                                            <Text style={[styles.gridLabel, theme === 'high-contrast' && styles.gridLabelActive]}>{t('settings.theme_high_contrast')}</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </Card>
                        </View>

                        {/* Language */}
                        <View style={styles.sectionBlock}>
                            <View style={[styles.sectionHeaderRow, isRTL && { flexDirection: 'row-reverse' }]}>
                                <Ionicons name="language" size={20} color={Colors.primary} />
                                <Text style={styles.sectionTitle}>{t('settings.language')}</Text>
                            </View>
                            <Card style={styles.cardGroup}>
                                <View style={styles.optionsGrid}>
                                    {languages.map(l => (
                                        <TouchableOpacity
                                            key={l.key}
                                            style={[styles.gridBtn, language === l.key && styles.gridBtnActive]}
                                            onPress={() => { triggerLightHaptic(); setLanguage(l.key); }}
                                            activeOpacity={0.7}
                                        >
                                            <View style={[styles.langBadge, language === l.key && { backgroundColor: Colors.primary + '20' }]}>
                                                <Text style={[styles.langCode, language === l.key && { color: Colors.primary }]}>{l.code}</Text>
                                            </View>
                                            <Text style={[styles.gridLabel, language === l.key && styles.gridLabelActive]}>{l.label}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </Card>
                        </View>

                        {/* Game Rules */}
                        <View style={styles.sectionBlock}>
                            <View style={[styles.sectionHeaderRow, isRTL && { flexDirection: 'row-reverse' }]}>
                                <Ionicons name="shield" size={20} color={Colors.primary} />
                                <Text style={styles.sectionTitle}>{t('settings.game_rules')}</Text>
                            </View>
                            <Card style={styles.cardGroup}>
                                <View style={styles.settingColumn}>
                                    <Text style={styles.settingLabelColumn}>{t('settings.discussion_timer')}</Text>
                                    <View style={styles.chipsRow}>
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

                                        {/* Custom Timers */}
                                        {customTimers?.map((mins, index) => (
                                            <TouchableOpacity
                                                key={`custom-${mins}-${index}`}
                                                style={[styles.chipBtn, discussionTimerMinutes === mins && styles.chipBtnActive, { paddingRight: 8 }]}
                                                onPress={() => setDiscussionTimer(mins)}
                                                activeOpacity={0.7}
                                            >
                                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                                    <Text style={[styles.chipText, discussionTimerMinutes === mins && styles.chipTextActive]}>
                                                        {mins} min
                                                    </Text>
                                                    <TouchableOpacity
                                                        onPress={(e) => {
                                                            e.stopPropagation();
                                                            const newTimers = customTimers.filter((_, i) => i !== index);
                                                            setCustomTimers(newTimers);
                                                            if (discussionTimerMinutes === mins) {
                                                                setDiscussionTimer(timerOptions[0]);
                                                            }
                                                        }}
                                                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                                    >
                                                        <Ionicons name="close-circle" size={16} color={Colors.textMuted} />
                                                    </TouchableOpacity>
                                                </View>
                                            </TouchableOpacity>
                                        ))}
                                    </View>

                                    {/* Add Custom Timer Input */}
                                    <View style={[styles.customTimerRow, isRTL && { flexDirection: 'row-reverse' }]}>
                                        <TextInput
                                            style={styles.customTimerInput}
                                            placeholder="Nouveau temps (min)"
                                            placeholderTextColor={Colors.textMuted}
                                            keyboardType="number-pad"
                                            value={customTimerInput}
                                            onChangeText={setCustomTimerInput}
                                            maxLength={3}
                                            selectionColor={Colors.primary}
                                        />
                                        <TouchableOpacity 
                                            style={[styles.customTimerBtn, !customTimerInput && { opacity: 0.5 }]} 
                                            disabled={!customTimerInput}
                                            onPress={() => {
                                                const val = parseInt(customTimerInput.trim(), 10);
                                                if (!isNaN(val) && val > 0) {
                                                    const current = customTimers || [];
                                                    if (!current.includes(val) && !timerOptions.includes(val)) {
                                                        setCustomTimers([...current, val]);
                                                    }
                                                    setDiscussionTimer(val);
                                                    setCustomTimerInput('');
                                                }
                                            }}
                                        >
                                            <Ionicons name="add" size={20} color={Colors.surface} />
                                        </TouchableOpacity>
                                    </View>
                                </View>

                                <View style={styles.divider} />

                                <View style={styles.settingColumn}>
                                    <Text style={styles.settingLabelColumn}>{t('settings.tie_break_rule')}</Text>
                                    <View style={styles.optionsGridVertical}>
                                        {tieRules.map(r => (
                                            <TouchableOpacity
                                                key={r.key}
                                                style={[styles.listBtn, tieBreakRule === r.key && styles.listBtnActive, isRTL && { flexDirection: 'row-reverse' }]}
                                                onPress={() => setTieBreakRule(r.key)}
                                                activeOpacity={0.7}
                                            >
                                                <Ionicons name={tieBreakRule === r.key ? "radio-button-on" : "radio-button-off"} size={20} color={tieBreakRule === r.key ? Colors.primary : Colors.textMuted} />
                                                <Text style={[styles.listBtnText, tieBreakRule === r.key && styles.listBtnTextActive]}>
                                                    {r.label}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                </View>

                                <View style={styles.divider} />

                                <View style={styles.settingColumn}>
                                    <Text style={styles.settingLabelColumn}>{t('settings.default_mode')}</Text>
                                    <View style={styles.optionsGrid}>
                                        <TouchableOpacity style={[styles.gridBtn, defaultGameMode === 'physical' && styles.gridBtnActive]} onPress={() => setDefaultGameMode('physical')}>
                                            <Ionicons name="people" size={18} color={defaultGameMode === 'physical' ? Colors.primary : Colors.textMuted} />
                                            <Text style={[styles.gridLabel, defaultGameMode === 'physical' && styles.gridLabelActive]}>{t('settings.mode_physical')}</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity style={[styles.gridBtn, defaultGameMode === 'digital' && styles.gridBtnActive]} onPress={() => setDefaultGameMode('digital')}>
                                            <Ionicons name="phone-portrait" size={18} color={defaultGameMode === 'digital' ? Colors.primary : Colors.textMuted} />
                                            <Text style={[styles.gridLabel, defaultGameMode === 'digital' && styles.gridLabelActive]}>{t('settings.mode_digital')}</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>

                                <View style={styles.divider} />

                                <View style={styles.settingColumn}>
                                    <Text style={styles.settingLabelColumn}>{t('settings.wake_order')}</Text>
                                    <View style={styles.optionsGrid}>
                                        <TouchableOpacity style={[styles.gridBtn, wakeOrder === 'standard' && styles.gridBtnActive]} onPress={() => setWakeOrder('standard')}>
                                            <Ionicons name="list" size={18} color={wakeOrder === 'standard' ? Colors.primary : Colors.textMuted} />
                                            <Text style={[styles.gridLabel, wakeOrder === 'standard' && styles.gridLabelActive]}>{t('settings.wake_standard')}</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity style={[styles.gridBtn, wakeOrder === 'custom' && styles.gridBtnActive]} onPress={() => setWakeOrder('custom')}>
                                            <Ionicons name="options" size={18} color={wakeOrder === 'custom' ? Colors.primary : Colors.textMuted} />
                                            <Text style={[styles.gridLabel, wakeOrder === 'custom' && styles.gridLabelActive]}>{t('settings.wake_custom')}</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>

                                <View style={styles.divider} />
                                
                                <View style={styles.settingColumn}>
                                    <Text style={styles.settingLabelColumn}>{t('settings.sorciere_defaults')}</Text>
                                    <View style={[styles.potionControlRow, isRTL && { flexDirection: 'row-reverse' }]}>
                                        <View style={styles.potionCol}>
                                            <View style={[styles.potionIconWrap, { backgroundColor: Colors.success + '15' }]}>
                                                <Ionicons name="heart" size={16} color={Colors.success} />
                                            </View>
                                            <Text style={styles.potionLabel}>{t('settings.heal_potions')}</Text>
                                            <View style={styles.counterControl}>
                                                <TouchableOpacity onPress={() => { triggerLightHaptic(); setSorcierePots({ ...sorcierePots, heal: Math.max(0, sorcierePots.heal - 1) }) }} style={styles.counterBtn}>
                                                    <Ionicons name="remove" size={16} color={Colors.textPrimary} />
                                                </TouchableOpacity>
                                                <Text style={styles.counterValue}>{sorcierePots.heal}</Text>
                                                <TouchableOpacity onPress={() => { triggerLightHaptic(); setSorcierePots({ ...sorcierePots, heal: sorcierePots.heal + 1 }) }} style={styles.counterBtn}>
                                                    <Ionicons name="add" size={16} color={Colors.textPrimary} />
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                        
                                        <View style={styles.potionCol}>
                                            <View style={[styles.potionIconWrap, { backgroundColor: Colors.werewolf + '15' }]}>
                                                <Ionicons name="skull" size={16} color={Colors.werewolf} />
                                            </View>
                                            <Text style={styles.potionLabel}>{t('settings.poison_potions')}</Text>
                                            <View style={styles.counterControl}>
                                                <TouchableOpacity onPress={() => { triggerLightHaptic(); setSorcierePots({ ...sorcierePots, poison: Math.max(0, sorcierePots.poison - 1) }) }} style={styles.counterBtn}>
                                                    <Ionicons name="remove" size={16} color={Colors.textPrimary} />
                                                </TouchableOpacity>
                                                <Text style={styles.counterValue}>{sorcierePots.poison}</Text>
                                                <TouchableOpacity onPress={() => { triggerLightHaptic(); setSorcierePots({ ...sorcierePots, poison: sorcierePots.poison + 1 }) }} style={styles.counterBtn}>
                                                    <Ionicons name="add" size={16} color={Colors.textPrimary} />
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    </View>
                                </View>
                            </Card>
                        </View>

                        {/* Backup / Restore */}
                        <View style={styles.sectionBlock}>
                            <View style={[styles.sectionHeaderRow, isRTL && { flexDirection: 'row-reverse' }]}>
                                <Ionicons name="cloud" size={20} color={Colors.primary} />
                                <Text style={styles.sectionTitle}>{t('settings.backup_restore')}</Text>
                            </View>
                            <Card style={styles.cardGroup}>
                                <View style={styles.actionGrid}>
                                    <TouchableOpacity style={styles.actionBtn}>
                                        <View style={styles.actionIconContainer}>
                                            <Ionicons name="download-outline" size={24} color={Colors.primary} />
                                        </View>
                                        <Text style={styles.actionBtnLabel}>{t('settings.export_game')}</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={styles.actionBtn}>
                                        <View style={styles.actionIconContainer}>
                                            <Ionicons name="cloud-upload-outline" size={24} color={Colors.primary} />
                                        </View>
                                        <Text style={styles.actionBtnLabel}>{t('settings.import_game')}</Text>
                                    </TouchableOpacity>
                                </View>
                            </Card>
                        </View>

                        {/* About */}
                        <View style={styles.sectionBlock}>
                            <View style={[styles.sectionHeaderRow, isRTL && { flexDirection: 'row-reverse' }]}>
                                <Ionicons name="information-circle" size={20} color={Colors.primary} />
                                <Text style={styles.sectionTitle}>{t('settings.about')}</Text>
                            </View>
                            <Card style={styles.cardGroup}>
                                <View style={[styles.aboutRow, isRTL && { flexDirection: 'row-reverse' }]}>
                                    <Text style={styles.aboutLabel}>{t('settings.app')}</Text>
                                    <Text style={styles.aboutValue}>Loup Garou Leader</Text>
                                </View>
                                <View style={styles.divider} />
                                <View style={[styles.aboutRow, isRTL && { flexDirection: 'row-reverse' }]}>
                                    <Text style={styles.aboutLabel}>{t('settings.version')}</Text>
                                    <Text style={styles.aboutValue}>3.0.0 Pro</Text>
                                </View>
                                <View style={styles.divider} />
                                <View style={[styles.aboutRow, isRTL && { flexDirection: 'row-reverse' }]}>
                                    <Text style={styles.aboutLabel}>{t('settings.built_by') || 'Built by'}</Text>
                                    <Text style={styles.aboutValue}>@ben.coderr</Text>
                                </View>
                            </Card>
                        </View>
                    </ScrollView>
                </Animated.View>
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    /* Ambient Background Orb */
    ambientOrb: {
        position: 'absolute',
        width: 400,
        height: 400,
        borderRadius: 200,
        backgroundColor: Colors.secondary,
        opacity: 0.05,
        top: -150,
        right: -100,
        shadowColor: Colors.secondary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 1,
        shadowRadius: 80,
    },

    header: {
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.xl,
        paddingBottom: Spacing.lg,
    },
    headerTopDrop: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        marginBottom: 4,
    },
    titlePrefix: {
        fontSize: FontSize.sm,
        fontWeight: '900',
        color: Colors.primary,
        letterSpacing: 4,
    },
    headerTitle: {
        fontSize: 48,
        fontWeight: '900',
        color: Colors.textPrimary,
        letterSpacing: -1,
        marginBottom: Spacing.xs,
    },
    headerSubtitle: {
        fontSize: FontSize.md,
        color: Colors.textSecondary,
        fontWeight: '500',
    },

    content: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: 120, // tab bar padding
        gap: Spacing.xl,
    },
    
    sectionBlock: {
        gap: Spacing.sm,
    },
    sectionHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        paddingHorizontal: Spacing.xs,
        marginBottom: Spacing.xs,
    },
    sectionTitle: {
        fontSize: FontSize.lg,
        fontWeight: '800',
        color: Colors.textPrimary,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    cardGroup: {
        padding: Spacing.md,
        borderRadius: 24,
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
        ...Shadow.sm,
    },

    settingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.sm,
    },
    settingIconWrap: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: Colors.surfaceHighlight,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.md,
    },
    settingTextCol: {
        flex: 1,
    },
    settingLabel: {
        fontSize: FontSize.md,
        color: Colors.textPrimary,
        fontWeight: '700',
    },

    settingColumn: {
        paddingVertical: Spacing.xs,
        gap: Spacing.md,
    },
    settingLabelColumn: {
        fontSize: FontSize.sm,
        fontWeight: '800',
        color: Colors.textSecondary,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },

    divider: {
        height: 1,
        backgroundColor: Colors.border,
        marginVertical: Spacing.sm,
    },

    optionsGrid: {
        flexDirection: 'row',
        gap: Spacing.sm,
        flexWrap: 'wrap',
    },
    optionsGridVertical: {
        gap: Spacing.sm,
    },
    gridBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.sm,
        borderRadius: 16,
        backgroundColor: Colors.surfaceElevated,
        borderWidth: 1,
        borderColor: Colors.border,
        gap: Spacing.sm,
        minWidth: 90,
    },
    gridBtnActive: {
        backgroundColor: Colors.primary + '15',
        borderColor: Colors.primary + '40',
    },
    gridLabel: {
        fontSize: FontSize.sm,
        fontWeight: '700',
        color: Colors.textSecondary,
    },
    gridLabelActive: {
        color: Colors.primary,
    },

    listBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.md,
        borderRadius: 16,
        backgroundColor: Colors.surfaceElevated,
        borderWidth: 1,
        borderColor: Colors.border,
        gap: Spacing.md,
    },
    listBtnActive: {
        backgroundColor: Colors.primary + '15',
        borderColor: Colors.primary + '40',
    },
    listBtnText: {
        flex: 1,
        fontSize: FontSize.md,
        fontWeight: '600',
        color: Colors.textSecondary,
    },
    listBtnTextActive: {
        color: Colors.primary,
        fontWeight: '700',
    },

    langBadge: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        backgroundColor: Colors.surfaceHighlight,
    },
    langCode: {
        fontSize: 10,
        fontWeight: '900',
        color: Colors.textMuted,
    },

    chipsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.sm,
    },
    chipBtn: {
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 999,
        backgroundColor: Colors.surfaceElevated,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    chipBtnActive: {
        backgroundColor: Colors.primary + '15',
        borderColor: Colors.primary,
    },
    chipText: {
        fontSize: FontSize.sm,
        fontWeight: '700',
        color: Colors.textSecondary,
    },
    chipTextActive: {
        color: Colors.primary,
    },

    customTimerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: Spacing.sm,
        gap: Spacing.sm,
    },
    customTimerInput: {
        flex: 1,
        height: 44,
        backgroundColor: Colors.surfaceElevated,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: BorderRadius.md,
        paddingHorizontal: Spacing.md,
        color: Colors.textPrimary,
        fontSize: FontSize.md,
    },
    customTimerBtn: {
        width: 44,
        height: 44,
        backgroundColor: Colors.primary,
        borderRadius: BorderRadius.md,
        alignItems: 'center',
        justifyContent: 'center',
    },

    potionControlRow: {
        flexDirection: 'row',
        gap: Spacing.sm,
    },
    potionCol: {
        flex: 1,
        backgroundColor: Colors.surfaceElevated,
        borderRadius: 16,
        padding: Spacing.md,
        alignItems: 'center',
        gap: Spacing.sm,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    potionIconWrap: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
    },
    potionLabel: {
        fontSize: FontSize.xs,
        fontWeight: '700',
        color: Colors.textSecondary,
        textTransform: 'uppercase',
    },
    counterControl: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderRadius: 12,
        paddingHorizontal: Spacing.xs,
        paddingVertical: 2,
        marginTop: Spacing.xs,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    counterBtn: {
        padding: Spacing.sm,
    },
    counterValue: {
        fontSize: FontSize.lg,
        fontWeight: '900',
        color: Colors.textPrimary,
        minWidth: 24,
        textAlign: 'center',
    },

    actionGrid: {
        flexDirection: 'row',
        gap: Spacing.sm,
    },
    actionBtn: {
        flex: 1,
        backgroundColor: Colors.surfaceElevated,
        borderRadius: 16,
        padding: Spacing.md,
        alignItems: 'center',
        gap: Spacing.sm,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    actionIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: Colors.primary + '15',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
    },
    actionBtnLabel: {
        fontSize: FontSize.sm,
        fontWeight: '700',
        color: Colors.textPrimary,
        textAlign: 'center',
    },

    aboutRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: Spacing.xs,
    },
    aboutLabel: {
        fontSize: FontSize.md,
        fontWeight: '600',
        color: Colors.textMuted,
    },
    aboutValue: {
        fontSize: FontSize.md,
        fontWeight: '800',
        color: Colors.textPrimary,
    },
});
