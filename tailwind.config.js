/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#060608',
          900: '#0B0B0F',
          850: '#111218',
          800: '#171820',
          700: '#222430',
        },
        gold: {
          200: '#F5E1A4',
          300: '#EBD07A',
          400: '#D4AF37',
          500: '#C59B27',
          600: '#9F7A18',
        },
      },
      fontFamily: {
        arabic: ['"Cairo"', 'system-ui', 'sans-serif'],
        display: ['"Cinzel"', '"Cairo"', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Cairo"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        gold: '0 10px 40px -10px rgba(212, 175, 55, 0.35)',
        'gold-lg': '0 20px 60px -15px rgba(212, 175, 55, 0.45)',
      },
    },
  },
  plugins: [],
};
