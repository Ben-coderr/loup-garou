import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Colors, BorderRadius, Spacing, Shadow } from '../../constants/theme';

interface CardProps {
    children: React.ReactNode;
    style?: ViewStyle;
    elevated?: boolean;
}

export function Card({ children, style, elevated = false }: CardProps) {
    return (
        <View
            style={[
                styles.container,
                elevated && styles.elevated,
                elevated && Shadow.md,
                style,
            ]}
        >
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: Colors.border,
        padding: Spacing.md,
    },
    elevated: {
        backgroundColor: Colors.surfaceElevated,
        borderColor: Colors.borderLight,
    },
});
