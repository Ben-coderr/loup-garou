import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { initDB } from '../db/database';
import { Colors } from '../constants/theme';

export default function RootLayout() {
    useEffect(() => {
        initDB().catch(console.error);
    }, []);

    return (
        <View style={{ flex: 1, backgroundColor: Colors.background }}>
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
