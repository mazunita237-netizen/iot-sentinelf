import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertOctagon, Home, LogIn } from 'lucide-react';
import SEO from '../components/SEO';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4 relative overflow-hidden">
      <SEO
        title="404 — Resource Not Found"
        description="The requested page does not exist or is unavailable."
      />
      {/* Background industrial grid */}
      <div className="absolute inset-0 bg-grid opacity-30" />
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-brand-purple/5 blur-[150px] rounded-full" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-cyan-500/5 blur-[120px] rounded-full" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="relative glass-panel p-8 text-center border border-brand-border/20 shadow-neon-purple-sm">
          {/* Animated Warning Icon */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="flex justify-center mb-6"
          >
            <div className="w-16 h-16 rounded-2xl bg-brand-red/10 border border-brand-red/30 flex items-center justify-center shadow-[0_0_15px_rgba(239,68,68,0.2)]">
              <AlertOctagon size={32} className="text-brand-red" />
            </div>
          </motion.div>

          {/* Heading */}
          <h1 className="text-3xl font-extrabold tracking-wider text-white mb-2 font-mono">
            404
          </h1>
          <h2 className="text-lg font-bold text-brand-text-muted uppercase tracking-[0.15em] font-mono mb-4">
            Resource Not Found
          </h2>

          {/* Message */}
          <p className="text-sm text-brand-text-muted font-mono leading-relaxed mb-8 border-y border-brand-border/10 py-4">
            The page you requested does not exist or is unavailable.
          </p>

          {/* Control Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              to="/"
              id="btn-return-home"
              className="flex-1 px-4 py-3 bg-brand-panel border border-brand-border/30 hover:border-brand-purple/50 rounded-xl font-mono text-xs font-semibold tracking-wider text-brand-text-muted hover:text-brand-text transition-all flex items-center justify-center gap-2"
            >
              <Home size={14} />
              RETURN HOME
            </Link>
            <Link
              to="/login"
              id="btn-sign-in"
              className="flex-1 px-4 py-3 glow-button rounded-xl font-mono text-xs font-semibold tracking-wider text-white transition-all flex items-center justify-center gap-2"
            >
              <LogIn size={14} />
              SIGN IN
            </Link>
          </div>

          {/* Secure Industrial Protocol Footnote */}
          <div className="mt-8 pt-4 border-t border-brand-border/10">
            <p className="text-[9px] text-brand-text-muted/40 font-mono tracking-[0.2em] uppercase">
              SECURE PLATFORM PROTOCOL SHD-404
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default NotFound;
