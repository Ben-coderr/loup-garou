import { ThemedText as Text } from './ThemedText';
import React, { useRef } from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle, TextStyle, ActivityIndicator, Animated } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Colors, BorderRadius, FontSize, Spacing, Shadow } from '../../constants/theme';
import { useTranslation } from '../../hooks/useTranslation';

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
    const { isRTL } = useTranslation();
    const scaleAnim = useRef(new Animated.Value(1)).current;

    const handlePressIn = () => {
        Animated.spring(scaleAnim, {
            toValue: 0.96,
            useNativeDriver: true,
            speed: 50,
            bounciness: 4,
        }).start();
    };

    const handlePressOut = () => {
        Animated.spring(scaleAnim, {
            toValue: 1,
            useNativeDriver: true,
            speed: 50,
            bounciness: 4,
        }).start();
    };

    const handlePress = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
    };

    const variantStyles: Record<string, ViewStyle> = {
        primary: {
            backgroundColor: Colors.primary,
            ...Shadow.primary,
        },
        secondary: {
            backgroundColor: 'transparent',
            borderWidth: 1.5,
            borderColor: Colors.primary,
        },
        danger: {
            backgroundColor: Colors.danger,
            ...Shadow.sm,
        },
        ghost: {
            backgroundColor: 'transparent',
        },
    };

    const textVariantStyles: Record<string, TextStyle> = {
        primary: { color: Colors.textPrimary },
        secondary: { color: Colors.primary },
        danger: { color: Colors.textPrimary },
        ghost: { color: Colors.primaryLight },
    };

    const sizeStyles: Record<string, { container: ViewStyle; text: TextStyle }> = {
        sm: {
            container: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md },
            text: { fontSize: FontSize.sm },
        },
        md: {
            container: { paddingVertical: 14, paddingHorizontal: Spacing.lg },
            text: { fontSize: FontSize.md },
        },
        lg: {
            container: { paddingVertical: 14, paddingHorizontal: Spacing.xl },
            text: { fontSize: 16 },
        },
    };

    return (
        <Animated.View style={{ transform: [{ scale: scaleAnim }], width: fullWidth ? '100%' : undefined }}>
            <TouchableOpacity
                onPress={handlePress}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                disabled={disabled || loading}
                activeOpacity={0.9}
                style={[
                    styles.base,
                    variantStyles[variant],
                    sizeStyles[size].container,
                    fullWidth && styles.fullWidth,
                    disabled && styles.disabled,
                    isRTL && { flexDirection: 'row-reverse' },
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
                                textVariantStyles[variant],
                                icon ? (isRTL ? { marginRight: Spacing.sm } : { marginLeft: Spacing.sm }) : null,
                            ]}
                        >
                            {title}
                        </Text>
                    </>
                )}
            </TouchableOpacity>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    base: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 14,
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
