import React, { useState } from 'react';
import { View, Text, TextInput, FlatList, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useGameStore } from '../../store/gameStore';
import { Button } from '../../components/ui/Button';
import { PlayerCard } from '../../components/game/PlayerCard';

export default function SetupScreen() {
    const router = useRouter();
    const { players, addPlayer, removePlayer, resetGame } = useGameStore();
    const [nameInput, setNameInput] = useState('');

    // Reset game when entering setup
    React.useEffect(() => {
        resetGame();
    }, []);

    const handleAddPlayer = () => {
        const name = nameInput.trim();
        if (name && players.length < 40) {
            addPlayer(name);
            setNameInput('');
        }
    };

    const canProceed = players.length >= 4;

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
                </TouchableOpacity>
                <View>
                    <Text style={styles.headerTitle}>Player Roster</Text>
                    <Text style={styles.headerSubtitle}>{players.length} player{players.length !== 1 ? 's' : ''} added</Text>
                </View>
                <View style={styles.countBadge}>
                    <Text style={styles.countText}>{players.length}/40</Text>
                </View>
            </View>

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
                {/* Input */}
                <View style={styles.inputRow}>
                    <View style={styles.inputContainer}>
                        <Ionicons name="person-add" size={20} color={Colors.textMuted} />
                        <TextInput
                            style={styles.input}
                            placeholder="Enter player name..."
                            placeholderTextColor={Colors.textMuted}
                            value={nameInput}
                            onChangeText={setNameInput}
                            onSubmitEditing={handleAddPlayer}
                            returnKeyType="done"
                            autoCapitalize="words"
                            maxLength={20}
                        />
                    </View>
                    <TouchableOpacity
                        style={[styles.addBtn, !nameInput.trim() && styles.addBtnDisabled]}
                        onPress={handleAddPlayer}
                        disabled={!nameInput.trim()}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="add" size={28} color={Colors.textPrimary} />
                    </TouchableOpacity>
                </View>

                {/* Player List */}
                <FlatList
                    data={players}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.list}
                    showsVerticalScrollIndicator={false}
                    renderItem={({ item, index }) => (
                        <View style={styles.playerRow}>
                            <Text style={styles.playerIndex}>{index + 1}</Text>
                            <PlayerCard
                                player={item}
                                compact
                                style={styles.playerCard}
                            />
                            <TouchableOpacity
                                onPress={() => removePlayer(item.id)}
                                style={styles.removeBtn}
                                activeOpacity={0.7}
                            >
                                <Ionicons name="close-circle" size={24} color={Colors.deadRed} />
                            </TouchableOpacity>
                        </View>
                    )}
                    ListEmptyComponent={
                        <View style={styles.emptyState}>
                            <Ionicons name="people-outline" size={64} color={Colors.textMuted} />
                            <Text style={styles.emptyTitle}>No players yet</Text>
                            <Text style={styles.emptyDesc}>Add at least 4 players to start a game</Text>
                        </View>
                    }
                />

                {/* Bottom CTA */}
                <View style={styles.bottomBar}>
                    <Button
                        title={`Choose Roles (${players.length} players)`}
                        onPress={() => router.push('/game/roles')}
                        variant="primary"
                        size="lg"
                        fullWidth
                        disabled={!canProceed}
                        icon={<Ionicons name="arrow-forward" size={20} color={Colors.textPrimary} />}
                    />
                    {!canProceed && (
                        <Text style={styles.minWarning}>Minimum 4 players required</Text>
                    )}
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    flex: { flex: 1 },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        gap: Spacing.md,
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: FontSize.xl,
        fontWeight: '800',
        color: Colors.textPrimary,
    },
    headerSubtitle: {
        fontSize: FontSize.sm,
        color: Colors.textSecondary,
    },
    countBadge: {
        marginLeft: 'auto',
        backgroundColor: Colors.primary + '20',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.full,
    },
    countText: {
        color: Colors.primary,
        fontSize: FontSize.sm,
        fontWeight: '700',
    },
    inputRow: {
        flexDirection: 'row',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        gap: Spacing.sm,
    },
    inputContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.border,
        paddingHorizontal: Spacing.md,
        gap: Spacing.sm,
    },
    input: {
        flex: 1,
        color: Colors.textPrimary,
        fontSize: FontSize.md,
        paddingVertical: Spacing.md,
    },
    addBtn: {
        width: 52,
        height: 52,
        borderRadius: BorderRadius.md,
        backgroundColor: Colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        ...Shadow.sm,
    },
    addBtnDisabled: {
        opacity: 0.4,
    },
    list: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.lg,
        gap: Spacing.sm,
    },
    playerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    playerIndex: {
        width: 24,
        fontSize: FontSize.sm,
        color: Colors.textMuted,
        fontWeight: '700',
        textAlign: 'center',
    },
    playerCard: {
        flex: 1,
    },
    removeBtn: {
        padding: Spacing.xs,
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.xxl * 2,
        gap: Spacing.sm,
    },
    emptyTitle: {
        fontSize: FontSize.xl,
        fontWeight: '700',
        color: Colors.textSecondary,
    },
    emptyDesc: {
        fontSize: FontSize.md,
        color: Colors.textMuted,
    },
    bottomBar: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.lg,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        backgroundColor: Colors.background,
        gap: Spacing.sm,
    },
    minWarning: {
        textAlign: 'center',
        fontSize: FontSize.sm,
        color: Colors.warning,
    },
});
