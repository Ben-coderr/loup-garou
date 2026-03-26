import { ThemedText as Text } from '../../components/ui/ThemedText';
import React, { useState, useEffect, useRef } from 'react';
import { View, FlatList, StyleSheet, TouchableOpacity, TextInput, Image, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { ROLES } from '../../data/roles';
import { Role } from '../../types';
import { getRoleImage } from '../../constants/roleImages';
import { useTranslation, TranslationKey } from '../../hooks/useTranslation';

export default function RulesScreen() {
    const { t, isRTL } = useTranslation();
    const [search, setSearch] = useState('');
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [filterFaction, setFilterFaction] = useState<string | null>(null);
    const [isSearchFocused, setIsSearchFocused] = useState(false);

    // Screen entry animation
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;

    // Ambient floating orb
    const orbAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
            Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
        ]).start();

        Animated.loop(
            Animated.sequence([
                Animated.timing(orbAnim, { toValue: 1, duration: 7000, useNativeDriver: true }),
                Animated.timing(orbAnim, { toValue: 0, duration: 7000, useNativeDriver: true }),
            ])
        ).start();
    }, []);

    const filteredRoles = ROLES.filter(r => {
        const trName = t(`roles.${r.id}.name` as TranslationKey);
        const trDesc = t(`roles.${r.id}.description` as TranslationKey);

        if (search) {
            const q = search.toLowerCase();
            if (!trName.toLowerCase().includes(q) && !trDesc.toLowerCase().includes(q)) return false;
        }
        if (filterFaction && r.faction !== filterFaction) return false;
        return true;
    });

    const renderRole = ({ item }: { item: Role }) => {
        const isExpanded = expandedId === item.id;
        const fColor = item.faction === 'werewolf' ? Colors.werewolf : item.faction === 'solo' ? Colors.secondary : Colors.villager;
        
        let factionLabel = t('rules.faction_village' as TranslationKey);
        if (item.faction === 'werewolf') factionLabel = t('rules.faction_wolves' as TranslationKey);
        if (item.faction === 'solo') factionLabel = t('rules.faction_solo' as TranslationKey);

        return (
            <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => setExpandedId(isExpanded ? null : item.id)}
                    style={styles.cardContainer}
                >
                    <View style={[styles.roleCard, isExpanded && { borderColor: fColor + '30' }]}>
                        {/* Accent Line */}
                        <View style={[styles.cardAccentLine, { backgroundColor: fColor }, isRTL && { left: undefined, right: 0 }]} />

                        <View style={[styles.roleRow, isRTL && { flexDirection: 'row-reverse' }]}>
                            <View style={[styles.roleIconWrap, { backgroundColor: fColor + '15' }]}>
                                <Ionicons name={item.icon as any} size={22} color={fColor} />
                            </View>
                            <View style={[styles.roleInfo, isRTL && { alignItems: 'flex-end' }]}>
                                <Text style={styles.roleName}>{t(`roles.${item.id}.name` as TranslationKey)}</Text>
                                <View style={[styles.roleMetaRow, isRTL && { flexDirection: 'row-reverse' }]}>
                                    <View style={[styles.factionPill, { backgroundColor: fColor + '15' }]}>
                                        <Text style={[styles.factionPillText, { color: fColor }]}>{factionLabel}</Text>
                                    </View>
                                    {item.nightOrder > 0 && (
                                        <>
                                            <Text style={styles.metaDot}>·</Text>
                                            <Ionicons name="moon" size={12} color={Colors.textMuted} />
                                            <Text style={styles.wakeText}>{t('rules.wake_order' as TranslationKey, { order: item.nightOrder })}</Text>
                                        </>
                                    )}
                                </View>
                            </View>
                            <View style={styles.expandButton}>
                                <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={20} color={Colors.textSecondary} />
                            </View>
                        </View>

                        {isExpanded && (
                            <View style={styles.expandedContent}>
                                <View style={[styles.expandedTopRow, isRTL && { flexDirection: 'row-reverse' }]}>
                                    <View style={styles.imageContainer}>
                                        <Image source={getRoleImage(item.id, item.faction === 'werewolf' ? 'wolf' : 'village')} style={styles.fullRoleImage} />
                                    </View>
                                    <View style={styles.descriptionContainer}>
                                        <Text style={styles.description}>{t(`roles.${item.id}.description` as TranslationKey)}</Text>
                                    </View>
                                </View>
                                
                                {item.nightOrder > 0 && (
                                    <View style={[styles.actionBadge, { backgroundColor: fColor + '10', borderColor: fColor + '20' }, isRTL && { flexDirection: 'row-reverse' }]}>
                                        <View style={[styles.actionIconWrap, { backgroundColor: fColor + '20' }]}>
                                            <Ionicons name="flash" size={16} color={fColor} />
                                        </View>
                                        <Text style={[styles.actionText, { color: Colors.textPrimary }]}>{t(`roles.${item.id}.action_prompt` as TranslationKey)}</Text>
                                    </View>
                                )}
                            </View>
                        )}
                    </View>
                </TouchableOpacity>
            </Animated.View>
        );
    };

    const factions = [
        { key: null, label: t('rules.faction_all' as TranslationKey), icon: 'grid-outline' },
        { key: 'villager', label: t('rules.faction_village' as TranslationKey), icon: 'home-outline', color: Colors.villager },
        { key: 'werewolf', label: t('rules.faction_wolves' as TranslationKey), icon: 'moon-outline', color: Colors.werewolf },
        { key: 'solo', label: t('rules.faction_solo' as TranslationKey), icon: 'person-outline', color: Colors.secondary },
    ];

    const orb1TranslateY = orbAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 30] });
    const orb1Scale = orbAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.1] });

    return (
        <View style={styles.container}>
            {/* Ambient Background Orb */}
            <Animated.View style={[styles.ambientOrb, { transform: [{ translateY: orb1TranslateY }, { scale: orb1Scale }] }]} />

            <SafeAreaView style={{ flex: 1 }}>
                <Animated.View style={{ flex: 1, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
                    
                    <View style={[styles.header, isRTL && { alignItems: 'flex-end' }]}>
                        <View style={[styles.headerTopDrop, isRTL && { flexDirection: 'row-reverse' }]}>
                            <Text style={styles.titlePrefix}>{t('rules.encyclopedia' as TranslationKey)}</Text>
                            <Ionicons name="library" size={18} color={Colors.primary} />
                        </View>
                        <Text style={[styles.headerTitle, isRTL && { textAlign: 'right' }]}>{t('rules.title' as TranslationKey)}</Text>
                        <Text style={[styles.headerSubtitle, isRTL && { textAlign: 'right' }]}>{t('rules.roles_available' as TranslationKey, { count: ROLES.length })}</Text>
                    </View>

                    {/* Search Bar */}
                    <View style={styles.searchSection}>
                        <View style={[styles.searchContainer, isSearchFocused && styles.searchContainerFocused, isRTL && { flexDirection: 'row-reverse' }]}>
                            <Ionicons name="search" size={20} color={isSearchFocused ? Colors.primary : Colors.textMuted} />
                            <TextInput
                                style={styles.searchInput}
                                placeholder={t('rules.search_placeholder' as TranslationKey)}
                                placeholderTextColor={Colors.textMuted}
                                value={search}
                                onChangeText={setSearch}
                                onFocus={() => setIsSearchFocused(true)}
                                onBlur={() => setIsSearchFocused(false)}
                                selectionColor={Colors.primary}
                            />
                            {search.length > 0 && (
                                <TouchableOpacity onPress={() => setSearch('')} style={styles.clearSearchBtn}>
                                    <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>

                    {/* Faction Filter */}
                    <View style={styles.filterContainer}>
                        <FlatList
                            data={factions}
                            horizontal
                            inverted={isRTL}
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.filterRow}
                            keyExtractor={f => f.key || 'all'}
                            renderItem={({ item: f }) => {
                                const isActive = filterFaction === f.key;
                                return (
                                    <TouchableOpacity
                                        activeOpacity={0.7}
                                        style={[
                                            styles.filterBtn,
                                            isActive && styles.filterBtnActive,
                                            isActive && f.color ? { backgroundColor: f.color + '15', borderColor: f.color + '40' } : undefined,
                                            isRTL && { flexDirection: 'row-reverse' }
                                        ]}
                                        onPress={() => setFilterFaction(f.key)}
                                    >
                                        <Ionicons 
                                            name={f.icon as any} 
                                            size={16} 
                                            color={isActive ? (f.color || Colors.primary) : Colors.textMuted} 
                                        />
                                        <Text style={[
                                            styles.filterText, 
                                            isActive && { color: f.color || Colors.primary, fontWeight: '700' }
                                        ]}>
                                            {f.label}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            }}
                        />
                    </View>

                    <FlatList
                        data={filteredRoles}
                        keyExtractor={item => item.id}
                        renderItem={renderRole}
                        contentContainerStyle={styles.list}
                        showsVerticalScrollIndicator={false}
                        ListEmptyComponent={
                            <View style={styles.emptyState}>
                                <View style={styles.emptyIcon}>
                                    <Ionicons name="search-outline" size={48} color={Colors.textMuted} />
                                </View>
                                <Text style={styles.emptyTitle}>{t('rules.empty_title' as TranslationKey)}</Text>
                                <Text style={styles.emptyDesc}>{t('rules.empty_desc' as TranslationKey)}</Text>
                            </View>
                        }
                    />
                </Animated.View>
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    /* Ambient Background Orbs */
    ambientOrb: {
        position: 'absolute',
        width: 350,
        height: 350,
        borderRadius: 175,
        backgroundColor: Colors.villager,
        opacity: 0.06,
        top: -100,
        left: -150,
        shadowColor: Colors.villager,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 1,
        shadowRadius: 80,
        elevation: 10,
    },

    header: {
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.xl,
        paddingBottom: Spacing.md,
    },
    headerTopDrop: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        marginBottom: 4,
    },
    titlePrefix: {
        fontSize: FontSize.sm,
        fontWeight: '900',
        color: Colors.primary,
        letterSpacing: 4,
    },
    headerTitle: {
        fontSize: 48,
        fontWeight: '900',
        color: Colors.textPrimary,
        letterSpacing: -1,
        marginBottom: Spacing.xs,
    },
    headerSubtitle: {
        fontSize: FontSize.md,
        color: Colors.textSecondary,
        fontWeight: '500',
    },

    searchSection: {
        paddingHorizontal: Spacing.lg,
        marginBottom: Spacing.md,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: Colors.border,
        paddingHorizontal: Spacing.lg,
        height: 56,
        gap: Spacing.md,
        ...Shadow.sm,
    },
    searchContainerFocused: {
        borderColor: Colors.primary,
        backgroundColor: Colors.surfaceElevated,
        ...Shadow.md,
        shadowColor: Colors.primary,
        shadowOpacity: 0.2,
    },
    searchInput: {
        flex: 1,
        color: Colors.textPrimary,
        fontSize: FontSize.md,
        fontWeight: '500',
        height: '100%',
    },
    clearSearchBtn: {
        padding: 4,
    },

    filterContainer: {
        marginBottom: Spacing.md,
    },
    filterRow: {
        paddingHorizontal: Spacing.lg,
        gap: Spacing.sm,
    },
    filterBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 20,
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    filterBtnActive: {
        backgroundColor: Colors.primary + '15',
        borderColor: Colors.primary + '40',
    },
    filterText: {
        fontSize: 13,
        fontWeight: '600',
        color: Colors.textMuted,
    },

    list: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: 100, 
        gap: Spacing.sm,
    },
    
    cardContainer: {
        marginBottom: Spacing.xs,
    },
    roleCard: {
        backgroundColor: Colors.surface,
        borderRadius: 24,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: Colors.border,
        ...Shadow.md,
    },
    cardAccentLine: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: 0,
        width: 4,
    },
    roleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.lg,
        gap: Spacing.md,
    },
    roleIconWrap: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    roleInfo: {
        flex: 1,
        justifyContent: 'center',
    },
    roleName: {
        fontSize: FontSize.lg,
        fontWeight: '800',
        color: Colors.textPrimary,
        marginBottom: 4,
    },
    roleMetaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    factionPill: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    factionPillText: {
        fontSize: 10,
        fontWeight: '800',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    metaDot: {
        fontSize: 12,
        color: Colors.borderLight,
        fontWeight: '900',
    },
    wakeText: {
        fontSize: 12,
        fontWeight: '600',
        color: Colors.textMuted,
    },
    expandButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: Colors.surfaceElevated,
        alignItems: 'center',
        justifyContent: 'center',
    },

    expandedContent: {
        padding: Spacing.lg,
        paddingTop: 0,
        borderTopWidth: 1,
        borderTopColor: Colors.border + '50',
    },
    expandedTopRow: {
        flexDirection: 'row',
        marginTop: Spacing.md,
        gap: Spacing.md,
    },
    imageContainer: {
        width: 100,
        height: 100,
        borderRadius: 20,
        overflow: 'hidden',
        backgroundColor: Colors.surfaceElevated,
    },
    fullRoleImage: {
        width: '100%',
        height: '100%',
    },
    descriptionContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    description: {
        fontSize: 14,
        color: Colors.textSecondary,
        lineHeight: 22,
        fontWeight: '500',
    },
    actionBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        marginTop: Spacing.lg,
        borderWidth: 1,
        borderRadius: 16,
        padding: Spacing.sm,
        paddingRight: Spacing.lg,
    },
    actionIconWrap: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },
    actionText: {
        flex: 1,
        fontSize: 13,
        fontWeight: '600',
        lineHeight: 18,
    },

    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.xxl * 2,
        paddingHorizontal: Spacing.xl,
        gap: Spacing.md,
    },
    emptyIcon: {
        width: 88,
        height: 88,
        borderRadius: 44,
        backgroundColor: Colors.surfaceElevated,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.sm,
    },
    emptyTitle: {
        fontSize: FontSize.xl,
        fontWeight: '800',
        color: Colors.textPrimary,
    },
    emptyDesc: {
        fontSize: FontSize.md,
        color: Colors.textMuted,
        textAlign: 'center',
        lineHeight: 22,
    },
});
