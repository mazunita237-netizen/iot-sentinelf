import React, { useState, useEffect, useContext } from 'react';
import { Database, AlertTriangle, CheckCircle, Activity, Server, HardDrive } from 'lucide-react';
import { SocketContext } from '../../context/SocketContext';
import DBScalingModal from './DBScalingModal';
import axios from 'axios';
import { API_URL } from '../../config';

const DBCapacityWidget = () => {
  const socket = useContext(SocketContext);
  const [metrics, setMetrics] = useState({
    utilizationPercent: 0,
    storageSizeMB: 0,
    opsPerSecond: 0,
    collections: 0,
    status: 'NORMAL' // NORMAL, WARNING, CRITICAL, EMERGENCY
  });
  const [showModal, setShowModal] = useState(false);
  const [intelligence, setIntelligence] = useState(null);

  useEffect(() => {
    if (!socket) return;
    
    socket.on('db_metrics', (data) => {
      setMetrics(data);
    });

    return () => socket.off('db_metrics');
  }, [socket]);

  // Fetch intelligence data if critical
  useEffect(() => {
    if (metrics.utilizationPercent >= 85 && !intelligence) {
      const fetchIntel = async () => {
        try {
          const token = localStorage.getItem('token');
          const res = await axios.get(`${API_URL}/api/v1/database/intelligence`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          setIntelligence(res.data);
        } catch (error) {
          console.error("Failed to load intelligence", error);
        }
      };
      fetchIntel();
    }
  }, [metrics.utilizationPercent, intelligence]);

  // Dynamic styling based on capacity
  const getCapacityColor = () => {
    if (metrics.utilizationPercent >= 95) return 'text-brand-red';
    if (metrics.utilizationPercent >= 85) return 'text-brand-orange';
    if (metrics.utilizationPercent >= 70) return 'text-brand-yellow';
    return 'text-brand-green';
  };

  const getCapacityBg = () => {
    if (metrics.utilizationPercent >= 95) return 'bg-brand-red';
    if (metrics.utilizationPercent >= 85) return 'bg-brand-orange';
    if (metrics.utilizationPercent >= 70) return 'bg-brand-yellow';
    return 'bg-brand-green';
  };

  const isWarning = metrics.utilizationPercent >= 85;

  return (
    <>
      <div className={`glass-panel p-6 rounded-2xl border ${isWarning ? 'border-brand-orange/50 shadow-neon-orange-sm' : 'border-brand-purple/20'}`}>
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl border ${isWarning ? 'bg-brand-orange/20 border-brand-orange/50 text-brand-orange animate-pulse' : 'bg-brand-purple/20 border-brand-purple/30 text-brand-purple'}`}>
              <Database size={24} />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-gray-100">SCADA DB Capacity</h3>
              <p className="text-xs font-mono text-brand-text-muted">Live Storage Engine Telemetry</p>
            </div>
          </div>
          
          <div className="text-right">
            <div className={`text-2xl font-bold font-mono ${getCapacityColor()}`}>
              {metrics.utilizationPercent.toFixed(1)}%
            </div>
            <div className="text-[10px] uppercase tracking-wider text-brand-text-muted font-bold">
              {metrics.status}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-3 bg-brand-bg rounded-full overflow-hidden mb-6 border border-brand-border">
          <div 
            className={`h-full ${getCapacityBg()} transition-all duration-1000 ease-in-out relative`}
            style={{ width: `${Math.min(100, Math.max(0, metrics.utilizationPercent))}%` }}
          >
            <div className="absolute top-0 left-0 w-full h-full bg-white/20 animate-pulse"></div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-brand-bg/50 p-3 rounded-xl border border-brand-border/50">
            <div className="flex items-center gap-2 mb-1">
              <HardDrive size={14} className="text-brand-text-muted" />
              <span className="text-[10px] text-brand-text-muted uppercase font-bold tracking-widest">Storage</span>
            </div>
            <div className="font-mono text-sm font-bold text-gray-200">{metrics.storageSizeMB.toFixed(1)} MB</div>
          </div>
          <div className="bg-brand-bg/50 p-3 rounded-xl border border-brand-border/50">
            <div className="flex items-center gap-2 mb-1">
              <Activity size={14} className="text-brand-text-muted" />
              <span className="text-[10px] text-brand-text-muted uppercase font-bold tracking-widest">Throughput</span>
            </div>
            <div className="font-mono text-sm font-bold text-gray-200">{metrics.opsPerSecond.toFixed(1)} <span className="text-[10px]">ops/s</span></div>
          </div>
          <div className="bg-brand-bg/50 p-3 rounded-xl border border-brand-border/50">
            <div className="flex items-center gap-2 mb-1">
              <Server size={14} className="text-brand-text-muted" />
              <span className="text-[10px] text-brand-text-muted uppercase font-bold tracking-widest">Collections</span>
            </div>
            <div className="font-mono text-sm font-bold text-gray-200">{metrics.collections}</div>
          </div>
        </div>

        {/* Warning Banner & CTA */}
        {isWarning && (
          <div className="bg-brand-orange/10 border border-brand-orange/30 rounded-xl p-4 flex flex-col md:flex-row gap-4 justify-between items-center">
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-brand-orange shrink-0" size={24} />
              <div>
                <h4 className="text-sm font-bold text-brand-orange">Capacity Limit Approaching</h4>
                <p className="text-xs text-brand-text-muted font-mono mt-1">
                  {intelligence?.predictedDaysToFull > 0 
                    ? `Estimated time to 100%: ${intelligence.predictedDaysToFull} days`
                    : 'System intelligence assessing growth rate...'}
                </p>
              </div>
            </div>
            <div className="flex gap-2 w-full md:w-auto">
              <button 
                onClick={() => setShowModal(true)}
                className="w-full md:w-auto px-6 py-2 bg-brand-orange hover:bg-orange-600 text-white font-bold tracking-widest text-xs uppercase rounded transition-colors shadow-neon-orange-sm whitespace-nowrap"
              >
                Scale DB
              </button>
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <DBScalingModal 
          onClose={() => setShowModal(false)} 
          intelligence={intelligence} 
        />
      )}
    </>
  );
};

export default DBCapacityWidget;
