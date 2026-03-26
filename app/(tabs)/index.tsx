import { ThemedText as Text } from '../../components/ui/ThemedText';
import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, Animated, ScrollView, Dimensions, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useGameStore } from '../../store/gameStore';
import { useTranslation, TranslationKey } from '../../hooks/useTranslation';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const FEATURES = [
    { icon: 'moon', color: '#A89CFF', label: 'stat_night', desc: 'stat_night_desc' },
    { icon: 'sunny', color: '#FFD166', label: 'stat_day', desc: 'stat_day_desc' },
    { icon: 'grid', color: '#43E97B', label: 'stat_dashboard', desc: 'stat_dashboard_desc' },
    { icon: 'trophy', color: '#FF6584', label: 'stat_victory', desc: 'stat_victory_desc' },
] as const;

export default function PlayScreen() {
    const router = useRouter();
    const { t, isRTL } = useTranslation();
    const { currentPhase, players } = useGameStore();
    const hasActiveGame = currentPhase !== 'setup' && currentPhase !== 'victory';

    // Animations
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(40)).current;
    const ctaScale = useRef(new Animated.Value(0.95)).current;
    
    // Ambient floating orbs animation
    const orb1Anim = useRef(new Animated.Value(0)).current;
    const orb2Anim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Main entrance
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
            Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
            Animated.spring(ctaScale, { toValue: 1, tension: 40, friction: 7, delay: 200, useNativeDriver: true }),
        ]).start();

        // Infinite subtle floating for ambient orbs
        Animated.loop(
            Animated.sequence([
                Animated.timing(orb1Anim, { toValue: 1, duration: 4000, useNativeDriver: true }),
                Animated.timing(orb1Anim, { toValue: 0, duration: 4000, useNativeDriver: true }),
            ])
        ).start();
        Animated.loop(
            Animated.sequence([
                Animated.timing(orb2Anim, { toValue: 1, duration: 5000, useNativeDriver: true }),
                Animated.timing(orb2Anim, { toValue: 0, duration: 5000, useNativeDriver: true }),
            ])
        ).start();
    }, []);

    // Float interpolation
    const orb1TranslateY = orb1Anim.interpolate({ inputRange: [0, 1], outputRange: [0, -20] });
    const orb2TranslateX = orb2Anim.interpolate({ inputRange: [0, 1], outputRange: [0, (isRTL ? -20 : 20)] });

    return (
        <View style={styles.container}>
            {/* ─── Ambient Background Orbs ─── */}
            <Animated.View style={[styles.ambientOrb, styles.orb1, isRTL ? { left: -100, right: undefined } : { right: -100 }, { transform: [{ translateY: orb1TranslateY }] }]} />
            <Animated.View style={[styles.ambientOrb, styles.orb2, isRTL ? { right: -150, left: undefined } : { left: -150 }, { transform: [{ translateX: orb2TranslateX }] }]} />

            <SafeAreaView style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    
                    {/* ─── Header ─── */}
                    <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }, isRTL && { alignItems: 'flex-end' }]}>
                        <View style={[styles.headerTopDrop, isRTL && { flexDirection: 'row-reverse' }]}>
                            <Text style={styles.titlePrefix}>{t('home.title')}</Text>
                            <Image source={require('../../assets/white-loup.png')} style={styles.tinyHeaderIcon} />
                        </View>
                        <Text style={[styles.mainTitle, isRTL && { textAlign: 'right' }]}>{t('home.subtitle')}</Text>
                        <Text style={[styles.tagline, isRTL && { textAlign: 'right' }]}>{t('home.tagline')}</Text>
                    </Animated.View>

                    {/* ─── Main Hero CTA ─── */}
                    <Animated.View style={[styles.heroCardWrapper, { opacity: fadeAnim, transform: [{ scale: ctaScale }] }]}>
                        <TouchableOpacity
                            style={styles.heroCard}
                            activeOpacity={0.9}
                            onPress={() => {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                                router.push('/game/mode');
                            }}
                        >
                            {/* Decorative large wolf in background */}
                            <Image 
                                source={require('../../assets/white-loup.png')} 
                                style={[styles.heroCardBgIcon, isRTL ? { left: -40, right: undefined, transform: [{ rotate: '15deg' }] } : { right: -40, bottom: -30 }]} 
                            />
                            
                            <View style={styles.heroCardContent}>
                                <View style={[styles.heroCardHeader, isRTL && { flexDirection: 'row-reverse' }]}>
                                    <View style={styles.playIconWrap}>
                                        <Ionicons name="play" size={24} color={Colors.background} />
                                    </View>
                                    <View style={styles.heroBadge}>
                                        <Text style={styles.heroBadgeText}>{t('common.new' as TranslationKey)}</Text>
                                    </View>
                                </View>
                                
                                <View style={[styles.heroCardTextWrap, isRTL && { alignItems: 'flex-end' }]}>
                                    <Text style={[styles.heroCardTitle, isRTL && { textAlign: 'right' }]}>{t('home.new_game')}</Text>
                                    <Text style={[styles.heroCardDesc, isRTL && { textAlign: 'right' }]}>{t('home.new_game_desc')}</Text>
                                </View>
                            </View>
                        </TouchableOpacity>
                    </Animated.View>

                    {/* ─── Join Multiplayer Game ─── */}
                    <Animated.View style={[styles.continueWrapper, { opacity: fadeAnim }]}>
                        <TouchableOpacity
                            style={[styles.continueCard, { borderColor: Colors.secondary + '30' }, isRTL && { flexDirection: 'row-reverse' }]}
                            activeOpacity={0.8}
                            onPress={() => {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                                router.push('/game/multiplayer/join');
                            }}
                        >
                            <View style={[styles.continueLeft, isRTL && { flexDirection: 'row-reverse' }]}>
                                <View style={[styles.continueIconWrap, { backgroundColor: Colors.secondary + '15' }]}>
                                    <Ionicons name="wifi" size={22} color={Colors.secondary} />
                                </View>
                                <View style={isRTL ? { alignItems: 'flex-end' } : undefined}>
                                    <Text style={[styles.continueTitle, isRTL && { textAlign: 'right' }]}>{t('home.join_multiplayer' as any) || t('home.join_game' as any)}</Text>
                                    <Text style={[styles.continueMeta, isRTL && { textAlign: 'right' }]}>{t('home.join_multiplayer_desc' as any) || t('home.join_game_desc' as any)}</Text>
                                </View>
                            </View>
                            <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={24} color={Colors.textMuted} />
                        </TouchableOpacity>
                    </Animated.View>

                    {/* ─── Continue Game (conditional) ─── */}
                    {hasActiveGame && (
                        <Animated.View style={[styles.continueWrapper, { opacity: fadeAnim }]}>
                            <TouchableOpacity
                                style={[styles.continueCard, isRTL && { flexDirection: 'row-reverse' }]}
                                activeOpacity={0.8}
                                onPress={() => {
                                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                                    router.push('/game/dashboard');
                                }}
                            >
                                <View style={[styles.continueLeft, isRTL && { flexDirection: 'row-reverse' }]}>
                                    <View style={styles.continueIconWrap}>
                                        <Ionicons name="time" size={22} color={Colors.accent} />
                                    </View>
                                    <View style={isRTL ? { alignItems: 'flex-end' } : undefined}>
                                        <Text style={[styles.continueTitle, isRTL && { textAlign: 'right' }]}>{t('home.continue')}</Text>
                                        <Text style={[styles.continueMeta, isRTL && { textAlign: 'right' }]}>
                                            {t('home.players_alive', {
                                                alive: players.filter(p => p.isAlive).length,
                                                total: players.length,
                                            })}
                                        </Text>
                                    </View>
                                </View>
                                <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={24} color={Colors.textMuted} />
                            </TouchableOpacity>
                        </Animated.View>
                    )}

                    {/* ─── Horizontal Features Carousel ─── */}
                    <Animated.View style={[styles.featuresSection, { opacity: fadeAnim }]}>
                        <Text style={[styles.sectionTitle, isRTL && { textAlign: 'right' }]}>{t('home.features_title' as TranslationKey)}</Text>
                        <ScrollView 
                            horizontal 
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.featuresScrollList}
                            snapToInterval={SCREEN_WIDTH * 0.7 + Spacing.md}
                            decelerationRate="fast"
                        >
                            {FEATURES.map((feat) => (
                                <View key={feat.label} style={styles.featCard}>
                                    <View style={[styles.featIconBox, { backgroundColor: feat.color + '15' }, isRTL ? { right: Spacing.lg, left: undefined } : { left: Spacing.lg }]}>
                                        <Ionicons name={feat.icon as any} size={28} color={feat.color} />
                                    </View>
                                    <Text style={[styles.featLabel, isRTL && { textAlign: 'right' }]}>{t(`home.${feat.label}` as any)}</Text>
                                    <Text style={[styles.featDesc, isRTL && { textAlign: 'right' }]}>{t(`home.${feat.desc}` as any)}</Text>
                                </View>
                            ))}
                        </ScrollView>
                    </Animated.View>

                </ScrollView>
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
        width: 300,
        height: 300,
        borderRadius: 150,
        backgroundColor: Colors.primary,
        opacity: 0.12,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 1,
        shadowRadius: 60,
        elevation: 10,
    },
    orb1: {
        top: -100,
        right: -100,
    },
    orb2: {
        top: 200,
        left: -150,
        backgroundColor: Colors.secondary,
        opacity: 0.08,
    },
    
    scrollContent: {
        paddingBottom: 140, 
    },

    /* Header */
    header: {
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.xl,
        paddingBottom: Spacing.lg,
    },
    headerTopDrop: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        marginBottom: 4,
    },
    tinyHeaderIcon: {
        width: 20,
        height: 20,
        tintColor: Colors.primary,
        resizeMode: 'contain',
    },
    titlePrefix: {
        fontSize: FontSize.sm,
        fontWeight: '900',
        color: Colors.primary,
        letterSpacing: 4,
        textTransform: 'uppercase',
    },
    mainTitle: {
        fontSize: 48,
        fontWeight: '900',
        color: Colors.textPrimary,
        letterSpacing: -1,
        marginBottom: Spacing.xs,
    },
    tagline: {
        fontSize: FontSize.md,
        color: Colors.textSecondary,
        fontWeight: '500',
    },

    /* Hero CTA Card */
    heroCardWrapper: {
        paddingHorizontal: Spacing.lg,
        marginBottom: Spacing.xl,
    },
    heroCard: {
        backgroundColor: Colors.surfaceElevated,
        borderRadius: 32,
        height: 220,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: Colors.border,
        ...Shadow.lg,
    },
    heroCardBgIcon: {
        position: 'absolute',
        right: -40,
        bottom: -30,
        width: 240,
        height: 240,
        opacity: 0.05,
        tintColor: Colors.textPrimary,
        transform: [{ rotate: '-15deg' }],
        resizeMode: 'contain',
    },
    heroCardContent: {
        flex: 1,
        padding: Spacing.xl,
        justifyContent: 'space-between',
    },
    heroCardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    playIconWrap: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: Colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        ...Shadow.glow(Colors.primary),
    },
    heroBadge: {
        backgroundColor: 'rgba(255,255,255,0.1)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    heroBadgeText: {
        fontSize: FontSize.xs,
        fontWeight: '800',
        color: Colors.textPrimary,
        letterSpacing: 1,
    },
    heroCardTextWrap: {},
    heroCardTitle: {
        fontSize: FontSize.hero,
        fontWeight: '900',
        color: Colors.textPrimary,
        marginBottom: 4,
    },
    heroCardDesc: {
        fontSize: FontSize.sm,
        color: Colors.textSecondary,
        fontWeight: '500',
    },

    /* Continue Card */
    continueWrapper: {
        paddingHorizontal: Spacing.lg,
        marginBottom: Spacing.xl,
    },
    continueCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: Colors.surface,
        borderRadius: 24,
        padding: Spacing.md,
        paddingRight: Spacing.xl,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    continueLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
    },
    continueIconWrap: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: Colors.accent + '15',
        alignItems: 'center',
        justifyContent: 'center',
    },
    continueTitle: {
        fontSize: FontSize.md,
        fontWeight: '800',
        color: Colors.textPrimary,
        marginBottom: 2,
    },
    continueMeta: {
        fontSize: FontSize.xs,
        color: Colors.textMuted,
        fontWeight: '600',
    },

    /* Features Carousel */
    featuresSection: {
        marginTop: Spacing.sm,
    },
    sectionTitle: {
        fontSize: FontSize.lg,
        fontWeight: '800',
        color: Colors.textPrimary,
        paddingHorizontal: Spacing.xl,
        marginBottom: Spacing.md,
    },
    featuresScrollList: {
        paddingHorizontal: Spacing.lg,
        gap: Spacing.md,
    },
    featCard: {
        width: SCREEN_WIDTH * 0.7,
        height: 180,
        backgroundColor: Colors.surface,
        borderRadius: 28,
        padding: Spacing.lg,
        borderWidth: 1,
        borderColor: Colors.border,
        justifyContent: 'flex-end',
    },
    featIconBox: {
        width: 48,
        height: 48,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'absolute',
        top: Spacing.lg,
        left: Spacing.lg,
    },
    featLabel: {
        fontSize: FontSize.lg,
        fontWeight: '800',
        color: Colors.textPrimary,
        marginBottom: 6,
    },
    featDesc: {
        fontSize: FontSize.sm,
        color: Colors.textMuted,
        lineHeight: 20,
    },
});
