import React, { useState, useEffect, useContext } from 'react';
import { AlertTriangle, Info, ShieldAlert, Smartphone, Mail, CheckCircle, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { SocketContext } from '../context/SocketContext';

const CRITICAL_SOUND_URL = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACAf39/f4B/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f39/gIB/f39/gIB/f39/gICAf39/f4B/f39/gICAf39/gIB/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f4CAf39/gIB/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f4CAf39/gIB/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f4CAf39/gIB/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f3+AgH9/f38=';

const playCriticalSound = () => {
  try {
    const audio = new Audio(CRITICAL_SOUND_URL);
    audio.volume = 0.3;
    audio.play().catch(() => {});
  } catch (e) {}
};

const AlarmPanel = ({ alerts }) => {
  const socket = useContext(SocketContext);
  const [notificationResults, setNotificationResults] = useState({});

  useEffect(() => {
    if (!socket) return;
    const handler = (data) => {
      setNotificationResults(prev => ({
        ...prev,
        [`${data.transformer_id}:${data.alertType}`]: data.results,
      }));
    };
    socket.on('notification_result', handler);
    return () => socket.off('notification_result', handler);
  }, [socket]);

  useEffect(() => {
    const criticalAlerts = alerts.filter(a => a.severity === 'critical' && !a.resolved);
    if (criticalAlerts.length > 0) {
      playCriticalSound();
    }
  }, [alerts]);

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

  const getBadgeClass = (severity) => {
    switch (severity) {
      case 'critical': return 'bg-scada-red/20 text-scada-red border-scada-red';
      case 'danger': return 'bg-scada-yellow/20 text-scada-yellow border-scada-yellow';
      case 'warning': return 'bg-blue-400/20 text-blue-400 border-blue-400';
      default: return 'bg-scada-panel text-scada-text-muted border-scada-border';
    }
  };

  const getResultsForAlert = (alert) => {
    const key = `${alert.transformer_id}:${alert.type}`;
    return notificationResults[key] || null;
  };

  return (
    <div className="glass-card flex flex-col h-full max-h-[500px]">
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
            alerts.map((alert, index) => {
              const results = getResultsForAlert(alert);
              return (
                <motion.div
                  key={alert._id || index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className={`p-3 rounded-r-lg ${getBgClass(alert.severity)} flex gap-3 items-start`}
                >
                  <div className="mt-0.5">{getIcon(alert.severity)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-sm font-bold text-white uppercase tracking-wider truncate">{alert.type}</span>
                      <span className="text-xs text-scada-text-muted whitespace-nowrap">
                        {format(new Date(alert.timestamp), 'HH:mm:ss')}
                      </span>
                    </div>
                    <p className="text-sm text-scada-text-muted mt-1">{alert.message}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono bg-black/30 px-2 py-1 rounded">ID: {alert.transformer_id}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${getBadgeClass(alert.severity)}`}>
                        {alert.severity}
                      </span>
                      {results && results.map((r, i) => (
                        <span key={i} className={`text-[10px] font-mono px-2 py-0.5 rounded flex items-center gap-1 ${
                          r.success ? 'bg-scada-green/20 text-scada-green' : 'bg-scada-red/20 text-scada-red'
                        }`}>
                          {r.success ? <CheckCircle size={10} /> : <XCircle size={10} />}
                          {r.channel === 'sms' ? <Smartphone size={10} /> : <Mail size={10} />}
                          {r.success ? 'SENT' : 'FAILED'}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AlarmPanel;
