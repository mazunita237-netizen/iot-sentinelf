import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { useLocation } from 'react-router-dom';
import { SocketContext } from './SocketContext';
import { AuthContext } from './AuthContext';
import { ModeContext } from './ModeContext';
import { API_URL } from '../config';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const socket = useContext(SocketContext);
  const { user } = useContext(AuthContext);
  const { isSimulation } = useContext(ModeContext);
  const location = useLocation();

  const [transformers, setTransformers] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [settings, setSettings] = useState(null);
  const [globalStats, setGlobalStats] = useState({ temp: 0, voltage: 0, current: 0, oil: 0 });
  const [systemStatus, setSystemStatus] = useState({
    mqttConnected: false,
    sockets: 0,
    activeTransformers: 0,
    timestamp: null
  });
  const [isLoading, setIsLoading] = useState(true);
  const [hasFetched, setHasFetched] = useState(false);

  // Reset fetched flag when simulation state flips to allow refetching appropriate dataset
  useEffect(() => {
    setHasFetched(false);
  }, [isSimulation]);

  // Initial Fetch
  useEffect(() => {
    const fetchInitialData = async (force = false) => {
      if (!user) {
        setHasFetched(false);
        return;
      }

      // Ensure no dashboard API requests occur on landing, login, register, forgot-password, or logout pages.
      const isLandingPath = 
        location.pathname === '/' || 
        location.pathname === '/login' || 
        location.pathname === '/register' ||
        location.pathname === '/forgot-password' ||
        location.pathname === '/logout';
      if (isLandingPath) return;

      if (hasFetched && !force) return;

      try {
        setIsLoading(true);
        const token = localStorage.getItem('token');
        const [transRes, alertsRes, settingsRes] = await Promise.all([
          axios.get(`${API_URL}/api/v1/transformers`, { headers: { Authorization: `Bearer ${token}` } }),
          axios.get(`${API_URL}/api/v1/alerts?limit=50`, { headers: { Authorization: `Bearer ${token}` } }),
          axios.get(`${API_URL}/api/v1/settings`, { headers: { Authorization: `Bearer ${token}` } }).catch(() => null)
        ]);
        
        if (settingsRes) {
          setSettings(settingsRes.data);
        }

        const activeAlerts = alertsRes.data.filter(a => !a.resolved);
        
        const normalizedTransformers = transRes.data.map(t => {
          const tId = t.transformerCode || t.transformer_id;
          const hasCritical = activeAlerts.some(a => a.transformer_id === tId && a.severity === 'critical');
          const hasWarning = activeAlerts.some(a => a.transformer_id === tId && a.severity === 'warning');
          
          let initialStatus = t.status || 'online';
          if (hasCritical) initialStatus = 'critical';
          else if (hasWarning) initialStatus = 'warning';

          return {
            ...t,
            transformer_id: tId,
            status: initialStatus
          };
        });
        
        setTransformers(normalizedTransformers);
        setAlerts(alertsRes.data);
        setHasFetched(true);
      } catch (error) {
        console.error('Failed to fetch initial application data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialData();

    const handleForceRefresh = () => fetchInitialData(true);
    window.addEventListener('refresh_transformers', handleForceRefresh);
    return () => window.removeEventListener('refresh_transformers', handleForceRefresh);
  }, [user, isSimulation, location.pathname, hasFetched]); // Re-fetch real data when switching modes

  const [simulatedTelemetry, setSimulatedTelemetry] = useState({});

  // --- SIMULATION ENGINE ---
  useEffect(() => {
    if (!isSimulation) return;

    console.log('[SIMULATION] Engine Started');
    const interval = setInterval(() => {
      const timestamp = new Date().toISOString();
      const telemetryUpdates = {};

      setTransformers(prev => prev.map(t => {
        // Generate mock realistic data
        const temperature = parseFloat((60 + Math.random() * 30).toFixed(1));
        const voltage = parseFloat((220 + Math.random() * 20).toFixed(1));
        const current = parseFloat((10 + Math.random() * 40).toFixed(1));
        const oilLevel = parseFloat((80 + Math.random() * 20).toFixed(1));
        
        // Randomly simulate warning states occasionally
        const isWarning = Math.random() > 0.95;
        const status = isWarning ? 'warning' : 'ACTIVE';
        
        const telemetry = { temperature, voltage, current, oilLevel, timestamp };
        telemetryUpdates[t.transformer_id] = telemetry;

        return {
          ...t,
          status: status,
          healthScore: isWarning ? 70 + Math.floor(Math.random() * 10) : 90 + Math.floor(Math.random() * 10),
          lastActive: timestamp,
          currentTelemetry: telemetry
        };
      }));

      setSimulatedTelemetry(prev => {
        const next = { ...prev };
        Object.keys(telemetryUpdates).forEach(id => {
          const h = next[id] || [];
          next[id] = [...h, telemetryUpdates[id]].slice(-50); // Keep last 50 points
        });
        return next;
      });

      setGlobalStats({
        temp: parseFloat((75 + Math.random() * 5).toFixed(1)),
        voltage: parseFloat((230 + Math.random() * 5).toFixed(1)),
        current: parseFloat((30 + Math.random() * 5).toFixed(1)),
        oil: parseFloat((90 + Math.random() * 2).toFixed(1))
      });
      
      setSystemStatus(prev => ({
        ...prev,
        mqttConnected: true,
        activeTransformers: prev.activeTransformers || 5
      }));
    }, 3000); // 3 second tick

    return () => {
      console.log('[SIMULATION] Engine Stopped');
      clearInterval(interval);
    };
  }, [isSimulation]);


  // Socket Event Listeners
  useEffect(() => {
    if (!socket) return;

    const handleTelemetry = (data) => {
      if (isSimulation) return; // Block real data in simulation mode
      console.log(`\n[4] FRONTEND RECEIVED: 'telemetry' event for ${data.transformer_id}`, data);

      // Standardize values safely
      const temperature = data.temperature || data.temp || 0;
      const voltage = data.voltage || data.v || 0;
      const current = data.current || data.c || 0;
      const oilLevel = data.oilLevel || data.oil || 100;

      // Update global stats based on latest telemetry
      setGlobalStats({
        temp: temperature,
        voltage: voltage,
        current: current,
        oil: oilLevel
      });

      // Update transformer in array
      setTransformers(prev => {
        let found = false;
        const next = prev.map(t => {
          if (t.transformer_id === data.transformer_id) {
            found = true;
            return {
              ...t,
              healthScore: data.healthScore,
              status: data.status || (data.alarms?.length > 0 ? 'warning' : 'online'),
              lastActive: new Date().toISOString(),
              currentTelemetry: { temperature, voltage, current, oilLevel } 
            };
          }
          return t;
        });

        // Auto-add new transformers that the backend just registered
        if (!found) {
          next.push({
            transformer_id: data.transformer_id,
            location: 'Auto Registered',
            healthScore: data.healthScore || 100,
            status: data.status || (data.alarms?.length > 0 ? 'warning' : 'online'),
            lastActive: new Date().toISOString(),
            currentTelemetry: { temperature, voltage, current, oilLevel }
          });
        }

        console.log(`[5] UI UPDATED: Global stats and transformer list refreshed.`);
        return next;
      });
    };

    const handleNewAlerts = (newAlerts) => {
      if (isSimulation) return; // Block real alerts in simulation mode
      setAlerts(prev => [...newAlerts, ...prev]);
      
      // Upgrade status to critical if there are critical alerts
      const criticalTransformers = newAlerts.filter(a => a.severity === 'critical').map(a => a.transformer_id);
      if (criticalTransformers.length > 0) {
        setTransformers(prev => prev.map(t => {
          if (criticalTransformers.includes(t.transformer_id)) {
            return { ...t, status: 'critical' };
          }
          return t;
        }));
      }
    };

    const handleTransformerStatus = (data) => {
      if (isSimulation) return;
      // E.g., when marked offline by backend
      setTransformers(prev => prev.map(t => {
        if (t.transformer_id === data.transformer_id) {
          return { ...t, status: data.status };
        }
        return t;
      }));
    };

    const handleAlertsResolved = (data) => {
      if (isSimulation) return;
      console.log('[SOCKET] Alerts resolved for transformer:', data.transformer_id, data.resolvedTypes);
      setAlerts(prev => prev.map(a => {
        if (a.transformer_id === data.transformer_id && data.resolvedTypes.includes(a.type)) {
          return { ...a, resolved: true };
        }
        return a;
      }));
    };

    const handleSystemStatus = (data) => {
      if (isSimulation) return;
      setSystemStatus(prev => ({
        ...prev,
        ...data,
        mqttConnected: true // if we are receiving this, backend is running
      }));
    };

    socket.on('telemetry', handleTelemetry);
    socket.on('new_alerts', handleNewAlerts);
    socket.on('transformer_status', handleTransformerStatus);
    socket.on('system_status', handleSystemStatus);
    socket.on('alerts_resolved', handleAlertsResolved);

    // If socket disconnects, mark mqttConnected false
    socket.on('disconnect', () => {
      setSystemStatus(prev => ({ ...prev, mqttConnected: false }));
    });

    socket.on('connect', () => {
      setSystemStatus(prev => ({ ...prev, mqttConnected: true }));
    });

    return () => {
      socket.off('telemetry', handleTelemetry);
      socket.off('new_alerts', handleNewAlerts);
      socket.off('transformer_status', handleTransformerStatus);
      socket.off('system_status', handleSystemStatus);
      socket.off('alerts_resolved', handleAlertsResolved);
      socket.off('disconnect');
      socket.off('connect');
    };
  }, [socket, isSimulation]);

  return (
    <AppContext.Provider value={{
      transformers,
      alerts,
      globalStats,
      systemStatus,
      isLoading,
      simulatedTelemetry,
      settings,
      setSettings
    }}>
      {children}
    </AppContext.Provider>
  );
};
