/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './App.tsx',
    './index.tsx',
    './constants.tsx',
    './components/**/*.{ts,tsx}',
    './contexts/**/*.{ts,tsx}',
    './hooks/**/*.{ts,tsx}',
    './pages/**/*.{ts,tsx}',
    './services/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
    './utils/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
        arabic: ['Amiri Quran', 'Scheherazade New', 'Noto Naskh Arabic', 'Amiri', 'serif'],
      },
      colors: {
        'emerald-dark': '#036666',
        'emerald-light': '#99D5C9',
        'gold-light': '#FFD700',
        'gold-dark': '#D4AF37',
        'soft-white': '#FDFBF7',
        'dark-blue': '#0F172A',
        'dark-blue-card': '#1E293B',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out forwards',
        shake: 'shake 0.5s ease-in-out',
        blink: 'blink 1.5s infinite',
        'highlight-blink': 'highlightBlink 1.3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0', transform: 'scale(0.95)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '10%, 30%, 50%, 70%, 90%': { transform: 'translateX(-5px)' },
          '20%, 40%, 60%, 80%': { transform: 'translateX(5px)' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
        highlightBlink: {
          '0%, 100%': {
            opacity: '1',
            transform: 'scale(1)',
            boxShadow: '0 0 12px rgba(212, 175, 55, 0.55)',
          },
          '50%': {
            opacity: '0.35',
            transform: 'scale(0.985)',
            boxShadow: '0 0 22px rgba(16, 185, 129, 0.75)',
          },
        },
      },
    },
  },
  plugins: [],
};
