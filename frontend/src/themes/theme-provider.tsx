import React, { createContext, useContext, useEffect, useState } from 'react';
import { Theme } from './theme-types';
import { enterpriseTheme } from './enterprise';
import { cyberpunkTheme } from './cyberpunk';
import { glassTheme } from './glass';
import { darkCyberTheme } from './dark-cyber';

const STORAGE_KEY = 'iot-sentinel-theme';

export const themeRegistry: Record<string, Theme> = {
  'dark-premium': { ...darkCyberTheme, name: 'dark-premium', label: 'Dark Premium', description: 'Cinematic layered aesthetic' },
  'cyber-blue': { ...cyberpunkTheme, name: 'cyber-blue', label: 'Cyber Blue', description: 'Neon blue SCADA interface' },
  'midnight-purple': { ...glassTheme, name: 'midnight-purple', label: 'Midnight Purple', description: 'Deep purple glassmorphism' },
  'enterprise-brown': { ...enterpriseTheme, name: 'enterprise-brown', label: 'Enterprise Brown', description: 'Industrial light UI' },
};

interface ThemeContextType {
  theme: string;
  setTheme: (themeName: string) => void;
  themes: Record<string, Theme>;
  currentTheme: Theme;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeName, setThemeName] = useState<string>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved && themeRegistry[saved] ? saved : 'dark-premium';
  });

  const currentTheme = themeRegistry[themeName] || themeRegistry['dark-premium'];

  useEffect(() => {
    const root = document.documentElement;
    
    // Set data-theme attribute
    root.setAttribute('data-theme', currentTheme.name);
    
    // Apply theme CSS variables
    Object.entries(currentTheme.variables).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });

    // Handle background gradient/color for glassmorphism vs normal
    if (currentTheme.name === 'glassmorphism') {
      document.body.style.background = currentTheme.variables['--body-bg'] || '';
    } else {
      document.body.style.background = '';
    }
    
    // Set color scheme for browser elements
    root.style.colorScheme = currentTheme.colorScheme;
    
    // Save preference
    localStorage.setItem(STORAGE_KEY, themeName);
  }, [themeName, currentTheme]);

  return (
    <ThemeContext.Provider
      value={{
        theme: themeName,
        setTheme: setThemeName,
        themes: themeRegistry,
        currentTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
