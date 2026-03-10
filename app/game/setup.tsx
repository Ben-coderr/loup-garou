import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    FlatList,
    StyleSheet,
    SafeAreaView,
    Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { useGameStore } from '../../store/gameStore';
import { ROLES } from '../../constants/roles';
import { COLORS, SPACING, FONT_SIZE } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { RoleId } from '../../types';

export default function SetupScreen() {
    const [playerName, setPlayerName] = useState('');
    const { players, addPlayer, removePlayer, assignRole, setPhase } = useGameStore();
    const router = useRouter();

    const handleAddPlayer = () => {
        if (playerName.trim().length < 2) {
            Alert.alert('Error', 'Player name must be at least 2 characters');
            return;
        }
        addPlayer(playerName.trim());
        setPlayerName('');
    };

    const handleStartGame = () => {
        if (players.length < 3) {
            Alert.alert('Error', 'At least 3 players are required to start');
            return;
        }
        // Set phase to NIGHT and navigate
        setPhase('NIGHT');
        router.replace('/game/night');
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Session Bootstrap</Text>
                <Text style={styles.subtitle}>Enter players and assign roles</Text>
            </View>

            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.input}
                    placeholder="New Player Name"
                    placeholderTextColor={COLORS.textSecondary}
                    value={playerName}
                    onChangeText={setPlayerName}
                    autoCorrect={false}
                />
                <TouchableOpacity style={styles.addButton} onPress={handleAddPlayer}>
                    <Ionicons name="add" size={24} color={COLORS.text} />
                </TouchableOpacity>
            </View>

            <FlatList
                data={players}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <View style={styles.playerRow}>
                        <View style={styles.playerInfo}>
                            <Text style={styles.playerName}>{item.name}</Text>
                            <TouchableOpacity
                                style={styles.rolePicker}
                                onPress={() => {
                                    // Role picker logic (simplified for initial MVP)
                                    const roleIds = Object.keys(ROLES) as RoleId[];
                                    const currentIndex = roleIds.indexOf(item.roleId);
                                    const nextIndex = (currentIndex + 1) % roleIds.length;
                                    assignRole(item.id, roleIds[nextIndex]);
                                }}
                            >
                                <Text style={styles.roleName}>{ROLES[item.roleId].name}</Text>
                                <Ionicons name="chevron-forward" size={16} color={COLORS.accent} />
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity onPress={() => removePlayer(item.id)}>
                            <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
                        </TouchableOpacity>
                    </View>
                )}
                contentContainerStyle={styles.listContent}
            />

            <TouchableOpacity
                style={[styles.startButton, players.length < 3 && styles.disabledButton]}
                onPress={handleStartGame}
                disabled={players.length < 3}
            >
                <Text style={styles.startButtonText}>Lock Roles & Start Night</Text>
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
        marginBottom: SPACING.lg,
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
    inputContainer: {
        flexDirection: 'row',
        marginBottom: SPACING.xl,
    },
    input: {
        flex: 1,
        backgroundColor: COLORS.surface,
        color: COLORS.text,
        borderRadius: 8,
        paddingHorizontal: SPACING.md,
        fontSize: FONT_SIZE.md,
        borderWidth: 1,
        borderColor: COLORS.secondary,
    },
    addButton: {
        backgroundColor: COLORS.primary,
        padding: SPACING.md,
        borderRadius: 8,
        marginLeft: SPACING.sm,
        justifyContent: 'center',
    },
    listContent: {
        paddingBottom: 100,
    },
    playerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.surface,
        borderRadius: 12,
        padding: SPACING.md,
        marginBottom: SPACING.sm,
        borderLeftWidth: 4,
        borderLeftColor: COLORS.secondary,
    },
    playerInfo: {
        flex: 1,
    },
    playerName: {
        color: COLORS.text,
        fontSize: FONT_SIZE.lg,
        fontWeight: '600',
    },
    rolePicker: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
    },
    roleName: {
        color: COLORS.accent,
        fontSize: FONT_SIZE.sm,
        marginRight: 4,
    },
    startButton: {
        position: 'absolute',
        bottom: SPACING.xl,
        left: SPACING.md,
        right: SPACING.md,
        backgroundColor: COLORS.success,
        padding: SPACING.md,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: COLORS.success,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    disabledButton: {
        backgroundColor: COLORS.neutral,
        shadowOpacity: 0,
    },
    startButtonText: {
        color: COLORS.text,
        fontSize: FONT_SIZE.lg,
        fontWeight: 'bold',
    },
});
