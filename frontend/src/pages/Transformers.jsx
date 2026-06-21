import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { Link } from 'react-router-dom';
import { Server, Activity, Power, PowerOff } from 'lucide-react';
import SEO from '../components/SEO';

const Transformers = () => {
  const { transformers, isLoading } = useContext(AppContext);

  if (isLoading) {
    return <div className="text-white text-center py-20 animate-pulse font-mono flex flex-col items-center gap-4">
      <div className="w-12 h-12 border-4 border-scada-green border-t-transparent rounded-full animate-spin"></div>
      LOADING TRANSFORMERS ARRAY...
    </div>;
  }

  const onlineCount = transformers.filter(t => !['offline', 'pending_iot'].includes(t.status?.toLowerCase())).length;
  const offlineCount = transformers.filter(t => ['offline', 'pending_iot'].includes(t.status?.toLowerCase())).length;

  return (
    <div className="space-y-6">
      <SEO
        title="Transformers Fleet"
        description="Monitor substation locations, health scores, connection status, and last active records across the distributed transformer array."
      />
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-widest text-white">TRANSFORMERS ARRAY</h1>
          <p className="text-scada-text-muted mt-1 font-mono">DISTRIBUTED GRID INFRASTRUCTURE</p>
        </div>
        <div className="flex gap-4">
          <div className="px-4 py-2 bg-scada-panel border border-scada-border rounded-lg text-white font-mono font-bold flex items-center gap-2">
            <Power className="text-scada-green" size={16} /> ONLINE: <span className="text-scada-green">{onlineCount}</span>
          </div>
          <div className="px-4 py-2 bg-scada-panel border border-scada-border rounded-lg text-white font-mono font-bold flex items-center gap-2">
            <PowerOff className="text-scada-red" size={16} /> OFFLINE: <span className="text-scada-red">{offlineCount}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {transformers.map(t => (
          <Link to={`/dashboard/transformers/${t.transformer_id}`} key={t._id}>
            <div className={`glass-card p-6 transition-all group ${
              t.status?.toLowerCase() === 'offline' ? 'opacity-60 grayscale hover:grayscale-0 hover:opacity-100 border-scada-red/50' : 'hover:shadow-neon-green hover:border-scada-green/50'
            }`}>
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="font-mono text-xl font-bold group-hover:text-scada-green transition-colors text-white">{t.name || t.transformer_id}</h3>
                  {t.name && <p className="text-xs text-scada-text-muted font-mono tracking-widest mb-1">{t.transformer_id}</p>}
                  <p className="text-[10px] text-scada-text-muted/70 font-mono">{t.location.toUpperCase()}</p>
                </div>
                <div className={`px-2 py-1 rounded text-xs font-bold font-mono tracking-wider ${
                  ['online', 'active'].includes(t.status?.toLowerCase()) ? 'bg-scada-green/20 text-scada-green border border-scada-green' : 
                  t.status?.toLowerCase() === 'warning' ? 'bg-scada-yellow/20 text-scada-yellow border border-scada-yellow' : 
                  ['critical', 'fault'].includes(t.status?.toLowerCase()) ? 'bg-scada-red/20 text-scada-red border border-scada-red animate-pulse' : 
                  'bg-scada-text-muted/20 text-scada-text-muted border border-scada-text-muted'
                }`}>
                  {t.status?.toUpperCase()}
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-mono text-scada-text-muted mb-1">
                    <span>HEALTH SCORE</span>
                    <span className={t.healthScore > 80 ? 'text-scada-green' : t.healthScore > 50 ? 'text-scada-yellow' : 'text-scada-red'}>{t.healthScore}%</span>
                  </div>
                  <div className="h-2 w-full bg-scada-bg rounded-full overflow-hidden border border-scada-border">
                    <div className={`h-full ${t.healthScore > 80 ? 'bg-scada-green' : t.healthScore > 50 ? 'bg-scada-yellow' : 'bg-scada-red'}`} style={{ width: `${t.healthScore}%` }}></div>
                  </div>
                </div>

                <div className="pt-4 border-t border-scada-border flex justify-between text-xs font-mono text-scada-text-muted">
                  <span className="flex items-center gap-1"><Activity size={12}/> LAST SEEN</span>
                  <span>{new Date(t.lastActive).toLocaleTimeString()}</span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Transformers;
