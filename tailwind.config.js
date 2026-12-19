/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Editorial Zolo tours & travels palette
        paper: '#F2EFE7',
        cream: '#FAF8F2',
        ink: '#172521',
        forest: '#263E36',
        teal: '#315B60',
        terracotta: {
          DEFAULT: '#B66E50',
          dark: '#9E5A3E',
          soft: '#F0E1D8',
        },
        brass: {
          DEFAULT: '#A58A58',
          light: '#C7AE7D',
          dark: '#745B32',
        },
        stone: '#5C645D',
        hairline: 'rgba(23, 37, 33, 0.14)',

        // Legacy token aliases remapped to the Zolo editorial palette
        // so all routes share one cohesive human-art-directed material system.
        obsidian: '#14201C',
        midnight: '#1B2A25',
        ocean: '#243934',
        'cinema-card': '#1F302B',
        'deep-teal': '#2A4B4E',
        ivory: '#F2EFE7',
        'soft-white': '#FAF8F2',
        gold: {
          DEFAULT: '#C7AE7D',
          dark: '#B29661',
          deep: '#745B32',
        },
        'muted-grey': '#9CA49B',
        'slate-mist': '#C8CEC5',
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
        poster: ['Oswald', 'sans-serif'],
        sans: ['Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['IBM Plex Mono', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        editorial: '0 12px 32px -12px rgba(23, 37, 33, 0.14)',
        'editorial-lg': '0 24px 56px -20px rgba(23, 37, 33, 0.22)',
        'gold-glow': '0 8px 24px -10px rgba(23, 37, 33, 0.28)',
        cinema: '0 20px 44px -18px rgba(20, 32, 28, 0.42)',
        'card-3d': '0 18px 36px -14px rgba(20, 32, 28, 0.45)',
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
