import { useContext } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { AuthContext } from '../context/AuthContext';
import { AppContext } from '../context/AppContext';

const Layout = () => {
  const { user, loading } = useContext(AuthContext);
  const { systemStatus, alerts } = useContext(AppContext) || { systemStatus: {}, alerts: [] };

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-bg flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-purple to-brand-purple-light flex items-center justify-center shadow-neon-purple animate-pulse">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
          </div>
          <span className="text-brand-text-muted font-mono text-xs tracking-widest animate-pulse">INITIALIZING SCADA...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="h-screen w-full bg-transparent flex overflow-hidden">
      {/* Layer 1: Base handled by body bg */}
      
      {/* Cinematic 4-Layer Background */}
      <div className="fixed inset-0 pointer-events-none z-[-1]">
        {/* Layer 3: Ambient radial gradients */}
        <div className="absolute top-0 left-0 w-[800px] h-[800px] bg-brand-purple/10 blur-[160px] rounded-full -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-[800px] h-[800px] bg-cyan-500/10 blur-[160px] rounded-full translate-x-1/3 translate-y-1/3" />
        <div className="absolute top-1/2 left-1/2 w-[1000px] h-[1000px] bg-blue-900/10 blur-[200px] rounded-full -translate-x-1/2 -translate-y-1/2" />
        
        {/* Layer 2: Industrial grid texture */}
        <div className="absolute inset-0 bg-grid opacity-[0.03]" />
        
        {/* Layer 4: Noise overlay */}
        <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.85%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }} />
      </div>

      <Sidebar />
      <div className="flex-1 flex flex-col relative z-10 overflow-hidden">
        <TopBar systemStatus={systemStatus} alerts={alerts} />
        <main className="flex-1 overflow-y-auto p-3 md:p-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="h-full"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
