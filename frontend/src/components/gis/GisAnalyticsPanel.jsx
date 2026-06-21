import React from 'react';
import { motion } from 'framer-motion';
import { Activity, ShieldAlert, Cpu, Thermometer, BrainCircuit, Zap } from 'lucide-react';
import { Line, Doughnut, Bar } from 'react-chartjs-2';

const GisAnalyticsPanel = ({ transformers, alerts, faultFreq }) => {
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(11, 16, 32, 0.95)',
        titleColor: '#8b5cf6',
        bodyColor: '#e2e8f0',
        borderColor: 'rgba(124, 58, 237, 0.3)',
        borderWidth: 1,
      }
    },
    scales: {
      x: { display: false },
      y: { display: false }
    }
  };

  // Mock data for Temperature Trend
  const tempTrendData = {
    labels: ['1h', '2h', '3h', '4h', '5h', 'Now'],
    datasets: [{
      label: 'Avg Temp °C',
      data: [65, 66, 68, 64, 69, 67],
      borderColor: '#ef4444',
      tension: 0.4,
      pointRadius: 0
    }]
  };

  // Calculate Health
  const avgHealth = transformers.length > 0 
    ? Math.round(transformers.reduce((acc, t) => acc + (t.healthScore || 100), 0) / transformers.length)
    : 0;

  const healthData = {
    labels: ['Healthy', 'Degraded'],
    datasets: [{
      data: [avgHealth, 100 - avgHealth],
      backgroundColor: ['#22c55e', '#1e293b'],
      borderWidth: 0,
      cutout: '80%'
    }]
  };

  return (
    <motion.div 
      initial={{ x: 20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="glass-panel w-full h-full flex flex-col p-4 overflow-y-auto space-y-4"
    >
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 bg-brand-purple/20 text-brand-purple rounded-lg border border-brand-purple/30">
          <Activity size={20} />
        </div>
        <div>
          <h2 className="text-sm font-display font-bold uppercase tracking-wider text-brand-text">Grid Intelligence</h2>
          <p className="text-[10px] font-mono text-brand-text-muted uppercase">Live SCADA Analytics</p>
        </div>
      </div>

      {/* Fault Monitor */}
      <div className="glass-card p-3 border-l-2 border-l-brand-red">
        <h3 className="text-[10px] font-mono font-bold text-brand-text-muted uppercase mb-2 flex items-center gap-2">
          <ShieldAlert size={12} className="text-brand-red" /> Critical Nodes
        </h3>
        <div className="flex items-center justify-between">
          <span className="text-2xl font-display font-bold text-brand-red">{transformers.filter(t => ['fault', 'critical'].includes(t.status?.toLowerCase())).length}</span>
          <div className="text-[9px] font-mono text-brand-red bg-brand-red/10 px-2 py-1 rounded animate-pulse">ACTION REQUIRED</div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="glass-card p-3 flex flex-col items-center justify-center relative min-h-[120px]">
          <h3 className="text-[9px] font-mono text-brand-text-muted uppercase absolute top-2 left-2 flex items-center gap-1">
            <Activity size={10} className="text-brand-green"/> Health
          </h3>
          <div className="h-16 w-16 relative">
            <Doughnut data={healthData} options={{...chartOptions, cutout: '80%'}} />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xs font-bold font-mono">{avgHealth}%</span>
            </div>
          </div>
        </div>

        <div className="glass-card p-3 flex flex-col justify-between relative min-h-[120px]">
          <h3 className="text-[9px] font-mono text-brand-text-muted uppercase flex items-center gap-1 mb-2">
            <Thermometer size={10} className="text-brand-red"/> Temp Trend
          </h3>
          <div className="h-12 w-full">
             <Line data={tempTrendData} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* AI Predictive Panel */}
      <div className="glass-card p-4 mt-auto border border-brand-blue/30 relative overflow-hidden group">
        <div className="absolute inset-0 bg-brand-blue/5 group-hover:bg-brand-blue/10 transition-colors"></div>
        <h3 className="text-xs font-mono font-bold text-brand-blue uppercase mb-3 flex items-center gap-2 relative z-10">
          <BrainCircuit size={14} /> AI Predictor (Beta)
        </h3>
        
        <div className="space-y-3 relative z-10">
          <div className="flex justify-between items-center text-[10px] font-mono border-b border-brand-border/50 pb-2">
            <span className="text-brand-text-muted">High Risk Zone</span>
            <span className="text-brand-orange font-bold">SUB-03 (North)</span>
          </div>
          <div className="flex justify-between items-center text-[10px] font-mono border-b border-brand-border/50 pb-2">
            <span className="text-brand-text-muted">Failure Probability</span>
            <span className="text-brand-red font-bold">84% (Next 48h)</span>
          </div>
          <div className="pt-1">
            <span className="text-[9px] text-brand-text-muted uppercase block mb-1">Recommended Action</span>
            <p className="text-[11px] text-brand-text">Dispatch maintenance team to inspect cooling radiators on TR-09.</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default GisAnalyticsPanel;
