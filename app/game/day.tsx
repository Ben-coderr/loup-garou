import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    FlatList
} from 'react-native';
import { useRouter } from 'expo-router';
import { useGameStore } from '../../store/gameStore';
import FactionCounter from '../../components/game/FactionCounter';
import PlayerCard from '../../components/game/PlayerCard';
import { COLORS, SPACING, FONT_SIZE } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';

export default function DayDashboard() {
    const { players, currentRound, setPhase } = useGameStore();
    const router = useRouter();

    const handleStartVote = () => {
        setPhase('VOTE');
        router.replace('/game/victory'); // Simplified: logic for vote manager in Phase 1
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.dayLabel}>Day {currentRound}</Text>
                    <Text style={styles.statusLabel}>Village Discussion</Text>
                </View>
                <TouchableOpacity onPress={() => router.replace('/game/summary')}>
                    <Ionicons name="journal-outline" size={24} color={COLORS.accent} />
                </TouchableOpacity>
            </View>

            <FactionCounter />

            <FlatList
                data={players}
                keyExtractor={(item) => item.id}
                numColumns={2}
                columnWrapperStyle={styles.columnWrapper}
                renderItem={({ item }) => <PlayerCard player={item} />}
                contentContainerStyle={styles.listContent}
            />

            <TouchableOpacity style={styles.voteButton} onPress={handleStartVote}>
                <Text style={styles.voteButtonText}>Start Village Vote</Text>
                <Ionicons name="megaphone" size={20} color={COLORS.text} />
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
        alignItems: 'center',
        padding: SPACING.md,
    },
    dayLabel: {
        color: COLORS.accent,
        fontSize: FONT_SIZE.xxl,
        fontWeight: 'bold',
    },
    statusLabel: {
        color: COLORS.textSecondary,
        fontSize: FONT_SIZE.md,
    },
    columnWrapper: {
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.md,
    },
    listContent: {
        paddingBottom: 100,
    },
    voteButton: {
        position: 'absolute',
        bottom: SPACING.xl,
        left: SPACING.md,
        right: SPACING.md,
        backgroundColor: COLORS.danger,
        flexDirection: 'row',
        padding: SPACING.md,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    voteButtonText: {
        color: COLORS.text,
        fontSize: FONT_SIZE.lg,
        fontWeight: 'bold',
        marginRight: 8,
    },
});
