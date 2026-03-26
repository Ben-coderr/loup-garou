let Audio: any = null;
try {
    Audio = require('expo-av').Audio;
} catch (e) {
    console.warn("expo-av not found or failed to load. Audio features will be disabled.");
}

import * as Haptics from 'expo-haptics';
import { useSettingsStore } from '../store/settingsStore';
let backgroundMusic: any = null;
let isMusicInitialized = false;

// Initialize audio settings
export const initAudio = async () => {
    if (isMusicInitialized || !Audio) return;
    
    try {
        await Audio.setAudioModeAsync({
            playsInSilentModeIOS: true,
            staysActiveInBackground: false,
            shouldDuckAndroid: true,
        });
        isMusicInitialized = true;
    } catch (e) {
        console.warn('Audio API init failed', e);
    }
};

// Play or stop background music based on settings
export const updateBackgroundMusic = async () => {
    if (!Audio) return;
    
    const { soundEnabled } = useSettingsStore.getState();

    if (soundEnabled) {
        if (!backgroundMusic) {
            try {
                // Determine if we should load local asset or use a dummy sound for testing
                // In a real app we'd `require('../assets/sounds/bgm.mp3')`
                // Using a remote royalty-free loop just for prototype demonstration if assets don't exist
                const { sound } = await Audio.Sound.createAsync(
                    { uri: 'https://cdn.pixabay.com/download/audio/2022/10/25/audio_2d81eb081b.mp3?filename=dark-ambient-128821.mp3' },
                    { shouldPlay: true, isLooping: true, volume: 0.3 }
                );
                backgroundMusic = sound;
            } catch (e) {
                console.warn('Could not load background music', e);
            }
        } else {
            await backgroundMusic.playAsync();
        }
    } else {
        if (backgroundMusic) {
            await backgroundMusic.stopAsync();
        }
    }
};

// Clean up resources on unmount
export const stopAndUnloadMusic = async () => {
    if (backgroundMusic) {
        await backgroundMusic.stopAsync();
        await backgroundMusic.unloadAsync();
        backgroundMusic = null;
    }
};

// Haptic helpers
export const triggerLightHaptic = () => {
    const { hapticsEnabled } = useSettingsStore.getState();
    if (hapticsEnabled) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
};

export const triggerMediumHaptic = () => {
    const { hapticsEnabled } = useSettingsStore.getState();
    if (hapticsEnabled) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }
};

export const triggerHeavyHaptic = () => {
    const { hapticsEnabled } = useSettingsStore.getState();
    if (hapticsEnabled) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
    }
};

export const triggerSuccessHaptic = () => {
    const { hapticsEnabled } = useSettingsStore.getState();
    if (hapticsEnabled) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
};

export const triggerErrorHaptic = () => {
    const { hapticsEnabled } = useSettingsStore.getState();
    if (hapticsEnabled) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    }
};
