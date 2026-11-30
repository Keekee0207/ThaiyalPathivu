/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        thaiyal: {
          50: '#fdf8f4',
          100: '#faefe6',
          200: '#f4decb',
          300: '#eac4a6',
          400: '#dd9f75',
          500: '#d27c4b', // Warm Terracotta stitching thread tone
          600: '#c0633b',
          700: '#9f4c30',
          800: '#7f3f2b',
          900: '#673627',
        },
        indigoSilk: {
          50: '#eef2ff',
          100: '#e0e7ff',
          500: '#4f46e5',
          700: '#3730a3',
          800: '#312e81',
          900: '#1e1b4b',
        },
        marigold: {
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Anek Tamil', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
