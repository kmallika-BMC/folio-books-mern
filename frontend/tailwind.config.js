/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: {
          50: '#fdfcf9',
          100: '#f8f5ee',
          200: '#efe9dc',
          300: '#e2d7c3',
        },
        ink: {
          900: '#16181d',
          800: '#242730',
          700: '#3c404b',
          500: '#646978',
          400: '#8a8f9e',
        },
        forest: {
          50: '#eff6f2',
          100: '#d7ebe0',
          600: '#1b5e43',
          700: '#154b35',
          800: '#113a2a',
          900: '#0b291d',
        },
        amberwood: {
          500: '#b45309',
          600: '#92400e',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'Cambria', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        book: '0 12px 24px -10px rgba(22, 24, 29, 0.25), 0 4px 8px -4px rgba(22, 24, 29, 0.12)',
        card: '0 1px 3px rgba(22, 24, 29, 0.05), 0 6px 20px -12px rgba(22, 24, 29, 0.08)',
      },
    },
  },
  plugins: [],
};
