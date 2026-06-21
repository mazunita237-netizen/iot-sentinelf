import { useContext, useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthContext } from '../context/AuthContext';
import {
  LayoutDashboard, Server, Bell, Activity, BrainCircuit,
  Wifi, Settings, LogOut, ChevronLeft, ChevronRight,
  HardDrive, X, ArrowUpRight, Map, Loader2
} from 'lucide-react';
import { SocketContext } from '../context/SocketContext';
import { RBACContext } from '../context/RBACContext';
import DBScalingModal from './dashboard/DBScalingModal';
import axios from 'axios';
import { API_URL } from '../config';

const navItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Transformers', path: '/dashboard/transformers', icon: Server, permission: 'transformer:read' },
  { name: 'Alerts', path: '/dashboard/alerts', icon: Bell },
  { name: 'Analytics', path: '/dashboard/analytics', icon: Activity, permission: 'report:read' },
  { name: 'GIS Map', path: '/dashboard/gis-map', icon: Map, permission: 'transformer:read' },
  { name: 'Asset Management', path: '/dashboard/devices', icon: HardDrive, badge: 'NEW', permission: 'device:read' },
  { name: 'AI Maintenance', path: '/dashboard/ai-maintenance', icon: BrainCircuit, permission: 'transformer:read' },
  { name: 'MQTT Status', path: '/dashboard/mqtt-status', icon: Wifi, roles: ['super_admin', 'admin', 'operator'] },
  { name: 'Settings', path: '/dashboard/settings', icon: Settings, roles: ['super_admin', 'admin'] },
];

const Sidebar = () => {
  const { logout } = useContext(AuthContext);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showScalingModal, setShowScalingModal] = useState(false);
  const [intelligence, setIntelligence] = useState(null);
  const [loadingIntel, setLoadingIntel] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [dbMetrics, setDbMetrics] = useState({ utilizationPercent: 0, status: 'NORMAL' });
  const socket = useContext(SocketContext);
  const { hasPermission, hasRole } = useContext(RBACContext);

  // Listen to DB Metrics globally
  useEffect(() => {
    if (!socket) return;
    socket.on('db_metrics', (data) => {
      setDbMetrics(data);
    });
    return () => socket.off('db_metrics');
  }, [socket]);

  const handleScaleClick = async () => {
    setLoadingIntel(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/api/v1/database/intelligence`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIntelligence(res.data);
      setShowScalingModal(true);
    } catch (err) {
      console.error('Failed to fetch DB intelligence');
    }
    setLoadingIntel(false);
  };

  return (
    <>
      {/* Mobile Hamburger Overlay Toggle */}
      <button 
        onClick={() => setMobileOpen(true)}
        className="md:hidden fixed bottom-4 right-4 z-50 w-12 h-12 bg-brand-purple rounded-full shadow-neon-purple flex items-center justify-center text-white"
      >
        <LayoutDashboard size={20} />
      </button>

      {/* Mobile Backdrop */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className={`relative z-50 h-screen flex-shrink-0 flex flex-col bg-brand-panel/95 backdrop-blur-xl border-r border-brand-border/10 transition-all duration-300 ${
          mobileOpen ? 'absolute inset-y-0 left-0 w-64 shadow-2xl' : 'w-16 md:w-20 lg:w-64'
        } ${collapsed && !mobileOpen ? '!w-16 md:!w-20' : ''}`}
      >
      <div className={`flex items-center gap-3 px-5 h-16 border-b border-brand-border/10 ${(collapsed || !mobileOpen) ? 'lg:justify-start justify-center px-0 lg:px-5' : ''} ${collapsed && !mobileOpen ? '!justify-center !px-0' : ''}`}>
        <div className="relative flex-shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-purple to-brand-purple-light flex items-center justify-center shadow-neon-purple-sm">
            <Activity size={20} className="text-white" />
          </div>
        </div>
        {(!collapsed || mobileOpen) && (
          <div className={`overflow-hidden ${!mobileOpen ? 'hidden lg:block' : 'block'}`}>
            <h1 className="text-base font-bold tracking-wider text-brand-text leading-tight">
              IoT<span className="text-brand-purple">-Sentinel</span>
            </h1>
            <p className="text-[9px] text-brand-text-muted tracking-[0.2em] uppercase font-mono">SCADA v2.0</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto overflow-x-hidden">
        {navItems.filter(item => {
          if (item.permission && !hasPermission(item.permission)) return false;
          if (item.roles && !hasRole(item.roles)) return false;
          return true;
        }).map((item, i) => (
          <NavLink
            key={item.name}
            to={item.path}
            end={item.path === '/dashboard'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative ${(collapsed || !mobileOpen) ? 'lg:justify-start justify-center px-0 lg:px-3' : ''} ${collapsed && !mobileOpen ? '!justify-center !px-0' : ''} ${
                isActive
                  ? 'nav-pill-active'
                  : 'nav-pill'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className={`relative flex-shrink-0 ${isActive ? 'text-brand-purple' : 'text-brand-text-muted group-hover:text-brand-text'}`}>
                  <item.icon size={20} />
                  {item.badge && (
                    <span className="absolute -top-2 -right-2 text-[8px] font-bold bg-brand-purple text-white px-1 rounded leading-tight">
                      {item.badge}
                    </span>
                  )}
                </div>
                {(!collapsed || mobileOpen) && (
                  <>
                    <span className={`text-sm font-medium whitespace-nowrap ${isActive ? 'text-brand-text' : ''} ${!mobileOpen ? 'hidden lg:block' : 'block'}`}>
                      {item.name}
                    </span>
                    {isActive && (
                      <motion.div
                        layoutId="activeNav"
                        className={`absolute left-0 w-1 h-6 bg-brand-purple rounded-r-full shadow-neon-purple-sm ${(!mobileOpen && !collapsed) ? 'hidden lg:block' : ''} ${collapsed && !mobileOpen ? 'hidden' : ''}`}
                      />
                    )}
                  </>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Storage Card */}
      {(!collapsed || mobileOpen) && !dismissed && (
        <div className={`px-3 py-3 ${!mobileOpen ? 'hidden lg:block' : 'block'}`}>
          <div className="bg-brand-panel/30 border border-white/5 backdrop-blur-md shadow-sm rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <HardDrive size={14} className="text-brand-purple" />
              <span className="text-xs font-semibold text-brand-text tracking-wider uppercase">SCADA DB Capacity</span>
            </div>
            <div className="w-full h-1.5 bg-brand-border rounded-full overflow-hidden mb-2 relative">
              <div 
                className={`h-full rounded-full transition-all duration-1000 ${dbMetrics.utilizationPercent >= 85 ? 'bg-gradient-to-r from-brand-orange to-brand-red' : 'bg-brand-green'}`} 
                style={{ width: `${Math.max(5, dbMetrics.utilizationPercent)}%` }}
              />
            </div>
            
            {dbMetrics.utilizationPercent >= 85 ? (
              <>
                <p className="text-[11px] text-brand-orange mb-3 whitespace-nowrap">{dbMetrics.utilizationPercent.toFixed(1)}% utilized — scale recommended</p>
                <div className="flex gap-2">
                  <button onClick={() => setDismissed(true)} className="flex-1 text-[10px] font-mono font-semibold text-brand-text-muted bg-brand-bg border border-brand-border rounded-lg py-1.5 hover:text-brand-text transition-colors">
                    Dismiss
                  </button>
                  <button onClick={handleScaleClick} disabled={loadingIntel} className="flex-1 text-[10px] font-mono font-semibold text-brand-purple bg-brand-purple/10 border border-brand-purple/30 rounded-lg py-1.5 hover:bg-brand-purple/20 transition-all flex items-center justify-center gap-1">
                    {loadingIntel ? <Loader2 size={10} className="animate-spin" /> : <>Scale DB <ArrowUpRight size={10} /></>}
                  </button>
                </div>
              </>
            ) : (
              <p className="text-[11px] text-brand-text-muted mb-1 whitespace-nowrap">{dbMetrics.utilizationPercent.toFixed(1)}% utilized — {dbMetrics.status}</p>
            )}
          </div>
        </div>
      )}

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="hidden lg:flex absolute -right-3 top-20 w-6 h-6 bg-brand-panel border border-brand-border rounded-full items-center justify-center text-brand-text-muted hover:text-brand-text transition-colors z-10"
      >
        {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      {/* Logout */}
      <div className="px-3 py-3 border-t border-brand-border/10 mt-auto">
        <button
          onClick={logout}
          className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-brand-text-muted hover:text-brand-red hover:bg-brand-red/5 transition-all ${(collapsed || !mobileOpen) ? 'lg:justify-start justify-center' : ''} ${collapsed && !mobileOpen ? '!justify-center' : ''}`}
        >
          <LogOut size={20} className="flex-shrink-0" />
          {(!collapsed || mobileOpen) && <span className={`text-sm font-medium whitespace-nowrap ${!mobileOpen ? 'hidden lg:inline' : 'inline'}`}>Logout</span>}
        </button>
      </div>
    </motion.aside>

      {/* Render the modal outside the sidebar constraints */}
      {showScalingModal && (
        <DBScalingModal onClose={() => setShowScalingModal(false)} intelligence={intelligence} />
      )}
    </>
  );
};

export default Sidebar;
