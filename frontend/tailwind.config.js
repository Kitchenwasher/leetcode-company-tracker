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
        // Canonical EdgeCase — Swiss Lab v2 Dual-Theme RGB Tokens
        // Enables Tailwind v3 opacity modifiers (e.g. border-ec-easy/25, bg-ec-sunken/50)
        // cleanly across Warm Stone, Warm Taupe, AND Anodized Dark!
        ec: {
          canvas: 'rgb(var(--ec-canvas-rgb) / <alpha-value>)',
          rail: 'rgb(var(--ec-rail-rgb) / <alpha-value>)',
          panel: 'rgb(var(--ec-panel-rgb) / <alpha-value>)',
          sunken: 'rgb(var(--ec-sunken-rgb) / <alpha-value>)',
          contrast: 'rgb(var(--ec-contrast-rgb) / <alpha-value>)',
          'on-contrast': 'rgb(var(--ec-on-contrast-rgb) / <alpha-value>)',
          'contrast-muted': 'rgb(var(--ec-contrast-muted-rgb) / <alpha-value>)',
          'contrast-border': 'rgb(var(--ec-contrast-border-rgb) / <alpha-value>)',
          ink: 'rgb(var(--ec-ink-rgb) / <alpha-value>)',
          'ink-2': 'rgb(var(--ec-ink-2-rgb) / <alpha-value>)',
          'ink-3': 'rgb(var(--ec-ink-3-rgb) / <alpha-value>)',
          hairline: 'rgb(var(--ec-hairline-rgb) / <alpha-value>)',
          'hairline-strong': 'rgb(var(--ec-hairline-strong-rgb) / <alpha-value>)',
          accent: 'rgb(var(--ec-accent-rgb) / <alpha-value>)',
          'accent-hover': 'rgb(var(--ec-accent-hover-rgb) / <alpha-value>)',
          'on-accent': 'rgb(var(--ec-on-accent-rgb) / <alpha-value>)',
          'accent-soft': 'var(--ec-accent-soft)',
          easy: 'rgb(var(--ec-easy-rgb) / <alpha-value>)',
          'easy-bg': 'var(--ec-easy-bg)',
          medium: 'rgb(var(--ec-medium-rgb) / <alpha-value>)',
          'medium-bg': 'var(--ec-medium-bg)',
          hard: 'rgb(var(--ec-hard-rgb) / <alpha-value>)',
          'hard-bg': 'var(--ec-hard-bg)',
        },

        // Mapped legacy tokens with full RGB opacity modifier support
        background: 'rgb(var(--ec-canvas-rgb) / <alpha-value>)',
        surface: 'rgb(var(--ec-panel-rgb) / <alpha-value>)',
        surfaceElevated: 'rgb(var(--ec-sunken-rgb) / <alpha-value>)',
        border: 'rgb(var(--ec-hairline-rgb) / <alpha-value>)',
        borderActive: 'rgb(var(--ec-accent-rgb) / <alpha-value>)',

        primary: 'rgb(var(--ec-accent-rgb) / <alpha-value>)',
        accent: 'rgb(var(--ec-accent-rgb) / <alpha-value>)',
        primaryHover: 'rgb(var(--ec-accent-hover-rgb) / <alpha-value>)',
        primaryLight: 'rgb(var(--ec-accent-rgb) / <alpha-value>)',
        primaryDim: 'rgb(var(--ec-accent-hover-rgb) / <alpha-value>)',

        easy: 'rgb(var(--ec-easy-rgb) / <alpha-value>)',
        medium: 'rgb(var(--ec-medium-rgb) / <alpha-value>)',
        hard: 'rgb(var(--ec-hard-rgb) / <alpha-value>)',
        error: 'rgb(var(--ec-hard-rgb) / <alpha-value>)',

        textPrimary: 'rgb(var(--ec-ink-rgb) / <alpha-value>)',
        textSecondary: 'rgb(var(--ec-ink-2-rgb) / <alpha-value>)',
        textMuted: 'rgb(var(--ec-ink-3-rgb) / <alpha-value>)',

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
