/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"DM Mono"', 'monospace'],
      },
      colors: {
        navy: {
          900: '#0B1437',
          800: '#111C44',
          700: '#1B254B',
          600: '#243068',
        }
      },
      backgroundImage: {
        'sidebar-gradient': 'linear-gradient(180deg, #0B1437 0%, #1B254B 50%, #0D1B2A 100%)',
        'card-shimmer': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      }
    },
  },
  plugins: [],
}
