import React from 'react';
import { AlertTriangle, Info, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';

const AlarmPanel = ({ alerts }) => {
  const getIcon = (severity) => {
    switch (severity) {
      case 'critical': return <ShieldAlert size={18} className="text-scada-red" />;
      case 'danger': return <AlertTriangle size={18} className="text-scada-yellow" />;
      case 'warning': return <Info size={18} className="text-blue-400" />;
      default: return <Info size={18} className="text-scada-text-muted" />;
    }
  };

  const getBgClass = (severity) => {
    switch (severity) {
      case 'critical': return 'bg-scada-red/10 border-l-4 border-scada-red';
      case 'danger': return 'bg-scada-yellow/10 border-l-4 border-scada-yellow';
      case 'warning': return 'bg-blue-400/10 border-l-4 border-blue-400';
      default: return 'bg-scada-panel border-l-4 border-scada-border';
    }
  };

  return (
    <div className="glass-card flex flex-col h-full max-h-[400px]">
      <div className="p-4 border-b border-scada-border flex justify-between items-center bg-scada-panel rounded-t-xl">
        <h3 className="font-bold tracking-wider flex items-center gap-2">
          <AlertTriangle size={18} className="text-scada-yellow" />
          SYSTEM ALERTS
        </h3>
        <span className="bg-scada-red text-white text-xs px-2 py-1 rounded-full font-bold">
          {alerts.filter(a => !a.resolved).length} ACTIVE
        </span>
      </div>
      
      <div className="p-4 overflow-y-auto flex-1 space-y-3">
        <AnimatePresence>
          {alerts.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="text-center text-scada-text-muted py-8 text-sm"
            >
              No active alerts. System nominal.
            </motion.div>
          ) : (
            alerts.map((alert, index) => (
              <motion.div
                key={alert._id || index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={`p-3 rounded-r-lg ${getBgClass(alert.severity)} flex gap-3 items-start`}
              >
                <div className="mt-0.5">{getIcon(alert.severity)}</div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <span className="text-sm font-bold text-white uppercase tracking-wider">{alert.type}</span>
                    <span className="text-xs text-scada-text-muted">
                      {format(new Date(alert.timestamp), 'HH:mm:ss')}
                    </span>
                  </div>
                  <p className="text-sm text-scada-text-muted mt-1">{alert.message}</p>
                  <div className="mt-2 flex justify-between items-center">
                    <span className="text-xs font-mono bg-black/30 px-2 py-1 rounded">ID: {alert.transformer_id}</span>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AlarmPanel;
