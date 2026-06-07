import { Theme } from './theme-types';

export const glassTheme: Theme = {
  name: 'glassmorphism',
  label: 'Glassmorphism',
  icon: '🔮',
  description: 'Translucent variables and blurred gradients',
  colorScheme: 'dark',
  swatches: ['#0f172a', 'rgba(255, 255, 255, 0.08)', '#60a5fa', '#34d399'],
  variables: {
    '--bg-primary': '#0f172a',
    '--bg-secondary': 'rgba(15, 23, 42, 0.7)',
    '--card-bg': 'rgba(255, 255, 255, 0.08)',
    '--primary': '#60a5fa',
    '--primary-light': '#93c5fd',
    '--success': '#34d399',
    '--warning': '#fbbf24',
    '--danger': '#f87171',
    '--text-primary': '#ffffff',
    '--text-secondary': 'rgba(255, 255, 255, 0.75)',
    '--border': 'rgba(255, 255, 255, 0.15)',
    '--shadow': '0 8px 32px rgba(15, 23, 42, 0.25)',
    '--shadow-neon-purple': '0 8px 32px rgba(96, 165, 250, 0.2)',
    '--shadow-neon-purple-sm': '0 4px 16px rgba(96, 165, 250, 0.1)',
    '--shadow-neon-green': '0 8px 32px rgba(52, 211, 153, 0.2)',
    '--shadow-neon-red': '0 8px 32px rgba(248, 113, 113, 0.2)',
    '--shadow-neon-yellow': '0 8px 32px rgba(251, 191, 36, 0.2)',
    '--shadow-neon-blue': '0 8px 32px rgba(147, 197, 253, 0.2)',
    '--shadow-glass': '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 0 0 1px rgba(255, 255, 255, 0.1)',
    '--body-bg': 'linear-gradient(135deg, #0f172a, #1e293b) no-repeat fixed'
  }
};
export default glassTheme;
