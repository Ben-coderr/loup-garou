import { create } from 'zustand';

interface SettingsState {
    theme: 'dark' | 'light' | 'high-contrast';
    soundEnabled: boolean;
    hapticsEnabled: boolean;
    language: 'en' | 'fr' | 'ar';
    discussionTimerMinutes: number;
    tieBreakRule: 'revote' | 'no-elimination' | 'scapegoat';
    autoRevealRole: boolean;
}

interface SettingsActions {
    setTheme: (theme: SettingsState['theme']) => void;
    toggleSound: () => void;
    toggleHaptics: () => void;
    setLanguage: (lang: SettingsState['language']) => void;
    setDiscussionTimer: (mins: number) => void;
    setTieBreakRule: (rule: SettingsState['tieBreakRule']) => void;
    setAutoRevealRole: (v: boolean) => void;
}

type SettingsStore = SettingsState & SettingsActions;

export const useSettingsStore = create<SettingsStore>((set) => ({
    theme: 'dark',
    soundEnabled: true,
    hapticsEnabled: true,
    language: 'en',
    discussionTimerMinutes: 5,
    tieBreakRule: 'revote',
    autoRevealRole: false,

    setTheme: (theme) => set({ theme }),
    toggleSound: () => set(s => ({ soundEnabled: !s.soundEnabled })),
    toggleHaptics: () => set(s => ({ hapticsEnabled: !s.hapticsEnabled })),
    setLanguage: (language) => set({ language }),
    setDiscussionTimer: (mins) => set({ discussionTimerMinutes: mins }),
    setTieBreakRule: (rule) => set({ tieBreakRule: rule }),
    setAutoRevealRole: (v) => set({ autoRevealRole: v }),
}));
