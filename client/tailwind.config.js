/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        lavender: {
          50: '#F7F5FC',
          100: '#EFEBF8',
          200: '#E1DAF2',
          300: '#C8BBE8',
          400: '#A492D4',
          500: '#7E6BC4',
          600: '#6753AE',
          700: '#534190',
          800: '#423572',
        },
        sage: {
          50: '#F3F7F4',
          100: '#E5EFE8',
          200: '#CCE0D4',
          300: '#A9C8B6',
          400: '#7FA891',
          500: '#5F8A74',
          600: '#4B705D',
          700: '#3C594B',
          800: '#2E453B',
        },
        sand: {
          50: '#FCFBF9',
          100: '#F7F5F0',
          200: '#ECE8E0',
          300: '#DDD7CB',
          400: '#C2BAAE',
        },
        charcoal: {
          900: '#222428',
          800: '#32363C',
          700: '#474C54',
          600: '#5E646E',
          500: '#777D87',
          400: '#989EA8',
        },
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(45, 42, 62, 0.05), 0 2px 6px -1px rgba(45, 42, 62, 0.03)',
        card: '0 10px 30px -10px rgba(45, 42, 62, 0.07), 0 1px 3px rgba(45, 42, 62, 0.03)',
        float: '0 18px 40px -14px rgba(103, 83, 174, 0.16)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.35s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
