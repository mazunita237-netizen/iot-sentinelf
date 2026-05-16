import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { AppContext } from '../context/AppContext';
import { Server, Activity, AlertTriangle, Wifi, Database } from 'lucide-react';

const Layout = () => {
  const { user, loading } = useContext(AuthContext);
  const { systemStatus, alerts } = useContext(AppContext) || { systemStatus: {}, alerts: [] };

  if (loading) {
    return (
      <div className="min-h-screen bg-scada-bg flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-scada-green border-t-transparent rounded-full animate-spin shadow-neon-green"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-scada-bg">
      <Sidebar />
      <div className="flex-1 overflow-y-auto p-8 relative">
        {/* Glow Effects */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-scada-green/5 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] bg-scada-yellow/5 blur-[100px] rounded-full pointer-events-none"></div>
        
        {/* System Status Top Bar */}
        <div className="bg-scada-panel border border-scada-border rounded-lg p-3 mb-6 flex justify-between items-center z-10 relative">
          <div className="flex gap-6">
            <div className="flex items-center gap-2">
              <Server size={16} className="text-scada-text-muted" />
              <span className="text-xs text-scada-text-muted font-mono tracking-wider">MQTT BROKER:</span>
              <span className={`text-xs font-bold font-mono ${systemStatus?.mqttConnected ? 'text-scada-green' : 'text-scada-red'}`}>
                {systemStatus?.mqttConnected ? 'CONNECTED' : 'DISCONNECTED'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Wifi size={16} className="text-scada-text-muted" />
              <span className="text-xs text-scada-text-muted font-mono tracking-wider">SOCKETS:</span>
              <span className="text-xs font-bold text-scada-green font-mono">{systemStatus?.sockets || 1} ACTIVE</span>
            </div>
          </div>
          <div className="flex gap-6">
            <div className="flex items-center gap-2">
              <Activity size={16} className="text-scada-text-muted" />
              <span className="text-xs text-scada-text-muted font-mono tracking-wider">UNITS ONLINE:</span>
              <span className="text-xs font-bold text-white font-mono">{systemStatus?.activeTransformers || 0}</span>
            </div>
            <div className="flex items-center gap-2">
              <AlertTriangle size={16} className={alerts?.length > 0 ? 'text-scada-yellow animate-pulse' : 'text-scada-text-muted'} />
              <span className="text-xs text-scada-text-muted font-mono tracking-wider">ACTIVE ALERTS:</span>
              <span className={`text-xs font-bold font-mono ${alerts?.length > 0 ? 'text-scada-yellow' : 'text-scada-green'}`}>
                {alerts?.length || 0}
              </span>
            </div>
          </div>
        </div>

        <Outlet />
      </div>
    </div>
  );
};

export default Layout;
