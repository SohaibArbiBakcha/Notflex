/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#1a6fff',
        'primary-dark': '#0d4fd4',
        'primary-light': '#4d8fff',
        accent: '#E50914',
        bg: '#141414',
        'bg-deep': '#000000',
        'bg-card': '#0d1929',
        'bg-2': '#0a1220',
        'bg-3': '#0f1a2e',
        'text-base': '#FFFFFF',
        'text-muted': '#B3B3B3',
      },
      fontFamily: {
        sans: ['Outfit', 'Helvetica Neue', 'Helvetica', 'Arial', 'sans-serif'],
        display: ['Bebas Neue', 'Helvetica Neue', 'sans-serif'],
      },
      borderRadius: {
        card: '4px',
      },
      backgroundImage: {
        'hero-gradient':
          'linear-gradient(to top, #141414 0%, transparent 55%), linear-gradient(to right, rgba(20,20,20,0.85) 30%, transparent 70%)',
      },
    },
  },
  plugins: [],
}

