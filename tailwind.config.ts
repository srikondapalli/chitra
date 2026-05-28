import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        chitra: {
          50: '#f5f0fa',
          100: '#ebe1f5',
          200: '#d8c2eb',
          300: '#b388d9',
          400: '#9466c4',
          500: '#7b4fa2',
          600: '#634085',
          700: '#4a2c6e',
          800: '#321d4f',
          900: '#1a1025',
        },
        beige: {
          50: '#faf6ef',
          100: '#f5f0e8',
          200: '#e8dcc8',
          300: '#d6c4a3',
        },
      },
      animation: {
        'fade-in': 'fade-in 0.3s ease-out',
        'slide-up': 'slide-up 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        'page-flip-out': 'page-flip-out 0.35s forwards',
        'page-flip-in': 'page-flip-in 0.35s forwards',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'page-flip-out': {
          '0%': { transform: 'perspective(1500px) rotateY(0)', opacity: '1' },
          '100%': { transform: 'perspective(1500px) rotateY(-25deg)', opacity: '0' },
        },
        'page-flip-in': {
          '0%': { transform: 'perspective(1500px) rotateY(25deg)', opacity: '0' },
          '100%': { transform: 'perspective(1500px) rotateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
