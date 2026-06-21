import { useState, useRef, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Bell, Mail, Settings,
  User, ChevronDown, CheckCircle, Clock, FileText, AlertTriangle, X, Shield, LogOut
} from 'lucide-react';
import ThemeSelector from './ThemeSelector';
import { AuthContext } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

const DropdownMenu = ({ isOpen, onClose, title, children, rightPos = '0' }) => {
  const ref = useRef();
  
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    if (isOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 15, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 15, scale: 0.95 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          style={{ right: rightPos }}
          className="absolute top-12 w-80 glass-panel shadow-2xl rounded-xl overflow-hidden border border-brand-border/10 z-50"
        >
          <div className="bg-brand-bg/80 border-b border-brand-border/10 px-4 py-3 flex items-center justify-between">
            <h3 className="font-display font-bold text-sm tracking-wider uppercase text-brand-text">{title}</h3>
            <button onClick={onClose} className="text-brand-text-muted hover:text-brand-purple transition-colors">
              <X size={14} />
            </button>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {children}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const TopBar = ({ systemStatus, alerts }) => {
  const { user, logout } = useContext(AuthContext) || { user: { name: 'Admin User', role: 'System Admin' } };
  const navigate = useNavigate();
  
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null); // 'bell' | 'mail' | 'settings' | 'profile'

  const toggleDropdown = (name) => {
    setActiveDropdown(prev => prev === name ? null : name);
  };

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="relative z-40 flex items-center justify-between h-16 px-4 md:px-6 border-b border-brand-border/10 bg-brand-panel/50 backdrop-blur-xl transition-all"
    >
      {/* Left: System indicators */}
      <div className="flex items-center gap-4 md:gap-6">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${systemStatus?.mqttConnected ? 'bg-brand-green shadow-neon-green' : 'bg-brand-red shadow-neon-red animate-pulse'}`} />
          <span className="hidden sm:inline text-xs font-mono font-semibold text-brand-text-muted">
            MQTT <span className={systemStatus?.mqttConnected ? 'text-brand-green' : 'text-brand-red'}>{systemStatus?.mqttConnected ? 'ONLINE' : 'OFFLINE'}</span>
          </span>
        </div>
        <div className="hidden lg:flex items-center gap-2">
          <Server size={14} className="text-brand-text-muted" />
          <span className="text-xs font-mono text-brand-text-muted">
            UNITS <span className="text-brand-text font-semibold">{systemStatus?.activeTransformers || 0}</span>
          </span>
        </div>
        <div className="hidden xl:flex items-center gap-2">
          <Bell size={14} className="text-brand-text-muted" />
          <span className="text-xs font-mono text-brand-text-muted">
            ALERTS <span className={alerts?.length > 0 ? 'text-brand-red font-semibold' : 'text-brand-green'}>{alerts?.length || 0}</span>
          </span>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Search */}
        <div className="relative z-50">
          <div className={`flex items-center gap-2 glass-input py-2 px-3 transition-all duration-300 ${searchOpen ? 'w-full absolute right-0 top-1/2 -translate-y-1/2 md:w-64 md:relative md:translate-y-0' : 'w-9 md:w-40 cursor-pointer justify-center md:justify-start overflow-hidden'}`}
            onClick={() => !searchOpen && setSearchOpen(true)}
          >
            <Search size={16} className="text-brand-text-muted flex-shrink-0" />
            <input
              type="text"
              placeholder="Search units..."
              className={`bg-transparent border-none outline-none text-xs text-brand-text w-full placeholder:text-brand-text-muted/50 ${!searchOpen && 'hidden md:block'}`}
              onFocus={() => setSearchOpen(true)}
              onBlur={() => setTimeout(() => setSearchOpen(false), 200)}
            />
          </div>
        </div>

        {/* Action Icons */}
        <div className="flex items-center gap-1 md:gap-2 relative">
          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => toggleDropdown('bell')}
              className="relative w-9 h-9 flex items-center justify-center rounded-lg transition-all duration-300 transform hover:scale-105 bg-gradient-to-r from-brand-purple to-[#8a4dff] hover:from-[#8a4dff] hover:to-brand-purple text-white shadow-neon-purple border-none"
            >
              <Bell size={16} />
              {alerts?.length > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-red rounded-full animate-pulse shadow-neon-red" />}
            </button>
            <DropdownMenu isOpen={activeDropdown === 'bell'} onClose={() => setActiveDropdown(null)} title="Notifications" rightPos="-80px">
              <div className="p-2 space-y-1">
                {alerts?.length > 0 ? alerts.slice(0,5).map((alert, i) => (
                  <div key={i} className="flex gap-3 p-3 rounded-lg hover:bg-brand-bg/50 transition-colors cursor-pointer border border-transparent hover:border-brand-border/50">
                    <AlertTriangle size={16} className="text-brand-red flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-brand-text mb-1">{alert.type || 'System Alert'}</p>
                      <p className="text-[10px] text-brand-text-muted font-sans leading-relaxed">{alert.message || 'Critical fault detected on transformer'}</p>
                      <p className="text-[9px] font-mono text-brand-purple mt-2 flex items-center gap-1"><Clock size={10}/> Just now</p>
                    </div>
                  </div>
                )) : (
                  <div className="py-8 text-center text-brand-text-muted flex flex-col items-center gap-2">
                    <CheckCircle size={24} className="text-brand-green/50" />
                    <span className="text-xs font-mono uppercase">System Healthy</span>
                  </div>
                )}
              </div>
            </DropdownMenu>
          </div>

          {/* Messages Dropdown */}
          <div className="relative">
            <button
              onClick={() => toggleDropdown('mail')}
              className="hidden sm:flex relative w-9 h-9 items-center justify-center rounded-lg transition-all duration-300 transform hover:scale-105 bg-gradient-to-r from-brand-purple to-[#8a4dff] hover:from-[#8a4dff] hover:to-brand-purple text-white shadow-neon-purple border-none"
            >
              <Mail size={16} />
            </button>
            <DropdownMenu isOpen={activeDropdown === 'mail'} onClose={() => setActiveDropdown(null)} title="System Logs" rightPos="-40px">
              <div className="p-2 space-y-1">
                <div className="flex gap-3 p-3 rounded-lg hover:bg-brand-bg/50 transition-colors cursor-pointer">
                  <FileText size={16} className="text-brand-blue flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-brand-text mb-1">Maintenance Reminder</p>
                    <p className="text-[10px] text-brand-text-muted font-sans">Scheduled oil inspection for TR-01 in 48 hours.</p>
                  </div>
                </div>
              </div>
            </DropdownMenu>
          </div>

          {/* Settings Dropdown */}
          <div className="relative">
            <button
              onClick={() => toggleDropdown('settings')}
              className="hidden sm:flex relative w-9 h-9 items-center justify-center rounded-lg transition-all duration-300 transform hover:scale-105 bg-gradient-to-r from-brand-purple to-[#8a4dff] hover:from-[#8a4dff] hover:to-brand-purple text-white shadow-neon-purple border-none"
            >
              <Settings size={16} className={activeDropdown === 'settings' ? 'animate-spin-slow' : ''} />
            </button>
            <DropdownMenu isOpen={activeDropdown === 'settings'} onClose={() => setActiveDropdown(null)} title="System Preferences">
              <div className="p-2 grid grid-cols-2 gap-2">
                {[
                  { name: 'General', path: '/settings' },
                  { name: 'Security', path: '/settings' },
                  { name: 'MQTT', path: '/mqtt-status' },
                  { name: 'API Keys', path: '/settings' },
                  { name: 'Users', path: '/settings' },
                  { name: 'Logs', path: '/alerts' }
                ].map(setting => (
                  <Link 
                    key={setting.name} 
                    to={setting.path}
                    onClick={() => setActiveDropdown(null)}
                    className="flex items-center gap-2 p-3 text-xs font-mono text-brand-text-muted hover:text-brand-text bg-brand-bg/30 hover:bg-brand-purple/10 border border-transparent hover:border-brand-purple/30 rounded-lg transition-all"
                  >
                    <Shield size={12} /> {setting.name}
                  </Link>
                ))}
              </div>
            </DropdownMenu>
          </div>
        </div>

        <div className="hidden md:block">
          <ThemeSelector />
        </div>

        {/* Avatar Profile */}
        <div className="relative ml-1 md:ml-2 pl-2 md:pl-3 border-l border-brand-border/10">
          <button 
            onClick={() => toggleDropdown('profile')}
            className="flex items-center gap-2 outline-none group"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-brand-purple to-[#8a4dff] flex items-center justify-center shadow-neon-purple transition-shadow">
              <User size={16} className="text-white" />
            </div>
            <div className="hidden lg:flex flex-col items-start mr-2">
              <span className="text-xs font-bold text-brand-text leading-tight">{user?.name || 'Admin'}</span>
              <span className="text-[9px] font-mono text-brand-purple uppercase tracking-wider">{user?.role || 'Operator'}</span>
            </div>
            <ChevronDown size={14} className={`text-brand-text-muted transition-transform duration-300 ${activeDropdown === 'profile' ? 'rotate-180 text-brand-purple' : ''}`} />
          </button>
          
          <DropdownMenu isOpen={activeDropdown === 'profile'} onClose={() => setActiveDropdown(null)} title="Account">
            <div className="p-2 space-y-1">
              <button onClick={() => { setActiveDropdown(null); navigate('/settings'); }} className="w-full flex items-center gap-3 p-3 text-sm text-brand-text-muted hover:text-brand-text hover:bg-brand-bg/50 rounded-lg transition-colors">
                <User size={16} /> My Profile
              </button>
              <button onClick={() => { setActiveDropdown(null); navigate('/settings'); }} className="w-full flex items-center gap-3 p-3 text-sm text-brand-text-muted hover:text-brand-text hover:bg-brand-bg/50 rounded-lg transition-colors">
                <Shield size={16} /> Security
              </button>
              <div className="h-px bg-brand-border/50 my-2" />
              <button onClick={() => { setActiveDropdown(null); if(logout) logout(); }} className="w-full flex items-center gap-3 p-3 text-sm text-brand-red hover:bg-brand-red/10 border border-transparent hover:border-brand-red/30 rounded-lg transition-colors">
                <LogOut size={16} /> Secure Logout
              </button>
            </div>
          </DropdownMenu>
        </div>
      </div>
    </motion.header>
  );
};

const Server = ({ size, className }) => (
  <svg width={size} height={size} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
    <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
    <line x1="6" y1="6" x2="6.01" y2="6" />
    <line x1="6" y1="18" x2="6.01" y2="18" />
  </svg>
);

export default TopBar;
