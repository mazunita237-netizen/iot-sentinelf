import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { format } from 'date-fns';
import { AlertTriangle, AlertCircle, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';

const Alerts = () => {
  const { alerts, isLoading } = useContext(AppContext);

  if (isLoading) {
    return <div className="text-white text-center py-20 animate-pulse font-mono flex flex-col items-center gap-4">
      <div className="w-12 h-12 border-4 border-scada-green border-t-transparent rounded-full animate-spin"></div>
      LOADING ALERTS...
    </div>;
  }

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'critical': return <AlertTriangle size={20} className="text-scada-red animate-pulse" />;
      case 'warning': return <AlertCircle size={20} className="text-scada-yellow" />;
      default: return <Info size={20} className="text-blue-400" />;
    }
  };

  return (
    <div className="space-y-6">
      <SEO
        title="Alert History"
        description="Review past and present transformer anomalies, alerts logs, grid fault events, and critical severity occurrences."
      />
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-widest text-white">ALERT HISTORY</h1>
          <p className="text-scada-text-muted mt-1 font-mono">SYSTEM ANOMALY LOG</p>
        </div>
        <div className="px-4 py-2 bg-scada-panel border border-scada-border rounded-lg text-white font-mono font-bold">
          TOTAL: <span className="text-scada-yellow">{alerts.length}</span>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <table className="w-full text-left text-sm font-mono">
          <thead className="bg-scada-panel text-scada-text-muted border-b border-scada-border">
            <tr>
              <th className="p-4">TIME</th>
              <th className="p-4">SEVERITY</th>
              <th className="p-4">UNIT ID</th>
              <th className="p-4">TYPE</th>
              <th className="p-4">MESSAGE</th>
            </tr>
          </thead>
          <tbody>
            {alerts.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-8 text-center text-scada-text-muted">NO ALERTS FOUND</td>
              </tr>
            ) : (
              alerts.map((alert) => (
                <tr key={alert._id || Math.random()} className="border-b border-scada-border hover:bg-scada-panel/50 transition-colors">
                  <td className="p-4 text-scada-text-muted whitespace-nowrap">
                    {format(new Date(alert.createdAt || alert.timestamp), 'yyyy-MM-dd HH:mm:ss')}
                  </td>
                  <td className="p-4 flex items-center gap-2 font-bold uppercase" style={{ 
                    color: alert.severity === 'critical' ? '#ef4444' : alert.severity === 'warning' ? '#f59e0b' : '#60a5fa' 
                  }}>
                    {getSeverityIcon(alert.severity)}
                    {alert.severity}
                  </td>
                  <td className="p-4 font-bold text-white hover:text-scada-green transition-colors">
                    <Link to={`/dashboard/transformers/${alert.transformer_id}`}>{alert.transformer_id}</Link>
                  </td>
                  <td className="p-4 text-scada-text-muted uppercase">{alert.type}</td>
                  <td className="p-4 text-white">{alert.message}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Alerts;
