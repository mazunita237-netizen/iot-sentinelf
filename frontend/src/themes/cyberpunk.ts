import { Theme } from './theme-types';

export const cyberpunkTheme: Theme = {
  name: 'cyberpunk-neon',
  label: 'Cyberpunk Neon',
  icon: '⚡',
  description: 'Neon electric cyan/magenta glow theme',
  colorScheme: 'dark',
  swatches: ['#050816', '#10182f', '#00f5ff', '#00ff9d'],
  variables: {
    '--bg-primary': '#050816',
    '--bg-secondary': '#0b1225',
    '--card-bg': '#10182f',
    '--primary': '#00f5ff',
    '--primary-light': '#ff00d4',
    '--success': '#00ff9d',
    '--warning': '#ffc400',
    '--danger': '#ff2e63',
    '--text-primary': '#ffffff',
    '--text-secondary': '#9fb3ff',
    '--border': 'rgba(0, 245, 255, 0.25)',
    '--shadow': '0 0 18px rgba(0, 245, 255, 0.18), 0 0 32px rgba(255, 0, 212, 0.12)',
    '--shadow-neon-purple': '0 0 15px #00f5ff, 0 0 30px rgba(0, 245, 255, 0.35)',
    '--shadow-neon-purple-sm': '0 0 8px #00f5ff, 0 0 16px rgba(0, 245, 255, 0.25)',
    '--shadow-neon-green': '0 0 10px #00ff9d, 0 0 20px rgba(0, 255, 157, 0.35)',
    '--shadow-neon-red': '0 0 10px #ff2e63, 0 0 20px rgba(255, 46, 99, 0.35)',
    '--shadow-neon-yellow': '0 0 10px #ffc400, 0 0 20px rgba(255, 196, 0, 0.35)',
    '--shadow-neon-blue': '0 0 10px #ff00d4, 0 0 20px rgba(255, 0, 212, 0.35)',
    '--shadow-glass': '0 8px 32px rgba(5, 8, 22, 0.6)',
    '--body-bg': '#050816'
  }
};
export default cyberpunkTheme;
