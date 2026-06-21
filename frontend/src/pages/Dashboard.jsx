import { useContext, useMemo, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AppContext } from '../context/AppContext';
import { ModeContext } from '../context/ModeContext';
import { Thermometer, Zap, Activity, Droplet, Shield, Cpu, TrendingUp, Plus, Bell, BellOff, AlertTriangle } from 'lucide-react';
import TelemetrySummaryCard from '../components/TelemetrySummaryCard';
import ChartsSection from '../components/ChartsSection';
import TransformerStatusTable from '../components/TransformerStatusTable';
import AddTransformerModal from '../components/AddTransformerModal';
import TelemetryDebugPanel from '../components/TelemetryDebugPanel';
import SEO from '../components/SEO';
import { gsap } from 'gsap';
import Can from '../components/guards/Can';

const Dashboard = () => {
  const { transformers, alerts, globalStats, isLoading, systemStatus } = useContext(AppContext);
  const { mode, setMode, isSimulation, isLive } = useContext(ModeContext);
  
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [showModeModal, setShowModeModal] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isAlarmTriggered, setIsAlarmTriggered] = useState(false);
  const audioCtxRef = useRef(null);
  const oscillatorRef = useRef(null);
  const gainNodeRef = useRef(null);

  const activeUnits = transformers?.filter(t => !['offline', 'pending_iot'].includes(t.status?.toLowerCase()))?.length || 0;
  const activeAlerts = alerts?.filter(a => !a.resolved)?.length || 0;
  const faultyTransformers = transformers?.filter(t => ['fault', 'critical', 'warning'].includes(t.status?.toLowerCase())) || [];

  // Dynamic card trend calculations
  const activeUnitsPct = transformers?.length > 0 ? Math.round((activeUnits / transformers.length) * 100) : 0;
  const activeUnitsTrendType = activeUnitsPct === 100 ? 'success' : activeUnitsPct === 0 ? 'danger' : 'warning';
  const activeUnitsTrendDirection = activeUnitsPct === 100 ? 'up' : 'down';

  const tempTrend = globalStats.temp > 85 ? 'High' : globalStats.temp > 70 ? 'Elevated' : 'Normal';
  const tempTrendType = globalStats.temp > 85 ? 'danger' : globalStats.temp > 70 ? 'warning' : 'success';
  const tempTrendDirection = globalStats.temp > 70 ? 'up' : 'down';

  const alertsTrend = activeAlerts > 0 ? `${activeAlerts} active` : 'None';
  const alertsTrendType = activeAlerts > 0 ? 'danger' : 'success';
  const alertsTrendDirection = activeAlerts > 0 ? 'up' : 'down';

  const currentTrend = globalStats.current > 38 ? 'Overload' : globalStats.current > 28 ? 'High' : 'Normal';
  const currentTrendType = globalStats.current > 38 ? 'danger' : globalStats.current > 28 ? 'warning' : 'success';
  const currentTrendDirection = globalStats.current > 28 ? 'up' : 'down';

  const handleModeToggle = () => {
    if (isSimulation) {
      setShowModeModal(true); // Confirm before going Live
    } else {
      setMode('simulation');
    }
  };

  const sparklineData = useMemo(() => {
    const points = 20;
    const data = [];
    for (let i = 0; i < points; i++) {
      data.push(Math.floor(Math.random() * 40) + 60);
    }
    return data;
  }, []);

  const heroTitleRef = useRef(null);
  const heroDescRef = useRef(null);
  const heroGlowRef = useRef(null);

  // Audio Alarm Logic
  useEffect(() => {
    if (faultyTransformers.length > 0) {
      setIsAlarmTriggered(true);
    } else {
      setIsAlarmTriggered(false);
      setIsMuted(false);
      localStorage.removeItem('alarmMuteUntil');
    }
  }, [faultyTransformers.length]);

  useEffect(() => {
    // Check localStorage for mute expiry
    const muteExpiry = localStorage.getItem('alarmMuteUntil');
    if (muteExpiry && parseInt(muteExpiry) > Date.now()) {
      setIsMuted(true);
    } else if (muteExpiry) {
      localStorage.removeItem('alarmMuteUntil');
      setIsMuted(false);
    }

    // Initialize Web Audio API Synthesizer (High Continuous Beep)
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContext();
      
      gainNodeRef.current = audioCtxRef.current.createGain();
      gainNodeRef.current.gain.value = 0; // Muted by default
      gainNodeRef.current.connect(audioCtxRef.current.destination);

      oscillatorRef.current = audioCtxRef.current.createOscillator();
      oscillatorRef.current.type = 'square'; // Harsh, high-pitched
      oscillatorRef.current.frequency.value = 1200; // 1200 Hz
      
      oscillatorRef.current.connect(gainNodeRef.current);
      oscillatorRef.current.start();
    }

    // Invisible global unlocker (bypasses autoplay policies silently on any click)
    const unlockAudio = () => {
      if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
    };
    window.addEventListener('click', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });

    return () => {
      window.removeEventListener('click', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, []);

  useEffect(() => {
    let beepInterval;
    if (isAlarmTriggered && !isMuted) {
      // Ensure audio context is running
      if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
      
      // Continuous fast beeping pattern
      beepInterval = setInterval(() => {
        if (gainNodeRef.current && audioCtxRef.current) {
          const now = audioCtxRef.current.currentTime;
          // Beep on for 100ms, then silence
          gainNodeRef.current.gain.setValueAtTime(0.3, now); // 30% volume
          gainNodeRef.current.gain.setValueAtTime(0, now + 0.1);
        }
      }, 200); // 5 beeps per second
    } else {
      if (gainNodeRef.current && audioCtxRef.current) {
        gainNodeRef.current.gain.setValueAtTime(0, audioCtxRef.current.currentTime);
      }
    }

    return () => clearInterval(beepInterval);
  }, [isAlarmTriggered, isMuted]);

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, []);

  const toggleMute = () => {
    if (isAlarmTriggered && !isMuted) {
      // Silence the triggered alarm manually
      setIsMuted(true);
      // Mute for 24 hours if situation not handled
      localStorage.setItem('alarmMuteUntil', (Date.now() + 24 * 60 * 60 * 1000).toString());
    } else if (isMuted) {
      setIsMuted(false);
      localStorage.removeItem('alarmMuteUntil');
    } else {
      // Arming / Test Alarm
      setIsMuted(true);
      localStorage.setItem('alarmMuteUntil', (Date.now() + 24 * 60 * 60 * 1000).toString());
    }
  };

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const titleEl = heroTitleRef.current;
    const descEl = heroDescRef.current;
    const glowEl = heroGlowRef.current;

    if (prefersReducedMotion) {
      gsap.set([titleEl, descEl, glowEl], {
        opacity: 1,
        y: 0,
      });
      return;
    }

    const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });

    tl.fromTo(titleEl,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.4 }
    );

    tl.fromTo(descEl,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.4 },
      '-=0.2'
    );

    // Subtle moving energy wave on text position
    gsap.fromTo(titleEl,
      { backgroundPositionX: '0%' },
      {
        backgroundPositionX: '-200%',
        ease: 'sine.inOut',
        duration: 7,
        repeat: -1,
      }
    );

    // Gentle breathing effect on paragraph
    gsap.to(descEl, {
      y: -2,
      duration: 8,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut',
    });

    // Slow drifting background glow behind hero
    if (glowEl) {
      gsap.fromTo(glowEl,
        { x: '-8%', y: '-8%', scale: 0.9, opacity: 0.01 },
        {
          x: '8%',
          y: '8%',
          scale: 1.1,
          opacity: 0.04,
          duration: 12,
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut',
        }
      );
    }

    return () => {
      gsap.killTweensOf([titleEl, descEl, glowEl]);
    };
  }, []);



  return (
    <div className="space-y-6 animate-fade-in">
      <SEO
        title="Dashboard"
        description="Grid operations command center. Real-time telemetry streams, system statuses, and predictive AI insights."
      />



      <div className="flex justify-start">
        <Can permission="transformer:create">
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-brand-purple to-[#8a4dff] hover:from-[#8a4dff] hover:to-brand-purple text-white rounded-xl shadow-neon-purple transition-all duration-300 transform hover:scale-105"
          >
            <Plus size={18} />
            <span className="font-semibold tracking-wide">Add Transformer</span>
          </button>
        </Can>
      </div>

      <AddTransformerModal 
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={() => window.dispatchEvent(new Event('refresh_transformers'))}
        existingTransformers={transformers}
      />

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel relative overflow-hidden rounded-3xl p-6"
      >
        {/* Radial Energy Field Glow */}
        <div
          ref={heroGlowRef}
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(circle at 50% 50%, rgba(124, 58, 237, 0.15), transparent 70%)',
            zIndex: 0
          }}
        />

        <div className="relative z-10 flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-2xl space-y-4">
            {/* Mode Toggle & Badge */}
            <div className="flex items-center gap-4 mb-2">
              <div className="flex items-center bg-brand-bg/60 p-1 rounded-full border border-brand-border/60 shadow-inner">
                <button
                  onClick={handleModeToggle}
                  className={`px-4 py-1.5 rounded-full text-[10px] font-bold tracking-widest uppercase transition-all duration-300 ${isSimulation ? 'bg-gradient-to-r from-brand-purple to-indigo-600 text-white shadow-[0_0_10px_rgba(124,58,237,0.4)]' : 'text-brand-text-muted hover:text-gray-300'}`}
                >
                  Simulation
                </button>
                <button
                  onClick={handleModeToggle}
                  className={`px-4 py-1.5 rounded-full text-[10px] font-bold tracking-widest uppercase transition-all duration-300 ${isLive ? 'bg-gradient-to-r from-brand-purple to-indigo-600 text-white shadow-[0_0_10px_rgba(124,58,237,0.4)]' : 'text-brand-text-muted hover:text-gray-300'}`}
                >
                  Live Mode
                </button>
              </div>
              <div className="hidden md:block">
                {isSimulation ? (
                  <span className="px-2 py-1 rounded border border-brand-yellow/30 bg-brand-yellow/10 text-[9px] font-mono text-brand-yellow uppercase tracking-widest animate-pulse">
                    Simulation Active
                  </span>
                ) : (
                  <span className="px-2 py-1 rounded border border-brand-red/30 bg-brand-red/10 text-[9px] font-mono text-brand-red uppercase tracking-widest">
                    Live Production
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.25em] text-brand-text-muted">
              <span className="rounded-full border border-brand-purple/30 bg-brand-purple/10 px-3 py-1">Live telemetry</span>
              <span className="rounded-full border border-brand-blue/30 bg-brand-blue/10 px-3 py-1">AI insights</span>
              <span className="rounded-full border border-brand-green/30 bg-brand-green/10 px-3 py-1">24/7 monitoring</span>
            </div>
            <div>
              <h1
                ref={heroTitleRef}
                className="hero-title text-5xl font-display font-black tracking-[-0.03em] sm:text-6xl hero-shimmer-text drop-shadow-[0_0_20px_rgba(124,58,237,0.4)]"
              >
                SCADA Command Center
              </h1>
              <p
                ref={heroDescRef}
                className="hero-desc mt-2 max-w-xl text-sm text-brand-text-muted"
                style={{ opacity: 0 }}
              >
                Monitor transformer health, spot anomalies early, and keep your grid resilient with a single calm view.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 text-xs text-brand-text-muted">
              <span className="rounded-2xl border border-brand-border bg-brand-bg/60 px-3 py-2">Active units: {transformers?.length || 0}</span>
              <span className="rounded-2xl border border-brand-border bg-brand-bg/60 px-3 py-2">Open alerts: {activeAlerts}</span>
              <span className="rounded-2xl border border-brand-border bg-brand-bg/60 px-3 py-2">Grid health: {globalStats.temp ? 'Stable' : 'Syncing'}</span>
            </div>
          </div>

          <div className="grid gap-3 rounded-3xl border border-brand-border/70 bg-brand-bg/70 p-4 sm:grid-cols-2 xl:min-w-[320px]">
            <div className="glass-card rounded-2xl p-4">
              <div className="flex items-center gap-2 text-brand-text-muted"><Shield size={15} /> System status</div>
              <p className={`mt-2 text-xl font-semibold ${transformers?.some(t => t.status?.toLowerCase() === 'offline') ? 'text-brand-orange' : 'text-brand-text'}`}>
                {transformers?.length === 0 ? 'Connecting' : transformers?.some(t => t.status?.toLowerCase() === 'offline') ? 'Degraded' : 'Online'}
              </p>
            </div>
            <div className="glass-card rounded-2xl p-4">
              <div className="flex items-center gap-2 text-brand-text-muted"><Cpu size={15} /> AI score</div>
              <p className="mt-2 text-xl font-semibold text-brand-text">92 / 100</p>
            </div>
            <div className={`glass-card rounded-2xl p-4 sm:col-span-2 relative ${faultyTransformers.length > 0 ? 'border-brand-red/30 bg-brand-red/5' : 'border-brand-green/30 bg-brand-green/5'}`}>
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2 text-brand-text-muted">
                  <Shield size={15} className={faultyTransformers.length > 0 ? 'text-brand-red animate-pulse' : 'text-brand-green'} /> 
                  Grid Integrity
                </div>
                <button 
                  onClick={toggleMute}
                  className={`flex items-center gap-1.5 px-2 py-1 bg-brand-bg border border-brand-border rounded hover:bg-brand-bg-elevated transition-colors text-xs ${isMuted && isAlarmTriggered ? 'text-brand-orange' : isMuted ? 'text-brand-text-muted' : isAlarmTriggered ? 'text-brand-red animate-pulse' : 'text-brand-green'}`}
                >
                  {isMuted ? <BellOff size={12} /> : <Bell size={12} />}
                  {isMuted && isAlarmTriggered ? 'Fault Muted' : isMuted ? 'Alarm Muted (24h)' : isAlarmTriggered ? 'Silence Alarm' : 'Alarm Armed'}
                </button>
              </div>
              <p className={`mt-2 text-xl font-display font-bold ${faultyTransformers.length > 0 ? 'text-brand-red' : 'text-brand-green'}`}>
                {faultyTransformers.length > 0 ? 'FAULTY' : 'NORMAL'}
              </p>
              {faultyTransformers.length > 0 ? (
                <div className="mt-2 text-xs font-mono text-brand-text-muted space-y-1 max-h-[80px] overflow-y-auto custom-scrollbar">
                  {faultyTransformers.map(t => (
                    <div key={t.transformer_id} className="flex justify-between border-b border-brand-border/30 pb-1">
                      <span className="text-brand-text truncate pr-2" title={t.transformer_id}>{t.name || t.transformer_id}</span>
                      <span className="text-brand-text-muted text-[10px] truncate max-w-[100px]">{t.location || 'Unknown location'}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-brand-text-muted">All monitored transformers are operating within normal parameters.</p>
              )}
            </div>
          </div>
        </div>
      </motion.section>

      {/* Row 1: Telemetry Summary Cards */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4 min-w-0"
      >
        <TelemetrySummaryCard
          title="Active Units"
          value={activeUnits}
          unit={`/ ${transformers?.length || 0}`}
          icon={Activity}
          color="purple"
          trend={`${activeUnitsPct}%`}
          trendType={activeUnitsTrendType}
          trendDirection={activeUnitsTrendDirection}
          subtitle="Currently online"
          sparklineData={sparklineData}
        />
        <TelemetrySummaryCard
          title="Avg Temperature"
          value={globalStats.temp || '—'}
          unit="°C"
          icon={Thermometer}
          color="orange"
          trend={tempTrend}
          trendType={tempTrendType}
          trendDirection={tempTrendDirection}
          subtitle="Across all units"
          sparklineData={sparklineData.map(v => v / 2 + 50)}
        />
        <TelemetrySummaryCard
          title="Active Alerts"
          value={activeAlerts}
          icon={Zap}
          color="red"
          trend={alertsTrend}
          trendType={alertsTrendType}
          trendDirection={alertsTrendDirection}
          subtitle="Requires attention"
          sparklineData={sparklineData.map(v => Math.floor(Math.random() * 5))}
        />
        <TelemetrySummaryCard
          title="Grid Load"
          value={globalStats.current || '—'}
          unit="A"
          icon={Droplet}
          color="blue"
          trend={currentTrend}
          trendType={currentTrendType}
          trendDirection={currentTrendDirection}
          subtitle="Total consumption"
          sparklineData={sparklineData.map(v => v / 3 + 20)}
        />
      </motion.div>

      {/* Row 2: Charts + AI Panel */}
      <ChartsSection transformers={transformers} />

      {/* Row 3: Transformer Status Table */}
      <TransformerStatusTable transformers={transformers} />

      {/* Mode Confirmation Modal */}
      <AnimatePresence>
        {showModeModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-brand-bg border border-brand-red/50 shadow-[0_0_30px_rgba(239,68,68,0.2)] rounded-2xl w-full max-w-sm overflow-hidden p-6"
            >
              <div className="flex items-center gap-3 text-brand-red mb-4">
                <AlertTriangle size={24} />
                <h2 className="font-display font-bold text-lg">Warning</h2>
              </div>
              <p className="text-sm text-gray-300 mb-6 font-mono leading-relaxed">
                You are switching to <strong className="text-brand-red">Real Infrastructure</strong>. 
                Live data streams will activate, and device writes will execute in production.
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowModeModal(false)}
                  className="flex-1 py-2 rounded-lg font-bold text-xs bg-brand-panel text-brand-text-muted hover:text-gray-300 transition-colors border border-brand-border"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => { setMode('live'); setShowModeModal(false); }}
                  className="flex-1 py-2 rounded-lg font-bold text-xs bg-brand-red hover:bg-red-500 text-white transition-colors flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(239,68,68,0.4)]"
                >
                  Enter Live Mode
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Dashboard;
