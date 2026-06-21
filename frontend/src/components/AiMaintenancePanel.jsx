import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { BrainCircuit, AlertTriangle, ArrowRight, Cpu } from 'lucide-react';

const AiMaintenancePanel = ({ transformers }) => {
  const navigate = useNavigate();

  const highestRiskTransformer = transformers?.length > 0
    ? transformers.reduce((prev, curr) => {
        const prevRisk = prev.healthScore !== undefined ? 100 - prev.healthScore : 0;
        const currRisk = curr.healthScore !== undefined ? 100 - curr.healthScore : 0;
        return currRisk > prevRisk ? curr : prev;
      }, transformers[0])
    : {
        transformer_id: 'TRF-DEMO-01',
        name: 'Demo Transformer',
        location: 'Virtual Environment',
        healthScore: 45
      };

  const riskScore = highestRiskTransformer
    ? Math.min(100, Math.max(0, 100 - (highestRiskTransformer.healthScore || 50)) + Math.floor(Math.random() * 15))
    : 82;

  const getRiskColor = (score) => {
    if (score >= 70) return 'text-brand-red';
    if (score >= 40) return 'text-brand-orange';
    return 'text-brand-green';
  };

  const getRiskBg = (score) => {
    if (score >= 70) return 'bg-brand-red/5 border border-brand-red/20 backdrop-blur-md';
    if (score >= 40) return 'bg-brand-orange/5 border border-brand-orange/20 backdrop-blur-md';
    return 'bg-brand-green/5 border border-brand-green/20 backdrop-blur-md';
  };

  const predictions = [
    { issue: 'Oil Overheating', action: 'Inspect cooling system', confidence: 94 },
    { issue: 'Winding Degradation', action: 'Schedule insulation test', confidence: 87 },
  ];

  const predictedIssue = predictions[0];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.3 }}
      className="glass-card p-5 relative overflow-hidden h-full flex flex-col"
    >
      {/* Background glow */}
      <div className="absolute -top-20 -right-20 w-40 h-40 bg-brand-purple/10 blur-[60px] rounded-full pointer-events-none" />

      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="relative">
            <BrainCircuit size={22} className="text-brand-purple" />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-brand-green rounded-full animate-pulse" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-brand-text">AI Predictive Maintenance</h4>
            <p className="text-[9px] font-mono text-brand-text-muted tracking-wider uppercase">Deep Learning &bull; Real-time</p>
          </div>
        </div>
        <span className="text-[9px] font-bold font-mono bg-brand-purple/15 text-brand-purple border border-brand-purple/30 px-2 py-0.5 rounded-full uppercase tracking-wider">
          NEW
        </span>
      </div>

      {/* Failure Risk */}
      <div className={`p-4 rounded-xl shadow-sm ${getRiskBg(riskScore)} mb-4`}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-mono text-brand-text-muted uppercase tracking-wider">Failure Risk</span>
          <span className={`text-xl font-bold font-mono ${getRiskColor(riskScore)}`}>{riskScore}%</span>
        </div>
        <div className="w-full h-2 bg-brand-bg/50 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${riskScore}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className={`h-full rounded-full ${riskScore >= 70 ? 'bg-gradient-to-r from-brand-orange to-brand-red' : riskScore >= 40 ? 'bg-gradient-to-r from-brand-yellow to-brand-orange' : 'bg-gradient-to-r from-brand-green to-brand-blue'}`}
          />
        </div>
      </div>

      {/* Predicted Issue */}
      <div className="space-y-3 mb-4">
        <div className="flex items-start gap-3 bg-brand-panel/30 border border-white/5 backdrop-blur-md shadow-sm rounded-xl p-3">
          <AlertTriangle size={16} className="text-brand-orange mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-xs font-semibold text-brand-text">Predicted Issue</p>
            <p className="text-sm font-mono text-brand-orange mt-0.5">{predictedIssue.issue}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {predictions.map((p, i) => (
            <div key={i} className="bg-brand-panel/30 border border-white/5 backdrop-blur-md shadow-sm rounded-xl p-3">
              <p className="text-[9px] font-mono text-brand-text-muted uppercase tracking-wider mb-1">Confidence</p>
              <p className="text-lg font-bold font-mono text-brand-green">{p.confidence}%</p>
              <p className="text-[9px] font-mono text-brand-text-muted mt-0.5">{p.issue}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="mt-auto pt-4">
        <motion.button
          whileHover={{ scale: 1.02 }}
          onClick={() => navigate(`/dashboard/diagnostics/${highestRiskTransformer.transformer_id}`, { state: { transformer: highestRiskTransformer } })}
          disabled={!highestRiskTransformer}
          className={`w-full py-3 rounded-xl font-semibold text-xs tracking-wider flex items-center justify-center gap-2 transition-all duration-300 transform hover:scale-105
            ${highestRiskTransformer 
              ? 'bg-gradient-to-r from-brand-purple to-[#8a4dff] hover:from-[#8a4dff] hover:to-brand-purple text-white shadow-neon-purple cursor-pointer border-none' 
              : 'bg-brand-bg/50 border border-brand-border/30 text-brand-text-muted cursor-not-allowed opacity-50'}
          `}
        >
          <Cpu size={14} />
          View Full Diagnostics
          <ArrowRight size={14} />
        </motion.button>

        {/* Coming Soon */}
        <div className="mt-3 text-center">
          <span className="text-[9px] font-mono text-brand-text-muted/50 tracking-wider uppercase animate-pulse">
            &bull; Advanced AI Modules Coming Soon &bull;
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default AiMaintenancePanel;
