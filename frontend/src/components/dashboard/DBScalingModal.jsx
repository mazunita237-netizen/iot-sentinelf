import React, { useState } from 'react';
import { X, ShieldAlert, Cpu, Database, Server, Loader2, CheckCircle, AlertTriangle } from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../../config';

const DBScalingModal = ({ onClose, intelligence }) => {
  const [executing, setExecuting] = useState(null);
  const [result, setResult] = useState(null);

  const handleExecute = async (action) => {
    if (!window.confirm("Are you sure you want to approve and execute this scaling action? This action will be logged in the enterprise audit trail.")) {
      return;
    }

    try {
      setExecuting(action);
      const token = localStorage.getItem('token');
      const res = await axios.post(`${API_URL}/api/v1/database/scale`, { action }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setResult({ status: 'success', log: res.data.auditLog });
    } catch (err) {
      setResult({ status: 'error', message: err.response?.data?.message || err.message });
    } finally {
      setExecuting(null);
    }
  };

  const actions = intelligence?.recommendations || [];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-3xl rounded-2xl border border-brand-orange/40 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-brand-panel p-6 flex justify-between items-start border-b border-brand-border">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-brand-orange/20 rounded-xl border border-brand-orange/50 text-brand-orange">
              <ShieldAlert size={28} />
            </div>
            <div>
              <h2 className="text-xl font-display font-bold text-gray-100 uppercase tracking-widest">Scaling Safety Gate</h2>
              <p className="text-xs font-mono text-brand-text-muted mt-1">Intelligence Layer Recommendations & Authorization</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-brand-text-muted hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          
          {/* Intelligence Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-brand-bg/50 p-4 rounded-xl border border-brand-border">
              <div className="text-[10px] uppercase font-bold text-brand-text-muted tracking-widest mb-1">Growth Rate</div>
              <div className="font-mono text-lg font-bold text-brand-orange">
                +{intelligence?.growthRateMBPerDay?.toFixed(1) || 0} MB/d
              </div>
            </div>
            <div className="bg-brand-bg/50 p-4 rounded-xl border border-brand-border">
              <div className="text-[10px] uppercase font-bold text-brand-text-muted tracking-widest mb-1">Time to 100%</div>
              <div className="font-mono text-lg font-bold text-brand-red">
                {intelligence?.predictedDaysToFull > 0 ? `${intelligence.predictedDaysToFull} Days` : 'N/A'}
              </div>
            </div>
            <div className="bg-brand-bg/50 p-4 rounded-xl border border-brand-border col-span-2 flex items-center gap-3">
              <AlertTriangle className="text-brand-orange shrink-0" size={20} />
              <p className="text-xs font-mono text-gray-300">
                SCADA Intelligence requires administrative approval for all structural database operations. Review risk scores before execution.
              </p>
            </div>
          </div>

          {/* Recommendations List */}
          <div>
            <h3 className="text-sm font-bold text-brand-text-muted uppercase tracking-widest mb-4">Candidate Actions</h3>
            
            {actions.length === 0 ? (
              <div className="text-center py-8 bg-brand-bg/30 rounded-xl border border-brand-border/30 border-dashed">
                <CheckCircle className="mx-auto text-brand-green mb-2" size={24} />
                <p className="text-sm font-mono text-brand-text-muted">No immediate scaling actions recommended by the intelligence layer.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {actions.map((rec) => (
                  <div key={rec.action} className="bg-brand-panel border border-brand-border rounded-xl p-5 relative overflow-hidden">
                    <div className={`absolute top-0 left-0 w-1 h-full ${rec.riskScore > 70 ? 'bg-brand-red' : rec.riskScore > 40 ? 'bg-brand-orange' : 'bg-brand-blue'}`}></div>
                    
                    <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-display font-bold text-lg text-gray-100">{rec.title}</h4>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase border ${
                            rec.riskScore > 70 ? 'bg-brand-red/10 border-brand-red/30 text-brand-red' : 
                            rec.riskScore > 40 ? 'bg-brand-orange/10 border-brand-orange/30 text-brand-orange' : 
                            'bg-brand-blue/10 border-brand-blue/30 text-brand-blue'
                          }`}>
                            Risk Score: {rec.riskScore}
                          </span>
                        </div>
                        <p className="text-sm text-gray-300 mb-2">{rec.description}</p>
                        <div className="text-xs font-mono text-brand-text-muted p-2 bg-brand-bg rounded border border-brand-border/50">
                          <span className="text-brand-purple">Rule Triggered:</span> {rec.decisionReason}
                        </div>
                      </div>

                      <div className="shrink-0 w-full md:w-auto">
                        <button
                          onClick={() => handleExecute(rec.action)}
                          disabled={executing !== null}
                          className={`w-full md:w-32 py-3 rounded font-bold tracking-widest text-xs uppercase flex items-center justify-center transition-colors ${
                            executing === rec.action 
                              ? 'bg-brand-panel text-brand-text-muted border border-brand-border cursor-not-allowed' 
                              : 'bg-brand-green hover:bg-green-600 text-white shadow-neon-green-sm'
                          }`}
                        >
                          {executing === rec.action ? <Loader2 className="animate-spin" size={18} /> : 'Approve'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Execution Result */}
          {result && (
            <div className={`p-4 rounded-xl border ${result.status === 'success' ? 'bg-brand-green/10 border-brand-green/30' : 'bg-brand-red/10 border-brand-red/30'}`}>
              <h4 className={`font-bold mb-2 flex items-center gap-2 ${result.status === 'success' ? 'text-brand-green' : 'text-brand-red'}`}>
                {result.status === 'success' ? <CheckCircle size={18} /> : <AlertTriangle size={18} />}
                {result.status === 'success' ? 'Execution Complete (Audit Log Recorded)' : 'Execution Failed'}
              </h4>
              
              {result.status === 'error' ? (
                <p className="text-sm text-brand-red/80 font-mono">{result.message}</p>
              ) : (
                <div className="bg-black/50 p-3 rounded border border-brand-green/20 font-mono text-[10px] text-brand-green overflow-y-auto max-h-40 space-y-1">
                  {result.log.executionLogs.map((log, idx) => (
                    <div key={idx}>$ {log}</div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default DBScalingModal;
