import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import TelemetryCard from '../components/TelemetryCard';
import AlarmPanel from '../components/AlarmPanel';
import { Thermometer, Zap, Activity, Droplet, Server } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { transformers, alerts, globalStats, isLoading, systemStatus } = useContext(AppContext);

  if (isLoading) {
    return <div className="text-white text-center py-20 animate-pulse font-mono flex flex-col items-center gap-4">
      <div className="w-12 h-12 border-4 border-scada-green border-t-transparent rounded-full animate-spin"></div>
      INITIALIZING DASHBOARD STREAM...
    </div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-widest text-white">SYSTEM OVERVIEW</h2>
          <p className="text-scada-text-muted mt-1 font-mono">LIVE TELEMETRY FEED</p>
        </div>
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${systemStatus?.mqttConnected ? 'bg-scada-green animate-pulse shadow-neon-green' : 'bg-scada-red animate-pulse shadow-neon-red'}`}></div>
          <span className={`text-sm font-bold tracking-wider ${systemStatus?.mqttConnected ? 'text-scada-green' : 'text-scada-red'}`}>
            {systemStatus?.mqttConnected ? 'SYSTEM ONLINE' : 'OFFLINE'}
          </span>
        </div>
      </div>

      {/* Global Telemetry Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <TelemetryCard 
          title="Avg Temperature" 
          value={globalStats.temp || '--'} 
          unit="°C" 
          icon={Thermometer} 
          color="red" 
        />
        <TelemetryCard 
          title="Grid Voltage" 
          value={globalStats.voltage || '--'} 
          unit="kV" 
          icon={Zap} 
          color="yellow" 
        />
        <TelemetryCard 
          title="Total Current" 
          value={globalStats.current || '--'} 
          unit="A" 
          icon={Activity} 
          color="blue" 
        />
        <TelemetryCard 
          title="Avg Oil Level" 
          value={globalStats.oil || '--'} 
          unit="%" 
          icon={Droplet} 
          color="green" 
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Transformer Grid */}
        <div className="xl:col-span-2 glass-card p-6">
          <h3 className="font-bold tracking-wider mb-6 flex items-center gap-2">
            <Server size={20} className="text-scada-green" />
            TRANSFORMER STATUS ARRAY
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {transformers.map(t => (
              <Link to={`/transformers/${t.transformer_id}`} key={t._id}>
                <div className="bg-scada-bg border border-scada-border hover:border-scada-green/50 p-4 rounded-lg cursor-pointer transition-all hover:shadow-[0_0_15px_rgba(16,185,129,0.15)] group">
                  <div className="flex justify-between items-center mb-4">
                    <span className="font-mono text-lg font-bold group-hover:text-scada-green transition-colors">{t.transformer_id}</span>
                    <span className={`h-2 w-2 rounded-full ${
                      t.status === 'online' ? 'bg-scada-green shadow-neon-green' : 
                      t.status === 'warning' ? 'bg-scada-yellow shadow-neon-yellow' : 
                      t.status === 'critical' ? 'bg-scada-red shadow-neon-red' : 'bg-scada-text-muted'
                    }`}></span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-scada-text-muted">Health:</span>
                      <span className={`font-bold ${t.healthScore > 80 ? 'text-scada-green' : t.healthScore > 50 ? 'text-scada-yellow' : 'text-scada-red'}`}>
                        {t.healthScore}%
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-scada-text-muted">Location:</span>
                      <span className="text-white">{t.location}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Alarm Panel */}
        <div className="xl:col-span-1">
          <AlarmPanel alerts={alerts} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
