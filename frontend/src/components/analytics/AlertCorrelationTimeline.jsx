import React, { useContext } from 'react';
import { AppContext } from '../../context/AppContext';
import { AlertCircle, ShieldAlert, Info, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const AlertCorrelationTimeline = () => {
  const { alerts } = useContext(AppContext);

  if (!alerts || alerts.length === 0) {
    return (
      <div className="glass-card p-6 flex flex-col items-center justify-center text-brand-text-muted mt-6">
        <ShieldAlert size={32} className="opacity-50 mb-3" />
        <p className="font-mono text-xs">No active alerts correlated with current timeframe.</p>
      </div>
    );
  }

  // Take the 10 most recent alerts
  const recentAlerts = alerts.slice(0, 10);

  const getIcon = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'critical': return <ShieldAlert className="text-brand-red" size={16} />;
      case 'warning': return <AlertCircle className="text-brand-orange" size={16} />;
      default: return <Info className="text-brand-blue" size={16} />;
    }
  };

  const getBorder = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'critical': return 'border-l-brand-red';
      case 'warning': return 'border-l-brand-orange';
      default: return 'border-l-brand-blue';
    }
  };

  return (
    <div className="glass-card p-6 mt-6">
      <h3 className="font-semibold text-brand-text mb-6 text-sm uppercase tracking-wider flex items-center gap-2">
        <Clock size={16} className="text-brand-purple" /> Incident Log & Alert Correlation
      </h3>
      <div className="space-y-4">
        {recentAlerts.map((alert, idx) => (
          <div key={idx} className={`pl-4 py-2 border-l-2 ${getBorder(alert.severity)} bg-brand-bg/50 rounded-r-lg relative`}>
            <div className="absolute -left-2 top-3 w-4 h-4 rounded-full bg-brand-bg border-2 border-brand-border flex items-center justify-center">
              <div className={`w-2 h-2 rounded-full ${getBorder(alert.severity).replace('border-l-', 'bg-')}`} />
            </div>
            <div className="flex justify-between items-start ml-2">
              <div>
                <h4 className="font-semibold text-sm text-brand-text flex items-center gap-2">
                  {getIcon(alert.severity)}
                  {alert.message || `Anomaly detected on ${alert.transformer_id}`}
                </h4>
                <p className="text-xs text-brand-text-muted font-mono mt-1 flex gap-3">
                  <span>UNIT: {alert.transformer_id}</span>
                  <span>TYPE: {alert.type || 'SYSTEM'}</span>
                </p>
              </div>
              <span className="text-[10px] font-mono text-brand-text-muted">
                {alert.createdAt ? formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true }) : 'Just now'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AlertCorrelationTimeline;
