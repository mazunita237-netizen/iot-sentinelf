/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'brand-bg': 'var(--bg-primary)',
        'brand-panel': 'var(--card-bg)',
        'brand-border': 'var(--border)',
        'brand-purple': 'var(--primary)',
        'brand-purple-light': 'var(--primary-light)',
        'brand-blue': 'var(--primary-light)',
        'brand-green': 'var(--success)',
        'brand-orange': 'var(--warning)',
        'brand-red': 'var(--danger)',
        'brand-text': 'var(--text-primary)',
        'brand-text-muted': 'var(--text-secondary)',
        'scada-bg': 'var(--bg-primary)',
        'scada-panel': 'var(--card-bg)',
        'scada-border': 'var(--border)',
        'scada-green': 'var(--success)',
        'scada-yellow': 'var(--warning)',
        'scada-red': 'var(--danger)',
        'scada-text': 'var(--text-primary)',
        'scada-text-muted': 'var(--text-secondary)',
      },
      boxShadow: {
        'neon-purple': 'var(--shadow-neon-purple)',
        'neon-purple-sm': 'var(--shadow-neon-purple-sm)',
        'neon-green': 'var(--shadow-neon-green)',
        'neon-red': 'var(--shadow-neon-red)',
        'neon-yellow': 'var(--shadow-neon-yellow)',
        'neon-blue': 'var(--shadow-neon-blue)',
        'glass': 'var(--shadow-glass)',
      },
      fontFamily: {
        mono: ['"IBM Plex Mono"', 'monospace'],
        sans: ['"Times New Roman"', 'Times', 'serif'],
        display: ['"Space Grotesk"', 'Inter', 'sans-serif'],
      },
      animation: {
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'waveform': 'waveform 2s ease-in-out infinite',
        'slide-up': 'slide-up 0.4s ease-out',
        'fade-in': 'fade-in 0.3s ease-out',
      },
      keyframes: {
        'glow-pulse': {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'waveform': {
          '0%, 100%': { height: '4px' },
          '50%': { height: '16px' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
