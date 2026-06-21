import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Activity, Server, Map, TrendingUp } from 'lucide-react';

const DashboardPreview = () => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="perspective-container w-full max-w-5xl mx-auto py-10 px-4">
      {/* 3D Tilted Card */}
      <div className="tilted-mockup w-full bg-[#0b0f19] border border-brand-border/40 rounded-2xl overflow-hidden relative">
        
        {/* Glow backdrop shadow */}
        <div className="absolute top-0 right-1/4 w-[300px] h-[300px] bg-brand-purple/5 blur-[120px] rounded-full pointer-events-none" />
        
        {/* Title bar / Window decoration */}
        <div className="h-12 bg-[#080b12] border-b border-brand-border/30 flex items-center justify-between px-5 font-mono text-[10px] text-brand-text-muted select-none">
          <div className="flex gap-2 items-center">
            <div className="flex gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-red/30 border border-brand-red/50" />
              <span className="w-2.5 h-2.5 rounded-full bg-brand-orange/30 border border-brand-orange/50" />
              <span className="w-2.5 h-2.5 rounded-full bg-brand-green/30 border border-brand-green/50" />
            </div>
            <span className="ml-3 border-l border-brand-border/20 pl-3">SENTINEL OPERATOR PANEL v2.0</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-brand-green flex items-center gap-1">
              <span className={`w-1.5 h-1.5 rounded-full bg-brand-green ${shouldReduceMotion ? '' : 'animate-pulse'}`} />
              SSL SECURE
            </span>
            <span>NODE: DEPLOY-CENTRE</span>
          </div>
        </div>

        {/* Mockup Dashboard Content Grid */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-5 font-mono text-left">
          
          {/* TOP CARDS: 4 metric summary rows */}
          <div className="md:col-span-12 grid grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="bg-[#121727] border border-brand-border/35 p-3 rounded-xl">
              <div className="text-[8px] text-brand-text-muted uppercase">Monitored Nodes</div>
              <div className="text-xl font-bold text-gray-200 mt-1 flex items-baseline gap-1.5">
                <span>14</span>
                <span className="text-[9px] text-brand-green font-bold uppercase">Online</span>
              </div>
            </div>

            <div className="bg-[#121727] border border-brand-border/35 p-3 rounded-xl">
              <div className="text-[8px] text-brand-text-muted uppercase">Avg Grid Load</div>
              <div className="text-xl font-bold text-gray-200 mt-1 flex items-baseline gap-1.5">
                <span>384.6</span>
                <span className="text-[9px] text-brand-text-muted font-bold">MVA</span>
              </div>
            </div>

            <div className="bg-[#121727] border border-brand-border/35 p-3 rounded-xl">
              <div className="text-[8px] text-brand-text-muted uppercase">System Integrity</div>
              <div className="text-xl font-bold text-brand-green mt-1 flex items-baseline gap-1.5">
                <span>100%</span>
                <span className="text-[9px] text-brand-green font-bold">Stable</span>
              </div>
            </div>

            <div className="bg-[#121727] border border-brand-border/35 p-3 rounded-xl">
              <div className="text-[8px] text-brand-text-muted uppercase">Active Alerts</div>
              <div className="text-xl font-bold text-gray-200 mt-1 flex items-baseline gap-1.5">
                <span>0</span>
                <span className="text-[9px] text-brand-text-muted">No faults</span>
              </div>
            </div>

          </div>

          {/* LEFT COLUMN: Main Chart & Details */}
          <div className="md:col-span-8 space-y-5">
            
            {/* Chart Area */}
            <div className="bg-[#101423]/90 border border-brand-border/40 rounded-xl p-4">
              <div className="flex justify-between items-center mb-4 border-b border-brand-border/15 pb-3">
                <div className="flex items-center gap-2">
                  <TrendingUp size={14} className="text-brand-purple" />
                  <span className="text-[10px] text-gray-200 uppercase font-bold tracking-wider">Historical Voltage Trend</span>
                </div>
                <span className="text-[8px] text-brand-text-muted uppercase">STATION: TR-LOCAL // PAST 10 MIN</span>
              </div>
              
              {/* Simulated Chart Bars */}
              <div className="h-44 flex items-end gap-1.5 pt-2 border-b border-l border-brand-border/10 px-2">
                {[45, 52, 49, 58, 62, 59, 68, 72, 70, 74, 82, 80, 85, 92, 88, 90, 95, 98, 92, 94, 96, 98, 99].map((val, idx) => (
                  <div key={idx} className="flex-1 bg-gradient-to-t from-brand-purple/20 to-brand-purple rounded-t-sm" style={{ height: `${val}%` }} />
                ))}
              </div>
              <div className="flex justify-between text-[8px] text-brand-text-muted/60 mt-2">
                <span>10:40:00</span>
                <span>10:45:00</span>
                <span>10:50:00</span>
              </div>
            </div>

            {/* Substation Grid status table */}
            <div className="bg-[#101423]/90 border border-brand-border/40 rounded-xl p-4">
              <div className="text-[10px] text-gray-200 uppercase font-bold tracking-wider mb-3 flex items-center gap-1.5">
                <Server size={14} className="text-cyan-400" />
                <span>Active Transformer Assets</span>
              </div>
              <div className="space-y-2.5">
                {[
                  { name: 'TR-MAIN-01', cap: '500 MVA', status: 'ACTIVE', color: 'text-brand-green bg-brand-green/10 border-brand-green/20' },
                  { name: 'TR-AUX-02', cap: '250 MVA', status: 'ACTIVE', color: 'text-brand-green bg-brand-green/10 border-brand-green/20' },
                  { name: 'TR-SUB-09', cap: '150 MVA', status: 'ACTIVE', color: 'text-brand-green bg-brand-green/10 border-brand-green/20' }
                ].map(t => (
                  <div key={t.name} className="flex justify-between items-center p-2.5 bg-brand-bg/40 border border-brand-border/15 rounded-lg text-xs">
                    <span className="font-bold text-gray-300">{t.name}</span>
                    <span className="text-[10px] text-brand-text-muted">{t.cap}</span>
                    <span className={`text-[8px] px-2 py-0.5 rounded border uppercase font-bold ${t.color}`}>{t.status}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Live Radar & Log */}
          <div className="md:col-span-4 space-y-5">
            
            {/* GIS Mock Map */}
            <div className="bg-[#101423]/90 border border-brand-border/40 rounded-xl p-4 h-48 flex flex-col justify-between overflow-hidden relative">
              <div className="text-[10px] text-gray-200 uppercase font-bold tracking-wider mb-2 flex items-center gap-1.5">
                <Map size={14} className="text-cyan-400" />
                <span>GIS Coordination</span>
              </div>
              
              {/* Radial sonar grid lines */}
              <div className="flex-1 flex items-center justify-center relative bg-brand-bg/40 rounded-lg border border-brand-border/10 overflow-hidden">
                <div className={`absolute w-24 h-24 rounded-full border border-cyan-500/10 ${shouldReduceMotion ? '' : 'animate-ping'}`} style={{ animationDuration: '4s' }} />
                <div className="absolute w-16 h-16 rounded-full border border-cyan-500/10" />
                <div className="absolute w-8 h-8 rounded-full border border-cyan-500/20" />
                
                {/* Active radar blips */}
                <div className={`absolute top-1/3 left-1/2 w-2 h-2 rounded-full bg-cyan-400 glow-cyan-sm ${shouldReduceMotion ? '' : 'animate-pulse'}`} />
                <div className={`absolute bottom-1/4 left-1/3 w-2 h-2 rounded-full bg-cyan-400 glow-cyan-sm ${shouldReduceMotion ? '' : 'animate-pulse'}`} />
                <div className={`absolute top-1/2 right-1/4 w-2 h-2 rounded-full bg-cyan-400 glow-cyan-sm ${shouldReduceMotion ? '' : 'animate-pulse'}`} />
              </div>
            </div>

            {/* Live Alarm Log */}
            <div className="bg-[#101423]/90 border border-brand-border/40 rounded-xl p-4 flex-1 flex flex-col">
              <div className="text-[10px] text-gray-200 uppercase font-bold tracking-wider mb-3 flex items-center gap-1.5">
                <Activity size={14} className="text-brand-purple" />
                <span>System Security Log</span>
              </div>
              <div className="space-y-2 text-[10px] flex-1 overflow-hidden">
                {[
                  { time: '10:48:22', text: 'MQTT client authenticated DEV82AF' },
                  { time: '10:46:15', text: 'Telemetry sync completed successfully' },
                  { time: '10:42:01', text: 'Database replication verified NORMAL' }
                ].map((log, idx) => (
                  <div key={idx} className="flex gap-2.5 text-brand-text-muted leading-tight border-b border-brand-border/5 pb-2">
                    <span className="text-cyan-400 flex-shrink-0 font-bold">{log.time}</span>
                    <span className="truncate">{log.text}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default DashboardPreview;
