import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius } from '../../constants/theme';
import { useSettingsStore } from '../../store/settingsStore';
import { Card } from '../../components/ui/Card';

export default function SettingsScreen() {
    const {
        theme, soundEnabled, hapticsEnabled, language, discussionTimerMinutes, tieBreakRule,
        toggleSound, toggleHaptics, setLanguage, setDiscussionTimer, setTieBreakRule,
    } = useSettingsStore();

    const languages = [
        { key: 'en' as const, label: 'English', flag: '🇬🇧' },
        { key: 'fr' as const, label: 'Français', flag: '🇫🇷' },
        { key: 'ar' as const, label: 'العربية', flag: '🇸🇦' },
    ];

    const timerOptions = [3, 5, 7, 10];

    const tieRules: { key: typeof tieBreakRule; label: string }[] = [
        { key: 'revote', label: 'Re-vote' },
        { key: 'no-elimination', label: 'No elimination' },
        { key: 'scapegoat', label: 'Scapegoat dies' },
    ];

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>⚙️ Settings</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {/* Sound & Haptics */}
                <Card>
                    <Text style={styles.sectionTitle}>Experience</Text>
                    <View style={styles.settingRow}>
                        <Ionicons name="volume-high" size={20} color={Colors.primary} />
                        <Text style={styles.settingLabel}>Sound Effects</Text>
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
                        <Text style={styles.settingLabel}>Haptic Feedback</Text>
                        <Switch
                            value={hapticsEnabled}
                            onValueChange={toggleHaptics}
                            trackColor={{ true: Colors.primary, false: Colors.surfaceHighlight }}
                            thumbColor={Colors.textPrimary}
                        />
                    </View>
                </Card>

                {/* Language */}
                <Card>
                    <Text style={styles.sectionTitle}>Language</Text>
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
                    <Text style={styles.sectionTitle}>Game Rules</Text>

                    <Text style={styles.settingLabel}>Discussion Timer</Text>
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

                    <Text style={styles.settingLabel}>Tie Break Rule</Text>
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
                </Card>

                {/* About */}
                <Card>
                    <Text style={styles.sectionTitle}>About</Text>
                    <View style={styles.aboutRow}>
                        <Text style={styles.aboutLabel}>App</Text>
                        <Text style={styles.aboutValue}>Loup Garou Leader</Text>
                    </View>
                    <View style={styles.aboutRow}>
                        <Text style={styles.aboutLabel}>Version</Text>
                        <Text style={styles.aboutValue}>1.0.0</Text>
                    </View>
                    <View style={styles.aboutRow}>
                        <Text style={styles.aboutLabel}>Built with</Text>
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
});
