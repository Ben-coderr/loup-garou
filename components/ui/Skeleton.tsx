import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, ViewStyle, Animated, Easing } from 'react-native';
import { Colors, BorderRadius } from '../../constants/theme';

interface SkeletonProps {
    width?: number | string;
    height?: number;
    borderRadius?: number;
    style?: ViewStyle;
}

export function Skeleton({ width = '100%', height = 16, borderRadius = BorderRadius.sm, style }: SkeletonProps) {
    const shimmerAnim = useRef(new Animated.Value(0.4)).current;

    useEffect(() => {
        const loop = Animated.loop(
            Animated.sequence([
                Animated.timing(shimmerAnim, {
                    toValue: 1,
                    duration: 800,
                    easing: Easing.ease,
                    useNativeDriver: true,
                }),
                Animated.timing(shimmerAnim, {
                    toValue: 0.4,
                    duration: 800,
                    easing: Easing.ease,
                    useNativeDriver: true,
                }),
            ])
        );
        loop.start();

        return () => loop.stop();
    }, [shimmerAnim]);

    return (
        <Animated.View
            style={[
                {
                    width: width as any,
                    height,
                    borderRadius,
                    backgroundColor: Colors.surfaceHighlight,
                    opacity: shimmerAnim,
                },
                style,
            ]}
        />
    );
}

interface SkeletonGroupProps {
    count?: number;
    gap?: number;
    itemHeight?: number;
    style?: ViewStyle;
}

export function SkeletonGroup({ count = 3, gap = 8, itemHeight = 60, style }: SkeletonGroupProps) {
    return (
        <View style={[{ gap }, style]}>
            {Array.from({ length: count }).map((_, i) => (
                <Skeleton key={i} height={itemHeight} borderRadius={BorderRadius.md} />
            ))}
        </View>
    );
}
