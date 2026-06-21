import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Cpu, Radio, Server, LayoutDashboard, Bell, Eye } from 'lucide-react';

const flowNodes = [
  {
    id: 'sensors',
    title: 'Sensors',
    subtitle: 'Primary Telemetry',
    icon: Eye,
    color: 'border-cyan-500/30 text-cyan-400',
    spec: 'DS18B20 1-Wire Temp Sensor, Analog ADC transformer oil monitors and inductive current transformers.',
    latency: '< 10ms acquisition'
  },
  {
    id: 'esp32',
    title: 'ESP32 Client',
    subtitle: 'Edge Controller',
    icon: Cpu,
    color: 'border-brand-purple/30 text-brand-purple',
    spec: 'Dual-core MCU collecting, standardizing, and publishing encrypted payload packets over secure Wi-Fi.',
    latency: 'Non-blocking loop'
  },
  {
    id: 'mqtt',
    title: 'MQTT Broker',
    subtitle: 'HiveMQ Gateway',
    icon: Radio,
    color: 'border-blue-500/30 text-blue-400',
    spec: 'Cloud infrastructure broker managing real-time topics including telemetry, heartbeats, and commands.',
    latency: '14ms dispatch latency'
  },
  {
    id: 'backend',
    title: 'Node.js Engine',
    subtitle: 'API & Rules Core',
    icon: Server,
    color: 'border-brand-purple/30 text-brand-purple',
    spec: 'Express middleware core evaluating threshold bounds, storing metrics in MongoDB, and driving Socket.IO broadcasts.',
    latency: '< 5ms parse speed'
  },
  {
    id: 'dashboard',
    title: 'React Console',
    subtitle: 'SCADA Visuals',
    icon: LayoutDashboard,
    color: 'border-cyan-500/30 text-cyan-400',
    spec: 'Responsive SPA rendering grid coordinate mapping, real-time Recharts trends, and RBAC control modules.',
    latency: 'Real-time state push'
  },
  {
    id: 'alerts',
    title: 'Alert Guards',
    subtitle: 'SMS & Email',
    icon: Bell,
    color: 'border-brand-red/30 text-brand-red',
    spec: 'Notification queues dispatching immediate Twilio SMS alerts and SMTP diagnostic reports to engineers on duty.',
    latency: 'Instant alerts trigger'
  }
];

const ArchitectureShowcase = () => {
  const shouldReduceMotion = useReducedMotion();
  const [activeNode, setActiveNode] = useState(null);

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.1
      }
    }
  };

  const nodeVariants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 15 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: shouldReduceMotion ? 0.05 : 0.5, ease: 'easeOut' }
    }
  };

  return (
    <div className="relative w-full py-8 px-4 blueprint-pattern rounded-3xl border border-brand-border/20 overflow-hidden bg-brand-bg/40">
      
      {/* Blueprint Grid Technical Coordinates Overlay */}
      <div className="absolute top-4 left-6 font-mono text-[8px] text-cyan-500/35 tracking-wider uppercase pointer-events-none">
        GRID ARCHITECTURE PLOT // SECURE TRANSMISSION LOOP
      </div>
      
      <div className="relative w-full max-w-5xl mx-auto mt-6">
        
        {/* SVG Connecting Flow Lines (Desktop Viewport) */}
        <div className="hidden lg:block absolute inset-x-0 top-1/2 -translate-y-12 h-2 pointer-events-none z-0">
          <svg className="w-full h-full text-cyan-500/10" viewBox="0 0 1000 10" preserveAspectRatio="none">
            {/* Base Wire Connection */}
            <line x1="0" y1="5" x2="1000" y2="5" stroke="currentColor" strokeWidth="2" />
            {/* Animated Energy Flow */}
            <line
              x1="0" y1="5"
              x2="1000" y2="5"
              stroke="rgba(6, 182, 212, 0.45)"
              strokeWidth="2"
              className={shouldReduceMotion ? "" : "energy-line-flow"}
            />
          </svg>
        </div>

        {/* Nodes Grid Layout */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-6 relative z-10"
        >
          {flowNodes.map((node, index) => {
            const IconComponent = node.icon;
            const isActive = activeNode === node.id;
            
            return (
              <motion.div
                key={node.id}
                variants={nodeVariants}
                className="flex flex-col items-center"
              >
                {/* Visual Connector for Mobile View */}
                {index > 0 && (
                  <div className="lg:hidden w-0.5 h-6 bg-cyan-500/20 my-1 relative">
                    <div className={`absolute inset-0 bg-cyan-400 opacity-40 ${shouldReduceMotion ? '' : 'animate-pulse'}`} />
                  </div>
                )}

                {/* Node Interactive Panel */}
                <button
                  type="button"
                  onMouseEnter={() => setActiveNode(node.id)}
                  onMouseLeave={() => setActiveNode(null)}
                  onClick={() => setActiveNode(activeNode === node.id ? null : node.id)}
                  className={`w-full bg-brand-panel/90 backdrop-blur-xl border rounded-2xl p-4 flex flex-col items-center text-center transition-all duration-300 flow-node-glow select-none outline-none ${isActive ? 'border-cyan-400 ring-1 ring-cyan-500/20 bg-brand-bg/85' : 'border-brand-border/40 hover:bg-brand-bg/60'}`}
                >
                  <div className={`p-3 rounded-xl bg-brand-bg/80 border border-brand-border mb-3 ${node.color} transition-transform duration-300 group-hover:scale-110`}>
                    <IconComponent size={20} />
                  </div>
                  <h4 className="text-xs font-mono font-bold tracking-wider text-gray-200 uppercase">{node.title}</h4>
                  <p className="text-[9px] text-brand-text-muted font-mono uppercase mt-1 tracking-widest">{node.subtitle}</p>
                </button>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Technical Data Readout Panel (Detailed spec flyout) */}
        <div className="mt-8 min-h-[90px] relative">
          <motion.div
            layout={!shouldReduceMotion}
            className="w-full bg-brand-panel/40 backdrop-blur-md border border-brand-border/40 rounded-xl p-4 font-mono text-left"
          >
            {activeNode ? (
              (() => {
                const node = flowNodes.find(n => n.id === activeNode);
                return (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center"
                  >
                    <div className="md:col-span-1 border-r border-brand-border/20 pr-4">
                      <div className="text-[10px] text-cyan-400 uppercase font-bold tracking-wider">{node.title} SPEC</div>
                      <div className="text-[9px] text-brand-text-muted uppercase mt-0.5">{node.subtitle}</div>
                    </div>
                    <div className="md:col-span-2 text-xs text-gray-300 leading-relaxed py-1 md:py-0">
                      {node.spec}
                    </div>
                    <div className="md:col-span-1 text-right">
                      <span className="inline-block text-[9px] bg-cyan-500/10 border border-cyan-500/20 px-2 py-1 rounded text-cyan-400 font-bold uppercase tracking-wider">
                        {node.latency}
                      </span>
                    </div>
                  </motion.div>
                );
              })()
            ) : (
              <div className="flex items-center justify-center h-full text-[10px] text-brand-text-muted uppercase tracking-widest py-3">
                <span className={`w-1.5 h-1.5 rounded-full bg-cyan-500/40 mr-2.5 ${shouldReduceMotion ? '' : 'animate-ping'}`} />
                HOVER OVER ANY CORE PROTOCOL NODE TO RETRIEVE TELEMETRY METADATA
              </div>
            )}
          </motion.div>
        </div>

      </div>

    </div>
  );
};

export default ArchitectureShowcase;
