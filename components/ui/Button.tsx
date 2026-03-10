import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle, ActivityIndicator } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Colors, BorderRadius, FontSize, Spacing, Shadow } from '../../constants/theme';

interface ButtonProps {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    icon?: React.ReactNode;
    disabled?: boolean;
    loading?: boolean;
    style?: ViewStyle;
    fullWidth?: boolean;
}

export function Button({
    title,
    onPress,
    variant = 'primary',
    size = 'md',
    icon,
    disabled = false,
    loading = false,
    style,
    fullWidth = false,
}: ButtonProps) {
    const handlePress = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
    };

    const variantStyles: Record<string, ViewStyle> = {
        primary: {
            backgroundColor: Colors.primary,
            ...Shadow.sm,
        },
        secondary: {
            backgroundColor: Colors.surfaceElevated,
            borderWidth: 1,
            borderColor: Colors.border,
        },
        danger: {
            backgroundColor: Colors.danger,
            ...Shadow.sm,
        },
        ghost: {
            backgroundColor: 'transparent',
        },
    };

    const sizeStyles: Record<string, { container: ViewStyle; text: TextStyle }> = {
        sm: {
            container: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md },
            text: { fontSize: FontSize.sm },
        },
        md: {
            container: { paddingVertical: Spacing.md, paddingHorizontal: Spacing.lg },
            text: { fontSize: FontSize.md },
        },
        lg: {
            container: { paddingVertical: Spacing.lg, paddingHorizontal: Spacing.xl },
            text: { fontSize: FontSize.lg },
        },
    };

    return (
        <TouchableOpacity
            onPress={handlePress}
            disabled={disabled || loading}
            activeOpacity={0.7}
            style={[
                styles.base,
                variantStyles[variant],
                sizeStyles[size].container,
                fullWidth && styles.fullWidth,
                disabled && styles.disabled,
                style,
            ]}
        >
            {loading ? (
                <ActivityIndicator color={Colors.textPrimary} size="small" />
            ) : (
                <>
                    {icon}
                    <Text
                        style={[
                            styles.text,
                            sizeStyles[size].text,
                            variant === 'ghost' && { color: Colors.primaryLight },
                            icon ? { marginLeft: Spacing.sm } : null,
                        ]}
                    >
                        {title}
                    </Text>
                </>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    base: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: BorderRadius.md,
    },
    fullWidth: {
        width: '100%',
    },
    disabled: {
        opacity: 0.5,
    },
    text: {
        color: Colors.textPrimary,
        fontWeight: '700',
    },
});
