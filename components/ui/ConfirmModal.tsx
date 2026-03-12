import { ThemedText as Text } from './ThemedText';
import React, { useRef, useEffect } from 'react';
import { Modal, View, StyleSheet, TouchableOpacity, Animated, Easing } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Colors, BorderRadius, FontSize, Spacing, Shadow } from '../../constants/theme';
import { useTranslation } from '../../hooks/useTranslation';

interface ConfirmModalProps {
    visible: boolean;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    variant?: 'danger' | 'primary';
    onConfirm: () => void;
    onCancel: () => void;
}

export function ConfirmModal({
    visible,
    title,
    message,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    variant = 'danger',
    onConfirm,
    onCancel,
}: ConfirmModalProps) {
    const { isRTL } = useTranslation();
    const slideAnim = useRef(new Animated.Value(300)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (visible) {
            Animated.parallel([
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 200,
                    useNativeDriver: true,
                }),
                Animated.spring(slideAnim, {
                    toValue: 0,
                    tension: 65,
                    friction: 11,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            slideAnim.setValue(300);
            fadeAnim.setValue(0);
        }
    }, [visible]);

    const handleConfirm = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        onConfirm();
    };

    return (
        <Modal visible={visible} transparent animationType="none">
            <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
                <Animated.View style={[styles.container, { transform: [{ translateY: slideAnim }] }]}>
                    {/* RTL Container applied to the main modal body */}
                    <View>
                        {/* Handle bar */}
                        <View style={styles.handleBar} />

                        <View style={styles.iconRow}>
                            <View style={[styles.iconCircle, { backgroundColor: variant === 'danger' ? Colors.danger + '20' : Colors.primary + '20' }]}>
                                <Ionicons
                                    name={variant === 'danger' ? 'warning' : 'checkmark-circle'}
                                    size={32}
                                    color={variant === 'danger' ? Colors.danger : Colors.primary}
                                />
                            </View>
                        </View>

                        <Text style={styles.title}>{title}</Text>
                        <Text style={styles.message}>{message}</Text>

                        <View style={styles.buttons}>
                            <TouchableOpacity style={styles.cancelBtn} onPress={onCancel} activeOpacity={0.7}>
                                <Text style={styles.cancelText}>{cancelText}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.confirmBtn, { backgroundColor: variant === 'danger' ? Colors.danger : Colors.primary }]}
                                onPress={handleConfirm}
                                activeOpacity={0.7}
                            >
                                <Text style={styles.confirmText}>{confirmText}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Animated.View>
            </Animated.View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: Colors.overlay,
        justifyContent: 'flex-end',
    },
    container: {
        backgroundColor: Colors.surfaceElevated,
        borderTopLeftRadius: BorderRadius.xl,
        borderTopRightRadius: BorderRadius.xl,
        padding: Spacing.lg,
        paddingBottom: Spacing.xxl,
        ...Shadow.lg,
    },
    handleBar: {
        width: 40,
        height: 4,
        borderRadius: 2,
        backgroundColor: Colors.border,
        alignSelf: 'center',
        marginBottom: Spacing.lg,
    },
    iconRow: {
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    iconCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        color: Colors.textPrimary,
        fontSize: FontSize.xl,
        fontWeight: '700',
        textAlign: 'center',
        marginBottom: Spacing.sm,
    },
    message: {
        color: Colors.textSecondary,
        fontSize: FontSize.md,
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: Spacing.lg,
    },
    buttons: {
        flexDirection: 'row',
        gap: Spacing.sm,
    },
    cancelBtn: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 14,
        backgroundColor: Colors.surfaceHighlight,
        alignItems: 'center',
    },
    cancelText: {
        color: Colors.textSecondary,
        fontSize: FontSize.md,
        fontWeight: '600',
    },
    confirmBtn: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 14,
        alignItems: 'center',
    },
    confirmText: {
        color: Colors.textPrimary,
        fontSize: FontSize.md,
        fontWeight: '700',
    },
});
