/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0a0c10',
        accent: '#00ff88',
        warning: '#f59e0b',
        critical: '#ef4444',
        panel: 'rgba(15, 20, 28, 0.75)',
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'monospace'],
        heading: ['Syne', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
      },
      animation: {
        glow: 'glow 2s ease-in-out infinite alternate',
        blink: 'blink 1s step-end infinite',
        flow: 'flow 1.5s linear infinite',
        count: 'count 2s ease-out forwards',
        fadeUp: 'fadeUp 0.6s ease-out forwards',
        pulseBorder: 'pulseBorder 2s ease-in-out infinite',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px #00ff8844, 0 0 10px #00ff8822' },
          '100%': { boxShadow: '0 0 15px #00ff8866, 0 0 30px #00ff8833' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        flow: {
          '0%': { strokeDashoffset: '20' },
          '100%': { strokeDashoffset: '0' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseBorder: {
          '0%, 100%': { borderColor: '#00ff8844' },
          '50%': { borderColor: '#00ff88aa' },
        },
      },
    },
  },
  plugins: [],
};
