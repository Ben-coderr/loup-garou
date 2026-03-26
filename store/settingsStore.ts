import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface SettingsState {
    theme: 'dark' | 'light' | 'high-contrast';
    soundEnabled: boolean;
    hapticsEnabled: boolean;
    language: 'en' | 'fr' | 'ar';
    discussionTimerMinutes: number;
    customTimers: number[];
    tieBreakRule: 'revote' | 'no-elimination' | 'scapegoat';
    autoRevealRole: boolean;
    defaultGameMode: 'physical' | 'digital';
    wakeOrder: 'standard' | 'custom';
    sorcierePots: { heal: number; poison: number };
    usualPlayers: string[];
    // Addendum A role settings
    loupNoirInfectionEnabled: boolean;       // default false
    loupRougeCanBlockWolves: boolean;        // default true
    loupRougeCanBlockSelf: boolean;          // default false
    commissaireRevealsRole: boolean;         // default false
    commissaireCanInterrogateWolves: boolean; // default true
    commissaireCanInterrogateSelf: boolean;   // default false
}

interface SettingsActions {
    setTheme: (theme: SettingsState['theme']) => void;
    toggleSound: () => void;
    toggleHaptics: () => void;
    setLanguage: (lang: SettingsState['language']) => void;
    setDiscussionTimer: (mins: number) => void;
    setCustomTimers: (timers: number[]) => void;
    setTieBreakRule: (rule: SettingsState['tieBreakRule']) => void;
    setAutoRevealRole: (v: boolean) => void;
    setDefaultGameMode: (mode: SettingsState['defaultGameMode']) => void;
    setWakeOrder: (order: SettingsState['wakeOrder']) => void;
    setSorcierePots: (pots: SettingsState['sorcierePots']) => void;
    addUsualPlayer: (name: string) => void;
    addUsualPlayers: (names: string[]) => void;
    removeUsualPlayer: (name: string) => void;
    setUsualPlayers: (players: string[]) => void;
    // Addendum A setters
    setLoupNoirInfectionEnabled: (v: boolean) => void;
    setLoupRougeCanBlockWolves: (v: boolean) => void;
    setLoupRougeCanBlockSelf: (v: boolean) => void;
    setCommissaireRevealsRole: (v: boolean) => void;
    setCommissaireCanInterrogateWolves: (v: boolean) => void;
    setCommissaireCanInterrogateSelf: (v: boolean) => void;
}

type SettingsStore = SettingsState & SettingsActions;

export const useSettingsStore = create<SettingsStore>()(
    persist(
        (set) => ({
            theme: 'dark',
            soundEnabled: true,
            hapticsEnabled: true,
            language: 'en',
            discussionTimerMinutes: 5,
            customTimers: [],
            tieBreakRule: 'revote',
            autoRevealRole: false,
            defaultGameMode: 'physical',
            wakeOrder: 'standard',
            sorcierePots: { heal: 2, poison: 2 },
            usualPlayers: [],
            // Addendum A defaults
            loupNoirInfectionEnabled: false,
            loupRougeCanBlockWolves: true,
            loupRougeCanBlockSelf: false,
            commissaireRevealsRole: false,
            commissaireCanInterrogateWolves: true,
            commissaireCanInterrogateSelf: false,

            setTheme: (theme) => set({ theme }),
            toggleSound: () => set(s => ({ soundEnabled: !s.soundEnabled })),
            toggleHaptics: () => set(s => ({ hapticsEnabled: !s.hapticsEnabled })),
            setLanguage: (language) => set({ language }),
            setDiscussionTimer: (mins) => set({ discussionTimerMinutes: mins }),
            setCustomTimers: (timers) => set({ customTimers: timers }),
            setTieBreakRule: (rule) => set({ tieBreakRule: rule }),
            setAutoRevealRole: (v) => set({ autoRevealRole: v }),
            setDefaultGameMode: (mode) => set({ defaultGameMode: mode }),
            setWakeOrder: (order) => set({ wakeOrder: order }),
            setSorcierePots: (pots) => set({ sorcierePots: pots }),
            addUsualPlayer: (name) => set(s => {
                if (s.usualPlayers.includes(name)) return s;
                return { usualPlayers: [...s.usualPlayers, name] };
            }),
            addUsualPlayers: (names: string[]) => set(s => {
                const newNames = names.filter(n => !s.usualPlayers.includes(n));
                if (newNames.length === 0) return s;
                return { usualPlayers: [...s.usualPlayers, ...newNames] };
            }),
            removeUsualPlayer: (name) => set(s => ({
                usualPlayers: s.usualPlayers.filter(n => n !== name)
            })),
            setUsualPlayers: (players) => set({ usualPlayers: players }),
            // Addendum A setters
            setLoupNoirInfectionEnabled: (v) => set({ loupNoirInfectionEnabled: v }),
            setLoupRougeCanBlockWolves: (v) => set({ loupRougeCanBlockWolves: v }),
            setLoupRougeCanBlockSelf: (v) => set({ loupRougeCanBlockSelf: v }),
            setCommissaireRevealsRole: (v) => set({ commissaireRevealsRole: v }),
            setCommissaireCanInterrogateWolves: (v) => set({ commissaireCanInterrogateWolves: v }),
            setCommissaireCanInterrogateSelf: (v) => set({ commissaireCanInterrogateSelf: v }),
        }),
        {
            name: 'settings-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
