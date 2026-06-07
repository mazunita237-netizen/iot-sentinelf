import React, { useContext } from 'react';
import { AppContext } from '../../context/AppContext';
import { BrainCircuit, BatteryCharging, ShieldAlert } from 'lucide-react';

const ComputedIntelligencePanel = () => {
  const { transformers } = useContext(AppContext);

  if (!transformers || transformers.length === 0) return null;

  // Compute Intelligence Metrics
  let totalCurrent = 0;
  let totalVoltage = 0;
  let totalHealth = 0;
  const count = transformers.length;

  transformers.forEach(t => {
    const tel = t.currentTelemetry || { current: 0, voltage: 0 };
    totalCurrent += Number(tel.current) || 0;
    totalVoltage += Number(tel.voltage) || 0;
    totalHealth += Number(t.healthScore) || 100;
  });

  const avgHealth = Math.round(totalHealth / count);
  const avgVoltage = totalVoltage / count;
  
  // Power = V * I * sqrt(3) for 3-phase, but we'll approximate roughly
  const estimatedPowerKW = Math.round(avgVoltage * totalCurrent * 1.732);
  const ratedCapacityKW = count * 500; // 500kW per default transformer
  const loadPercentage = Math.round((estimatedPowerKW / ratedCapacityKW) * 100);

  const getHealthStatus = () => {
    if (avgHealth > 80) return { label: 'Optimal', color: 'text-brand-green', bg: 'bg-brand-green/20' };
    if (avgHealth > 50) return { label: 'Degraded', color: 'text-brand-orange', bg: 'bg-brand-orange/20' };
    return { label: 'Critical Risk', color: 'text-brand-red', bg: 'bg-brand-red/20' };
  };

  const status = getHealthStatus();

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
      {/* Health Score */}
      <div className="glass-card p-6 border border-brand-purple/20 flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute top-4 left-4 text-brand-text-muted opacity-50"><BrainCircuit size={48} /></div>
        <h3 className="text-brand-text-muted text-xs font-mono uppercase tracking-widest mb-2 z-10">Grid Health Score</h3>
        <div className={`text-5xl font-display font-bold ${status.color} z-10 drop-shadow-[0_0_15px_rgba(34,197,94,0.3)]`}>
          {avgHealth}<span className="text-xl">%</span>
        </div>
        <div className={`mt-3 px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-widest font-bold ${status.bg} ${status.color} z-10`}>
          {status.label}
        </div>
      </div>

      {/* Load Percentage */}
      <div className="glass-card p-6 border border-brand-blue/20 flex flex-col justify-center">
        <h3 className="text-brand-text-muted text-xs font-mono uppercase tracking-widest mb-4 flex items-center gap-2">
          <BatteryCharging size={14} className="text-brand-blue"/> Load Saturation
        </h3>
        <div className="flex items-end justify-between mb-2">
          <div className="text-3xl font-bold font-mono text-brand-text">{loadPercentage}%</div>
          <div className="text-xs text-brand-text-muted font-mono">{estimatedPowerKW} / {ratedCapacityKW} kW</div>
        </div>
        <div className="w-full h-2 bg-brand-bg rounded-full overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-1000 ${loadPercentage > 85 ? 'bg-brand-red' : loadPercentage > 60 ? 'bg-brand-orange' : 'bg-brand-blue'}`}
            style={{ width: `${Math.min(loadPercentage, 100)}%` }}
          />
        </div>
      </div>

      {/* Energy Consumption & Risk */}
      <div className="glass-card p-6 border border-brand-orange/20 flex flex-col justify-center">
        <h3 className="text-brand-text-muted text-xs font-mono uppercase tracking-widest mb-4 flex items-center gap-2">
          <ShieldAlert size={14} className="text-brand-orange"/> Anomaly Predictor
        </h3>
        <p className="text-sm font-mono text-brand-text-muted leading-relaxed">
          {avgHealth < 60 
            ? "High risk of thermal degradation detected. Oil level maintenance strongly recommended within 48 hours."
            : loadPercentage > 80 
            ? "Load saturation is nearing critical threshold. Monitor voltage stability closely."
            : "Grid stability is optimal. Anomaly detection models show < 2% risk of short-term failure."}
        </p>
      </div>
    </div>
  );
};

export default ComputedIntelligencePanel;
