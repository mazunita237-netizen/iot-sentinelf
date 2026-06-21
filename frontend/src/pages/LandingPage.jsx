import React, { useContext, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Activity, ArrowRight, Shield, Bell, Clock, Zap, Cloud, 
  CheckCircle, Server, Globe, Cpu, Radio, LayoutDashboard, Eye, ShieldAlert,
  Smartphone, Lock, ChevronRight, Menu, X
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import SEO from '../components/SEO';
import HeroScadaVisual from '../components/landing/HeroScadaVisual';
import './LandingPage.css';

// Powerful Features dataset
const powerfulFeatures = [
  {
    title: 'Real-Time Monitoring',
    description: 'Continuous telemetry capture and state tracking.',
    icon: Activity
  },
  {
    title: 'Predictive Analytics',
    description: 'AI-driven insights to preempt thermal runaway anomalies.',
    icon: Cpu
  },
  {
    title: 'Smart Alert Engine',
    description: 'SMS, email, and SCADA-integrated alarm notifications.',
    icon: Bell
  },
  {
    title: 'GIS Visualization',
    description: 'Geospatial node coordinate map with interactive telemetry overlay.',
    icon: Globe
  },
  {
    title: 'Role-Based Access',
    description: 'Granular policy enforcement and audit-logged operator permissions.',
    icon: Shield
  },
  {
    title: 'Cloud Synchronization',
    description: 'Decentralized gateway ingestion with redundant storage layers.',
    icon: Server
  }
];

const LandingPage = () => {
  const { user } = useContext(AuthContext);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('hero'); // Active tab state
  const [expandedAboutCard, setExpandedAboutCard] = useState(1); // Default is Card 1 expanded
  const shouldReduceMotion = useReducedMotion();

  // Monitor scroll for frosted glass transition and scroll spy active state
  useEffect(() => {
    const handleScroll = () => {
      // Frosted Glass Nav Transition
      if (window.scrollY > 30) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }

      // Scroll Spy Logic: Detect which section is currently active in the viewport
      const sections = ['hero', 'features', 'architecture', 'monitoring', 'pricing', 'about'];
      let currentSection = 'hero';
      
      for (const sectionId of sections) {
        const element = document.getElementById(sectionId);
        if (element) {
          const rect = element.getBoundingClientRect();
          // Detect when the top of the element crosses above 30% of the viewport height
          if (rect.top <= window.innerHeight * 0.3) {
            currentSection = sectionId;
          }
        }
      }
      setActiveTab(currentSection);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Smooth Scroll Helper Logic
  const handleScrollTo = (e, id) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ 
        behavior: shouldReduceMotion ? 'auto' : 'smooth', 
        block: 'start' 
      });
      setActiveTab(id);
      setMobileMenuOpen(false);
    }
  };

  return (
    <div className="scada-canvas font-mono flex flex-col items-center select-none">
      <SEO
        title="Smart Grid SCADA Control Node | IoT-Sentinel"
        description="Secure real-time transformer monitoring, predictive alerts, GIS location tracking, and centralized SCADA platform."
      />

      {/* 1. Frosted Navigation Bar */}
      <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-[#05070c]/90 backdrop-blur-md border-b border-white/5 shadow-lg h-16' : 'bg-transparent h-20'} flex items-center justify-center`}>
        <div className="landing-container w-full px-6 md:px-12 flex items-center justify-between">
          
          {/* Logo Brand matching the Shield + Lightning Bolt logo */}
          <div className="flex items-center gap-3">
            <div className="text-cyan-400">
              <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m13 7-3 5h4l-3 5" className="fill-cyan-400 stroke-cyan-400" />
              </svg>
            </div>
            <div className="text-left leading-none">
              <h1 className="text-sm font-extrabold text-white tracking-widest uppercase">IoT Sentinel</h1>
              <span className="text-[7px] text-gray-500 tracking-[0.25em] uppercase font-bold mt-1 block">SCADA Platform</span>
            </div>
          </div>

          {/* Dynamic Navigation Links with animated layout underline */}
          <nav className="hidden lg:flex items-center gap-8 text-[12px] font-bold tracking-widest text-gray-400">
            {[
              { id: 'hero', name: 'Home' },
              { id: 'features', name: 'Features' },
              { id: 'architecture', name: 'Architecture' },
              { id: 'monitoring', name: 'Monitoring' },
              { id: 'pricing', name: 'Pricing' },
              { id: 'about', name: 'About' }
            ].map((tab) => (
              <a 
                key={tab.id}
                href={`#${tab.id}`}
                onClick={(e) => handleScrollTo(e, tab.id)}
                className={`relative uppercase tracking-widest transition-colors duration-200 ${
                  activeTab === tab.id ? 'text-cyan-400 font-extrabold font-bold' : 'hover:text-cyan-400 text-gray-400'
                }`}
              >
                {tab.name}
                {activeTab === tab.id && (
                  <motion.span 
                    layoutId="activeUnderline"
                    className="absolute bottom-[-6px] left-0 right-0 h-[2px] bg-cyan-400 rounded-full"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </a>
            ))}
          </nav>

          {/* Actions */}
          <div className="hidden lg:flex items-center gap-4">
            {user ? (
              <Link
                to="/dashboard"
                id="nav-btn-dashboard"
                className="px-5 py-2.5 bg-gradient-to-r from-cyan-400 to-blue-500 hover:shadow-[0_0_15px_rgba(6,182,212,0.3)] text-slate-950 rounded-lg text-[10px] font-bold tracking-widest uppercase transition-all duration-300 flex items-center gap-1.5"
              >
                Launch Platform <ArrowRight size={12} />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  id="nav-btn-login"
                  className="px-4 py-2 border border-white/10 hover:border-cyan-500/30 text-gray-300 hover:text-white rounded-lg text-[10px] font-bold tracking-widest uppercase transition-all"
                >
                  Login
                </Link>
                <Link
                  to="/login"
                  className="px-5 py-2.5 bg-gradient-to-r from-cyan-400 to-blue-500 hover:shadow-[0_0_15px_rgba(6,182,212,0.3)] text-slate-950 rounded-lg text-[10px] font-bold tracking-widest uppercase transition-all duration-300 flex items-center gap-1.5"
                >
                  Launch Platform <ArrowRight size={12} />
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            type="button" 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-gray-400 hover:text-white transition-colors"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="absolute top-16 inset-x-0 bg-[#05070c] border-b border-white/5 p-6 flex flex-col gap-4 text-left font-mono z-50">
            <a href="#hero" onClick={(e) => handleScrollTo(e, 'hero')} className="text-cyan-400 text-xs font-bold uppercase tracking-wider">Home</a>
            <a href="#features" onClick={(e) => handleScrollTo(e, 'features')} className="text-gray-300 text-xs font-bold uppercase tracking-wider">Features</a>
            <a href="#architecture" onClick={(e) => handleScrollTo(e, 'architecture')} className="text-gray-300 text-xs font-bold uppercase tracking-wider">Architecture</a>
            <a href="#monitoring" onClick={(e) => handleScrollTo(e, 'monitoring')} className="text-gray-300 text-xs font-bold uppercase tracking-wider">Monitoring</a>
            <a href="#pricing" onClick={(e) => handleScrollTo(e, 'pricing')} className="text-gray-300 text-xs font-bold uppercase tracking-wider">Pricing</a>
            <a href="#about" onClick={(e) => handleScrollTo(e, 'about')} className="text-gray-300 text-xs font-bold uppercase tracking-wider">About</a>
            <div className="border-t border-white/5 pt-4 flex flex-col gap-3">
              {user ? (
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-5 py-2.5 bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 text-center rounded-lg text-xs font-bold uppercase tracking-wider"
                >
                  Launch Platform
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-5 py-2.5 border border-white/10 text-gray-300 text-center rounded-lg text-xs font-bold uppercase tracking-wider"
                  >
                    Login
                  </Link>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-5 py-2.5 bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 text-center rounded-lg text-xs font-bold uppercase tracking-wider"
                  >
                    Launch Platform
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Body Grid */}
      <main className="w-full space-y-12 pb-20 z-10">
        
        {/* 2. Hero Section */}
        <section id="hero" className="hero-substation-bg min-h-[92vh] flex flex-col justify-center pt-24 px-6 md:px-12 w-full">
          <div className="landing-container w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Hero Left: Title and Copy */}
            <div className="lg:col-span-5 space-y-6 text-left relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-cyan-500/10 border border-cyan-500/20 rounded-full text-cyan-400 text-[10px] tracking-widest uppercase font-bold">
                <span className={`w-2 h-2 rounded-full bg-cyan-400 ${shouldReduceMotion ? '' : 'animate-pulse'}`} />
                Next-Generation SCADA Platform
              </div>
              
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight font-display uppercase">
                Secure Transformer <br />
                Monitoring & <br />
                <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">Smart Grid Intelligence</span>
              </h2>
              
              <p className="text-sm text-gray-400 leading-relaxed font-mono max-w-xl">
                Monitor transformer assets in real time using IoT telemetry, GIS visibility, predictive alerts, and centralized SCADA operations.
              </p>

              <div className="flex flex-wrap gap-4 pt-2">
                {user ? (
                  <Link
                    to="/dashboard"
                    className="px-6 py-3 bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 text-xs font-bold tracking-widest uppercase rounded-lg flex items-center gap-2 shadow-lg shadow-cyan-500/10 transition-all"
                  >
                    Launch Platform <ArrowRight size={14} />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="px-6 py-3 bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 text-xs font-bold tracking-widest uppercase rounded-lg flex items-center gap-2 shadow-lg shadow-cyan-500/10 transition-all"
                    >
                      Launch Platform <ArrowRight size={14} />
                    </Link>
                    <a
                      href="#architecture"
                      onClick={(e) => handleScrollTo(e, 'architecture')}
                      className="px-6 py-3 bg-[#05070c]/80 border border-white/10 hover:border-cyan-500/30 text-gray-300 hover:text-white transition-all rounded-lg text-xs font-bold tracking-widest uppercase"
                    >
                      Explore Architecture
                    </a>
                  </>
                )}
              </div>
            </div>

            {/* Hero Right: Clean SCADA cockpit panel */}
            <div className="lg:col-span-7 w-full flex items-center justify-center relative z-10">
              <HeroScadaVisual />
            </div>

          </div>

          {/* Hero Bottom: System statistics / trust metrics */}
          <div className="landing-container w-full mt-12 pt-8 border-t border-white/5 relative z-10">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#0b0f19]/40 border border-white/5 rounded-xl p-4 text-center backdrop-blur-sm">
                <div className="flex items-center justify-center text-cyan-400 mb-1"><Shield size={18} /></div>
                <div className="text-base font-bold text-gray-100 stats-number">99.98%</div>
                <div className="text-[10px] text-gray-500 uppercase tracking-widest mt-1 font-bold">System Uptime</div>
              </div>
              <div className="bg-[#0b0f19]/40 border border-white/5 rounded-xl p-4 text-center backdrop-blur-sm">
                <div className="flex items-center justify-center text-cyan-400 mb-1"><Clock size={18} /></div>
                <div className="text-base font-bold text-gray-100 stats-number">24/7</div>
                <div className="text-[10px] text-gray-500 uppercase tracking-widest mt-1 font-bold">Continuous Monitoring</div>
              </div>
              <div className="bg-[#0b0f19]/40 border border-white/5 rounded-xl p-4 text-center backdrop-blur-sm">
                <div className="flex items-center justify-center text-cyan-400 mb-1"><Bell size={18} /></div>
                <div className="text-base font-bold text-gray-100 stats-number">&lt;1s</div>
                <div className="text-[10px] text-gray-500 uppercase tracking-widest mt-1 font-bold">Alert Response</div>
              </div>
              <div className="bg-[#0b0f19]/40 border border-white/5 rounded-xl p-4 text-center backdrop-blur-sm">
                <div className="flex items-center justify-center text-cyan-400 mb-1"><Cloud size={18} /></div>
                <div className="text-base font-bold text-gray-100 stats-number">100%</div>
                <div className="text-[10px] text-gray-500 uppercase tracking-widest mt-1 font-bold">Cloud Connected</div>
              </div>
            </div>
          </div>
        </section>

        {/* Bento Grid Row 1: Features, Architecture, Alerts */}
        <section id="features" className="px-6 md:px-12 w-full">
          <div className="landing-container grid grid-cols-1 lg:grid-cols-12 gap-6 w-full">
            
            {/* Card 1: POWERFUL FEATURES */}
            <motion.div 
              whileHover={shouldReduceMotion ? {} : { y: -4, scale: 1.005 }}
              whileTap={shouldReduceMotion ? {} : { scale: 0.985 }}
              className="lg:col-span-4 scada-panel scada-panel-interactive rounded-xl p-6 flex flex-col justify-between min-h-[460px] cursor-pointer"
            >
              <div>
                <div className="flex items-center gap-2 border-b border-white/5 pb-3 mb-5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  <h3 className="text-xs font-bold uppercase tracking-widest text-gray-200">Powerful Features</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6">
                  {powerfulFeatures.map((feat, index) => {
                    const IconComp = feat.icon;
                    return (
                      <div key={index} className="space-y-2 text-left">
                        <div className="flex items-center gap-2 text-cyan-400">
                          <IconComp size={16} />
                          <span className="text-xs font-bold text-gray-300 uppercase tracking-wider">{feat.title}</span>
                        </div>
                        <p className="text-xs text-gray-500 leading-relaxed pl-6">{feat.description}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="pt-4 border-t border-white/5 text-left">
                <span className="text-[10px] text-cyan-400 hover:underline font-bold uppercase tracking-widest flex items-center gap-1">
                  Explore All Features <ChevronRight size={10} />
                </span>
              </div>
            </motion.div>

            {/* Card 2: SYSTEM ARCHITECTURE */}
            <motion.div 
              id="architecture" 
              whileHover={shouldReduceMotion ? {} : { y: -4, scale: 1.005 }}
              whileTap={shouldReduceMotion ? {} : { scale: 0.985 }}
              className="lg:col-span-4 scada-panel scada-panel-interactive rounded-xl p-6 flex flex-col justify-between min-h-[460px] cursor-pointer relative overflow-hidden"
            >
              <div className="absolute inset-0 blueprint-pattern opacity-[0.03] pointer-events-none" />
              <div>
                <div className="flex items-center gap-2 border-b border-white/5 pb-3 mb-5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  <h3 className="text-xs font-bold uppercase tracking-widest text-gray-200">System Architecture</h3>
                </div>
                
                {/* Horizontal flow pipeline */}
                <div className="flex flex-col gap-3 relative z-10 py-2">
                  <span className="text-[8px] text-gray-500 uppercase tracking-widest text-left mb-1">Data Pipeline Loop</span>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 1, name: 'Sensors', desc: 'Analog Inputs', icon: Eye },
                      { id: 2, name: 'ESP32', desc: 'Edge Node Client', icon: Cpu },
                      { id: 3, name: 'MQTT', desc: 'HiveMQ Broker', icon: Radio },
                      { id: 4, name: 'Cloud', desc: 'Node.js Core', icon: Server },
                      { id: 5, name: 'SCADA', desc: 'React Interface', icon: LayoutDashboard },
                      { id: 6, name: 'Alerts', desc: 'SMS Dispatch', icon: Bell }
                    ].map((node) => {
                      const NodeIcon = node.icon;
                      return (
                        <div key={node.id} className="bg-white/[0.01] border border-white/5 rounded-lg p-2.5 flex flex-col items-center justify-center text-center">
                          <div className="w-6 h-6 rounded bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-1">
                            <NodeIcon size={12} />
                          </div>
                          <span className="text-[9px] font-bold text-gray-200 uppercase tracking-wider block">{node.name}</span>
                          <span className="text-[7px] text-gray-500 uppercase mt-0.5 block">{node.desc}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Technology Stack tags */}
              <div className="pt-4 border-t border-white/5">
                <span className="text-[8px] text-gray-500 uppercase tracking-widest block text-left mb-2">Technology Stack</span>
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-2 py-0.5 rounded bg-red-500/10 border border-red-500/20 text-red-400 text-[9px] font-bold uppercase tracking-wider">ESP32</span>
                  <span className="px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[9px] font-bold uppercase tracking-wider">MQTT</span>
                  <span className="px-2 py-0.5 rounded bg-green-500/10 border border-green-500/20 text-green-400 text-[9px] font-bold uppercase tracking-wider">Node.js</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[9px] font-bold uppercase tracking-wider">MongoDB</span>
                  <span className="px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[9px] font-bold uppercase tracking-wider">React</span>
                  <span className="px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[9px] font-bold uppercase tracking-wider">Tailwind</span>
                </div>
              </div>
            </motion.div>

            {/* Card 3: INTELLIGENT ALERTS */}
            <motion.div 
              id="monitoring" 
              whileHover={shouldReduceMotion ? {} : { y: -4, scale: 1.005 }}
              whileTap={shouldReduceMotion ? {} : { scale: 0.985 }}
              className="lg:col-span-4 scada-panel scada-panel-interactive rounded-xl p-6 flex flex-col justify-between min-h-[460px] cursor-pointer"
            >
              <div>
                <div className="flex items-center gap-2 border-b border-white/5 pb-3 mb-5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  <h3 className="text-xs font-bold uppercase tracking-widest text-gray-200">Intelligent Alerts</h3>
                </div>
                
                {/* Side-by-side Layout: Alerts Feed + iPhone */}
                <div className="grid grid-cols-12 gap-4 items-stretch">
                  
                  {/* Alerts Feed */}
                  <div className="col-span-7 space-y-3">
                    <span className="text-[8px] text-gray-500 uppercase tracking-widest block text-left">SIMULATED ALERT LOG</span>
                    <div className="bg-red-500/5 border border-red-500/15 rounded-lg p-2.5 text-left">
                      <div className="flex items-center justify-between text-[9px] font-bold text-red-400 uppercase">
                        <span>CRITICAL</span>
                        <span>10:23 AM</span>
                      </div>
                      <span className="text-xs font-bold text-gray-200 block mt-1 uppercase">Overheating</span>
                      <span className="text-[9px] text-gray-500 block">T-01 • Temp &gt; 95°C</span>
                    </div>

                    <div className="bg-yellow-500/5 border border-yellow-500/15 rounded-lg p-2.5 text-left">
                      <div className="flex items-center justify-between text-[9px] font-bold text-yellow-400 uppercase">
                        <span>WARNING</span>
                        <span>10:21 AM</span>
                      </div>
                      <span className="text-xs font-bold text-gray-200 block mt-1 uppercase">Gas Detected</span>
                      <span className="text-[9px] text-gray-500 block">T-04 • Gas Build-up</span>
                    </div>

                    <div className="bg-blue-500/5 border border-blue-500/15 rounded-lg p-2.5 text-left">
                      <div className="flex items-center justify-between text-[9px] font-bold text-cyan-400 uppercase">
                        <span>INFO</span>
                        <span>10:18 AM</span>
                      </div>
                      <span className="text-xs font-bold text-gray-200 block mt-1 uppercase">Load Shuffled</span>
                      <span className="text-[9px] text-gray-500 block">T-02 • Load Shift</span>
                    </div>
                  </div>

                  {/* Phone Mockup Screen */}
                  <div className="col-span-5 flex items-center justify-center">
                    <div className="w-full max-w-[130px] border-4 border-[#181b27] rounded-2xl bg-[#090f17] p-1.5 aspect-[9/16] relative flex flex-col justify-between overflow-hidden shadow-lg">
                      {/* Notch */}
                      <div className="w-12 h-2.5 bg-[#181b27] rounded-b-md mx-auto absolute top-0 inset-x-0 z-20" />
                      
                      {/* Top status */}
                      <div className="flex justify-between items-center text-[6px] text-gray-500 mt-1 z-10 px-0.5">
                        <span>10:23</span>
                        <span>5G</span>
                      </div>

                      {/* Locked screen display */}
                      <div className="flex-1 flex flex-col justify-center items-center py-2 z-10">
                        <span className="text-xs font-bold text-white leading-none">10:23</span>
                        <span className="text-[5px] text-gray-400 mt-0.5">Friday, May 18</span>
                        
                        {/* Lock notifications */}
                        <div className="w-full space-y-1 mt-2">
                          <div className="bg-[#121623]/90 border border-white/5 p-1 rounded text-left">
                            <div className="flex justify-between text-[4px] text-red-400 font-bold">
                              <span>IOT SENTINEL</span>
                              <span>NOW</span>
                            </div>
                            <span className="text-[5px] font-bold text-white block">CRITICAL ALERT</span>
                            <p className="text-[4px] text-gray-400 leading-tight">T-01 Temp exceeded 95°C</p>
                          </div>
                          <div className="bg-[#121623]/90 border border-white/5 p-1 rounded text-left">
                            <div className="flex justify-between text-[4px] text-yellow-400 font-bold">
                              <span>IOT SENTINEL</span>
                              <span>2M AGO</span>
                            </div>
                            <span className="text-[5px] font-bold text-white block">WARNING</span>
                            <p className="text-[4px] text-gray-400 leading-tight">T-04 Gas limit high</p>
                          </div>
                        </div>
                      </div>

                      {/* Home bar */}
                      <div className="w-8 h-0.5 bg-gray-600 rounded-full mx-auto" />
                    </div>
                  </div>

                </div>
              </div>

              {/* View all alerts */}
              <div className="pt-4 border-t border-white/5 text-left">
                <span className="text-[10px] text-cyan-400 hover:underline font-bold uppercase tracking-widest flex items-center gap-1">
                  View All Alerts <ChevronRight size={10} />
                </span>
              </div>
            </motion.div>

          </div>
        </section>

        {/* Bento Grid Row 2: Preview, Security, CTA */}
        <section className="px-6 md:px-12 w-full">
          <div className="landing-container grid grid-cols-1 lg:grid-cols-12 gap-6 w-full">
            
            {/* Card 4: DASHBOARD PREVIEW */}
            <motion.div 
              whileHover={shouldReduceMotion ? {} : { y: -4, scale: 1.005 }}
              whileTap={shouldReduceMotion ? {} : { scale: 0.985 }}
              className="lg:col-span-4 scada-panel scada-panel-interactive rounded-xl p-6 flex flex-col justify-between min-h-[360px] cursor-pointer"
            >
              <div>
                <div className="flex items-center gap-2 border-b border-white/5 pb-3 mb-4">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  <h3 className="text-xs font-bold uppercase tracking-widest text-gray-200">Dashboard Preview</h3>
                </div>
                <p className="text-xs text-gray-500 text-left font-mono tracking-wider mb-4 leading-relaxed">
                  Inspect the live operations dashboard viewport showing summarized telemetry datasets, asset status registers, and tracking trendline charts.
                </p>
              </div>

              {/* High-Fidelity Miniature Dashboard replica */}
              <div className="w-full bg-[#05070c] border border-white/15 rounded-lg overflow-hidden shadow-lg p-2.5 text-[8px] text-gray-500 font-mono text-left relative">
                
                {/* mini-header */}
                <div className="flex items-center justify-between border-b border-white/5 pb-1.5 mb-2.5">
                  <span className="text-white font-extrabold text-[7px] tracking-wider">OPERATOR DASHBOARD VIEWPORT</span>
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-green" />
                    <span className="text-[6px] text-brand-green uppercase font-bold">ONLINE</span>
                  </div>
                </div>

                {/* 4 Summary Cards */}
                <div className="grid grid-cols-4 gap-1.5 mb-2.5">
                  <div className="bg-[#121623] border border-white/5 p-1 rounded">
                    <span className="block text-[5px] text-gray-500 uppercase">TRANSFORMERS</span>
                    <span className="block text-[10px] font-bold text-white mt-0.5">14</span>
                  </div>
                  <div className="bg-[#121623] border border-white/5 p-1 rounded">
                    <span className="block text-[5px] text-gray-500 uppercase">MONITORING</span>
                    <span className="block text-[10px] font-bold text-cyan-400 mt-0.5">100%</span>
                  </div>
                  <div className="bg-[#121623] border border-white/5 p-1 rounded">
                    <span className="block text-[5px] text-gray-500 uppercase">ACTIVE ALERTS</span>
                    <span className="block text-[10px] font-bold text-brand-red mt-0.5">2</span>
                  </div>
                  <div className="bg-[#121623] border border-white/5 p-1 rounded">
                    <span className="block text-[5px] text-gray-500 uppercase">AVAILABILITY</span>
                    <span className="block text-[10px] font-bold text-brand-green mt-0.5">99.98%</span>
                  </div>
                </div>

                {/* Chart trend */}
                <div className="bg-[#121623] border border-white/5 p-1.5 rounded">
                  <span className="block text-[6px] text-gray-400 uppercase tracking-widest mb-1">Grid Voltage Stability Index</span>
                  <svg className="w-full h-8 text-cyan-400/80 mt-1" viewBox="0 0 100 30">
                    <line x1="0" y1="20" x2="100" y2="20" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />
                    <line x1="0" y1="10" x2="100" y2="10" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />
                    <path d="M0,25 L10,24 L20,10 L30,12 L40,18 L50,15 L60,5 L70,8 L80,14 L90,15 L100,10" fill="none" stroke="currentColor" strokeWidth="0.8" />
                  </svg>
                </div>
              </div>
            </motion.div>

            {/* Card 5: SECURE & RELIABLE */}
            <motion.div 
              whileHover={shouldReduceMotion ? {} : { y: -4, scale: 1.005 }}
              whileTap={shouldReduceMotion ? {} : { scale: 0.985 }}
              className="lg:col-span-4 scada-panel scada-panel-interactive rounded-xl p-6 flex flex-col justify-between min-h-[360px] cursor-pointer"
            >
              <div>
                <div className="flex items-center gap-2 border-b border-white/5 pb-3 mb-5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  <h3 className="text-xs font-bold uppercase tracking-widest text-gray-200">Secure & Reliable</h3>
                </div>
              </div>

              {/* Glowing Cyber Shield vector + details */}
              <div className="flex items-center gap-5 my-auto text-left">
                {/* SVG Shield */}
                <div className="w-16 h-16 rounded-full bg-cyan-500/5 border border-cyan-500/20 flex items-center justify-center relative flex-shrink-0 shadow-[0_0_15px_rgba(6,182,212,0.15)]">
                  <svg className="w-8 h-8 text-cyan-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <circle cx="12" cy="11" r="2" />
                    <path d="M12 13v3" />
                  </svg>
                </div>

                <div className="space-y-2 text-[10px] text-gray-300 font-mono tracking-wide">
                  <div className="flex items-center gap-2">
                    <CheckCircle size={12} className="text-cyan-400" />
                    <span>JWT User Sessions</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle size={12} className="text-cyan-400" />
                    <span>Role-Based Access (RBAC)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle size={12} className="text-cyan-400" />
                    <span>Encrypted Payload Packets</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle size={12} className="text-cyan-400" />
                    <span>Secure API Token Guard</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle size={12} className="text-cyan-400" />
                    <span>Full Security Audit Logging</span>
                  </div>
                </div>
              </div>
              <div className="h-4" />
            </motion.div>

            {/* Card 6: CTA CALLOUT */}
            <motion.div 
              id="pricing" 
              whileHover={shouldReduceMotion ? {} : { y: -4, scale: 1.005 }}
              whileTap={shouldReduceMotion ? {} : { scale: 0.985 }}
              className="lg:col-span-4 scada-panel scada-panel-interactive cta-substation-bg rounded-xl p-6 flex flex-col justify-between min-h-[360px] cursor-pointer text-center"
            >
              <div className="h-4" />
              <div className="space-y-4 my-auto relative z-10">
                <h3 className="text-lg font-extrabold text-white font-display uppercase tracking-wider leading-snug">
                  Ready to Transform <br /> Your Operations?
                </h3>
                <p className="text-[10px] text-gray-400 font-mono leading-relaxed max-w-xs mx-auto uppercase tracking-wider">
                  Join the future of intelligent monitoring and grid management.
                </p>
                <div className="flex flex-col gap-2.5 max-w-[180px] mx-auto pt-2">
                  <Link
                    to="/login"
                    className="px-5 py-2.5 bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 font-mono text-[10px] tracking-widest font-bold rounded-lg flex items-center justify-center gap-1.5 shadow-lg shadow-cyan-500/10 transition-all"
                  >
                    Launch Platform <ArrowRight size={12} />
                  </Link>
                  <Link
                    to="/login"
                    className="px-5 py-2.5 border border-white/10 hover:border-cyan-500/30 text-gray-300 hover:text-white font-mono text-[10px] tracking-widest font-bold rounded-lg transition-all"
                  >
                    Login
                  </Link>
                </div>
              </div>
              <div className="h-4" />
            </motion.div>

          </div>
        </section>

        {/* SECTION: ABOUT IOT SENTINEL */}
        <section id="about" className="px-6 md:px-12 w-full py-6">
          <motion.div 
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.5 }}
            className="landing-container w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10"
          >
            {/* Left Column (60% width equivalent, lg:col-span-7) */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyan-500/10 border border-cyan-500/20 rounded-full text-cyan-400 text-[10px] tracking-widest uppercase font-bold">
                About IoT Sentinel
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white uppercase font-display tracking-wide">
                What is IoT Sentinel?
              </h2>
              
              <div className="space-y-4 text-xs sm:text-sm text-gray-400 font-mono tracking-wider leading-relaxed">
                <p>
                  IoT Sentinel is a Secure IoT-Based Smart Grid Communication and Transformer Monitoring Platform developed to monitor transformer conditions in real time and improve operational visibility across power infrastructure.
                </p>
                <p>
                  The platform collects telemetry data from field sensors connected to ESP32 controllers and securely transmits operational information through cloud communication services to a centralized SCADA dashboard.
                </p>
                <p>
                  Using intelligent monitoring and alert mechanisms, operators can detect abnormal conditions early, respond faster to faults, and reduce downtime.
                </p>
              </div>

              {/* Mini Stats 2x2 grid */}
              <div className="grid grid-cols-2 gap-4 pt-6 border-t border-white/5 font-mono text-xs sm:text-sm text-gray-300">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  <span>Real-Time Monitoring</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  <span>Intelligent Fault Detection</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  <span>Secure Cloud Communication</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  <span>Automated Alerts</span>
                </div>
              </div>
            </div>

            {/* Right Column (40% width equivalent, lg:col-span-5) */}
            <div className="lg:col-span-5 space-y-4 w-full">
              
              {/* Card 1: What it does */}
              <div 
                onClick={() => setExpandedAboutCard(expandedAboutCard === 1 ? null : 1)}
                className="scada-panel scada-panel-interactive p-4 rounded-xl cursor-pointer text-left border border-white/5 hover:border-cyan-500/20 transition-all duration-300"
              >
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-gray-200 uppercase tracking-widest">What it does</span>
                  <motion.span 
                    animate={{ rotate: expandedAboutCard === 1 ? 90 : 0 }}
                    className="text-cyan-400"
                  >
                    <ChevronRight size={14} />
                  </motion.span>
                </div>
                {expandedAboutCard === 1 && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    className="mt-3 pt-3 border-t border-white/5 text-xs text-gray-400 font-mono tracking-wider space-y-3 leading-relaxed"
                  >
                    <div>
                      <strong className="text-white block mb-1 text-[10px]">MONITORS:</strong>
                      <ul className="grid grid-cols-2 gap-1 list-none pl-0">
                        <li className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-cyan-400" /> Temperature</li>
                        <li className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-cyan-400" /> Voltage</li>
                        <li className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-cyan-400" /> Load</li>
                        <li className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-cyan-400" /> Gas Levels</li>
                        <li className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-cyan-400" /> Device Health</li>
                        <li className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-cyan-400" /> Network Status</li>
                      </ul>
                    </div>
                    <div>
                      <strong className="text-white block mb-1 text-[10px]">GENERATES:</strong>
                      <ul className="list-none pl-0 space-y-1">
                        <li className="flex items-center gap-1.5"><span className="w-1.5 h-0.5 bg-cyan-400" /> Alerts</li>
                        <li className="flex items-center gap-1.5"><span className="w-1.5 h-0.5 bg-cyan-400" /> Reports</li>
                        <li className="flex items-center gap-1.5"><span className="w-1.5 h-0.5 bg-cyan-400" /> Operational Insights</li>
                      </ul>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Card 2: How it works */}
              <div 
                onClick={() => setExpandedAboutCard(expandedAboutCard === 2 ? null : 2)}
                className="scada-panel scada-panel-interactive p-4 rounded-xl cursor-pointer text-left border border-white/5 hover:border-cyan-500/20 transition-all duration-300"
              >
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-gray-200 uppercase tracking-widest">How it works</span>
                  <motion.span 
                    animate={{ rotate: expandedAboutCard === 2 ? 90 : 0 }}
                    className="text-cyan-400"
                  >
                    <ChevronRight size={14} />
                  </motion.span>
                </div>
                {expandedAboutCard === 2 && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    className="mt-3 pt-3 border-t border-white/5 text-xs text-gray-400 font-mono tracking-wider space-y-1.5 leading-relaxed"
                  >
                    <div className="flex flex-col items-center gap-1 text-center max-w-[200px] mx-auto py-2">
                      <span className="bg-[#121623] border border-white/5 px-2 py-0.5 rounded text-white font-bold text-[10px]">Sensors</span>
                      <span className="text-cyan-400 font-bold text-[10px]">↓</span>
                      <span className="bg-[#121623] border border-white/5 px-2 py-0.5 rounded text-white font-bold text-[10px]">ESP32 Controller</span>
                      <span className="text-cyan-400 font-bold text-[10px]">↓</span>
                      <span className="bg-[#121623] border border-white/5 px-2 py-0.5 rounded text-white font-bold text-[10px]">MQTT Communication</span>
                      <span className="text-cyan-400 font-bold text-[10px]">↓</span>
                      <span className="bg-[#121623] border border-white/5 px-2 py-0.5 rounded text-white font-bold text-[10px]">Backend Processing</span>
                      <span className="text-cyan-400 font-bold text-[10px]">↓</span>
                      <span className="bg-[#121623] border border-white/5 px-2 py-0.5 rounded text-white font-bold text-[10px]">SCADA Dashboard</span>
                      <span className="text-cyan-400 font-bold text-[10px]">↓</span>
                      <span className="bg-[#121623] border border-white/5 px-2 py-0.5 rounded text-white font-bold text-[10px]">SMS / Email Alerts</span>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Card 3: Why it matters */}
              <div 
                onClick={() => setExpandedAboutCard(expandedAboutCard === 3 ? null : 3)}
                className="scada-panel scada-panel-interactive p-4 rounded-xl cursor-pointer text-left border border-white/5 hover:border-cyan-500/20 transition-all duration-300"
              >
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-gray-200 uppercase tracking-widest">Why it matters</span>
                  <motion.span 
                    animate={{ rotate: expandedAboutCard === 3 ? 90 : 0 }}
                    className="text-cyan-400"
                  >
                    <ChevronRight size={14} />
                  </motion.span>
                </div>
                {expandedAboutCard === 3 && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    className="mt-3 pt-3 border-t border-white/5 text-xs text-gray-400 font-mono tracking-wider space-y-2 leading-relaxed"
                  >
                    <ul className="list-none pl-0 space-y-2">
                      <li className="flex items-center gap-2"><CheckCircle size={12} className="text-cyan-400" /> Faster fault detection</li>
                      <li className="flex items-center gap-2"><CheckCircle size={12} className="text-cyan-400" /> Reduced downtime</li>
                      <li className="flex items-center gap-2"><CheckCircle size={12} className="text-cyan-400" /> Improved maintenance</li>
                      <li className="flex items-center gap-2"><CheckCircle size={12} className="text-cyan-400" /> Better infrastructure visibility</li>
                    </ul>
                  </motion.div>
                )}
              </div>

            </div>
          </motion.div>

          {/* Section Bottom Layout */}
          <div className="landing-container w-full mt-10 pt-6 border-t border-white/5 flex flex-col items-center gap-4 text-center z-10 relative">
            <a 
              href="#architecture"
              onClick={(e) => handleScrollTo(e, 'architecture')}
              className="px-6 py-2.5 border border-white/10 hover:border-cyan-500/30 text-gray-300 hover:text-white rounded-lg text-xs font-bold tracking-widest uppercase transition-all duration-300 bg-[#0b0f19]/30 shadow-[0_0_15px_rgba(6,182,212,0.03)]"
            >
              [ Explore Architecture ]
            </a>
            <span className="text-[10px] text-gray-500 uppercase tracking-wider">
              Built for intelligent and secure power infrastructure operations.
            </span>
          </div>
        </section>

      </main>

      {/* 3. Footer Section */}
      <footer id="footer" className="w-full border-t border-white/5 bg-[#05070c] py-12 mt-10">
        <div className="landing-container max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-8 text-left font-mono text-xs mb-8">
          <div className="sm:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="text-cyan-400">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="m13 7-3 5h4l-3 5" className="fill-cyan-400 stroke-cyan-400" />
                </svg>
              </div>
              <h4 className="text-xs font-bold text-white tracking-widest uppercase">IoT Sentinel</h4>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed max-w-xs uppercase">
              Empowering grid utility companies with real-time SCADA insights, predictive diagnostic alerts, and secure telemetry management channels.
            </p>
          </div>
          <div>
            <span className="font-bold text-gray-200 block mb-3.5 uppercase tracking-wider text-[10px]">Platform</span>
            <div className="space-y-2 text-[10px] text-gray-500 uppercase tracking-widest">
              <a href="#features" onClick={(e) => handleScrollTo(e, 'features')} className="block hover:text-white transition-colors">Features</a>
              <a href="#architecture" onClick={(e) => handleScrollTo(e, 'architecture')} className="block hover:text-white transition-colors">Architecture</a>
              <a href="#monitoring" onClick={(e) => handleScrollTo(e, 'monitoring')} className="block hover:text-white transition-colors">Dashboard</a>
              <a href="#pricing" onClick={(e) => handleScrollTo(e, 'pricing')} className="block hover:text-white transition-colors">Pricing</a>
            </div>
          </div>
          <div>
            <span className="font-bold text-gray-200 block mb-3.5 uppercase tracking-wider text-[10px]">Resources</span>
            <div className="space-y-2 text-[10px] text-gray-500 uppercase tracking-widest">
              <span className="block hover:text-white transition-colors cursor-pointer">Documentation</span>
              <span className="block hover:text-white transition-colors cursor-pointer">API Reference</span>
              <span className="block hover:text-white transition-colors cursor-pointer">Guides</span>
              <span className="block hover:text-white transition-colors cursor-pointer">Blog</span>
            </div>
          </div>
          <div>
            <span className="font-bold text-gray-200 block mb-3.5 uppercase tracking-wider text-[10px]">Support</span>
            <div className="space-y-2 text-[10px] text-gray-500 uppercase tracking-widest">
              <span className="block hover:text-white transition-colors cursor-pointer">Help Center</span>
              <span className="block hover:text-white transition-colors cursor-pointer">Contact Us</span>
              <span className="block hover:text-white transition-colors cursor-pointer">System Status</span>
              <span className="block hover:text-white transition-colors cursor-pointer">Report Issue</span>
            </div>
          </div>
        </div>

        <div className="landing-container max-w-7xl mx-auto px-6 md:px-12 border-t border-white/5 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 font-mono text-[10px] text-gray-500 tracking-wider">
          <div className="text-left space-y-1">
            <span className="block">IoT Sentinel SCADA Central Node.</span>
            <span className="block text-gray-600 font-sans text-xs">© 2025 IoT Sentinel. All rights reserved.</span>
          </div>
          <div className="flex gap-6 uppercase">
            <span className="text-green-500 flex items-center gap-1.5 font-bold">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              All Systems Operational
            </span>
            <span>Uptime: 99.98%</span>
            <span className="text-cyan-400 hover:underline cursor-pointer">Status Page →</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
