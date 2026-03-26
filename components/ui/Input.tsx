import React, { useState, useRef } from 'react';
import { View, TextInput, StyleSheet, ViewStyle, Animated, TextInputProps } from 'react-native';
import { Colors, BorderRadius, Spacing, FontSize, Shadow } from '../../constants/theme';

interface InputProps extends TextInputProps {
    leftIcon?: React.ReactNode;
    containerStyle?: ViewStyle;
}

export function Input({ leftIcon, containerStyle, style, onFocus, onBlur, ...props }: InputProps) {
    const [isFocused, setIsFocused] = useState(false);
    const glowAnim = useRef(new Animated.Value(0)).current;

    const handleFocus = (e: any) => {
        setIsFocused(true);
        Animated.timing(glowAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: false,
        }).start();
        onFocus?.(e);
    };

    const handleBlur = (e: any) => {
        setIsFocused(false);
        Animated.timing(glowAnim, {
            toValue: 0,
            duration: 200,
            useNativeDriver: false,
        }).start();
        onBlur?.(e);
    };

    const borderColor = glowAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [Colors.border, Colors.primary],
    });

    return (
        <Animated.View
            style={[
                styles.container,
                { borderColor },
                isFocused && Shadow.glow(Colors.primary),
                containerStyle,
            ]}
        >
            {leftIcon && <View style={styles.iconSlot}>{leftIcon}</View>}
            <TextInput
                style={[styles.input, style]}
                placeholderTextColor={Colors.textMuted}
                {...props}
            />
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surfaceElevated,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.border,
        paddingHorizontal: Spacing.md,
        gap: Spacing.sm,
    },
    iconSlot: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    input: {
        flex: 1,
        color: Colors.textPrimary,
        fontSize: FontSize.md,
        paddingVertical: 14,
    },
});
