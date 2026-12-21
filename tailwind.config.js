/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Cinzel', 'serif'],
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        espresso: {
          950: '#0f0b09',
          900: '#17110d',
          800: '#231a14',
          700: '#33261d',
        },
        gold: {
          300: '#f3d98b',
          400: '#e5be58',
          500: '#d4af37',
          600: '#b38e22',
        },
      },
    },
  },
  plugins: [],
};
