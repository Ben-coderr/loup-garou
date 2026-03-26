import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { View, StyleSheet, Platform, Animated } from 'react-native';
import { BlurView } from 'expo-blur';
import { Colors, FontSize, Spacing, Shadow, BorderRadius } from '../../constants/theme';
import { useTranslation, TranslationKey } from '../../hooks/useTranslation';

export default function TabLayout() {
    const { t, isRTL } = useTranslation();

    const screens = [
        <Tabs.Screen
            key="index"
            name="index"
            options={{
                title: t('tabs.play' as TranslationKey),
                tabBarIcon: ({ color, focused }) => (
                    <View style={styles.iconWrapper}>
                        {focused && <View style={[styles.activePill, { backgroundColor: Colors.primary + '30' }]} />}
                        <Ionicons name="game-controller" size={24} color={color} />
                    </View>
                ),
            }}
        />,
        <Tabs.Screen
            key="history"
            name="history"
            options={{
                title: t('tabs.history' as TranslationKey),
                tabBarIcon: ({ color, focused }) => (
                    <View style={styles.iconWrapper}>
                        {focused && <View style={[styles.activePill, { backgroundColor: Colors.primary + '30' }]} />}
                        <Ionicons name="document-text" size={24} color={color} />
                    </View>
                ),
            }}
        />,
        <Tabs.Screen
            key="rules"
            name="rules"
            options={{
                title: t('tabs.rules' as TranslationKey),
                tabBarIcon: ({ color, focused }) => (
                    <View style={styles.iconWrapper}>
                        {focused && <View style={[styles.activePill, { backgroundColor: Colors.primary + '30' }]} />}
                        <Ionicons name="book" size={24} color={color} />
                    </View>
                ),
            }}
        />,
        <Tabs.Screen
            key="settings"
            name="settings"
            options={{
                title: t('tabs.settings' as TranslationKey),
                tabBarIcon: ({ color, focused }) => (
                    <View style={styles.iconWrapper}>
                        {focused && <View style={[styles.activePill, { backgroundColor: Colors.primary + '30' }]} />}
                        <Ionicons name="settings" size={24} color={color} />
                    </View>
                ),
            }}
        />,
    ];

    if (isRTL) {
        screens.reverse();
    }

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarBackground: () => (
                    <BlurView
                        tint="dark"
                        intensity={80}
                        style={StyleSheet.absoluteFill}
                    />
                ),
                tabBarStyle: {
                    position: 'absolute',
                    bottom: 32,
                    marginHorizontal: 24, // Reduced margin to widen the bar slightly
                    height: 72,
                    backgroundColor: 'rgba(20, 23, 35, 0.95)', // near solid glass
                    borderRadius: 36,
                    borderTopWidth: 0,
                    overflow: 'hidden', // clips the blur
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1,
                    paddingBottom: 10,
                    paddingTop: 10,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 10 },
                    shadowOpacity: 0.5,
                    shadowRadius: 20,
                    elevation: 15,
                },
                tabBarShowLabel: true,
                tabBarActiveTintColor: Colors.primary,
                tabBarInactiveTintColor: Colors.textMuted,
                tabBarLabelStyle: {
                    fontSize: 10,
                    fontWeight: '700',
                    marginTop: 4,
                },
            }}
        >
            {screens}
        </Tabs>
    );
}

const styles = StyleSheet.create({
    iconWrapper: {
        width: 36,
        height: 36,
        alignItems: 'center',
        justifyContent: 'center',
    },
    activePill: {
        position: 'absolute',
        width: 36,
        height: 36,
        borderRadius: 18,
    },
});
