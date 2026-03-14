import { ThemedText as Text } from '../../components/ui/ThemedText';
import React, { useState, useMemo } from 'react';
import { View, StyleSheet, TouchableOpacity, Animated, FlatList, Modal, Image, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useGameStore } from '../../store/gameStore';
import { ROLE_MAP, SELECTABLE_ROLES } from '../../data/roles';
import { Button } from '../../components/ui/Button';
import { getRoleImage } from '../../constants/roleImages';
import { useTranslation, TranslationKey } from '../../hooks/useTranslation';
import { broadcastRoles, getConnectedPlayers } from '../../utils/server';
import { useMultiplayerStore } from '../../store/multiplayerStore';
import { Player } from '../../types';

export default function AssignScreen() {
    const router = useRouter();
    const { t, isRTL } = useTranslation();
    const { 
        players, assignedRoles, assignRoles, startGame, gameMode, 
        selectedRoles, setPlayerRole 
    } = useGameStore();
    const { isHost } = useMultiplayerStore();
    
    // Pass-the-phone state
    const [currentPlayerIdx, setCurrentPlayerIdx] = useState(-1); 
    const [showingRole, setShowingRole] = useState(false);
    
    // Manual assignment state
    const [selectingForPlayerId, setSelectingForPlayerId] = useState<string | null>(null);
    const [allAssigned, setAllAssigned] = useState(false);

    // Initial setup
    React.useEffect(() => {
        if (gameMode !== 'physical') {
            assignRoles();
        }
    }, [gameMode]);

    // Multiplayer broadcast logic
    React.useEffect(() => {
        if (gameMode === 'multiplayer' && isHost && Object.keys(assignedRoles).length > 0) {
            const assignments: Record<string, any> = {};
            const mpPlayersList = getConnectedPlayers();
            
            players.forEach((player, index) => {
                const roleId = assignedRoles[player.id];
                const role = roleId ? ROLE_MAP[roleId] : null;
                const mpPlayer = mpPlayersList[index];
                if (role && mpPlayer) {
                    assignments[mpPlayer.id] = {
                        roleId: role.id,
                        roleName: t(`roles.${role.id}.name` as TranslationKey),
                        faction: role.faction,
                        description: t(`roles.${role.id}.description` as TranslationKey),
                    };
                }
            });

            broadcastRoles(assignments);
            setAllAssigned(true);
        }
    }, [assignedRoles, gameMode, isHost]);

    // Check if all players have roles (for physical mode)
    const isReadyToStart = useMemo(() => {
        if (gameMode === 'physical') {
            return players.every(p => !!assignedRoles[p.id]);
        }
        return allAssigned;
    }, [players, assignedRoles, gameMode, allAssigned]);

    const handleStartGame = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        startGame();
        router.push('/game/night');
    };

    // --- Physical Mode Logic ---
    const availableRolesPool = useMemo(() => {
        // Start with the full pool
        const pool = [...selectedRoles];
        // Remove roles already assigned
        Object.values(assignedRoles).forEach(roleId => {
            const idx = pool.indexOf(roleId);
            if (idx !== -1) pool.splice(idx, 1);
        });
        
        // Return unique list with counts
        const counts: Record<string, number> = {};
        pool.forEach(id => { counts[id] = (counts[id] || 0) + 1; });
        return Object.entries(counts).map(([id, count]) => ({ id, count }));
    }, [selectedRoles, assignedRoles]);

    const renderPhysicalAssignment = () => {
        return (
            <SafeAreaView style={styles.container}>
                <View style={[styles.header, isRTL && { flexDirection: 'row-reverse' }]}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                        <Ionicons name={isRTL ? 'chevron-forward' : 'chevron-back'} size={24} color={Colors.primary} />
                    </TouchableOpacity>
                    <View style={[styles.headerText, isRTL && { alignItems: 'flex-end' }]}>
                        <Text style={[styles.headerTitle, isRTL && { textAlign: 'right' }]}>{t('roles_assign.manual_title')}</Text>
                        <Text style={[styles.headerSubtitle, isRTL && { textAlign: 'right' }]}>{t('roles_assign.manual_desc')}</Text>
                    </View>
                </View>

                {/* Pool summary */}
                <View style={styles.poolBanner}>
                    <Text style={styles.poolTitle}>{t('roles_assign.roles_pool')}</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.poolScroll}>
                        {availableRolesPool.length === 0 ? (
                            <Text style={styles.allDoneText}>✓ {t('roles_assign.all_assigned_phys')}</Text>
                        ) : (
                            availableRolesPool.map(item => (
                                <View key={item.id} style={styles.poolItem}>
                                    <Image source={getRoleImage(item.id, 'village')} style={styles.poolIcon} />
                                    <Text style={styles.poolCount}>x{item.count}</Text>
                                </View>
                            ))
                        )}
                    </ScrollView>
                </View>

                <FlatList
                    data={players}
                    keyExtractor={p => p.id}
                    contentContainerStyle={styles.manualList}
                    renderItem={({ item: player }) => {
                        const roleId = assignedRoles[player.id];
                        const role = roleId ? ROLE_MAP[roleId] : null;

                        return (
                            <TouchableOpacity 
                                style={[styles.manualPlayerRow, role && { borderColor: Colors.primary + '30' }]}
                                onPress={() => setSelectingForPlayerId(player.id)}
                            >
                                <View style={styles.manualPlayerInfo}>
                                    <Text style={styles.manualPlayerName}>{player.name}</Text>
                                    <Text style={styles.manualPlayerHint}>
                                        {role ? t(`roles.${role.id}.name` as TranslationKey) : t('common.tap_to_assign' as any)}
                                    </Text>
                                </View>
                                {role ? (
                                    <Image source={getRoleImage(role.id, 'village')} style={styles.manualRoleImage} />
                                ) : (
                                    <View style={styles.manualRolePlaceholder}>
                                        <Ionicons name="help-circle-outline" size={24} color={Colors.textMuted} />
                                    </View>
                                )}
                            </TouchableOpacity>
                        );
                    }}
                />

                <View style={styles.bottomBar}>
                    <Button
                        title={t('roles_assign.start_night_1')}
                        onPress={handleStartGame}
                        variant="primary"
                        size="lg"
                        disabled={!isReadyToStart}
                        icon={<Ionicons name="moon" size={20} color={Colors.textPrimary} />}
                    />
                </View>

                {/* Role Selection Modal */}
                <Modal visible={!!selectingForPlayerId} transparent animationType="slide">
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <View style={styles.modalHeader}>
                                <Text style={styles.modalTitle}>
                                    {t('roles_assign.select_role_for', { name: players.find(p => p.id === selectingForPlayerId)?.name || '' })}
                                </Text>
                                <TouchableOpacity onPress={() => setSelectingForPlayerId(null)}>
                                    <Ionicons name="close" size={24} color={Colors.textPrimary} />
                                </TouchableOpacity>
                            </View>
                            
                            <ScrollView contentContainerStyle={styles.rolesGrid}>
                                {/* Current assignment (to allow clearing) */}
                                {selectingForPlayerId && assignedRoles[selectingForPlayerId] && (
                                    <TouchableOpacity 
                                        style={styles.roleGridItem} 
                                        onPress={() => {
                                            setPlayerRole(selectingForPlayerId, null);
                                            setSelectingForPlayerId(null);
                                        }}
                                    >
                                        <View style={[styles.roleGridIconWrap, { backgroundColor: Colors.danger + '10' }]}>
                                            <Ionicons name="trash-outline" size={32} color={Colors.danger} />
                                        </View>
                                        <Text style={styles.roleGridName}>{t('common.remove' as any)}</Text>
                                    </TouchableOpacity>
                                )}

                                {availableRolesPool.map(role => (
                                    <TouchableOpacity 
                                        key={role.id} 
                                        style={styles.roleGridItem}
                                        onPress={() => {
                                            if (selectingForPlayerId) setPlayerRole(selectingForPlayerId, role.id);
                                            setSelectingForPlayerId(null);
                                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                        }}
                                    >
                                        <View style={styles.roleGridIconWrap}>
                                            <Image source={getRoleImage(role.id, 'village')} style={styles.roleGridIcon} />
                                            <View style={styles.roleGridBadge}>
                                                <Text style={styles.roleGridBadgeText}>{role.count}</Text>
                                            </View>
                                        </View>
                                        <Text style={styles.roleGridName}>{t(`roles.${role.id}.name` as TranslationKey)}</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                    </View>
                </Modal>
            </SafeAreaView>
        );
    };

    // --- Digital / Multiplayer Logic ---
    if (gameMode === 'physical') {
        return renderPhysicalAssignment();
    }

    // Pass-the-phone UI
    if (currentPlayerIdx === -1 && !allAssigned) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.centered}>
                    <View style={styles.bigIcon}>
                        <Ionicons name="shuffle" size={64} color={Colors.primary} />
                    </View>
                    <Text style={styles.bigTitle}>{t('roles_assign.ready_title')}</Text>
                    <Text style={styles.bigDesc}>{t('roles_assign.ready_desc')}</Text>
                    <Text style={styles.instruction}>{t('roles_assign.ready_instr')}</Text>
                    <Button
                        title={t('roles_assign.begin_btn')}
                        onPress={() => setCurrentPlayerIdx(0)}
                        variant="primary"
                        size="lg"
                        icon={<Ionicons name="play" size={20} color={Colors.textPrimary} />}
                    />
                </View>
            </SafeAreaView>
        );
    }

    if (allAssigned) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.centered}>
                    <View style={[styles.bigIcon, { backgroundColor: Colors.alive + '20' }]}>
                        <Ionicons name="checkmark-circle" size={64} color={Colors.alive} />
                    </View>
                    <Text style={styles.bigTitle}>{t('roles_assign.all_ready')}</Text>
                    <Text style={styles.bigDesc}>
                        {t('roles_assign.night_falls', { count: players.length })}
                    </Text>
                    <Button
                        title={t('roles_assign.start_night_1')}
                        onPress={handleStartGame}
                        variant="primary"
                        size="lg"
                        icon={<Ionicons name="moon" size={20} color={Colors.textPrimary} />}
                    />
                </View>
            </SafeAreaView>
        );
    }

    const currentPlayer = players[currentPlayerIdx];
    const currentRole = currentPlayer ? ROLE_MAP[assignedRoles[currentPlayer.id]] : null;

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${((currentPlayerIdx + 1) / players.length) * 100}%` }, isRTL && { right: 0, position: 'absolute' }]} />
            </View>
            <Text style={styles.progressText}>
                {t('roles_assign.progress', { current: currentPlayerIdx + 1, total: players.length })}
            </Text>

            <View style={styles.centered}>
                {!showingRole ? (
                    <>
                        <View style={styles.passIcon}>
                            <Ionicons name="hand-left" size={48} color={Colors.primary} />
                        </View>
                        <Text style={styles.passTitle}>{t('roles_assign.pass_to')}</Text>
                        <Text style={styles.playerName}>{currentPlayer?.name}</Text>
                        <Text style={styles.passInstruction}>
                            {t('roles_assign.secret_warning', { name: currentPlayer?.name || '' })}
                        </Text>
                        <Button
                            title={t('roles_assign.peek_btn')}
                            onPress={() => setShowingRole(true)}
                            variant="primary"
                            size="lg"
                            icon={<Ionicons name="eye" size={20} color={Colors.textPrimary} />}
                        />
                    </>
                ) : (
                    <>
                        <View style={[styles.roleRevealCard, {
                            borderColor: currentRole?.faction === 'werewolf' ? Colors.werewolf : currentRole?.faction === 'solo' ? Colors.secondary : Colors.villager,
                        }]}>
                            <Image source={getRoleImage(currentRole?.id as any, 'village')} style={{ width: 140, height: 140, borderRadius: 16, marginBottom: Spacing.sm }} />
                            <Text style={styles.roleTitle}>{t(`roles.${currentRole?.id}.name` as TranslationKey)}</Text>
                            <Text style={[styles.roleFaction, {
                                color: currentRole?.faction === 'werewolf' ? Colors.werewolf : currentRole?.faction === 'solo' ? Colors.secondary : Colors.villager,
                            }]}>
                                {currentRole?.faction === 'werewolf' ? t('roles_setup.faction_werewolf').toUpperCase() : currentRole?.faction === 'solo' ? t('roles_setup.faction_solo').toUpperCase() : t('roles_setup.faction_villager').toUpperCase()}
                            </Text>
                            <Text style={styles.roleDescription}>{t(`roles.${currentRole?.id}.description` as TranslationKey)}</Text>
                        </View>
                        <Button
                            title={currentPlayerIdx < players.length - 1 ? t('roles_assign.next_player') : t('roles_assign.all_done')}
                            onPress={() => {
                                setShowingRole(false);
                                if (currentPlayerIdx < players.length - 1) setCurrentPlayerIdx(prev => prev + 1);
                                else setAllAssigned(true);
                            }}
                            variant="secondary"
                            size="lg"
                        />
                    </>
                )}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, gap: Spacing.md },
    backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.border },
    headerText: { flex: 1 },
    headerTitle: { fontSize: FontSize.xl, fontWeight: '800', color: Colors.textPrimary },
    headerSubtitle: { fontSize: FontSize.sm, color: Colors.textSecondary },
    poolBanner: { backgroundColor: Colors.surface, paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border },
    poolTitle: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.textMuted, textTransform: 'uppercase', paddingHorizontal: Spacing.lg, marginBottom: 4 },
    poolScroll: { paddingHorizontal: Spacing.lg, gap: Spacing.md, alignItems: 'center' },
    poolItem: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: Colors.background, padding: 4, borderRadius: 8, borderWidth: 1, borderColor: Colors.border },
    poolIcon: { width: 24, height: 24, borderRadius: 4 },
    poolCount: { fontSize: FontSize.xs, fontWeight: '800', color: Colors.primary },
    allDoneText: { color: Colors.alive, fontWeight: '700', fontSize: FontSize.sm },
    manualList: { padding: Spacing.lg, gap: Spacing.sm },
    manualPlayerRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, padding: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, gap: Spacing.md },
    manualPlayerInfo: { flex: 1 },
    manualPlayerName: { fontSize: FontSize.md, fontWeight: '700', color: Colors.textPrimary },
    manualPlayerHint: { fontSize: FontSize.xs, color: Colors.textMuted },
    manualRoleImage: { width: 40, height: 40, borderRadius: 8 },
    manualRolePlaceholder: { width: 40, height: 40, borderRadius: 8, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center', borderStyle: 'dashed', borderWidth: 1, borderColor: Colors.border },
    bottomBar: { padding: Spacing.lg, borderTopWidth: 1, borderTopColor: Colors.border, backgroundColor: Colors.background },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: Spacing.xl, gap: Spacing.md },
    bigIcon: { width: 120, height: 120, borderRadius: 60, backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.border, ...Shadow.sm },
    bigTitle: { fontSize: FontSize.hero, fontWeight: '900', color: Colors.textPrimary, textAlign: 'center', letterSpacing: -0.5 },
    bigDesc: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24, fontWeight: '500' },
    instruction: { fontSize: FontSize.sm, color: Colors.textMuted, textAlign: 'center', marginBottom: Spacing.lg, fontWeight: '600' },
    progressBar: { height: 6, backgroundColor: Colors.surface, marginHorizontal: Spacing.lg, marginTop: Spacing.md, borderRadius: 3, overflow: 'hidden' },
    progressFill: { height: '100%', backgroundColor: Colors.primary, borderRadius: 3 },
    progressText: { textAlign: 'center', color: Colors.textMuted, fontSize: FontSize.sm, fontWeight: '700', marginTop: Spacing.sm, letterSpacing: 1, textTransform: 'uppercase' },
    passIcon: { width: 100, height: 100, borderRadius: 50, backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.border },
    passTitle: { fontSize: FontSize.lg, color: Colors.textSecondary, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
    playerName: { fontSize: 42, fontWeight: '900', color: Colors.primary, textAlign: 'center' },
    passInstruction: { fontSize: FontSize.md, color: Colors.textMuted, textAlign: 'center', marginBottom: Spacing.lg },
    roleRevealCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.xl * 1.5, borderWidth: 2, padding: Spacing.xl, alignItems: 'center', gap: Spacing.md, width: '100%', ...Shadow.lg, marginBottom: Spacing.lg },
    roleTitle: { fontSize: FontSize.hero, fontWeight: '900', color: Colors.textPrimary, textAlign: 'center' },
    roleFaction: { fontSize: FontSize.xs, fontWeight: '800', letterSpacing: 4, textTransform: 'uppercase', backgroundColor: Colors.background, paddingHorizontal: Spacing.md, paddingVertical: 4, borderRadius: BorderRadius.full },
    roleDescription: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24, fontWeight: '500' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: Colors.background, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: Spacing.lg, maxHeight: '80%' },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg },
    modalTitle: { fontSize: FontSize.lg, fontWeight: '800', color: Colors.textPrimary },
    rolesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md, justifyContent: 'center', paddingBottom: Spacing.xl },
    roleGridItem: { width: '30%', alignItems: 'center', gap: 6, marginBottom: Spacing.sm },
    roleGridIconWrap: { width: 80, height: 80, borderRadius: 16, backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.border },
    roleGridIcon: { width: 64, height: 64, borderRadius: 8 },
    roleGridName: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.textPrimary, textAlign: 'center' },
    roleGridBadge: { position: 'absolute', top: -5, right: -5, backgroundColor: Colors.primary, borderRadius: 10, width: 22, height: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: Colors.background },
    roleGridBadgeText: { color: Colors.textPrimary, fontSize: 10, fontWeight: '900' },
});
