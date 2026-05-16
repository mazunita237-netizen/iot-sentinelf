import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { SocketContext } from './SocketContext';
import { AuthContext } from './AuthContext';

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
          axios.get('http://localhost:5000/api/transformers', { headers: { Authorization: `Bearer ${token}` } }),
          axios.get('http://localhost:5000/api/alerts?limit=50', { headers: { Authorization: `Bearer ${token}` } })
        ]);
        
        setTransformers(transRes.data);
        setAlerts(alertsRes.data);
      } catch (error) {
        console.error('Failed to fetch initial application data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialData();
  }, [user]);

  // Socket Event Listeners
  useEffect(() => {
    if (!socket) return;

    const handleTelemetry = (data) => {
      // Update global stats based on latest telemetry
      setGlobalStats({
        temp: data.temperature,
        voltage: data.voltage,
        current: data.current,
        oil: data.oilLevel
      });

      // Update transformer in array
      setTransformers(prev => prev.map(t => {
        if (t.transformer_id === data.transformer_id) {
          return {
            ...t,
            healthScore: data.healthScore,
            status: data.alarms?.length > 0 ? 'warning' : 'online',
            lastActive: new Date().toISOString(),
            currentTelemetry: data // store latest telemetry locally if needed
          };
        }
        return t;
      }));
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
