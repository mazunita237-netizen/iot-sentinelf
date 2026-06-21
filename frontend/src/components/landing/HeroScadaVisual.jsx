import React, { useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { 
  LayoutDashboard, FileText, Shield, Bell, MapPin, 
  Settings, LogOut, MoreVertical, AlertTriangle, ArrowRight,
  Cpu
} from 'lucide-react';
import Transformer3D from './Transformer3D';

const HeroScadaVisual = () => {
  const shouldReduceMotion = useReducedMotion();
  
  // Real-time ticking telemetry values
  const [metrics, setMetrics] = useState({
    temperature: 68.4,
    voltage: 11.2,
    load: 76,
    health: 92,
    powerFactor: 0.98
  });

  const [timeStr, setTimeStr] = useState('May 16, 2025 - 10:24:30 AM');

  useEffect(() => {
    const metricsInterval = setInterval(() => {
      setMetrics(prev => ({
        temperature: parseFloat((67.8 + Math.random() * 1.2).toFixed(1)),
        voltage: parseFloat((11.1 + Math.random() * 0.2).toFixed(1)),
        load: Math.floor(74 + Math.random() * 4),
        health: 92,
        powerFactor: 0.98
      }));
    }, 2500);

    const clockInterval = setInterval(() => {
      const now = new Date();
      const options = { month: 'short', day: '2-digit', year: 'numeric' };
      const dateStr = now.toLocaleDateString('en-US', options).replace(',', '');
      
      const pad = (n) => String(n).padStart(2, '0');
      let hours = now.getHours();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; // the hour '0' should be '12'
      const time = `${pad(hours)}:${pad(now.getMinutes())}:${pad(now.getSeconds())} ${ampm}`;
      
      setTimeStr(`${dateStr} - ${time}`);
    }, 1000);

    return () => {
      clearInterval(metricsInterval);
      clearInterval(clockInterval);
    };
  }, []);

  return (
    <div className="w-full relative select-none font-sans flex flex-col items-center">
      {/* Subtle background glow behind visual */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[350px] bg-cyan-500/5 rounded-full blur-[120px] pointer-events-none z-0" />
      
      {/* Laptop / SCADA Monitor Container */}
      <div className="w-full bg-[#080c16]/90 border border-white/10 rounded-2xl shadow-2xl flex overflow-hidden relative z-10 items-stretch" style={{ minHeight: '440px' }}>
        
        {/* 1. Left Sidebar */}
        <div className="w-14 bg-[#0a0f1d] border-r border-[#151c2e] flex flex-col justify-between py-4 items-center flex-shrink-0">
          <div className="flex flex-col items-center gap-6 w-full">
            {/* Active Dashboard Icon */}
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.2)]">
              <LayoutDashboard size={15} />
            </div>
            
            {/* Rest of the sidebar icons */}
            <button className="text-gray-500 hover:text-white transition-colors p-1" type="button">
              <FileText size={15} />
            </button>
            <button className="text-gray-500 hover:text-white transition-colors p-1" type="button">
              <Shield size={15} />
            </button>
            <button className="text-gray-500 hover:text-white transition-colors p-1" type="button">
              <Bell size={15} />
            </button>
            <button className="text-gray-500 hover:text-white transition-colors p-1" type="button">
              <MapPin size={15} />
            </button>
            <button className="text-gray-500 hover:text-white transition-colors p-1" type="button">
              <Cpu size={15} />
            </button>
            <button className="text-gray-500 hover:text-white transition-colors p-1" type="button">
              <Settings size={15} />
            </button>
          </div>
          
          <button className="text-gray-500 hover:text-white transition-colors p-1" type="button">
            <LogOut size={15} />
          </button>
        </div>

        {/* 2. Main Dashboard Area */}
        <div className="flex-1 flex flex-col bg-[#070b16] p-4 justify-between overflow-hidden">
          
          {/* Main Header */}
          <div className="flex justify-between items-center border-b border-[#151c2e] pb-3 mb-3">
            <div className="text-left">
              <div className="flex items-center gap-2">
                <h3 className="text-xs sm:text-sm font-extrabold text-white tracking-wide">Transformer T-01</h3>
                <span className="bg-[#064e3b]/80 border border-[#10b981]/30 text-[#10b981] text-[7px] font-black px-2 py-0.5 rounded shadow-[0_0_8px_rgba(16,185,129,0.15)] uppercase tracking-wider">ONLINE</span>
              </div>
              <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider block mt-0.5">Main Substation • Zone A</span>
            </div>
            <div className="flex items-center gap-2 text-right">
              <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider font-mono">{timeStr}</span>
              <button className="text-gray-500 hover:text-white p-1" type="button">
                <MoreVertical size={14} />
              </button>
            </div>
          </div>

          {/* Grid Layout (3 Columns) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 items-stretch mb-3">
            
            {/* Column 1: Health Circular Progress & 3D View */}
            <div className="lg:col-span-6 bg-[#0c1222]/80 border border-white/5 rounded-xl p-3 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute inset-0 bg-grid opacity-[0.02] pointer-events-none" />
              
              <div className="flex flex-row items-center justify-between h-full w-full relative z-10 gap-2">
                {/* Health Index radial */}
                <div className="flex flex-col items-start justify-center pl-1 flex-shrink-0">
                  <span className="text-[8px] font-extrabold text-gray-500 tracking-widest uppercase">HEALTH INDEX</span>
                  <div className="w-24 h-24 sm:w-26 sm:h-26 relative flex items-center justify-center mt-2">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="48" cy="48" r="40" className="stroke-white/5 fill-none" strokeWidth="4" />
                      <circle 
                        cx="48" 
                        cy="48" 
                        r="40" 
                        className="stroke-cyan-400 fill-none" 
                        strokeWidth="4" 
                        strokeDasharray="251" 
                        strokeDashoffset={251 - (251 * metrics.health) / 100}
                        strokeLinecap="round"
                        style={{ filter: 'drop-shadow(0 0 3px rgba(34, 211, 238, 0.4))' }}
                      />
                    </svg>
                    <div className="absolute flex flex-col items-center justify-center">
                      <span className="text-base font-black text-white tracking-tight">{metrics.health}%</span>
                      <span className="text-[8px] text-[#10b981] font-black tracking-widest mt-0.5 uppercase">Excellent</span>
                    </div>
                  </div>
                </div>
                
                {/* 3D Render Canvas */}
                <div className="flex-1 h-full min-h-[160px] relative">
                  <Transformer3D />
                </div>
              </div>
            </div>

            {/* Column 2: Telemetry Stack (4 cards) */}
            <div className="lg:col-span-3 flex flex-col gap-2 justify-between">
              
              {/* Temperature Card */}
              <div className="bg-[#0c1222]/80 border border-white/5 rounded-xl p-2 flex items-center justify-between flex-1 min-h-[42px]">
                <div className="text-left pl-1">
                  <span className="text-[7px] text-gray-500 uppercase tracking-wider font-bold">Temperature</span>
                  <span className="text-[10px] font-extrabold text-gray-100 block mt-0.5 font-mono">{metrics.temperature} °C</span>
                </div>
                <svg className="w-12 h-5 text-cyan-400/90 pr-1 flex-shrink-0" viewBox="0 0 40 15">
                  <path d="M0,10 L8,6 L16,11 L24,4 L32,9 L40,5" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
                </svg>
              </div>

              {/* Voltage Card */}
              <div className="bg-[#0c1222]/80 border border-white/5 rounded-xl p-2 flex items-center justify-between flex-1 min-h-[42px]">
                <div className="text-left pl-1">
                  <span className="text-[7px] text-gray-500 uppercase tracking-wider font-bold">Voltage</span>
                  <span className="text-[10px] font-extrabold text-gray-100 block mt-0.5 font-mono">{metrics.voltage} kV</span>
                </div>
                <svg className="w-12 h-5 text-cyan-400/90 pr-1 flex-shrink-0" viewBox="0 0 40 15">
                  <path d="M0,8 L8,11 L16,4 L24,10 L32,6 L40,8" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
                </svg>
              </div>

              {/* Load Card */}
              <div className="bg-[#0c1222]/80 border border-white/5 rounded-xl p-2 flex items-center justify-between flex-1 min-h-[42px]">
                <div className="text-left pl-1">
                  <span className="text-[7px] text-gray-500 uppercase tracking-wider font-bold">Load</span>
                  <span className="text-[10px] font-extrabold text-gray-100 block mt-0.5 font-mono">{metrics.load}%</span>
                </div>
                <svg className="w-12 h-5 text-cyan-400/90 pr-1 flex-shrink-0" viewBox="0 0 40 15">
                  <path d="M0,12 L8,7 L16,9 L24,5 L32,10 L40,7" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
                </svg>
              </div>

              {/* Oil Level Card */}
              <div className="bg-[#0c1222]/80 border border-white/5 rounded-xl p-2 flex items-center justify-between flex-1 min-h-[42px]">
                <div className="text-left pl-1">
                  <span className="text-[7px] text-gray-500 uppercase tracking-wider font-bold">Oil Level</span>
                  <span className="text-[10px] font-extrabold text-[#10b981] block mt-0.5 font-sans">正常</span>
                </div>
              </div>

            </div>

            {/* Column 3: Active Alerts & Map Location */}
            <div className="lg:col-span-3 flex flex-col gap-2 justify-between">
              
              {/* Active Alerts Card */}
              <div className="bg-[#0c1222]/80 border border-white/5 rounded-xl p-2.5 flex flex-col justify-between flex-[1.4] min-h-[105px]">
                <div className="flex justify-between items-center">
                  <span className="text-[7px] text-gray-500 uppercase tracking-wider font-bold">ACTIVE ALERTS</span>
                  <span className="bg-red-500/10 border border-red-500/30 text-red-500 text-[7px] font-black rounded-full px-1.5 py-0.5 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" /> 2
                  </span>
                </div>

                <div className="flex flex-col gap-1.5 my-1.5">
                  <div className="flex items-center justify-between bg-red-500/5 border border-red-500/10 rounded px-1.5 py-1">
                    <div className="flex items-center gap-1">
                      <AlertTriangle className="text-red-500 flex-shrink-0" size={9} />
                      <span className="text-[7px] font-bold text-red-400 uppercase tracking-wider">High Temp</span>
                    </div>
                    <span className="text-[6px] text-gray-500">10:23 AM</span>
                  </div>

                  <div className="flex items-center justify-between bg-orange-500/5 border border-orange-500/10 rounded px-1.5 py-1">
                    <div className="flex items-center gap-1">
                      <AlertTriangle className="text-orange-500 flex-shrink-0" size={9} />
                      <span className="text-[7px] font-bold text-orange-400 uppercase tracking-wider">Gas Level</span>
                    </div>
                    <span className="text-[6px] text-gray-500">10:21 AM</span>
                  </div>
                </div>

                <div className="text-[7px] text-cyan-400 hover:text-cyan-300 font-bold uppercase tracking-widest flex items-center gap-1 cursor-pointer select-none">
                  View All Alerts <ArrowRight size={8} />
                </div>
              </div>

              {/* Location Map Card */}
              <div className="bg-[#0c1222]/80 border border-white/5 rounded-xl relative overflow-hidden flex-[1.2] min-h-[85px]">
                <span className="text-[7px] text-gray-500 uppercase tracking-wider font-bold absolute top-2.5 left-2.5 z-20">LOCATION</span>
                
                {/* Stylized vector map backdrop */}
                <div className="absolute inset-0 bg-[#080d19] z-0 opacity-40">
                  <svg className="w-full h-full text-cyan-500/20" viewBox="0 0 100 60" preserveAspectRatio="none">
                    <path d="M10,10 L30,25 L50,15 L70,35 L90,20" fill="none" stroke="currentColor" strokeWidth="0.5" />
                    <path d="M20,50 L40,35 L60,45 L80,25 L95,40" fill="none" stroke="currentColor" strokeWidth="0.5" />
                    <path d="M5,30 L95,30" fill="none" stroke="currentColor" strokeWidth="0.3" strokeDasharray="1,1" />
                    <line x1="50" y1="0" x2="50" y2="60" stroke="currentColor" strokeWidth="0.3" strokeDasharray="1,1" />
                    <circle cx="50" cy="30" r="1.5" fill="#00f5ff" />
                    <circle cx="50" cy="30" r="4" fill="none" stroke="#00f5ff" strokeWidth="0.5" className="animate-ping" style={{ transformOrigin: '50px 30px' }} />
                  </svg>
                </div>

                <div className="absolute bottom-2 left-2 right-2 bg-[#05070c]/85 border border-white/5 rounded p-1.5 z-10 text-left">
                  <div className="text-[7px] font-bold text-gray-200 uppercase tracking-wider">Main Substation</div>
                  <div className="text-[5.5px] text-gray-500 uppercase tracking-widest mt-0.5">Zone A</div>
                </div>
              </div>

            </div>

          </div>

          {/* Bottom Row of metrics */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2 border-t border-[#151c2e] pt-3 mt-1">
            
            {/* Power Factor */}
            <div className="text-left pl-1">
              <span className="text-[7px] text-gray-500 uppercase tracking-wider block font-bold">POWER FACTOR</span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[10px] font-extrabold text-gray-200 font-mono">{metrics.powerFactor}</span>
                <svg className="w-8 h-3 text-[#10b981] flex-shrink-0" viewBox="0 0 30 10">
                  <path d="M0,5 L5,7 L10,3 L15,8 L20,4 L25,6 L30,2" fill="none" stroke="currentColor" strokeWidth="1" />
                </svg>
              </div>
            </div>

            {/* Frequency */}
            <div className="text-left">
              <span className="text-[7px] text-gray-500 uppercase tracking-wider block font-bold">FREQUENCY</span>
              <span className="text-[10px] font-extrabold text-gray-200 block mt-0.5 font-mono">49.98 Hz</span>
            </div>

            {/* Energy Today */}
            <div className="text-left">
              <span className="text-[7px] text-gray-500 uppercase tracking-wider block font-bold">ENERGY TODAY</span>
              <span className="text-[10px] font-extrabold text-gray-200 block mt-0.5 font-mono">1,245 kWh</span>
            </div>

            {/* Total Assets */}
            <div className="text-left">
              <span className="text-[7px] text-gray-500 uppercase tracking-wider block font-bold">TOTAL ASSETS</span>
              <span className="text-[10px] font-extrabold text-gray-200 block mt-0.5 font-mono">12</span>
            </div>

            {/* Operational Status */}
            <div className="text-left pr-1 col-span-2 md:col-span-1">
              <span className="text-[7px] text-gray-500 uppercase tracking-wider block font-bold">STATUS</span>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] shadow-[0_0_6px_#10b981] animate-pulse" />
                <span className="text-[7px] text-[#10b981] font-black uppercase tracking-wider">Normal</span>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default HeroScadaVisual;
