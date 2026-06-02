/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        lavender: {
          50:  '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#2d2640',
        },
        cream: {
          50:  '#fdfcfa',
          100: '#faf8f4',
          200: '#f5f1ea',
          300: '#ede8df',
        },
        butter: {
          100: '#fefce8',
          200: '#fef9c3',
          300: '#fef08a',
          400: '#facc15',
          500: '#eab308',
        },
      },
      fontFamily: {
        display: ['"DM Serif Display"', 'serif'],
        sans:    ['"Plus Jakarta Sans"', 'sans-serif'],
      },
      boxShadow: {
        soft:  '0 2px 20px rgba(139,92,246,0.08)',
        card:  '0 4px 24px rgba(139,92,246,0.10)',
        lift:  '0 8px 32px rgba(139,92,246,0.15)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
};