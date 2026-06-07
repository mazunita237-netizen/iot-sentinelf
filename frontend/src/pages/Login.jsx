import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Mail, Activity, Eye, EyeOff } from 'lucide-react';
import SEO from '../components/SEO';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPw, setShowPw] = useState(false);
  const { login, user } = useContext(AuthContext);

  if (user) {
    return <Navigate to="/" />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
    } catch (err) {
      if (!err.response) {
        setError('Cannot connect to server. Is the backend running?');
      } else if (err.response.status === 401) {
        setError('Invalid credentials. Access denied.');
      } else {
        setError('Server error. Please try again later.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4 relative overflow-hidden">
      <SEO
        title="Secure Operator Login"
        description="Access the secure IoT-Sentinel SCADA system. Operator authentication required."
      />
      {/* Cinematic background layers */}
      <div className="absolute inset-0 bg-grid opacity-30" />
      <div className="absolute top-1/3 left-1/3 w-[500px] h-[500px] bg-brand-purple/10 blur-[150px] rounded-full animate-float" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-brand-blue/8 blur-[120px] rounded-full animate-float" style={{ animationDelay: '-3s' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-brand-purple/5 blur-[100px] rounded-full" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Glow behind card */}
        <div className="absolute -inset-4 bg-brand-purple/5 blur-[60px] rounded-3xl" />

        <div className="relative glass-panel p-8">
          {/* Logo */}
          <motion.div
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="flex flex-col items-center mb-8"
          >
            <div className="relative mb-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-purple to-brand-purple-light flex items-center justify-center shadow-neon-purple">
                <Activity size={32} className="text-white" />
              </div>
            </div>
            <h1 className="text-2xl font-bold tracking-wider text-white">
              IoT<span className="text-brand-purple">-Sentinel</span>
            </h1>
            <p className="text-[10px] text-brand-text-muted mt-2 font-mono tracking-[0.2em] uppercase">
              Secure Industrial Access Portal
            </p>
          </motion.div>

          {/* Error */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-brand-red/10 border border-brand-red/30 text-brand-red px-4 py-3 rounded-xl mb-6 text-sm font-mono flex items-center gap-2"
            >
              <Lock size={14} />
              {error}
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-mono font-semibold text-brand-text-muted mb-2 tracking-wider uppercase">
                Operator Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail size={16} className="text-brand-text-muted" />
                </div>
                <input
                  type="email"
                  required
                  className="glass-input w-full pl-11 pr-4 py-3"
                  placeholder="admin@iot-sentinel.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono font-semibold text-brand-text-muted mb-2 tracking-wider uppercase">
                Access Key
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock size={16} className="text-brand-text-muted" />
                </div>
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  className="glass-input w-full pl-11 pr-11 py-3"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-brand-text-muted hover:text-brand-text"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <motion.button
              type="submit"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className="w-full glow-button py-3.5 flex items-center justify-center gap-2 text-sm tracking-wider"
            >
              <Lock size={16} />
              AUTHENTICATE
            </motion.button>
          </form>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-brand-border/60 text-center">
            <p className="text-[10px] text-brand-text-muted font-mono tracking-[0.15em]">
              UNAUTHORIZED ACCESS PROHIBITED
            </p>
            <p className="text-[9px] text-brand-text-muted/50 font-mono mt-1 tracking-[0.15em]">
              CONNECTION: ENCRYPTED TLS 1.3
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
