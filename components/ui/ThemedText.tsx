import React from 'react';
import { Text as RNText, TextProps as RNTextProps, StyleSheet } from 'react-native';
import { useSettingsStore } from '../../store/settingsStore';

export function ThemedText(props: RNTextProps) {
    const { language } = useSettingsStore();
    const isArabic = language === 'ar';

    if (!isArabic) {
        return <RNText {...props} />;
    }

    const flatStyle = StyleSheet.flatten(props.style || {}) as any;
    let fontFamily = 'Cairo_400Regular';

    if (flatStyle.fontWeight === 'bold' || flatStyle.fontWeight === '700' || flatStyle.fontWeight === '800' || flatStyle.fontWeight === '900') {
        fontFamily = 'Cairo_700Bold';
    } else if (flatStyle.fontWeight === '600' || flatStyle.fontWeight === '500') {
        fontFamily = 'Cairo_600SemiBold';
    }

    // Keep original style but override fontFamily, and remove fontWeight to avoid conflicts on Android
    const newStyle: any = [
        props.style,
        { 
            fontFamily, 
            fontWeight: undefined,
            textAlign: isArabic ? (flatStyle.textAlign === 'center' ? 'center' : 'right') : flatStyle.textAlign,
            writingDirection: (isArabic ? 'rtl' : 'ltr') as 'rtl' | 'ltr'
        }
    ];

    return <RNText {...props} style={newStyle} />;
}
