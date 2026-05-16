import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { Activity, Server, Zap, Droplet, Thermometer, AlertTriangle } from 'lucide-react';
import TelemetryCard from '../components/TelemetryCard';

const Analytics = () => {
  const { transformers, alerts, globalStats, isLoading } = useContext(AppContext);

  if (isLoading) {
    return <div className="text-white text-center py-20 animate-pulse font-mono flex flex-col items-center gap-4">
      <div className="w-12 h-12 border-4 border-scada-green border-t-transparent rounded-full animate-spin"></div>
      COMPILING ANALYTICS...
    </div>;
  }

  const totalTransformers = transformers.length;
  const onlineTransformers = transformers.filter(t => t.status !== 'offline').length;
  const uptime = totalTransformers === 0 ? 0 : Math.round((onlineTransformers / totalTransformers) * 100);
  
  const avgHealth = totalTransformers === 0 ? 0 : Math.round(transformers.reduce((acc, t) => acc + (t.healthScore || 100), 0) / totalTransformers);
  const criticalAlerts = alerts.filter(a => a.severity === 'critical').length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-widest text-white">SYSTEM ANALYTICS</h2>
          <p className="text-scada-text-muted mt-1 font-mono">GLOBAL PERFORMANCE METRICS</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card p-6 border-l-4 border-l-scada-green">
          <div className="flex items-center gap-3 mb-2 text-scada-text-muted font-mono tracking-wider text-sm">
            <Activity size={18} className="text-scada-green" /> SYSTEM HEALTH
          </div>
          <div className="text-3xl font-bold text-white font-mono">{avgHealth}%</div>
        </div>
        
        <div className="glass-card p-6 border-l-4 border-l-blue-400">
          <div className="flex items-center gap-3 mb-2 text-scada-text-muted font-mono tracking-wider text-sm">
            <Server size={18} className="text-blue-400" /> FLEET UPTIME
          </div>
          <div className="text-3xl font-bold text-white font-mono">{uptime}%</div>
        </div>

        <div className="glass-card p-6 border-l-4 border-l-scada-yellow">
          <div className="flex items-center gap-3 mb-2 text-scada-text-muted font-mono tracking-wider text-sm">
            <AlertTriangle size={18} className="text-scada-yellow" /> TOTAL ALERTS
          </div>
          <div className="text-3xl font-bold text-white font-mono">{alerts.length}</div>
        </div>

        <div className="glass-card p-6 border-l-4 border-l-scada-red">
          <div className="flex items-center gap-3 mb-2 text-scada-text-muted font-mono tracking-wider text-sm">
            <AlertTriangle size={18} className="text-scada-red" /> CRITICAL ANOMALIES
          </div>
          <div className="text-3xl font-bold text-scada-red font-mono">{criticalAlerts}</div>
        </div>
      </div>

      <div className="glass-card p-6">
        <h3 className="font-bold tracking-wider mb-6 flex items-center gap-2 text-white">
          <Activity size={20} className="text-scada-green" />
          GLOBAL REALTIME AVERAGES
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <TelemetryCard title="Avg Temperature" value={globalStats.temp || '--'} unit="°C" icon={Thermometer} color="red" />
          <TelemetryCard title="Grid Voltage" value={globalStats.voltage || '--'} unit="kV" icon={Zap} color="yellow" />
          <TelemetryCard title="Total Current" value={globalStats.current || '--'} unit="A" icon={Activity} color="blue" />
          <TelemetryCard title="Avg Oil Level" value={globalStats.oil || '--'} unit="%" icon={Droplet} color="green" />
        </div>
      </div>
    </div>
  );
};

export default Analytics;
