import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, I18nManager } from 'react-native';
import { useFonts } from 'expo-font';
import { Cairo_400Regular, Cairo_600SemiBold, Cairo_700Bold } from '@expo-google-fonts/cairo';
import { initDB } from '../db/database';
import { Colors } from '../constants/theme';
import { useSettingsStore } from '../store/settingsStore';
import { initAudio, updateBackgroundMusic, stopAndUnloadMusic } from '../utils/audio';

export default function RootLayout() {
    const { language, soundEnabled } = useSettingsStore();
    const isRTL = language === 'ar';
    const [fontsLoaded] = useFonts({
        Cairo_400Regular,
        Cairo_600SemiBold,
        Cairo_700Bold,
    });

    useEffect(() => {
        initDB().catch(console.error);
        
        // Initialize audio system
        initAudio().then(() => updateBackgroundMusic());

        return () => {
            stopAndUnloadMusic();
        };
    }, []);

    // Re-evaluate music when sound toggle changes
    useEffect(() => {
        updateBackgroundMusic();
    }, [soundEnabled]);

    // NOTE: I18nManager.forceRTL removed — it's a global API that partially
    // takes effect without restart, causing double-reversal and contamination.
    // All RTL is handled via explicit flexDirection/textAlign overrides.

    if (!fontsLoaded) {
        return null; // Keep splash screen visible while fonts load
    }

    return (
        <View key={language} style={{ flex: 1, backgroundColor: Colors.background }}>
            <StatusBar style="light" />
            <Stack
                screenOptions={{
                    headerShown: false,
                    contentStyle: { backgroundColor: Colors.background },
                    animation: 'slide_from_right',
                }}
            />
        </View>
    );
}
