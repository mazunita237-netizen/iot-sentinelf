import React from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, AlertTriangle, Battery, Wifi, Signal } from 'lucide-react';

const AlertPhoneMockup = () => {
  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      className="relative flex items-center justify-center p-4 z-10 w-full"
    >
      {/* Outer Blue/Cyan Ambient Halo Glow behind phone */}
      <div className="absolute w-[290px] sm:w-[320px] md:w-[350px] aspect-[9/19] bg-cyan-500/10 rounded-[48px] blur-[35px] pointer-events-none z-0" />

      {/* Modern iPhone Mockup Shell with Dark Titanium Bezel */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="relative w-full max-w-[270px] sm:max-w-[290px] md:max-w-[325px] aspect-[9/19] rounded-[48px] border-[12px] border-[#1f2433] bg-[#05070c] shadow-[0_30px_70px_-15px_rgba(0,0,0,0.95),inset_0_0_4px_rgba(255,255,255,0.15)] overflow-hidden flex flex-col justify-between items-stretch select-none z-10"
      >
        {/* Dynamic Island Screen Overlay Notch */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-24 h-5 bg-black rounded-full z-30 flex items-center justify-end pr-3 shadow-[inset_0_0_1px_rgba(255,255,255,0.3)]">
          {/* Simulated camera lens reflection */}
          <div className="w-2 h-2 rounded-full bg-[#051a14]/70 border border-emerald-500/40 flex items-center justify-center">
            <span className="w-0.5 h-0.5 rounded-full bg-[#00ff9d]" />
          </div>
        </div>

        {/* Lock Screen Base Wallpaper (Deep SCADA Gradient & Grid) */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0d1633] via-[#050b1a] to-[#02050d] z-0 pointer-events-none">
          {/* Subtle Technical Grid Lines */}
          <div className="absolute inset-0 scada-grid-lines opacity-[0.14]" />
          
          {/* Ambient Laser Spotlights */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-48 h-48 bg-cyan-500/15 rounded-full blur-[45px]" />
          <div className="absolute bottom-1/3 left-1/3 w-36 h-36 bg-blue-500/10 rounded-full blur-[40px]" />
          <div className="absolute top-1/2 right-10 w-28 h-28 bg-red-500/5 rounded-full blur-[35px]" />
        </div>

        {/* Top Status Bar (Real iOS clock alignment) */}
        <div className="flex justify-between items-center text-[10px] font-bold text-gray-300 px-6 pt-4 pb-2 relative z-20">
          <span className="font-sans font-extrabold tracking-wide">10:23</span>
          <div className="flex items-center gap-1.5 opacity-85">
            <Signal size={10} strokeWidth={2.5} />
            <Wifi size={10} strokeWidth={2.5} />
            <Battery size={11} strokeWidth={2} />
          </div>
        </div>

        {/* Time and Date Display */}
        <div className="flex-1 flex flex-col justify-start items-center pt-6 relative z-20">
          <span className="text-[11px] font-extrabold text-gray-300 uppercase tracking-widest leading-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
            Friday, May 16
          </span>
          <h2 className="text-5xl sm:text-6xl font-black text-white tracking-tighter mt-1 leading-none drop-shadow-[0_4px_8px_rgba(0,0,0,0.65)]">
            10:23
          </h2>

          {/* Locked Icon Indicator */}
          <div className="mt-4 opacity-55">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>

          {/* Notification Cards Container (Staggered Entrance Animation) */}
          <div className="w-full px-4 mt-8 space-y-3">
            
            {/* Notification Card #1 (Critical Red Alarm) */}
            <motion.div
              initial={{ x: -40, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.6, ease: 'easeOut' }}
              className="bg-[#0b111f]/75 backdrop-blur-lg border border-red-500/25 rounded-2xl p-3.5 flex items-start gap-3 text-left transition-all duration-300 relative overflow-hidden shadow-xl"
            >
              {/* Infinitely Pulsing Border Glow Layer */}
              <motion.div
                animate={{ opacity: [0.3, 0.85, 0.3] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute inset-0 border border-red-500/30 rounded-2xl pointer-events-none"
              />

              {/* Glowing Red Icon Circle */}
              <div className="w-8 h-8 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 flex-shrink-0 mt-0.5 shadow-[0_0_8px_rgba(239,68,68,0.2)] z-10">
                <ShieldAlert size={16} strokeWidth={2.5} />
              </div>
              
              {/* Alert Content */}
              <div className="flex-1 z-10">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-black text-red-400 uppercase tracking-widest">IoT Sentinel</span>
                  <span className="text-[8px] text-gray-500 font-extrabold uppercase">1m</span>
                </div>
                <h4 className="text-xs sm:text-[13px] font-extrabold text-red-500 uppercase tracking-wide mt-0.5">Critical Alert</h4>
                <p className="text-[10.5px] sm:text-[11.5px] text-gray-200 leading-relaxed font-sans font-medium mt-0.5">
                  Transformer T-01 temperature exceeded 95°C
                </p>
              </div>
            </motion.div>

            {/* Notification Card #2 (Warning Amber Alarm) */}
            <motion.div
              initial={{ x: 40, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.7, duration: 0.6, ease: 'easeOut' }}
              className="bg-[#0b111f]/75 backdrop-blur-lg border border-amber-500/25 rounded-2xl p-3.5 flex items-start gap-3 text-left transition-all duration-300 relative overflow-hidden shadow-xl"
            >
              {/* Infinitely Pulsing Border Glow Layer */}
              <motion.div
                animate={{ opacity: [0.3, 0.85, 0.3] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
                className="absolute inset-0 border border-amber-500/30 rounded-2xl pointer-events-none"
              />

              {/* Glowing Amber Icon Circle */}
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 flex-shrink-0 mt-0.5 shadow-[0_0_8px_rgba(245,158,11,0.2)] z-10">
                <AlertTriangle size={15} strokeWidth={2.5} />
              </div>

              {/* Warning Content */}
              <div className="flex-1 z-10">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-black text-amber-400 uppercase tracking-widest">IoT Sentinel</span>
                  <span className="text-[8px] text-gray-500 font-extrabold uppercase">5m</span>
                </div>
                <h4 className="text-xs sm:text-[13px] font-extrabold text-amber-500 uppercase tracking-wide mt-0.5">Warning</h4>
                <p className="text-[10.5px] sm:text-[11.5px] text-gray-200 leading-relaxed font-sans font-medium mt-0.5">
                  Gas level detected in Transformer T-04
                </p>
              </div>
            </motion.div>

          </div>
        </div>

        {/* Lock Screen Bottom Swipe Bar */}
        <div className="w-full flex justify-center pb-3 relative z-20">
          <div className="w-20 h-1.5 bg-white/40 rounded-full" />
        </div>
      </motion.div>
    </motion.div>
  );
};

export default AlertPhoneMockup;
