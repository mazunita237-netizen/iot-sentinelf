import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Server, Bell, Settings, LogOut, Activity } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Sidebar = () => {
  const { logout } = useContext(AuthContext);

  const navItems = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'Transformers', path: '/transformers', icon: <Server size={20} /> },
    { name: 'Alerts', path: '/alerts', icon: <Bell size={20} /> },
    { name: 'Analytics', path: '/analytics', icon: <Activity size={20} /> },
    { name: 'Settings', path: '/settings', icon: <Settings size={20} /> },
  ];

  return (
    <div className="w-64 h-screen bg-scada-panel border-r border-scada-border flex flex-col">
      <div className="p-6 flex items-center gap-3 border-b border-scada-border">
        <div className="w-8 h-8 rounded-full bg-scada-green flex items-center justify-center animate-pulse shadow-neon-green">
          <Activity size={18} className="text-white" />
        </div>
        <h1 className="text-xl font-bold tracking-wider text-white">IoT<span className="text-scada-green">-Sentinel</span></h1>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                isActive
                  ? 'bg-scada-green/20 text-scada-green shadow-[inset_4px_0_0_0_#10b981]'
                  : 'text-scada-text-muted hover:bg-scada-bg hover:text-white'
              }`
            }
          >
            {item.icon}
            <span className="font-medium">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-scada-border">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-lg text-scada-text-muted hover:bg-scada-red/20 hover:text-scada-red transition-all"
        >
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
