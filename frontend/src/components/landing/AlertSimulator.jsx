import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ShieldCheck, AlertTriangle, ShieldAlert, Smartphone, Mail, Settings } from 'lucide-react';

const states = {
  NORMAL: {
    name: 'NORMAL',
    temp: 52.4,
    gas: 120, // ppm
    load: 42, // %
    health: 98,
    statusClass: 'bg-brand-green/10 border-brand-green/30 text-brand-green',
    statusText: 'All parameters normal. Automated cooling disabled.',
    icon: ShieldCheck,
    glowClass: 'border-brand-green/20'
  },
  WARNING: {
    name: 'WARNING',
    temp: 78.9,
    gas: 480, // ppm
    load: 84, // %
    health: 82,
    statusClass: 'bg-brand-yellow/10 border-brand-yellow/30 text-brand-yellow',
    statusText: 'Winding temperature exceeds threshold. Fan bank 2 activated.',
    icon: AlertTriangle,
    glowClass: 'border-brand-yellow/20 shadow-[0_0_20px_rgba(245,158,11,0.1)]'
  },
  CRITICAL: {
    name: 'CRITICAL',
    temp: 96.2,
    gas: 1420, // ppm
    load: 112, // %
    health: 44,
    statusClass: 'bg-brand-red/10 border-brand-red/30 text-brand-red',
    statusText: 'SIMULATED CRITICAL ALERT: Combustible gas buildup & thermal runaway. Automated load shedding recommended.',
    icon: ShieldAlert,
    glowClass: 'alert-pulse-active border-brand-red/30'
  }
};

const AlertSimulator = () => {
  const shouldReduceMotion = useReducedMotion();
  const [activeState, setActiveState] = useState('NORMAL');
  const [showSms, setShowSms] = useState(false);
  const [showEmail, setShowEmail] = useState(false);

  const stateData = states[activeState];
  const IconComponent = stateData.icon;

  // Trigger simulated notifications when state changes
  useEffect(() => {
    setShowSms(false);
    setShowEmail(false);

    if (activeState === 'NORMAL') return;

    // Stagger simulated SMS and Email flyouts
    const smsTimeout = setTimeout(() => {
      setShowSms(true);
    }, 800);

    const emailTimeout = setTimeout(() => {
      setShowEmail(true);
    }, 1800);

    return () => {
      clearTimeout(smsTimeout);
      clearTimeout(emailTimeout);
    };
  }, [activeState]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative w-full py-2">
      
      {/* LEFT: Simulation Controllers & Gauges */}
      <div className="lg:col-span-8 bg-brand-panel/30 border border-brand-border/40 rounded-3xl p-6 lg:p-8 space-y-6 relative overflow-hidden">
        
        {/* Background micro grid */}
        <div className="absolute inset-0 bg-grid opacity-10 pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border/10 pb-5">
          <div className="text-left font-mono">
            <h3 className="text-sm font-bold text-gray-200 uppercase tracking-wider">SCADA State Controller</h3>
            <p className="text-[10px] text-brand-text-muted mt-1 uppercase tracking-widest">Select operational scenario to trigger simulated alerting rules</p>
          </div>
          
          {/* Controllers */}
          <div className="flex gap-2 bg-brand-bg/65 p-1 rounded-xl border border-brand-border/50">
            {Object.keys(states).map(sName => (
              <button
                key={sName}
                type="button"
                onClick={() => setActiveState(sName)}
                className={`px-4 py-2 rounded-lg font-mono text-[10px] font-bold tracking-wider uppercase transition-all duration-300 ${
                  activeState === sName 
                    ? sName === 'NORMAL' ? 'bg-brand-green/20 border border-brand-green/40 text-brand-green shadow-sm'
                    : sName === 'WARNING' ? 'bg-brand-yellow/20 border border-brand-yellow/40 text-brand-yellow shadow-sm'
                    : 'bg-brand-red/20 border border-brand-red/40 text-brand-red shadow-sm'
                    : 'text-brand-text-muted hover:text-gray-200 border border-transparent'
                }`}
              >
                {sName}
              </button>
            ))}
          </div>
        </div>

        {/* Live Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono">
          {/* Temp Gauge */}
          <div className="bg-brand-bg/50 border border-brand-border/40 rounded-2xl p-4 flex flex-col justify-between relative overflow-hidden">
            <div className="text-[9px] text-brand-text-muted uppercase tracking-widest">WINDING TEMP</div>
            <div className="text-2xl font-bold text-gray-100 mt-2">{stateData.temp} °C</div>
            <div className="w-full bg-brand-panel/50 h-1 rounded-full mt-3 overflow-hidden">
              <motion.div 
                layout={!shouldReduceMotion}
                className={`h-full ${activeState === 'NORMAL' ? 'bg-brand-green' : activeState === 'WARNING' ? 'bg-brand-yellow' : 'bg-brand-red'}`} 
                style={{ width: `${Math.min(100, (stateData.temp / 120) * 100)}%` }}
                transition={shouldReduceMotion ? { duration: 0 } : undefined}
              />
            </div>
          </div>

          {/* Gas Level Gauge */}
          <div className="bg-brand-bg/50 border border-brand-border/40 rounded-2xl p-4 flex flex-col justify-between relative overflow-hidden">
            <div className="text-[9px] text-brand-text-muted uppercase tracking-widest">GAS BUILDOUT</div>
            <div className="text-2xl font-bold text-gray-100 mt-2">{stateData.gas} ppm</div>
            <div className="w-full bg-brand-panel/50 h-1 rounded-full mt-3 overflow-hidden">
              <motion.div 
                layout={!shouldReduceMotion}
                className={`h-full ${activeState === 'NORMAL' ? 'bg-brand-green' : activeState === 'WARNING' ? 'bg-brand-yellow' : 'bg-brand-red'}`} 
                style={{ width: `${Math.min(100, (stateData.gas / 1500) * 100)}%` }}
                transition={shouldReduceMotion ? { duration: 0 } : undefined}
              />
            </div>
          </div>

          {/* Current Load Gauge */}
          <div className="bg-brand-bg/50 border border-brand-border/40 rounded-2xl p-4 flex flex-col justify-between relative overflow-hidden">
            <div className="text-[9px] text-brand-text-muted uppercase tracking-widest">GRID LOAD</div>
            <div className="text-2xl font-bold text-gray-100 mt-2">{stateData.load} %</div>
            <div className="w-full bg-brand-panel/50 h-1 rounded-full mt-3 overflow-hidden">
              <motion.div 
                layout={!shouldReduceMotion}
                className={`h-full ${stateData.load > 100 ? 'bg-brand-red' : stateData.load > 80 ? 'bg-brand-yellow' : 'bg-brand-green'}`} 
                style={{ width: `${Math.min(100, stateData.load)}%` }}
                transition={shouldReduceMotion ? { duration: 0 } : undefined}
              />
            </div>
          </div>
        </div>

        {/* State Banner */}
        <div className={`p-4 border rounded-2xl font-mono text-xs flex items-start gap-3 transition-colors duration-300 ${stateData.statusClass}`}>
          <IconComponent size={18} className="flex-shrink-0 mt-0.5" />
          <div className="leading-relaxed text-left">{stateData.statusText}</div>
        </div>

      </div>

      {/* RIGHT: Push Notifications Simulation Panel */}
      <div className="lg:col-span-4 space-y-4">
        
        {/* Header Indicator */}
        <div className="font-mono text-[10px] tracking-wider text-brand-text-muted/60 text-left border-l-2 border-brand-purple pl-3 py-0.5 uppercase">
          Simulated Warning Dispatch (SIMULATED ALERT)
        </div>

        <div className="relative min-h-[300px] flex flex-col gap-4">
          <AnimatePresence mode="popLayout">
            {/* 1. SMS Alert Mock */}
            {showSms && (
              <motion.div
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: 50, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={shouldReduceMotion ? { duration: 0.05 } : { type: 'spring', stiffness: 300, damping: 25 }}
                className="bg-[#121626] border border-cyan-500/25 rounded-2xl p-4 shadow-2xl relative overflow-hidden text-left"
              >
                {/* Visual Header */}
                <div className="flex items-center justify-between border-b border-brand-border/10 pb-2 mb-2 font-mono text-[9px] text-brand-text-muted">
                  <div className="flex items-center gap-1.5">
                    <Smartphone size={12} className="text-cyan-400" />
                    <span>SECURE SMS CHANNEL</span>
                  </div>
                  <span>JUST NOW</span>
                </div>
                {/* Content */}
                <div className="font-sans text-xs text-gray-200 leading-relaxed">
                  <strong className="text-cyan-400 font-mono text-[10px] block mb-1">⚠️ SIMULATED ALERT</strong>
                  Grid safety warning triggered. Thermal metric: <span className="font-mono text-cyan-400 font-bold">{stateData.temp} °C</span>. Secondary load overload status: <span className="font-mono text-cyan-400 font-bold">{stateData.load}%</span>. Emergency cooling initiated.
                </div>
              </motion.div>
            )}

            {/* 2. Email Alert Mock */}
            {showEmail && (
              <motion.div
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={shouldReduceMotion ? { duration: 0.05 } : { type: 'spring', stiffness: 250, damping: 25 }}
                className="bg-[#121626] border border-brand-purple/20 rounded-2xl p-4 shadow-2xl text-left"
              >
                {/* Visual Header */}
                <div className="flex items-center justify-between border-b border-brand-border/10 pb-2 mb-2.5 font-mono text-[9px] text-brand-text-muted">
                  <div className="flex items-center gap-1.5">
                    <Mail size={12} className="text-brand-purple-light" />
                    <span>SMTP DISPATCH GATEWAY</span>
                  </div>
                  <span>JUST NOW</span>
                </div>
                {/* Content */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between font-mono text-[10px] text-brand-text-muted border-b border-brand-border/5 pb-1">
                    <span>FROM:</span>
                    <span className="text-gray-300">sentinel@iot-sentinel.com</span>
                  </div>
                  <div className="flex justify-between font-mono text-[10px] text-brand-text-muted border-b border-brand-border/5 pb-1">
                    <span>SUBJECT:</span>
                    <span className="text-brand-red font-bold">GRID REPORT: {activeState} STATE (SIMULATED ALERT)</span>
                  </div>
                  <div className="font-sans text-gray-300 leading-relaxed pt-1.5">
                    Insulating health score drops to <strong className="text-white font-mono">{stateData.health}%</strong>. Dissolved gas metrics evaluate gas concentration at <strong className="text-white font-mono">{stateData.gas} ppm</strong>. Prompt technical inspections recommended.
                  </div>
                </div>
              </motion.div>
            )}

            {/* Placeholder state when no alarms are active */}
            {!showSms && !showEmail && (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.35 }}
                exit={{ opacity: 0 }}
                transition={shouldReduceMotion ? { duration: 0.05 } : undefined}
                className="absolute inset-0 flex flex-col items-center justify-center text-center text-brand-text-muted font-mono text-[10px] tracking-widest border border-dashed border-brand-border/30 rounded-2xl p-6"
              >
                <Settings size={28} className={`mb-3 text-brand-text-muted/40 ${shouldReduceMotion ? '' : 'animate-spin'}`} style={{ animationDuration: '8s' }} />
                <span>MONITOR ARMED & WAITING FOR THRESHOLD FAULTS (SIMULATED ALERTS)</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>

    </div>
  );
};

export default AlertSimulator;
