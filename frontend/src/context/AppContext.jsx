import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { SocketContext } from './SocketContext';
import { AuthContext } from './AuthContext';
import { API_URL } from '../config';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const socket = useContext(SocketContext);
  const { user } = useContext(AuthContext);

  const [transformers, setTransformers] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [globalStats, setGlobalStats] = useState({ temp: 0, voltage: 0, current: 0, oil: 0 });
  const [systemStatus, setSystemStatus] = useState({
    mqttConnected: false,
    sockets: 0,
    activeTransformers: 0,
    timestamp: null
  });
  const [isLoading, setIsLoading] = useState(true);

  // Initial Fetch
  useEffect(() => {
    const fetchInitialData = async () => {
      if (!user) return;
      try {
        setIsLoading(true);
        const token = localStorage.getItem('token');
        const [transRes, alertsRes] = await Promise.all([
          axios.get(`${API_URL}/api/v1/transformers`, { headers: { Authorization: `Bearer ${token}` } }),
          axios.get(`${API_URL}/api/v1/alerts?limit=50`, { headers: { Authorization: `Bearer ${token}` } })
        ]);
        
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
      } catch (error) {
        console.error('Failed to fetch initial application data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialData();

    window.addEventListener('refresh_transformers', fetchInitialData);
    return () => window.removeEventListener('refresh_transformers', fetchInitialData);
  }, [user]);

  // Socket Event Listeners
  useEffect(() => {
    if (!socket) return;

    const handleTelemetry = (data) => {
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
      // E.g., when marked offline by backend
      setTransformers(prev => prev.map(t => {
        if (t.transformer_id === data.transformer_id) {
          return { ...t, status: data.status };
        }
        return t;
      }));
    };

    const handleSystemStatus = (data) => {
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
      socket.off('disconnect');
      socket.off('connect');
    };
  }, [socket]);

  return (
    <AppContext.Provider value={{
      transformers,
      alerts,
      globalStats,
      systemStatus,
      isLoading
    }}>
      {children}
    </AppContext.Provider>
  );
};
