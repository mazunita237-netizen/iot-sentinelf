import React from 'react';
import { Map as MapIcon, Search, Filter, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';

const REGIONS = ['All', 'Centre', 'Littoral', 'North', 'Far North', 'South', 'East', 'West', 'North West', 'South West', 'Adamawa'];
const STATUSES = ['All', 'ONLINE', 'WARNING', 'FAULT', 'OFFLINE'];

const GisControlPanel = ({ filters, setFilters }) => {
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  return (
    <motion.div 
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="glass-panel w-full h-full flex flex-col p-4 overflow-y-auto"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-brand-blue/20 text-brand-blue rounded-lg border border-brand-blue/30">
          <MapIcon size={20} />
        </div>
        <div>
          <h2 className="text-sm font-display font-bold uppercase tracking-wider text-brand-text">GIS Controls</h2>
          <p className="text-[10px] font-mono text-brand-text-muted uppercase">Grid Intelligence Layer</p>
        </div>
      </div>

      {/* Global Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-text-muted" size={16} />
        <input 
          type="text" 
          placeholder="Search node or ID..." 
          value={filters.search}
          onChange={(e) => handleFilterChange('search', e.target.value)}
          className="w-full bg-brand-bg/50 border border-brand-border rounded-xl pl-10 pr-4 py-2 text-sm font-mono focus:border-brand-purple focus:outline-none transition-colors"
        />
      </div>

      {/* Filters */}
      <div className="mb-6 space-y-4">
        <div>
          <label className="text-xs font-mono font-bold text-brand-text-muted uppercase tracking-widest mb-2 flex items-center gap-2">
            <MapIcon size={14} /> Region Filter
          </label>
          <select 
            value={filters.region}
            onChange={(e) => handleFilterChange('region', e.target.value)}
            className="w-full bg-brand-bg/50 border border-brand-border rounded-xl px-3 py-2 text-sm font-mono focus:border-brand-purple focus:outline-none transition-colors appearance-none"
          >
            {REGIONS.map(r => (
              <option key={r} value={r} className="bg-brand-panel">{r}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-mono font-bold text-brand-text-muted uppercase tracking-widest mb-2 flex items-center gap-2">
            <Filter size={14} /> Status Filter
          </label>
          <select 
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="w-full bg-brand-bg/50 border border-brand-border rounded-xl px-3 py-2 text-sm font-mono focus:border-brand-purple focus:outline-none transition-colors appearance-none"
          >
            {STATUSES.map(s => (
              <option key={s} value={s} className="bg-brand-panel">{s}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Map Tools Placeholder for Future */}
      <div className="mt-auto pt-6 border-t border-brand-border/40">
        <h3 className="text-xs font-mono font-bold text-brand-text-muted uppercase tracking-widest mb-3 flex items-center gap-2">
          <ShieldAlert size={14} /> Map Legend
        </h3>
        
        <div className="space-y-3 font-mono text-xs">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-5 h-5">
              <div className="absolute w-full h-full rounded-full opacity-40 animate-ping bg-brand-green"></div>
              <div className="relative w-3 h-3 rounded-full border border-[#0b1020] bg-brand-green"></div>
            </div>
            <span className="text-gray-300">Online / Normal</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-5 h-5">
              <div className="absolute w-full h-full rounded-full opacity-40 animate-ping bg-brand-orange"></div>
              <div className="relative w-3 h-3 rounded-full border border-[#0b1020] bg-brand-orange"></div>
            </div>
            <span className="text-gray-300">Warning / Overload</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-5 h-5">
              <div className="absolute w-full h-full rounded-full opacity-40 animate-ping bg-brand-red"></div>
              <div className="relative w-3 h-3 rounded-full border border-[#0b1020] bg-brand-red"></div>
            </div>
            <span className="text-gray-300">Critical / Fault</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-5 h-5">
              <div className="relative w-3 h-3 rounded-full border border-[#0b1020] bg-slate-400"></div>
            </div>
            <span className="text-gray-300">Offline / Maintenance</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default GisControlPanel;
