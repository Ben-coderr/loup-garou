import { ThemedText as Text } from './ThemedText';
import React from 'react';
import { View, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { BorderRadius } from '../../constants/theme';

interface BadgeProps {
    text: string;
    color: string;
    style?: ViewStyle;
    textStyle?: TextStyle;
}

export function Badge({ text, color, style, textStyle }: BadgeProps) {
    return (
        <View style={[styles.container, { backgroundColor: color + '33' }, style]}>
            <Text style={[styles.text, { color }, textStyle]}>{text}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        borderRadius: BorderRadius.full,
        paddingHorizontal: 8,
        paddingVertical: 3,
        alignSelf: 'flex-start',
    },
    text: {
        fontSize: 11,
        fontWeight: '700',
    },
});
