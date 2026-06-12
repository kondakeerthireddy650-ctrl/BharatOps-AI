/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        saffron: {
          50: '#fff8ed',
          100: '#ffefd4',
          200: '#ffdba9',
          300: '#ffc172',
          400: '#ff9d3a',
          500: '#ff7c12',
          600: '#f05f07',
          700: '#c74808',
          800: '#9e390e',
          900: '#7f310f',
          950: '#451605',
        },
        india: {
          green: '#138808',
          saffron: '#FF9933',
          navy: '#000080',
          chakra: '#1C4F9C',
        },
      },
      boxShadow: {
        panel: '0 1px 2px rgba(15, 23, 42, 0.08), 0 12px 36px rgba(15, 23, 42, 0.06)',
        'saffron-glow': '0 0 0 3px rgba(255, 153, 51, 0.15)',
        'indian-card': '0 4px 6px -1px rgba(19, 136, 8, 0.08), 0 2px 4px -1px rgba(255, 153, 51, 0.06)',
      },
      backgroundImage: {
        'india-gradient': 'linear-gradient(135deg, #FF9933 0%, #FFD700 50%, #138808 100%)',
        'saffron-gradient': 'linear-gradient(135deg, #FF9933 0%, #f05f07 100%)',
        'chakra-gradient': 'linear-gradient(135deg, #1C4F9C 0%, #000080 100%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-saffron': 'pulseSaffron 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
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
        pulseSaffron: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        },
      },
    },
  },
  plugins: [],
};
