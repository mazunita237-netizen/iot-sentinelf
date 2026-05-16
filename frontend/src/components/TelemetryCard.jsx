import React from 'react';
import { motion } from 'framer-motion';

const TelemetryCard = ({ title, value, unit, icon: Icon, color, status }) => {
  // Define color mapping for Tailwind classes
  const colorMap = {
    green: { text: 'text-scada-green', bg: 'bg-scada-green/10', border: 'border-scada-green/30', shadow: 'shadow-neon-green' },
    yellow: { text: 'text-scada-yellow', bg: 'bg-scada-yellow/10', border: 'border-scada-yellow/30', shadow: 'shadow-neon-yellow' },
    red: { text: 'text-scada-red', bg: 'bg-scada-red/10', border: 'border-scada-red/30', shadow: 'shadow-neon-red' },
    blue: { text: 'text-blue-400', bg: 'bg-blue-400/10', border: 'border-blue-400/30', shadow: 'shadow-[0_0_10px_#60a5fa]' },
  };

  const theme = colorMap[color] || colorMap.green;

  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className={`glass-card p-6 border-t-4 ${theme.border} relative overflow-hidden group`}
    >
      {/* Background glow on hover */}
      <div className={`absolute inset-0 ${theme.bg} opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none`}></div>

      <div className="flex justify-between items-start relative z-10">
        <div>
          <p className="text-scada-text-muted text-sm font-medium tracking-wider uppercase mb-1">{title}</p>
          <div className="flex items-baseline gap-1">
            <h3 className={`text-3xl font-bold font-mono ${theme.text}`}>{value}</h3>
            <span className="text-scada-text-muted text-sm">{unit}</span>
          </div>
        </div>
        <div className={`p-3 rounded-lg ${theme.bg} ${theme.text}`}>
          <Icon size={24} />
        </div>
      </div>

      {status && (
        <div className="mt-4 flex items-center gap-2 relative z-10">
          <span className="relative flex h-3 w-3">
            {status === 'critical' || status === 'danger' ? (
              <>
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-scada-red opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-scada-red"></span>
              </>
            ) : status === 'warning' ? (
              <span className="relative inline-flex rounded-full h-3 w-3 bg-scada-yellow"></span>
            ) : (
              <span className="relative inline-flex rounded-full h-3 w-3 bg-scada-green"></span>
            )}
          </span>
          <span className="text-xs text-scada-text-muted uppercase tracking-wider">{status}</span>
        </div>
      )}
    </motion.div>
  );
};

export default TelemetryCard;
