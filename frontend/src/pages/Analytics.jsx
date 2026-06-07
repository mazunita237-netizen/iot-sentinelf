import React, { useState, useContext } from 'react';
import { motion } from 'framer-motion';
import { AppContext } from '../context/AppContext';
import { Activity, Download, Loader2, Calendar } from 'lucide-react';
import SEO from '../components/SEO';
import LiveKpiDeck from '../components/analytics/LiveKpiDeck';
import HistoricalCharts from '../components/analytics/HistoricalCharts';
import ComputedIntelligencePanel from '../components/analytics/ComputedIntelligencePanel';
import AlertCorrelationTimeline from '../components/analytics/AlertCorrelationTimeline';
import ExportDropdown from '../components/analytics/ExportDropdown';
import ReportHistoryModal from '../components/analytics/ReportHistoryModal';
import DBCapacityWidget from '../components/dashboard/DBCapacityWidget';

const Analytics = () => {
  const { transformers, isLoading: contextLoading } = useContext(AppContext);
  const [timeRangeHours, setTimeRangeHours] = useState(24);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  if (contextLoading) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-4 py-20">
        <Loader2 size={48} className="text-brand-purple animate-spin" />
        <p className="font-mono text-brand-purple animate-pulse">CONNECTING TO SCADA TELEMETRY...</p>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-20">
      <SEO title="SCADA Analytics" description="Enterprise Smart Grid Analytics and Reporting" />
      
      {/* Header */}
      <div className="glass-panel p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between border-brand-purple/20 relative z-50">
        <div>
          <h1 className="text-3xl font-display font-bold flex items-center gap-3">
            <Activity className="text-brand-purple" /> SCADA Analytics Center
          </h1>
          <p className="font-mono text-xs text-brand-text-muted uppercase mt-1 tracking-widest">
            IIoT Live Diagnostics & Grid Intelligence
          </p>
        </div>
        <div className="mt-4 md:mt-0 flex flex-wrap gap-3">
          <div className="glass-input flex items-center gap-2 px-3 py-1 rounded-xl">
            <Calendar size={14} className="text-brand-text-muted" />
            <select 
              className="bg-transparent text-sm font-semibold text-brand-text outline-none cursor-pointer"
              value={timeRangeHours}
              onChange={(e) => setTimeRangeHours(Number(e.target.value))}
            >
              <option value={1} className="bg-[#0b1020]">Last 1 Hour</option>
              <option value={24} className="bg-[#0b1020]">Last 24 Hours</option>
              <option value={168} className="bg-[#0b1020]">Last 7 Days</option>
              <option value={720} className="bg-[#0b1020]">Last 30 Days</option>
            </select>
          </div>
          
          <button 
            onClick={() => setIsHistoryOpen(true)}
            className="flex items-center justify-center p-2 rounded-xl border border-brand-border/60 bg-brand-bg hover:bg-brand-purple/20 text-brand-text-muted hover:text-white transition-all"
            title="View Report History"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-archive"><rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/></svg>
          </button>
          
          <ExportDropdown timeRangeHours={timeRangeHours} />
        </div>
      </div>

      {/* Database Capacity & Scaling Safety Gate */}
      <div className="mt-6">
        <DBCapacityWidget />
      </div>

      {/* 1. Live KPI Deck (1-second updates) */}
      <div className="mt-6">
        <h2 className="text-brand-text-muted font-mono text-xs uppercase tracking-widest mb-3">Live Telemetry (Real-Time)</h2>
        <LiveKpiDeck />
      </div>

      {/* 2. Computed Intelligence Layer */}
      <div className="mt-8">
        <h2 className="text-brand-text-muted font-mono text-xs uppercase tracking-widest mb-3">Derived Grid Intelligence</h2>
        <ComputedIntelligencePanel />
      </div>

      {/* 3. Historical Charts (Aggregated) */}
      <div className="mt-8">
        <h2 className="text-brand-text-muted font-mono text-xs uppercase tracking-widest mb-3">Historical Analysis</h2>
        <HistoricalCharts timeRangeHours={timeRangeHours} />
      </div>

      {/* 4. Alert Correlation Engine */}
      <div className="mt-8">
        <h2 className="text-brand-text-muted font-mono text-xs uppercase tracking-widest mb-3">System Anomalies</h2>
        <AlertCorrelationTimeline />
      </div>
      
      <ReportHistoryModal isOpen={isHistoryOpen} onClose={() => setIsHistoryOpen(false)} />
    </motion.div>
  );
};

export default Analytics;
