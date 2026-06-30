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
import AlertPhoneMockup from '../components/landing/AlertPhoneMockup';
import scadaGisMockup from '../assets/scada_gis_mockup.png';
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
      // Offset matches header height (16 = 64px, 20 = 80px)
      const headerHeight = isScrolled ? 64 : 80;
      const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
      const offsetPosition = elementPosition - headerHeight;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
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
              <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m13 7-3 5h4l-3 5" className="fill-cyan-400 stroke-cyan-400" />
              </svg>
            </div>
            <div className="text-left leading-none">
              <h1 className="text-sm sm:text-base md:text-lg lg:text-xl font-extrabold text-white tracking-widest uppercase">IoT Sentinel</h1>
              <span className="text-[10px] sm:text-xs md:text-sm lg:text-base text-gray-500 tracking-[0.25em] uppercase font-bold mt-1 block">SCADA Platform</span>
            </div>
          </div>

          {/* Dynamic Navigation Links with animated layout underline */}
          <nav className="hidden lg:flex items-center gap-8 text-sm lg:text-base xl:text-lg font-bold tracking-widest text-gray-400">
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
                  activeTab === tab.id ? 'text-cyan-400 font-extrabold' : 'hover:text-cyan-400 text-gray-400'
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
                className="px-5 py-2.5 bg-gradient-to-r from-cyan-400 to-blue-500 hover:shadow-[0_0_15px_rgba(6,182,212,0.3)] text-slate-950 rounded-lg text-sm sm:text-base font-bold tracking-widest uppercase transition-all duration-300 flex items-center gap-1.5"
              >
                Launch Platform <ArrowRight size={14} />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  id="nav-btn-login"
                  className="px-4 py-2 border border-white/10 hover:border-cyan-500/30 text-gray-300 hover:text-white rounded-lg text-sm sm:text-base font-bold tracking-widest uppercase transition-all"
                >
                  Login
                </Link>
                <Link
                  to="/login"
                  className="px-5 py-2.5 bg-gradient-to-r from-cyan-400 to-blue-500 hover:shadow-[0_0_15px_rgba(6,182,212,0.3)] text-slate-950 rounded-lg text-sm sm:text-base font-bold tracking-widest uppercase transition-all duration-300 flex items-center gap-1.5"
                >
                  Launch Platform <ArrowRight size={14} />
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
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="absolute top-16 inset-x-0 bg-[#05070c] border-b border-white/5 p-6 flex flex-col gap-5 text-left font-mono z-50">
            <a href="#hero" onClick={(e) => handleScrollTo(e, 'hero')} className="text-cyan-400 text-base sm:text-lg md:text-xl font-bold uppercase tracking-wider">Home</a>
            <a href="#features" onClick={(e) => handleScrollTo(e, 'features')} className="text-gray-300 text-base sm:text-lg md:text-xl font-bold uppercase tracking-wider">Features</a>
            <a href="#architecture" onClick={(e) => handleScrollTo(e, 'architecture')} className="text-gray-300 text-base sm:text-lg md:text-xl font-bold uppercase tracking-wider">Architecture</a>
            <a href="#monitoring" onClick={(e) => handleScrollTo(e, 'monitoring')} className="text-gray-300 text-base sm:text-lg md:text-xl font-bold uppercase tracking-wider">Monitoring</a>
            <a href="#pricing" onClick={(e) => handleScrollTo(e, 'pricing')} className="text-gray-300 text-base sm:text-lg md:text-xl font-bold uppercase tracking-wider">Pricing</a>
            <a href="#about" onClick={(e) => handleScrollTo(e, 'about')} className="text-gray-300 text-base sm:text-lg md:text-xl font-bold uppercase tracking-wider">About</a>
            <div className="border-t border-white/5 pt-4 flex flex-col gap-3">
              {user ? (
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-5 py-3 bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 text-center rounded-lg text-base sm:text-lg font-bold uppercase tracking-wider"
                >
                  Launch Platform
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-5 py-3 border border-white/10 text-gray-300 text-center rounded-lg text-base sm:text-lg font-bold uppercase tracking-wider"
                  >
                    Login
                  </Link>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-5 py-3 bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 text-center rounded-lg text-base sm:text-lg font-bold uppercase tracking-wider"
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
        <section id="hero" className="relative min-h-[92vh] flex flex-col justify-center pt-24 px-6 md:px-12 w-full overflow-hidden bg-[#05070c]">
          
          {/* A. SCADA Base Substation Background Image (full screen behind heading and cockpit) */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <div className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-100 filter brightness-[1.1] contrast-[1.15]" 
                 style={{ backgroundImage: `url('/src/assets/hero_substation_bg.png')` }} />
            {/* Lighter deep navy/black overlay to maximize background image visibility while maintaining readability */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#05070c]/75 via-[#05070c]/55 to-[#05070c]/40" />
          </div>

          {/* C. Soft Vignette around edges (widened center transparency) */}
          <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_center,transparent_45%,#05070c_92%)]" />

          {/* D. Technical Grid Pattern */}
          <div className="absolute inset-0 z-0 scada-grid-lines opacity-[0.18] pointer-events-none" />

          {/* E. Animated Telemetry Lines overlay */}
          <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden opacity-[0.28]">
            <svg className="w-full h-full text-cyan-500/20" xmlns="http://www.w3.org/2000/svg">
              <path d="M-100,200 L400,200 L550,350 L1000,350 L1150,200 L2000,200" fill="none" stroke="currentColor" strokeWidth="1.5" className="energy-line-flow" />
              <path d="M100,750 L600,750 L750,600 L1200,600 L1350,750 L2000,750" fill="none" stroke="currentColor" strokeWidth="1.5" className="energy-line-flow" />
              <path d="M450,-50 L450,400 L600,550 L600,1050" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="6,6" />
              <path d="M1200,-50 L1200,450 L1050,600 L1050,1050" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="6,6" />
            </svg>
          </div>

          {/* F. Floating Data Particles */}
          <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden opacity-[0.25]">
            <div className="absolute w-1 h-1 bg-cyan-400 rounded-full animate-float-slow top-1/4 left-1/3" />
            <div className="absolute w-1.5 h-1.5 bg-cyan-400 rounded-full animate-float-medium top-1/2 left-2/3 shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
            <div className="absolute w-1 h-1 bg-blue-500 rounded-full animate-float-fast top-2/3 left-1/4" />
            <div className="absolute w-2 h-2 bg-cyan-300 rounded-full animate-float-slow top-1/3 left-3/4 shadow-[0_0_10px_rgba(34,211,238,0.8)]" />
            <div className="absolute w-1 h-1 bg-cyan-400 rounded-full animate-float-medium top-3/4 left-1/2" />
          </div>

          {/* G. Cyan SCADA glow effect spotlights */}
          <div className="absolute top-1/3 left-1/4 -translate-x-1/2 w-[350px] h-[350px] bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none z-0" />
          <div className="absolute bottom-1/4 right-1/4 w-[450px] h-[400px] bg-blue-500/5 rounded-full blur-[130px] pointer-events-none z-0" />
          <div className="landing-container w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Hero Left: Title and Copy */}
            <div className="lg:col-span-5 space-y-6 text-left relative z-10">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-500/10 border border-cyan-500/20 rounded-full text-cyan-400 text-sm sm:text-base md:text-lg tracking-widest uppercase font-bold">
                <span className={`w-2.5 h-2.5 rounded-full bg-cyan-400 ${shouldReduceMotion ? '' : 'animate-pulse'}`} />
                Next-Generation SCADA Platform
              </div>
              
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-extrabold tracking-tight text-white leading-tight font-sans">
                Next-Generation <br />
                <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">Transformer Monitoring</span>
              </h2>
              
              <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-gray-300 leading-relaxed font-sans max-w-xl">
                Real-time industrial monitoring, predictive insights, and instant alerts to keep your transformers and critical assets running at peak performance.
              </p>

              <div className="flex flex-wrap gap-4 pt-2">
                {user ? (
                  <Link
                    to="/dashboard"
                    className="px-6 py-3.5 bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 text-base sm:text-lg md:text-xl font-bold tracking-widest uppercase rounded-lg flex items-center gap-2 shadow-lg shadow-cyan-500/10 transition-all hover:brightness-110 hover:shadow-[0_0_20px_rgba(34,211,238,0.3)]"
                  >
                    Launch Dashboard <ArrowRight size={16} />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="px-6 py-3.5 bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 text-base sm:text-lg md:text-xl font-bold tracking-widest uppercase rounded-lg flex items-center gap-2 shadow-lg shadow-cyan-500/10 transition-all hover:brightness-110 hover:shadow-[0_0_20px_rgba(34,211,238,0.3)]"
                    >
                      Launch Dashboard <ArrowRight size={16} />
                    </Link>
                    <a
                      href="#architecture"
                      onClick={(e) => handleScrollTo(e, 'architecture')}
                      className="px-6 py-3.5 bg-[#05070c]/80 border border-white/10 hover:border-cyan-500/30 text-gray-300 hover:text-white transition-all rounded-lg text-base sm:text-lg md:text-xl font-bold tracking-widest uppercase"
                    >
                      Explore Platform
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-[#0b0f19]/40 border border-white/5 rounded-xl p-4 flex items-center gap-4 text-left backdrop-blur-sm">
                <div className="text-cyan-400 flex-shrink-0"><Clock size={26} /></div>
                <div>
                  <div className="text-xl sm:text-2xl md:text-3xl font-extrabold text-gray-100 stats-number">99.98%</div>
                  <div className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-widest font-bold">Uptime</div>
                </div>
              </div>
              <div className="bg-[#0b0f19]/40 border border-white/5 rounded-xl p-4 flex items-center gap-4 text-left backdrop-blur-sm">
                <div className="text-cyan-400 flex-shrink-0"><Zap size={26} /></div>
                <div>
                  <div className="text-xl sm:text-2xl md:text-3xl font-extrabold text-gray-100 stats-number">&lt;1s</div>
                  <div className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-widest font-bold">Alert Response</div>
                </div>
              </div>
              <div className="bg-[#0b0f19]/40 border border-white/5 rounded-xl p-4 flex items-center gap-4 text-left backdrop-blur-sm">
                <div className="text-cyan-400 flex-shrink-0"><Cloud size={26} /></div>
                <div>
                  <div className="text-xl sm:text-2xl md:text-3xl font-extrabold text-gray-100 stats-number">100%</div>
                  <div className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-widest font-bold">Cloud Connected</div>
                </div>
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
                  <h3 className="text-base sm:text-lg md:text-xl font-bold uppercase tracking-widest text-gray-200">Powerful Features</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6">
                  {powerfulFeatures.map((feat, index) => {
                    const IconComp = feat.icon;
                    return (
                      <div key={index} className="space-y-2 text-left">
                        <div className="flex items-center gap-2 text-cyan-400">
                          <IconComp size={18} />
                          <span className="text-base sm:text-lg md:text-xl font-bold text-gray-200 uppercase tracking-wider">{feat.title}</span>
                        </div>
                        <p className="text-sm sm:text-base md:text-lg text-gray-400 leading-relaxed pl-6">{feat.description}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="pt-4 border-t border-white/5 text-left">
                <span className="text-sm sm:text-base md:text-lg text-cyan-400 hover:underline font-bold uppercase tracking-widest flex items-center gap-1">
                  Explore All Features <ChevronRight size={14} />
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
                  <h3 className="text-base sm:text-lg md:text-xl font-bold uppercase tracking-widest text-gray-200">System Architecture</h3>
                </div>
                
                {/* Horizontal flow pipeline */}
                <div className="flex flex-col gap-3 relative z-10 py-2">
                  <span className="text-xs sm:text-sm md:text-base text-gray-500 uppercase tracking-widest text-left mb-1">Data Pipeline Loop</span>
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
                          <div className="w-7 h-7 rounded bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-1">
                            <NodeIcon size={14} />
                          </div>
                          <span className="text-xs sm:text-sm md:text-base font-bold text-gray-200 uppercase tracking-wider block">{node.name}</span>
                          <span className="text-[10px] sm:text-xs md:text-sm text-gray-500 uppercase mt-0.5 block">{node.desc}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* SCADA GIS Mapping Preview */}
                <div className="mt-4 pt-4 border-t border-white/5 text-left">
                  <span className="text-xs sm:text-sm md:text-base text-gray-500 uppercase tracking-widest block mb-2 font-bold">SCADA GIS Feature</span>
                  <div className="relative w-full h-96 sm:h-[420px] md:h-[480px] lg:h-[540px] rounded-lg border border-white/5 overflow-hidden group shadow-[inset_0_0_20px_rgba(0,0,0,0.6)]">
                    {/* GIS Active status badge */}
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/20 text-[9px] font-extrabold uppercase text-cyan-400 tracking-wider flex items-center gap-1 z-10 backdrop-blur-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                      <span>GIS Link Active</span>
                    </div>
                    
                    {/* Coordinate radar scan line */}
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-500/5 to-transparent h-1/2 w-full animate-pulse border-y border-cyan-500/10 pointer-events-none z-10" />

                    {/* Sample GIS Map Image */}
                    <img 
                      src={scadaGisMockup} 
                      alt="SCADA GIS Geospatial Map View" 
                      className="w-full h-full object-cover opacity-75 group-hover:opacity-95 group-hover:scale-105 transition-all duration-500" 
                    />
                    
                    {/* Digital twin coordinates overlay */}
                    <div className="absolute bottom-2 right-2 text-[9px] text-gray-400 font-mono tracking-widest bg-black/60 px-1.5 py-0.5 rounded backdrop-blur-sm z-10">
                      LAT: 37.7749 / LON: -122.4194
                    </div>
                  </div>
                </div>
              </div>

              {/* Technology Stack tags */}
              <div className="pt-4 border-t border-white/5">
                <span className="text-xs sm:text-sm md:text-base text-gray-500 uppercase tracking-widest block text-left mb-2">Technology Stack</span>
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-2 py-0.5 rounded bg-red-500/10 border border-red-500/20 text-red-400 text-xs sm:text-sm font-bold uppercase tracking-wider">ESP32</span>
                  <span className="px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs sm:text-sm font-bold uppercase tracking-wider">MQTT</span>
                  <span className="px-2 py-0.5 rounded bg-green-500/10 border border-green-500/20 text-green-400 text-xs sm:text-sm font-bold uppercase tracking-wider">Node.js</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs sm:text-sm font-bold uppercase tracking-wider">MongoDB</span>
                  <span className="px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs sm:text-sm font-bold uppercase tracking-wider">React</span>
                  <span className="px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs sm:text-sm font-bold uppercase tracking-wider">Tailwind</span>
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
                  <h3 className="text-base sm:text-lg md:text-xl font-bold uppercase tracking-widest text-gray-200">Intelligent Alerts</h3>
                </div>
                
                {/* Vertical Layout: Alerts Feed + iPhone */}
                <div className="flex flex-col gap-6 items-stretch">
                  
                  {/* Alerts Feed */}
                  <div className="w-full space-y-3">
                    <span className="text-xs sm:text-sm md:text-base text-gray-500 uppercase tracking-widest block text-left">SIMULATED ALERT LOG</span>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="bg-red-500/5 border border-red-500/15 rounded-lg p-2.5 text-left flex flex-col justify-between min-h-[85px]">
                        <div className="flex items-center justify-between text-[9px] font-extrabold text-red-400 uppercase tracking-wider">
                          <span>CRITICAL</span>
                          <span>10:23 AM</span>
                        </div>
                        <span className="text-xs font-bold text-gray-200 block mt-1 uppercase leading-none">Overheating</span>
                        <span className="text-[10px] text-gray-500 block mt-1">T-01 • Temp &gt; 95°C</span>
                      </div>

                      <div className="bg-yellow-500/5 border border-yellow-500/15 rounded-lg p-2.5 text-left flex flex-col justify-between min-h-[85px]">
                        <div className="flex items-center justify-between text-[9px] font-extrabold text-yellow-400 uppercase tracking-wider">
                          <span>WARNING</span>
                          <span>10:21 AM</span>
                        </div>
                        <span className="text-xs font-bold text-gray-200 block mt-1 uppercase leading-none">Gas Detected</span>
                        <span className="text-[10px] text-gray-500 block mt-1">T-04 • Gas Build-up</span>
                      </div>

                      <div className="bg-blue-500/5 border border-blue-500/15 rounded-lg p-2.5 text-left flex flex-col justify-between min-h-[85px]">
                        <div className="flex items-center justify-between text-[9px] font-extrabold text-cyan-400 uppercase tracking-wider">
                          <span>INFO</span>
                          <span>10:18 AM</span>
                        </div>
                        <span className="text-xs font-bold text-gray-200 block mt-1 uppercase leading-none">Load Shuffled</span>
                        <span className="text-[10px] text-gray-500 block mt-1">T-02 • Load Shift</span>
                      </div>
                    </div>
                  </div>

                  {/* Phone Mockup Screen */}
                  <div className="w-full flex items-center justify-center overflow-hidden py-2">
                    <AlertPhoneMockup />
                  </div>

                </div>
              </div>

              {/* View all alerts */}
              <div className="pt-4 border-t border-white/5 text-left">
                <span className="text-sm sm:text-base md:text-lg text-cyan-400 hover:underline font-bold uppercase tracking-widest flex items-center gap-1">
                  View All Alerts <ChevronRight size={14} />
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
                  <h3 className="text-base sm:text-lg md:text-xl font-bold uppercase tracking-widest text-gray-200">Dashboard Preview</h3>
                </div>
                <p className="text-sm sm:text-base md:text-lg text-gray-400 text-left font-mono tracking-wider mb-4 leading-relaxed">
                  Inspect the live operations dashboard viewport showing summarized telemetry datasets, asset status registers, and tracking trendline charts.
                </p>
              </div>

              {/* High-Fidelity Miniature Dashboard replica */}
              <div className="w-full bg-[#05070c] border border-white/15 rounded-lg overflow-hidden shadow-lg p-2.5 text-[10px] text-gray-500 font-mono text-left relative">
                
                {/* mini-header */}
                <div className="flex items-center justify-between border-b border-white/5 pb-1.5 mb-2.5">
                  <span className="text-white font-extrabold text-[11px] sm:text-xs md:text-sm tracking-wider">OPERATOR DASHBOARD VIEWPORT</span>
                  <div className="flex gap-1 items-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-green" />
                    <span className="text-[10px] sm:text-xs text-brand-green uppercase font-bold">ONLINE</span>
                  </div>
                </div>

                {/* 4 Summary Cards */}
                <div className="grid grid-cols-4 gap-1.5 mb-2.5">
                  <div className="bg-[#121623] border border-white/5 p-1 rounded">
                    <span className="block text-[9px] sm:text-[10px] md:text-xs text-gray-500 uppercase">TRANSFORMERS</span>
                    <span className="block text-xs sm:text-sm md:text-base font-bold text-white mt-0.5">14</span>
                  </div>
                  <div className="bg-[#121623] border border-white/5 p-1 rounded">
                    <span className="block text-[9px] sm:text-[10px] md:text-xs text-gray-500 uppercase">MONITORING</span>
                    <span className="block text-xs sm:text-sm md:text-base font-bold text-cyan-400 mt-0.5">100%</span>
                  </div>
                  <div className="bg-[#121623] border border-white/5 p-1 rounded">
                    <span className="block text-[9px] sm:text-[10px] md:text-xs text-gray-500 uppercase">ACTIVE ALERTS</span>
                    <span className="block text-xs sm:text-sm md:text-base font-bold text-brand-red mt-0.5">2</span>
                  </div>
                  <div className="bg-[#121623] border border-white/5 p-1 rounded">
                    <span className="block text-[9px] sm:text-[10px] md:text-xs text-gray-500 uppercase">AVAILABILITY</span>
                    <span className="block text-xs sm:text-sm md:text-base font-bold text-brand-green mt-0.5">99.98%</span>
                  </div>
                </div>

                {/* Chart trend */}
                <div className="bg-[#121623] border border-white/5 p-1.5 rounded">
                  <span className="block text-[10px] sm:text-xs md:text-sm text-gray-400 uppercase tracking-widest mb-1">Grid Voltage Stability Index</span>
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
                  <h3 className="text-base sm:text-lg md:text-xl font-bold uppercase tracking-widest text-gray-200">Secure & Reliable</h3>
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

                <div className="space-y-2 text-sm sm:text-base md:text-lg text-gray-200 font-mono tracking-wide">
                  <div className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-cyan-400" />
                    <span>JWT User Sessions</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-cyan-400" />
                    <span>Role-Based Access (RBAC)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-cyan-400" />
                    <span>Encrypted Payload Packets</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-cyan-400" />
                    <span>Secure API Token Guard</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-cyan-400" />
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
                <h3 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white font-display uppercase tracking-wider leading-snug">
                  Ready to Transform <br /> Your Operations?
                </h3>
                <p className="text-sm sm:text-base md:text-lg text-gray-400 font-mono leading-relaxed max-w-xs mx-auto uppercase tracking-wider">
                  Join the future of intelligent monitoring and grid management.
                </p>
                <div className="flex flex-col gap-2.5 max-w-[200px] mx-auto pt-2">
                  <Link
                    to="/login"
                    className="px-5 py-2.5 bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 font-mono text-sm sm:text-base md:text-lg tracking-widest font-bold rounded-lg flex items-center justify-center gap-1.5 shadow-lg shadow-cyan-500/10 transition-all"
                  >
                    Launch Platform <ArrowRight size={14} />
                  </Link>
                  <Link
                    to="/login"
                    className="px-5 py-2.5 border border-white/10 hover:border-cyan-500/30 text-gray-300 hover:text-white font-mono text-sm sm:text-base md:text-lg tracking-widest font-bold rounded-lg transition-all"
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
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-500/10 border border-cyan-500/20 rounded-full text-cyan-400 text-sm sm:text-base md:text-lg tracking-widest uppercase font-bold">
                About IoT Sentinel
              </div>
              <h2 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white uppercase font-display tracking-wide">
                What is IoT Sentinel?
              </h2>
              
              <div className="space-y-4 text-base sm:text-lg md:text-xl text-gray-300 font-mono tracking-wider leading-relaxed">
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
              <div className="grid grid-cols-2 gap-4 pt-6 border-t border-white/5 font-mono text-base sm:text-lg md:text-xl text-gray-200">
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
                  <span className="text-base sm:text-lg md:text-xl font-bold text-gray-200 uppercase tracking-widest">What it does</span>
                  <motion.span 
                    animate={{ rotate: expandedAboutCard === 1 ? 90 : 0 }}
                    className="text-cyan-400"
                  >
                    <ChevronRight size={18} />
                  </motion.span>
                </div>
                {expandedAboutCard === 1 && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    className="mt-3 pt-3 border-t border-white/5 text-sm sm:text-base md:text-lg text-gray-400 font-mono tracking-wider space-y-3 leading-relaxed"
                  >
                    <div>
                      <strong className="text-white block mb-1 text-sm sm:text-base md:text-lg">MONITORS:</strong>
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
                      <strong className="text-white block mb-1 text-sm sm:text-base md:text-lg">GENERATES:</strong>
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
                  <span className="text-base sm:text-lg md:text-xl font-bold text-gray-200 uppercase tracking-widest">How it works</span>
                  <motion.span 
                    animate={{ rotate: expandedAboutCard === 2 ? 90 : 0 }}
                    className="text-cyan-400"
                  >
                    <ChevronRight size={18} />
                  </motion.span>
                </div>
                {expandedAboutCard === 2 && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    className="mt-3 pt-3 border-t border-white/5 text-sm sm:text-base md:text-lg text-gray-400 font-mono tracking-wider space-y-1.5 leading-relaxed"
                  >
                    <div className="flex flex-col items-center gap-1 text-center max-w-[240px] mx-auto py-2">
                      <span className="bg-[#121623] border border-white/5 px-2.5 py-1 rounded text-white font-bold text-xs sm:text-sm">Sensors</span>
                      <span className="text-cyan-400 font-bold text-xs sm:text-sm">↓</span>
                      <span className="bg-[#121623] border border-white/5 px-2.5 py-1 rounded text-white font-bold text-xs sm:text-sm">ESP32 Controller</span>
                      <span className="text-cyan-400 font-bold text-xs sm:text-sm">↓</span>
                      <span className="bg-[#121623] border border-white/5 px-2.5 py-1 rounded text-white font-bold text-xs sm:text-sm">MQTT Communication</span>
                      <span className="text-cyan-400 font-bold text-xs sm:text-sm">↓</span>
                      <span className="bg-[#121623] border border-white/5 px-2.5 py-1 rounded text-white font-bold text-xs sm:text-sm">Backend Processing</span>
                      <span className="text-cyan-400 font-bold text-xs sm:text-sm">↓</span>
                      <span className="bg-[#121623] border border-white/5 px-2.5 py-1 rounded text-white font-bold text-xs sm:text-sm">SCADA Dashboard</span>
                      <span className="text-cyan-400 font-bold text-xs sm:text-sm">↓</span>
                      <span className="bg-[#121623] border border-white/5 px-2.5 py-1 rounded text-white font-bold text-xs sm:text-sm">SMS / Email Alerts</span>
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
                  <span className="text-base sm:text-lg md:text-xl font-bold text-gray-200 uppercase tracking-widest">Why it matters</span>
                  <motion.span 
                    animate={{ rotate: expandedAboutCard === 3 ? 90 : 0 }}
                    className="text-cyan-400"
                  >
                    <ChevronRight size={18} />
                  </motion.span>
                </div>
                {expandedAboutCard === 3 && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    className="mt-3 pt-3 border-t border-white/5 text-sm sm:text-base md:text-lg text-gray-400 font-mono tracking-wider space-y-2 leading-relaxed"
                  >
                    <ul className="list-none pl-0 space-y-2">
                      <li className="flex items-center gap-2"><CheckCircle size={16} className="text-cyan-400" /> Faster fault detection</li>
                      <li className="flex items-center gap-2"><CheckCircle size={16} className="text-cyan-400" /> Reduced downtime</li>
                      <li className="flex items-center gap-2"><CheckCircle size={16} className="text-cyan-400" /> Improved maintenance</li>
                      <li className="flex items-center gap-2"><CheckCircle size={16} className="text-cyan-400" /> Better infrastructure visibility</li>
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
              className="px-6 py-3 border border-white/10 hover:border-cyan-500/30 text-gray-300 hover:text-white rounded-lg text-base sm:text-lg md:text-xl font-bold tracking-widest uppercase transition-all duration-300 bg-[#0b0f19]/30 shadow-[0_0_15px_rgba(6,182,212,0.03)]"
            >
              [ Explore Architecture ]
            </a>
            <span className="text-sm sm:text-base md:text-lg text-gray-400 uppercase tracking-wider">
              Built for intelligent and secure power infrastructure operations.
            </span>
          </div>
        </section>

      </main>

      {/* 3. Footer Section */}
      <footer id="footer" className="w-full border-t border-white/5 bg-[#05070c] py-12 mt-10">
        <div className="landing-container max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-8 text-left font-mono text-sm sm:text-base mb-8">
          <div className="sm:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="text-cyan-400">
                <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="m13 7-3 5h4l-3 5" className="fill-cyan-400 stroke-cyan-400" />
                </svg>
              </div>
              <h4 className="text-sm sm:text-base md:text-lg font-bold text-white tracking-widest uppercase">IoT Sentinel</h4>
            </div>
            <p className="text-sm sm:text-base md:text-lg text-gray-400 leading-relaxed max-w-xs uppercase">
              Empowering grid utility companies with real-time SCADA insights, predictive diagnostic alerts, and secure telemetry management channels.
            </p>
          </div>
          <div>
            <span className="font-bold text-gray-200 block mb-3.5 uppercase tracking-wider text-sm sm:text-base md:text-lg">Platform</span>
            <div className="space-y-2 text-sm sm:text-base md:text-lg text-gray-400 uppercase tracking-widest">
              <a href="#features" onClick={(e) => handleScrollTo(e, 'features')} className="block hover:text-white transition-colors">Features</a>
              <a href="#architecture" onClick={(e) => handleScrollTo(e, 'architecture')} className="block hover:text-white transition-colors">Architecture</a>
              <a href="#monitoring" onClick={(e) => handleScrollTo(e, 'monitoring')} className="block hover:text-white transition-colors">Dashboard</a>
              <a href="#pricing" onClick={(e) => handleScrollTo(e, 'pricing')} className="block hover:text-white transition-colors">Pricing</a>
            </div>
          </div>
          <div>
            <span className="font-bold text-gray-200 block mb-3.5 uppercase tracking-wider text-sm sm:text-base md:text-lg">Resources</span>
            <div className="space-y-2 text-sm sm:text-base md:text-lg text-gray-400 uppercase tracking-widest">
              <span className="block hover:text-white transition-colors cursor-pointer">Documentation</span>
              <span className="block hover:text-white transition-colors cursor-pointer">API Reference</span>
              <span className="block hover:text-white transition-colors cursor-pointer">Guides</span>
              <span className="block hover:text-white transition-colors cursor-pointer">Blog</span>
            </div>
          </div>
          <div>
            <span className="font-bold text-gray-200 block mb-3.5 uppercase tracking-wider text-sm sm:text-base md:text-lg">Support</span>
            <div className="space-y-2 text-sm sm:text-base md:text-lg text-gray-400 uppercase tracking-widest">
              <span className="block hover:text-white transition-colors cursor-pointer">Help Center</span>
              <span className="block hover:text-white transition-colors cursor-pointer">Contact Us</span>
              <span className="block hover:text-white transition-colors cursor-pointer">System Status</span>
              <span className="block hover:text-white transition-colors cursor-pointer">Report Issue</span>
            </div>
          </div>
        </div>

        <div className="landing-container max-w-7xl mx-auto px-6 md:px-12 border-t border-white/5 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 font-mono text-sm sm:text-base md:text-lg text-gray-400 tracking-wider">
          <div className="text-left space-y-1">
            <span className="block">IoT Sentinel SCADA Central Node.</span>
            <span className="block text-gray-600 font-sans text-sm sm:text-base md:text-lg">© 2025 IoT Sentinel. All rights reserved.</span>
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
