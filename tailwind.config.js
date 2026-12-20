/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Semantic white theme design system tokens
        paper: '#FFFFFF',
        cream: '#FFFFFF',
        surface: '#F8FAFC',
        'surface-muted': '#F1F5F9',
        ink: '#1E293B',
        'ink-secondary': '#475569',
        forest: '#263E36',
        teal: '#315B60',
        terracotta: {
          DEFAULT: '#B66E50',
          dark: '#9E5A3E',
          soft: '#FBF3EC',
        },
        brass: {
          DEFAULT: '#E6B64F',
          light: '#F0CA73',
          dark: '#9A6F18',
        },
        stone: '#64748B',
        hairline: '#E2E8F0',
        'border-subtle': '#E2E8F0',

        // Inverse / photographic overlay tokens preserved for hero & imagery legibility
        obsidian: '#0F172A',
        midnight: '#1E293B',
        ocean: '#243934',
        'cinema-card': '#1E293B',
        'deep-teal': '#2A4B4E',
        ivory: '#F8FAFC',
        'soft-white': '#F8FAFC',
        gold: {
          DEFAULT: '#E6B64F',
          dark: '#D4A13A',
          deep: '#9A6F18',
        },
        'muted-grey': '#64748B',
        'slate-mist': '#475569',
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
        poster: ['Oswald', 'sans-serif'],
        sans: ['Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['IBM Plex Mono', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        editorial: '0 8px 24px -10px rgba(15, 23, 42, 0.08), 0 2px 6px -2px rgba(15, 23, 42, 0.04)',
        'editorial-lg': '0 20px 44px -16px rgba(15, 23, 42, 0.12), 0 4px 12px -4px rgba(15, 23, 42, 0.05)',
        'gold-glow': '0 10px 26px -10px rgba(230, 182, 79, 0.35)',
        cinema: '0 20px 44px -18px rgba(15, 23, 42, 0.25)',
        'card-3d': '0 18px 36px -14px rgba(15, 23, 42, 0.28)',
      },
      transitionTimingFunction: {
        'out-editorial': 'cubic-bezier(0.23, 1, 0.32, 1)',
        drawer: 'cubic-bezier(0.32, 0.72, 0, 1)',
      },
      keyframes: {
        'cloud-drift-slow': {
          '0%': { transform: 'translate3d(-4%, 0, 0) scale(1.04)' },
          '50%': { transform: 'translate3d(3%, -1%, 0) scale(1.06)' },
          '100%': { transform: 'translate3d(-4%, 0, 0) scale(1.04)' },
        },
        'cloud-drift-alt': {
          '0%': { transform: 'translate3d(3%, 0.5%, 0) scale(1.03)' },
          '50%': { transform: 'translate3d(-3%, -0.5%, 0) scale(1.05)' },
          '100%': { transform: 'translate3d(3%, 0.5%, 0) scale(1.03)' },
        },
        'slow-zoom': {
          '0%': { transform: 'scale(1)' },
          '100%': { transform: 'scale(1.05)' },
        },
      },
      animation: {
        'cloud-slow': 'cloud-drift-slow 46s ease-in-out infinite',
        'cloud-alt': 'cloud-drift-alt 56s ease-in-out infinite',
        'slow-zoom': 'slow-zoom 18s ease-out forwards',
      },
    },
  },
  plugins: [],
};
