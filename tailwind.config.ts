import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark:     '#000000',
          darker:   '#000000',
          teal:     '#00BFA5',
          'teal-d': '#007A6C',
          orange:   '#FF6B35',
          gold:     '#F7C948',
          red:      '#E53935',
        },
      },
      fontFamily: {
        syne: ['var(--font-syne)', 'sans-serif'],
        sans: ['var(--font-dm)', 'sans-serif'],
      },
      keyframes: {
        kenBurns: {
          '0%':   { transform: 'scale(1.0)' },
          '100%': { transform: 'scale(1.08)' },
        },
        dashMove: {
          to: { strokeDashoffset: '-20' },
        },
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        pulse3: {
          '0%,100%': { opacity: '0.6' },
          '50%':     { opacity: '1' },
        },
      },
      animation: {
        'ken-burns':  'kenBurns 20s ease-in-out infinite alternate',
        'dash-move':  'dashMove 1.6s linear infinite',
        'fade-up':    'fadeUp 0.7s ease forwards',
        'pulse-slow': 'pulse3 2.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
