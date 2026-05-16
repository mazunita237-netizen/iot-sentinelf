/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // Enable dark mode
  theme: {
    extend: {
      colors: {
        'scada-bg': '#0f172a',
        'scada-panel': '#1e293b',
        'scada-border': '#334155',
        'scada-green': '#10b981',
        'scada-yellow': '#f59e0b',
        'scada-red': '#ef4444',
        'scada-text': '#f8fafc',
        'scada-text-muted': '#94a3b8',
      },
      boxShadow: {
        'neon-green': '0 0 10px #10b981, 0 0 20px #10b981',
        'neon-red': '0 0 10px #ef4444, 0 0 20px #ef4444',
        'neon-yellow': '0 0 10px #f59e0b, 0 0 20px #f59e0b',
      }
    },
  },
  plugins: [],
}
