import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView
} from 'react-native';
import { useRouter } from 'expo-router';
import { useGameStore } from '../../store/gameStore';
import { checkVictory } from '../../utils/gameLogic';
import { saveGameSession } from '../../db/database';
import { COLORS, SPACING, FONT_SIZE } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';

export default function VictoryScreen() {
    const { id, players, currentRound, resetGame } = useGameStore();
    const router = useRouter();

    const winner = checkVictory(players);

    useEffect(() => {
        if (winner) {
            saveGameSession(id, players, currentRound, winner);
        }
    }, [winner, id, players, currentRound]);

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <Ionicons
                    name={winner === 'VILLAGE' ? 'home' : 'skull'}
                    size={120}
                    color={winner === 'VILLAGE' ? COLORS.secondary : COLORS.danger}
                />
                <Text style={styles.victoryTitle}>
                    {winner === 'VILLAGE' ? 'Village Victorious!' : 'Werewolves Win!'}
                </Text>
                <Text style={styles.victorySubtitle}>
                    {winner === 'VILLAGE'
                        ? 'All werewolves have been eliminated.'
                        : 'The werewolves have outnumbered the villagers.'}
                </Text>

                <TouchableOpacity
                    style={styles.homeButton}
                    onPress={() => {
                        resetGame();
                        router.replace('/(tabs)');
                    }}
                >
                    <Text style={styles.homeButtonText}>Return to Menu</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        alignItems: 'center',
        padding: SPACING.xl,
    },
    victoryTitle: {
        color: '#FFF',
        fontSize: FONT_SIZE.xxl,
        fontWeight: '900',
        marginTop: SPACING.lg,
        textAlign: 'center',
    },
    victorySubtitle: {
        color: COLORS.textSecondary,
        fontSize: FONT_SIZE.md,
        textAlign: 'center',
        marginTop: SPACING.sm,
        marginBottom: SPACING.xl,
    },
    homeButton: {
        backgroundColor: COLORS.primary,
        paddingVertical: SPACING.md,
        paddingHorizontal: SPACING.xl,
        borderRadius: 30,
    },
    homeButtonText: {
        color: '#FFF',
        fontSize: FONT_SIZE.lg,
        fontWeight: 'bold',
    },
});
