import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, TextInput, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius } from '../../constants/theme';
import { ROLES } from '../../data/roles';
import { Role } from '../../types';
import { Card } from '../../components/ui/Card';
import { getRoleImage } from '../../constants/roleImages';

export default function RulesScreen() {
    const [search, setSearch] = useState('');
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [filterFaction, setFilterFaction] = useState<string | null>(null);

    const filteredRoles = ROLES.filter(r => {
        if (search) {
            const q = search.toLowerCase();
            if (!r.name.toLowerCase().includes(q) && !r.description.toLowerCase().includes(q)) return false;
        }
        if (filterFaction && r.faction !== filterFaction) return false;
        return true;
    });

    const renderRole = ({ item }: { item: Role }) => {
        const isExpanded = expandedId === item.id;
        const fColor = item.faction === 'werewolf' ? Colors.werewolf : item.faction === 'solo' ? Colors.accent : Colors.villager;

        return (
            <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setExpandedId(isExpanded ? null : item.id)}
            >
                <Card style={[styles.roleCard, isExpanded && { borderColor: fColor + '40' }] as any}>
                    <View style={styles.roleRow}>
                        <View style={[styles.roleIcon, { backgroundColor: fColor + '20' }]}>
                            <Ionicons name={item.icon as any} size={22} color={fColor} />
                        </View>
                        <View style={styles.roleInfo}>
                            <Text style={styles.roleName}>{item.name}</Text>
                            <Text style={[styles.roleFaction, { color: fColor }]}>
                                {item.faction.charAt(0).toUpperCase() + item.faction.slice(1)}
                                {item.nightOrder > 0 ? ` · Wake #${item.nightOrder}` : ''}
                            </Text>
                        </View>
                        <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={18} color={Colors.textMuted} />
                    </View>

                    {isExpanded && (
                        <View style={styles.expandedContent}>
                            <View style={styles.divider} />
                            <View style={styles.imageContainer}>
                                <Image source={getRoleImage(item.id, item.faction === 'werewolf' ? 'wolf' : 'village')} style={styles.fullRoleImage} />
                            </View>
                            <Text style={styles.description}>{item.description}</Text>
                            {item.nightOrder > 0 && (
                                <View style={styles.actionBadge}>
                                    <Ionicons name="moon" size={14} color={Colors.primaryLight} />
                                    <Text style={styles.actionText}>{item.actionPrompt}</Text>
                                </View>
                            )}
                        </View>
                    )}
                </Card>
            </TouchableOpacity>
        );
    };

    const factions = [
        { key: null, label: 'All', icon: 'grid' },
        { key: 'villager', label: 'Village', icon: 'people', color: Colors.villager },
        { key: 'werewolf', label: 'Wolves', icon: 'moon', color: Colors.werewolf },
        { key: 'solo', label: 'Solo', icon: 'person', color: Colors.accent },
    ];

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>📚 Rules & Roles</Text>
                <Text style={styles.headerSubtitle}>{ROLES.length} roles available</Text>
            </View>

            {/* Search */}
            <View style={styles.searchContainer}>
                <Ionicons name="search" size={18} color={Colors.textMuted} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search roles..."
                    placeholderTextColor={Colors.textMuted}
                    value={search}
                    onChangeText={setSearch}
                />
            </View>

            {/* Faction Filter */}
            <View style={styles.filterRow}>
                {factions.map(f => (
                    <TouchableOpacity
                        key={f.label}
                        style={[
                            styles.filterBtn,
                            filterFaction === f.key && styles.filterBtnActive,
                            filterFaction === f.key && f.color ? { backgroundColor: f.color + '20', borderColor: f.color + '40' } : undefined,
                        ] as any}
                        onPress={() => setFilterFaction(f.key)}
                    >
                        <Ionicons name={f.icon as any} size={14} color={filterFaction === f.key ? (f.color || Colors.primary) : Colors.textMuted} />
                        <Text style={[styles.filterText, filterFaction === f.key && { color: f.color || Colors.primary }]}>{f.label}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            <FlatList
                data={filteredRoles}
                keyExtractor={item => item.id}
                renderItem={renderRole}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
            />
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
    headerSubtitle: {
        fontSize: FontSize.sm,
        color: Colors.textMuted,
        marginTop: Spacing.xs,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.border,
        paddingHorizontal: Spacing.md,
        marginHorizontal: Spacing.lg,
        marginBottom: Spacing.md,
        gap: Spacing.sm,
    },
    searchInput: {
        flex: 1,
        color: Colors.textPrimary,
        fontSize: FontSize.md,
        paddingVertical: Spacing.md,
    },
    filterRow: {
        flexDirection: 'row',
        paddingHorizontal: Spacing.lg,
        marginBottom: Spacing.md,
        gap: Spacing.sm,
    },
    filterBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.md,
        borderRadius: BorderRadius.full,
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    filterBtnActive: {
        backgroundColor: Colors.primary + '15',
        borderColor: Colors.primary + '30',
    },
    filterText: {
        fontSize: FontSize.xs,
        fontWeight: '600',
        color: Colors.textMuted,
    },
    list: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.xxl,
        gap: Spacing.sm,
    },
    roleCard: {
        padding: Spacing.md,
    },
    roleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
    },
    roleIcon: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
    },
    roleInfo: {
        flex: 1,
    },
    roleName: {
        fontSize: FontSize.md,
        fontWeight: '700',
        color: Colors.textPrimary,
    },
    roleFaction: {
        fontSize: FontSize.xs,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    expandedContent: {
        marginTop: Spacing.md,
        gap: Spacing.sm,
    },
    divider: {
        height: 1,
        backgroundColor: Colors.divider,
    },
    imageContainer: {
        alignItems: 'center',
        marginVertical: Spacing.sm,
    },
    fullRoleImage: {
        width: 140,
        height: 140,
        borderRadius: BorderRadius.md,
    },
    description: {
        fontSize: FontSize.md,
        color: Colors.textSecondary,
        lineHeight: 22,
    },
    actionBadge: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: Spacing.sm,
        backgroundColor: Colors.surfaceHighlight,
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
    },
    actionText: {
        flex: 1,
        fontSize: FontSize.sm,
        color: Colors.primaryLight,
        lineHeight: 18,
    },
});
