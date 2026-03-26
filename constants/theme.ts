// ──────────────────────────────────────
// Loup Garou Leader — Premium Dark Theme
// ──────────────────────────────────────

export const Colors = {
    // Primary palette (matching logo but brighter for UI contrast)
    primary: '#2B4DFF',       // bright electric blue against dark
    primaryDark: '#0B207E',   // dark blue from logo
    primaryLight: '#5C7AFF',
    primaryMuted: '#2B4DFF26', // 15% opacity

    // Secondary / Accents
    secondary: '#FF6584',     // coral pink accent
    accent: '#43E97B',        // mint green (success / CTA)

    // Neutrals - Near Black / Deepest Navy
    background: '#080911',      // very deep near-black
    surface: '#11131E',         // slightly elevated very dark blue/gray
    surfaceElevated: '#1A1D2B', // elevated card bg
    surfaceHighlight: '#222538',// hover / highlight

    // Borders
    border: '#24283B',          // clean low-contrast border
    borderLight: '#32374E',
    divider: '#1A1D2B',

    // Text
    textPrimary: '#FFFFFF',     // pure white
    textSecondary: '#A0A0C0',   // cool gray
    textMuted: '#68688A',       // darker gray
    textDark: '#3B3B5C',

    // Overlay
    overlay: 'rgba(0, 0, 0, 0.7)', // darker overlay

    // Semantic
    success: '#43E97B',
    warning: '#FFD166',
    danger: '#FF4D6D',
    error: '#FF4D6D',
    info: '#4CC9F0',

    // Game-specific status colors
    alive: '#43E97B',
    dead: '#6B7280',
    deadRed: '#FF4D6D',
    lover: '#FF6584',
    mayor: '#FFD166',
    werewolf: '#FF4D6D',
    villager: '#4CC9F0',

    // Phase indicators
    nightSky: '#1A1A2E',
    daySky: '#4B44CC',
    dusk: '#6C63FF',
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

export const Typography = {
    display: {
        fontSize: 32,
        fontWeight: '800' as const,
        letterSpacing: -0.5,
        color: Colors.textPrimary,
    },
    h1: {
        fontSize: 26,
        fontWeight: '700' as const,
        color: Colors.textPrimary,
    },
    h2: {
        fontSize: 22,
        fontWeight: '700' as const,
        color: Colors.textPrimary,
    },
    h3: {
        fontSize: 18,
        fontWeight: '600' as const,
        color: Colors.textPrimary,
    },
    body: {
        fontSize: 15,
        fontWeight: '400' as const,
        lineHeight: 22,
        color: Colors.textPrimary,
    },
    caption: {
        fontSize: 12,
        fontWeight: '400' as const,
        color: Colors.textSecondary,
    },
    label: {
        fontSize: 13,
        fontWeight: '600' as const,
        letterSpacing: 0.5,
        textTransform: 'uppercase' as const,
        color: Colors.textSecondary,
    },
};

export const Shadow = {
    sm: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 3,
    },
    md: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    lg: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
    glow: (color: string) => ({
        shadowColor: color,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 12,
        elevation: 8,
    }),
    primary: {
        shadowColor: '#6C63FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 12,
        elevation: 6,
    },
};
