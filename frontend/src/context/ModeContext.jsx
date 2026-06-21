import React, { createContext, useContext, useState, useEffect } from 'react';

export const ModeContext = createContext();

export const ModeProvider = ({ children }) => {
  // Check local storage for persisted mode, default to 'simulation' if not set
  const [mode, setModeState] = useState(() => {
    return localStorage.getItem('appMode') || 'simulation';
  });

  const isSimulation = mode === 'simulation';
  const isLive = mode === 'live';

  const setMode = (newMode) => {
    setModeState(newMode);
    localStorage.setItem('appMode', newMode);
  };

  return (
    <ModeContext.Provider value={{ mode, setMode, isSimulation, isLive }}>
      {children}
    </ModeContext.Provider>
  );
};

export const useMode = () => {
  return useContext(ModeContext);
};
