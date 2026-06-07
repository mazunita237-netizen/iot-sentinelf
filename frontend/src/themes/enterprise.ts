import { Theme } from './theme-types';

export const enterpriseTheme: Theme = {
  name: 'light-enterprise',
  label: 'Enterprise',
  icon: '☀',
  description: 'Warm industrial monitoring palette',
  colorScheme: 'light',
  swatches: ['#F4F1EC', '#FCFBF8', '#2563EB', '#16A34A'],
  variables: {
    '--bg-primary': '#F4F1EC',
    '--bg-secondary': '#F2EEE8',
    '--card-bg': '#FCFBF8',
    '--primary': '#2563EB',
    '--primary-light': '#60A5FA',
    '--success': '#16A34A',
    '--warning': '#F59E0B',
    '--danger': '#DC2626',
    '--text-primary': '#1E293B',
    '--text-secondary': '#6B7280',
    '--border': 'rgba(120, 95, 65, 0.12)',
    '--shadow': '0 10px 30px rgba(80, 65, 50, 0.06)',
    
    /* Neon Shadow Mappings for Soft Light Theme */
    '--shadow-neon-purple': '0 4px 12px rgba(37, 99, 235, 0.08)',
    '--shadow-neon-purple-sm': '0 2px 8px rgba(37, 99, 235, 0.05)',
    '--shadow-neon-green': '0 4px 12px rgba(22, 163, 74, 0.08)',
    '--shadow-neon-red': '0 4px 12px rgba(220, 38, 38, 0.08)',
    '--shadow-neon-yellow': '0 4px 12px rgba(245, 158, 11, 0.08)',
    '--shadow-neon-blue': '0 4px 12px rgba(14, 165, 233, 0.08)',
    '--shadow-glass': '0 10px 30px rgba(80, 65, 50, 0.06)',
    
    '--body-bg': '#F4F1EC'
  }
};
export default enterpriseTheme;
