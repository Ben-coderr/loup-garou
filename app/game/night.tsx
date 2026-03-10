import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    FlatList,
    StyleSheet,
    SafeAreaView,
    ScrollView
} from 'react-native';
import { useRouter } from 'expo-router';
import { useGameStore } from '../../store/gameStore';
import { useNightQueue } from '../../hooks/useNightQueue';
import { ROLES } from '../../constants/roles';
import { COLORS, SPACING, FONT_SIZE } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';

export default function NightScreen() {
    const { players, currentRound, setPhase } = useGameStore();
    const queue = useNightQueue();
    const [currentIndex, setCurrentIndex] = useState(0);
    const router = useRouter();

    const currentRoleId = queue[currentIndex];
    const currentRole = ROLES[currentRoleId];

    const handleNext = () => {
        if (currentIndex < queue.length - 1) {
            setCurrentIndex(currentIndex + 1);
        } else {
            // End of night, go to summary
            setPhase('SUMMARY');
            router.replace('/game/summary');
        }
    };

    if (!currentRole) return null;

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.roundLabel}>Night {currentRound}</Text>
                <Text style={styles.queueStatus}>{currentIndex + 1} / {queue.length}</Text>
            </View>

            <ScrollView contentContainerStyle={styles.centerContent}>
                <View style={styles.roleHeader}>
                    <Text style={styles.wakeLabel}>Wake up...</Text>
                    <Text style={styles.roleTitle}>{currentRole.name}</Text>
                    <Text style={styles.roleDesc}>{currentRole.description}</Text>
                </View>

                <View style={styles.actionArea}>
                    {/* Action panels will go here based on currentRoleId */}
                    <Text style={styles.instruction}>Record their night action</Text>

                    <FlatList
                        data={players.filter(p => p.isAlive)}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => (
                            <TouchableOpacity style={styles.playerCard}>
                                <Text style={styles.playerName}>{item.name}</Text>
                                <Ionicons name="radio-button-off" size={24} color={COLORS.secondary} />
                            </TouchableOpacity>
                        )}
                        scrollEnabled={false}
                    />
                </View>
            </ScrollView>

            <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
                <Text style={styles.nextButtonText}>
                    {currentIndex < queue.length - 1 ? 'Next Role' : 'Generate Summary'}
                </Text>
                <Ionicons name="arrow-forward" size={20} color={COLORS.text} />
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
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: SPACING.md,
    },
    roundLabel: {
        color: COLORS.accent,
        fontSize: FONT_SIZE.lg,
        fontWeight: 'bold',
    },
    queueStatus: {
        color: COLORS.textSecondary,
        fontSize: FONT_SIZE.md,
    },
    centerContent: {
        padding: SPACING.md,
        alignItems: 'center',
    },
    roleHeader: {
        alignItems: 'center',
        marginBottom: SPACING.xl,
    },
    wakeLabel: {
        color: COLORS.textSecondary,
        fontSize: FONT_SIZE.md,
        textTransform: 'uppercase',
    },
    roleTitle: {
        color: COLORS.text,
        fontSize: FONT_SIZE.xxl,
        fontWeight: '900',
        marginVertical: SPACING.xs,
    },
    roleDesc: {
        color: COLORS.textSecondary,
        textAlign: 'center',
        fontSize: FONT_SIZE.sm,
        paddingHorizontal: SPACING.xl,
    },
    actionArea: {
        width: '100%',
    },
    instruction: {
        color: COLORS.text,
        fontSize: FONT_SIZE.md,
        marginBottom: SPACING.md,
        textAlign: 'center',
    },
    playerCard: {
        backgroundColor: COLORS.surface,
        padding: SPACING.md,
        borderRadius: 12,
        marginBottom: SPACING.sm,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    playerName: {
        color: COLORS.text,
        fontSize: FONT_SIZE.md,
        fontWeight: '500',
    },
    nextButton: {
        position: 'absolute',
        bottom: SPACING.xl,
        alignSelf: 'center',
        backgroundColor: COLORS.primary,
        flexDirection: 'row',
        paddingVertical: SPACING.md,
        paddingHorizontal: SPACING.xl,
        borderRadius: 30,
        alignItems: 'center',
    },
    nextButtonText: {
        color: COLORS.text,
        fontSize: FONT_SIZE.md,
        fontWeight: 'bold',
        marginRight: 8,
    },
});
