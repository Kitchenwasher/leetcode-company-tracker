/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Canonical EdgeCase — Swiss Lab v2 Dual-Theme Tokens
        ec: {
          canvas: 'var(--ec-canvas)',
          rail: 'var(--ec-rail)',
          panel: 'var(--ec-panel)',
          sunken: 'var(--ec-sunken)',
          contrast: 'var(--ec-contrast)',
          'on-contrast': 'var(--ec-on-contrast)',
          'contrast-muted': 'var(--ec-contrast-muted)',
          'contrast-border': 'var(--ec-contrast-border)',
          ink: 'var(--ec-ink)',
          'ink-2': 'var(--ec-ink-2)',
          'ink-3': 'var(--ec-ink-3)',
          hairline: 'var(--ec-hairline)',
          'hairline-strong': 'var(--ec-hairline-strong)',
          accent: 'var(--ec-accent)',
          'accent-hover': 'var(--ec-accent-hover)',
          'on-accent': 'var(--ec-on-accent)',
          'accent-soft': 'var(--ec-accent-soft)',
          easy: 'var(--ec-easy)',
          'easy-bg': 'var(--ec-easy-bg)',
          medium: 'var(--ec-medium)',
          'medium-bg': 'var(--ec-medium-bg)',
          hard: 'var(--ec-hard)',
          'hard-bg': 'var(--ec-hard-bg)',
        },

        // Mapped legacy tokens so secondary modals & components inherit Swiss Lab v2 seamlessly
        background: 'var(--ec-canvas)',
        surface: 'var(--ec-panel)',
        surfaceElevated: 'var(--ec-sunken)',
        border: 'var(--ec-hairline)',
        borderActive: 'var(--ec-accent)',

        primary: 'var(--ec-accent)',
        primaryHover: 'var(--ec-accent-hover)',
        primaryLight: 'var(--ec-accent)',
        primaryDim: 'var(--ec-accent-hover)',

        easy: 'var(--ec-easy)',
        medium: 'var(--ec-medium)',
        hard: 'var(--ec-hard)',

        error: 'var(--ec-hard)',

        textPrimary: 'var(--ec-ink)',
        textSecondary: 'var(--ec-ink-2)',
        textMuted: 'var(--ec-ink-3)',

        dark: {
          50: '#ECE6DC',
          100: '#DDD6C9',
          200: '#C4BCAD',
          800: '#27231F',
          850: '#1F1C19',
          900: '#161412',
          950: '#11100E',
        },
      },
      fontFamily: {
        sans: ['"Space Grotesk"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
        display: ['"Space Grotesk"', 'sans-serif'],
      },
      borderRadius: {
        ec: '4px',
        'ec-md': '8px',
      },
      boxShadow: {
        tactile: '3px 3px 0px var(--ec-shadow-ink)',
        'tactile-sm': '2px 2px 0px var(--ec-shadow-ink)',
        card: 'none',
        'card-hover': 'none',
      },
      animation: {
        'fade-in': 'fadeIn 0.18s cubic-bezier(0.2, 0, 0, 1)',
        'scale-in': 'scaleIn 0.16s cubic-bezier(0.2, 0, 0, 1)',
        'pulse-subtle': 'pulseSubtle 2s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.98)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' },
        },
      },
    },
  },
  plugins: [],
};
