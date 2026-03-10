// ──────────────────────────────────────
// Loup Garou Leader — Dark Theme
// ──────────────────────────────────────

export const Colors = {
    // Base palette — deep purple/black (darkness-first UI)
    background: '#0d0a14',
    surface: '#1a1025',
    surfaceElevated: '#241a33',
    surfaceHighlight: '#2e2240',

    // Primary accents
    primary: '#8b5cf6',       // vivid purple
    primaryLight: '#a78bfa',
    primaryDark: '#6d28d9',
    primaryMuted: '#4c1d95',

    // Secondary
    secondary: '#c084fc',     // lighter purple
    accent: '#e879f9',        // magenta/fuchsia accent

    // Status colors
    alive: '#22c55e',         // green
    dead: '#6b7280',          // grey
    deadRed: '#ef4444',       // red
    lover: '#f472b6',         // pink
    mayor: '#fbbf24',         // gold
    werewolf: '#dc2626',      // red
    villager: '#3b82f6',      // blue

    // Text
    textPrimary: '#f5f3ff',
    textSecondary: '#c4b5fd',
    textMuted: '#7c6f99',
    textDark: '#3b3252',

    // UI elements
    border: '#362a4a',
    borderLight: '#4a3d63',
    divider: '#2a1f3d',
    overlay: 'rgba(13, 10, 20, 0.85)',

    // Alerts
    success: '#22c55e',
    warning: '#f59e0b',
    danger: '#ef4444',
    info: '#3b82f6',

    // Night/Day phase indicators
    nightSky: '#1e1b4b',
    daySky: '#4338ca',
    dusk: '#581c87',
};

export const Spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
};

export const BorderRadius = {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 999,
};

export const FontSize = {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 18,
    xl: 22,
    xxl: 28,
    hero: 36,
};

export const Shadow = {
    sm: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 3,
    },
    md: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 6,
    },
    glow: (color: string) => ({
        shadowColor: color,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 12,
        elevation: 8,
    }),
};
