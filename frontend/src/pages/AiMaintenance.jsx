import React, { useState, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AppContext } from '../context/AppContext';
import SEO from '../components/SEO';
import axios from 'axios';
import { API_URL } from '../config';
import {
  BrainCircuit, ShieldAlert, Cpu, CheckCircle2,
  TrendingDown, Zap, BarChart2, Activity, Play
} from 'lucide-react';

const AiMaintenance = () => {
  const { transformers } = useContext(AppContext);
  const [selectedId, setSelectedId] = useState(transformers[0]?.transformer_id || '');
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [error, setError] = useState('');

  const handleRunDiagnostics = async () => {
    if (!selectedId) {
      setError('Please select a transformer unit.');
      return;
    }
    setScanning(true);
    setError('');
    setScanResult(null);

    const token = localStorage.getItem('token');
    try {
      const response = await axios.post(
        `${API_URL}/api/v1/transformers/ai/diagnostics`,
        { transformer_id: selectedId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // Add a slight delay for realistic analysis effect
      setTimeout(() => {
        setScanResult(response.data);
        setScanning(false);
      }, 1500);
    } catch (err) {
      console.error('Scan failed:', err);
      setError('Failed to run AI diagnostic scan. Please try again.');
      setScanning(false);
    }
  };

  const activeTransformers = transformers?.filter(t => t.status !== 'offline') || [];

  return (
    <div className="space-y-6">
      <SEO
        title="AI Predictive Maintenance"
        description="Monitor Remaining Useful Life (RUL), winding stress levels, and run real-time Dissolved Gas Analysis (DGA) diagnostics on transformer arrays."
      />

      {/* Heading */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-widest text-white flex items-center gap-3">
            <BrainCircuit className="text-brand-purple" size={32} />
            PREDICTIVE MAINTENANCE
          </h1>
          <p className="text-brand-text-muted mt-1 font-mono uppercase text-xs tracking-wider">
            Deep Neural Diagnostics & Failure Forecasting
          </p>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { title: 'Fleet RUL Average', value: '18.4 Years', icon: TrendingDown, color: 'text-brand-purple', bg: 'bg-brand-purple/10' },
          { title: 'Substation Risk', value: 'Low / Stable', icon: CheckCircle2, color: 'text-brand-green', bg: 'bg-brand-green/10' },
          { title: 'Anomalies Prevented', value: '12 This Month', icon: ShieldAlert, color: 'text-brand-orange', bg: 'bg-brand-orange/10' },
          { title: 'Cooling Efficiency', value: '91.8%', icon: Cpu, color: 'text-brand-blue', bg: 'bg-brand-blue/10' },
        ].map((c, i) => (
          <div key={i} className="glass-card p-5 flex items-center justify-between border-brand-border/60">
            <div>
              <p className="text-xs font-mono text-brand-text-muted uppercase tracking-wider">{c.title}</p>
              <h3 className="text-2xl font-bold text-white font-mono mt-1">{c.value}</h3>
            </div>
            <div className={`p-3 rounded-xl ${c.bg}`}>
              <c.icon className={c.color} size={22} />
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Control Panel */}
        <div className="glass-card p-6 flex flex-col justify-between h-fit border-brand-border/60">
          <div>
            <h3 className="font-bold text-white font-mono tracking-wider mb-4 uppercase flex items-center gap-2">
              <Zap className="text-brand-purple" size={18} />
              AI SCANNER CONTROL
            </h3>
            <p className="text-xs text-brand-text-muted font-mono leading-relaxed mb-6">
              Initiate a high-frequency Dissolved Gas Analysis (DGA) scan and winding thermal stress projection. 
              Results take approximately 1.5 seconds.
            </p>

            <div className="space-y-4">
              <div>
                <label className="text-xs text-brand-text-muted font-mono uppercase tracking-wider block mb-2">
                  Select Substation Unit
                </label>
                <select
                  value={selectedId}
                  onChange={(e) => setSelectedId(e.target.value)}
                  className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 text-white font-mono focus:outline-none focus:border-brand-purple transition-all"
                >
                  <option value="" disabled>-- Select Transformer --</option>
                  {transformers.map(t => (
                    <option key={t._id} value={t.transformer_id}>
                      {t.transformer_id} - {t.location}
                    </option>
                  ))}
                </select>
              </div>

              {error && (
                <div className="text-xs text-brand-red font-mono bg-brand-red/10 border border-brand-red/20 rounded-lg p-3">
                  {error}
                </div>
              )}
            </div>
          </div>

          <button
            onClick={handleRunDiagnostics}
            disabled={scanning || !selectedId}
            className="w-full mt-8 glow-button py-4 font-mono font-bold tracking-widest flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {scanning ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                  className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                />
                ANALYZING GRID STRESS...
              </>
            ) : (
              <>
                <Play size={16} fill="white" />
                INITIATE AI SCAN
              </>
            )}
          </button>
        </div>

        {/* Center/Right: Diagnostic Screen */}
        <div className="lg:col-span-2 flex flex-col">
          <AnimatePresence mode="wait">
            {scanning ? (
              <motion.div
                key="scanning"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="glass-card p-8 flex flex-col items-center justify-center text-center flex-1 min-h-[350px] border-brand-border/60"
              >
                <div className="relative mb-6">
                  <div className="w-20 h-20 rounded-2xl bg-brand-purple/10 border border-brand-purple/30 flex items-center justify-center">
                    <BrainCircuit size={40} className="text-brand-purple animate-pulse" />
                  </div>
                  <div className="absolute inset-0 border border-brand-purple rounded-2xl animate-ping opacity-25" />
                </div>
                <h4 className="text-lg font-bold text-white font-mono tracking-widest uppercase animate-pulse">
                  Running Neural Network Diagnostic Scan
                </h4>
                <p className="text-xs text-brand-text-muted font-mono mt-2 max-w-sm">
                  Analyzing dissolved hydrogen, carbon monoxide, winding resistance anomalies and oil degradation coefficients...
                </p>
              </motion.div>
            ) : scanResult ? (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-6 space-y-6 flex-1 border-brand-border/60"
              >
                {/* Result header */}
                <div className="flex justify-between items-center border-b border-brand-border/50 pb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white font-mono">SCAN RESULT: {scanResult.transformer_id}</h3>
                    <p className="text-[10px] text-brand-text-muted font-mono uppercase mt-0.5">
                      Completed at {new Date(scanResult.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-xs font-mono text-brand-text-muted uppercase">Health Index</span>
                    <span className={`text-2xl font-bold font-mono ${
                      scanResult.diagnosticScore > 80 ? 'text-brand-green' : scanResult.diagnosticScore > 60 ? 'text-brand-orange' : 'text-brand-red'
                    }`}>
                      {scanResult.diagnosticScore}%
                    </span>
                  </div>
                </div>

                {/* Grid metrics */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-brand-bg/40 border border-brand-border/50 rounded-xl p-4">
                    <span className="text-[10px] font-mono text-brand-text-muted uppercase tracking-wider block mb-1">
                      Winding Stress
                    </span>
                    <span className={`text-base font-bold font-mono uppercase ${
                      scanResult.windingStress === 'Normal' ? 'text-brand-green' : scanResult.windingStress === 'Elevated' ? 'text-brand-orange' : 'text-brand-red'
                    }`}>
                      {scanResult.windingStress}
                    </span>
                  </div>
                  <div className="bg-brand-bg/40 border border-brand-border/50 rounded-xl p-4">
                    <span className="text-[10px] font-mono text-brand-text-muted uppercase tracking-wider block mb-1">
                      Cooling Efficiency
                    </span>
                    <span className="text-base font-bold font-mono text-white">
                      {scanResult.coolingEfficiency}%
                    </span>
                  </div>
                  <div className="bg-brand-bg/40 border border-brand-border/50 rounded-xl p-4">
                    <span className="text-[10px] font-mono text-brand-text-muted uppercase tracking-wider block mb-1">
                      Est. Remaining Life
                    </span>
                    <span className="text-base font-bold font-mono text-brand-purple">
                      {scanResult.insulationAgeing} Years
                    </span>
                  </div>
                </div>

                {/* Dissolved Gas Analysis (DGA) */}
                <div className="border border-brand-border/50 rounded-xl p-4 bg-brand-bg/20">
                  <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                    <BarChart2 size={14} className="text-brand-purple" />
                    DGA (Dissolved Gas Analysis) - Gas Concentrations
                  </h4>
                  <div className="space-y-3">
                    {[
                      { name: 'Hydrogen (H₂)', value: scanResult.dga.hydrogen, max: 150, unit: 'ppm' },
                      { name: 'Methane (CH₄)', value: scanResult.dga.methane, max: 120, unit: 'ppm' },
                      { name: 'Acetylene (C₂H₂)', value: scanResult.dga.acetylene, max: 2, unit: 'ppm' },
                      { name: 'Ethylene (C₂H₄)', value: scanResult.dga.ethylene, max: 100, unit: 'ppm' },
                      { name: 'Carbon Monoxide (CO)', value: scanResult.dga.carbonMonoxide, max: 500, unit: 'ppm' },
                    ].map((gas, i) => (
                      <div key={i} className="space-y-1">
                        <div className="flex justify-between text-xs font-mono">
                          <span className="text-brand-text-muted">{gas.name}</span>
                          <span className={gas.value > gas.max ? 'text-brand-red font-bold' : 'text-white'}>
                            {gas.value} / {gas.max} {gas.unit}
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-brand-bg/50 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              gas.value > gas.max ? 'bg-brand-red' : gas.value > gas.max * 0.7 ? 'bg-brand-orange' : 'bg-brand-green'
                            }`}
                            style={{ width: `${Math.min(100, (gas.value / gas.max) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommendation Box */}
                <div className={`p-4 rounded-xl border font-mono text-xs leading-relaxed ${
                  scanResult.diagnosticScore > 80
                    ? 'bg-brand-green/10 border-brand-green/20 text-brand-green'
                    : scanResult.diagnosticScore > 60
                    ? 'bg-brand-orange/10 border-brand-orange/20 text-brand-orange'
                    : 'bg-brand-red/10 border-brand-red/20 text-brand-red'
                }`}>
                  <strong className="block mb-1 uppercase tracking-wider font-bold">Recommendation:</strong>
                  {scanResult.recommendation}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass-card p-8 flex flex-col items-center justify-center text-center flex-1 min-h-[350px] border-brand-border/60"
              >
                <Activity size={40} className="text-brand-text-muted/40 mb-4" />
                <h4 className="text-sm font-bold text-brand-text font-mono uppercase tracking-wider">
                  No Active Scan Result
                </h4>
                <p className="text-xs text-brand-text-muted font-mono mt-1">
                  Select a transformer unit from the left panel and click 'Initiate AI Scan' to query diagnostics.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default AiMaintenance;
