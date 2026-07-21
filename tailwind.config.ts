import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9f4',
          100: '#dcf0e3',
          200: '#bce0cb',
          300: '#8dc9a8',
          400: '#5aab82',
          500: '#388f65',
          600: '#287251',
          700: '#215b43',
          800: '#1c4937',
          900: '#183c2f',
          950: '#0c2119',
        },
        gold: {
          50: '#fdfaee',
          100: '#faf1cd',
          200: '#f5e196',
          300: '#efc957',
          400: '#eab52c',
          500: '#d99a1a',
          600: '#bc7614',
          700: '#965513',
          800: '#7c4318',
          900: '#68381a',
          950: '#3c1d0a',
        },
        parchment: {
          50: '#fdfcf7',
          100: '#faf6e9',
          200: '#f4ecc9',
          300: '#eddda0',
          400: '#e5c975',
        },
      },
      fontFamily: {
        arabic: ['var(--font-arabic)', 'var(--font-arabic-fallback)', 'Amiri', 'Scheherazade New', 'Noto Naskh Arabic', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'Georgia', 'serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-parchment': 'linear-gradient(135deg, #fdfcf7 0%, #f4ecc9 100%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};

export default config;