import { Theme } from './theme-types';

export const darkCyberTheme: Theme = {
  name: 'dark-cyber',
  label: 'Dark Cyber',
  icon: '🌙',
  description: 'Premium fintech SCADA aesthetic',
  colorScheme: 'dark',
  swatches: ['#050811', 'rgba(13, 18, 38, 0.6)', '#7c3aed', '#22c55e'],
  variables: {
    '--bg-primary': '#050811',
    '--bg-secondary': '#0a0f1e',
    '--card-bg': 'rgba(13, 18, 38, 0.6)',
    '--primary': '#7c3aed',
    '--primary-light': '#a855f7',
    '--success': '#22c55e',
    '--warning': '#f59e0b',
    '--danger': '#ef4444',
    '--text-primary': '#ffffff',
    '--text-secondary': '#94a3b8',
    '--border': 'rgba(124, 58, 237, 0.2)',
    '--shadow': '0 18px 40px rgba(0, 0, 0, 0.5)',
    '--shadow-neon-purple': '0 0 15px #7c3aed, 0 0 30px rgba(124, 58, 237, 0.3)',
    '--shadow-neon-purple-sm': '0 0 8px #7c3aed, 0 0 16px rgba(124, 58, 237, 0.2)',
    '--shadow-neon-green': '0 0 10px #22c55e, 0 0 20px rgba(34, 197, 94, 0.3)',
    '--shadow-neon-red': '0 0 10px #ef4444, 0 0 20px rgba(239, 68, 68, 0.3)',
    '--shadow-neon-yellow': '0 0 10px #f59e0b, 0 0 20px rgba(245, 158, 11, 0.3)',
    '--shadow-neon-blue': '0 0 10px #3b82f6, 0 0 20px rgba(59, 130, 246, 0.3)',
    '--shadow-glass': '0 8px 32px rgba(0, 0, 0, 0.6), inset 0 0 0 1px rgba(124, 58, 237, 0.15)',
    '--body-bg': 'linear-gradient(135deg, #050811, #0a0f1e) no-repeat fixed'
  }
};
export default darkCyberTheme;
