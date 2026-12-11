/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#0E0D0B',
        surface: '#161411',
        elevated: '#1E1B17',
        stone: {
          DEFAULT: '#F2ECE2',
          surface: '#E7DFD2',
        },
        ink: {
          light: '#EAE3D7',
          'light-muted': '#9D9589',
          dark: '#151310',
          'dark-muted': '#5C554C',
        },
        brass: {
          DEFAULT: '#C5A26E',
          hover: '#D4B483',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Manrope', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderColor: {
        'hairline-dark': 'rgba(234, 227, 215, 0.11)',
        'hairline-light': 'rgba(21, 19, 16, 0.12)',
      },
      transitionTimingFunction: {
        architectural: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
