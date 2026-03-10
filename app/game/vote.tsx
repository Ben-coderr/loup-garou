import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    FlatList,
    Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { useGameStore } from '../../store/gameStore';
import { checkVictory } from '../../utils/gameLogic';
import { COLORS, SPACING, FONT_SIZE } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';

export default function VoteScreen() {
    const { players, updatePlayerStatus, setPhase, nextRound, winner, resetGame } = useGameStore();
    const router = useRouter();

    const handleEliminate = (id: string, name: string) => {
        Alert.alert(
            'Confirm Elimination',
            `Are you sure ${name} was voted out?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Eliminate',
                    style: 'destructive',
                    onPress: () => {
                        updatePlayerStatus(id, { isAlive: false });

                        // Check for victory immediately
                        const gameWinner = checkVictory(useGameStore.getState().players);
                        if (gameWinner) {
                            // Victory logic
                            router.replace('/game/victory');
                        } else {
                            // Next night
                            nextRound();
                            setPhase('NIGHT');
                            router.replace('/game/night');
                        }
                    }
                }
            ]
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Village Vote</Text>
                <Text style={styles.subtitle}>Select the player to be eliminated</Text>
            </View>

            <FlatList
                data={players.filter(p => p.isAlive)}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={styles.playerCard}
                        onPress={() => handleEliminate(item.id, item.name)}
                    >
                        <Text style={styles.playerName}>{item.name}</Text>
                        <Ionicons name="skull" size={24} color={COLORS.danger} />
                    </TouchableOpacity>
                )}
                contentContainerStyle={styles.listContent}
            />

            <TouchableOpacity
                style={styles.skipButton}
                onPress={() => {
                    nextRound();
                    setPhase('NIGHT');
                    router.replace('/game/night');
                }}
            >
                <Text style={styles.skipText}>No one was eliminated</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
        padding: SPACING.md,
    },
    header: {
        marginBottom: SPACING.xl,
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
    playerCard: {
        backgroundColor: COLORS.surface,
        padding: SPACING.md,
        borderRadius: 12,
        marginBottom: SPACING.sm,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.danger + '40',
    },
    playerName: {
        color: COLORS.text,
        fontSize: FONT_SIZE.lg,
        fontWeight: '600',
    },
    listContent: {
        paddingBottom: 100,
    },
    skipButton: {
        position: 'absolute',
        bottom: SPACING.xl,
        alignSelf: 'center',
        padding: SPACING.md,
    },
    skipText: {
        color: COLORS.textSecondary,
        fontSize: FONT_SIZE.md,
        textDecorationLine: 'underline',
    },
});
