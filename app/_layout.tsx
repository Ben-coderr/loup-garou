import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, I18nManager } from 'react-native';
import { initDB } from '../db/database';
import { Colors } from '../constants/theme';
import { useSettingsStore } from '../store/settingsStore';

export default function RootLayout() {
    const { language } = useSettingsStore();
    const isRTL = language === 'ar';

    useEffect(() => {
        initDB().catch(console.error);
    }, []);

    useEffect(() => {
        if (I18nManager.isRTL !== isRTL) {
            I18nManager.allowRTL(isRTL);
            I18nManager.forceRTL(isRTL);
        }
    }, [isRTL]);

    return (
        <View style={{ flex: 1, backgroundColor: Colors.background, direction: isRTL ? 'rtl' : 'ltr' }}>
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
