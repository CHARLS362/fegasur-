/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        fegasur: {
          emerald: {
            50: '#ecfdf5',
            100: '#d1fae5',
            200: '#a7f3d0',
            300: '#6ee7b7',
            400: '#34d399',
            500: '#10b981',
            600: '#059669',
            700: '#047857',
            800: '#065f46',
            900: '#064e3b',
            950: '#022c22',
          },
          gold: {
            50: '#fffbeb',
            100: '#fef3c7',
            200: '#fde68a',
            300: '#fcd34d',
            400: '#fbbf24',
            500: '#f59e0b',
            600: '#d97706',
            700: '#b45309',
            800: '#92400e',
            900: '#78350f',
          },
          andes: {
            wine: '#701a75',
            purple: '#581c87',
            crimson: '#991b1b',
            ochre: '#78350f',
          },
          paper: {
            light: '#fdfbf7',
            base: '#f4ede0',
            dark: '#e8dcce',
          }
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'Montserrat', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace']
      },
      boxShadow: {
        'ticket': '0 20px 25px -5px rgba(6, 78, 59, 0.15), 0 8px 10px -6px rgba(6, 78, 59, 0.1)',
        'ticket-hover': '0 25px 35px -5px rgba(6, 78, 59, 0.25), 0 12px 15px -6px rgba(6, 78, 59, 0.15)',
        'gold-glow': '0 0 20px rgba(245, 158, 11, 0.35)',
        'emerald-glow': '0 0 25px rgba(6, 78, 59, 0.45)',
      }
    },
  },
  plugins: [],
}
