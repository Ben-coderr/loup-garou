import React, { useMemo } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    ScrollView
} from 'react-native';
import { useRouter } from 'expo-router';
import { useGameStore } from '../../store/gameStore';
import { processNightActions } from '../../utils/gameLogic';
import { COLORS, SPACING, FONT_SIZE } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';

export default function NightSummaryScreen() {
    const { players, history, updatePlayerStatus, setPhase } = useGameStore();
    const router = useRouter();

    const results = useMemo(() => processNightActions(history, players), [history, players]);

    const handleStartDay = () => {
        // Apply eliminations
        results.eliminatedIds.forEach(id => {
            updatePlayerStatus(id, { isAlive: false });
        });

        setPhase('DAY');
        router.replace('/game/day');
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Night Summary</Text>
                <Text style={styles.subtitle}>Read aloud to the village</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Public Narration</Text>
                    <View style={styles.card}>
                        {results.publicLines.map((line, i) => (
                            <Text key={i} style={styles.narrationLine}>"{line}"</Text>
                        ))}
                    </View>
                </View>

                {results.privateLines.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Private Leader Notes</Text>
                        <View style={[styles.card, styles.privateCard]}>
                            {results.privateLines.map((line, i) => (
                                <View key={i} style={styles.privateRow}>
                                    <Ionicons name="eye-off" size={16} color={COLORS.textSecondary} />
                                    <Text style={styles.privateLine}>{line}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                )}
            </ScrollView>

            <TouchableOpacity style={styles.actionButton} onPress={handleStartDay}>
                <Text style={styles.actionText}>Wake Village & Go to Dashboard</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        padding: SPACING.md,
    },
    title: {
        color: COLORS.text,
        fontSize: FONT_SIZE.xxl,
        fontWeight: 'bold',
    },
    subtitle: {
        color: COLORS.textSecondary,
        fontSize: FONT_SIZE.md,
    },
    content: {
        padding: SPACING.md,
    },
    section: {
        marginBottom: SPACING.xl,
    },
    sectionTitle: {
        color: COLORS.accent,
        fontSize: FONT_SIZE.md,
        fontWeight: 'bold',
        marginBottom: SPACING.sm,
        textTransform: 'uppercase',
    },
    card: {
        backgroundColor: COLORS.surface,
        padding: SPACING.md,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: COLORS.secondary + '40',
    },
    narrationLine: {
        color: COLORS.text,
        fontSize: FONT_SIZE.lg,
        lineHeight: 28,
        marginBottom: SPACING.sm,
        fontStyle: 'italic',
    },
    privateCard: {
        borderColor: COLORS.danger + '40',
    },
    privateRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: SPACING.xs,
    },
    privateLine: {
        color: COLORS.textSecondary,
        fontSize: FONT_SIZE.md,
        marginLeft: 8,
    },
    actionButton: {
        position: 'absolute',
        bottom: SPACING.xl,
        left: SPACING.md,
        right: SPACING.md,
        backgroundColor: COLORS.primary,
        padding: SPACING.md,
        borderRadius: 12,
        alignItems: 'center',
    },
    actionText: {
        color: COLORS.text,
        fontSize: FONT_SIZE.lg,
        fontWeight: 'bold',
    },
});
