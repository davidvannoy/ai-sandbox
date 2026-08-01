/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: '#030712',
          card: '#0b1329',
          neonCyan: '#00f0ff',
          neonGreen: '#39ff14',
          neonPink: '#ff007f'
        }
      }
    },
  },
  plugins: [],
  darkMode: 'class',
}
