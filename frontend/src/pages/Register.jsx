import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Navigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Mail, Activity, Eye, EyeOff, UserPlus } from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../config';
import SEO from '../components/SEO';

const Register = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, user } = useContext(AuthContext);

  if (user) {
    return <Navigate to="/dashboard" />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      // Register request
      await axios.post(`${API_URL}/api/v1/auth/register`, { email, password });
      setSuccess('Account created successfully. Authenticating...');
      
      // Log in immediately
      setTimeout(async () => {
        try {
          await login(email, password);
        } catch (err) {
          setError('Failed to authenticate automatically. Please sign in manually.');
          setLoading(false);
        }
      }, 1000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create account. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4 relative overflow-hidden">
      <SEO
        title="Operator Registration"
        description="Register a new operator profile for access to the IoT-Sentinel SCADA system."
      />
      {/* Cinematic background layers */}
      <div className="absolute inset-0 bg-grid opacity-30" />
      <div className="absolute top-1/3 left-1/3 w-[500px] h-[500px] bg-brand-purple/10 blur-[150px] rounded-full animate-float" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-brand-blue/8 blur-[120px] rounded-full animate-float" style={{ animationDelay: '-3s' }} />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="relative glass-panel p-8">
          {/* Logo */}
          <div className="flex flex-col items-center mb-6">
            <div className="relative mb-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-purple to-brand-purple-light flex items-center justify-center shadow-neon-purple">
                <Activity size={32} className="text-white" />
              </div>
            </div>
            <h1 className="text-2xl font-bold tracking-wider text-white">
              IoT<span className="text-brand-purple">-Sentinel</span>
            </h1>
            <p className="text-[10px] text-brand-text-muted mt-2 font-mono tracking-[0.2em] uppercase">
              Operator Account Provisioning
            </p>
          </div>

          {/* Messages */}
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

          {success && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-brand-green/10 border border-brand-green/30 text-brand-green px-4 py-3 rounded-xl mb-6 text-sm font-mono flex items-center gap-2"
            >
              <Activity size={14} />
              {success}
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono font-semibold text-brand-text-muted mb-1.5 tracking-wider uppercase">
                Operator Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail size={16} className="text-brand-text-muted" />
                </div>
                <input
                  type="email"
                  required
                  disabled={loading}
                  className="glass-input w-full pl-11 pr-4 py-3"
                  placeholder="email@iot-sentinel.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono font-semibold text-brand-text-muted mb-1.5 tracking-wider uppercase">
                Create Access Key
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock size={16} className="text-brand-text-muted" />
                </div>
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  disabled={loading}
                  className="glass-input w-full pl-11 pr-11 py-3"
                  placeholder="password"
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

            <div>
              <label className="block text-xs font-mono font-semibold text-brand-text-muted mb-1.5 tracking-wider uppercase">
                Confirm Access Key
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock size={16} className="text-brand-text-muted" />
                </div>
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  disabled={loading}
                  className="glass-input w-full pl-11 pr-4 py-3"
                  placeholder="confirm password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>

            <motion.button
              type="submit"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              disabled={loading}
              className="w-full glow-button py-3.5 flex items-center justify-center gap-2 text-sm tracking-wider font-bold"
            >
              <UserPlus size={16} />
              PROVISION ACCOUNT
            </motion.button>
          </form>

          {/* Links */}
          <div className="mt-6 text-center">
            <Link to="/login" className="text-xs text-brand-purple hover:underline font-mono">
              Already registered? Return to Login
            </Link>
          </div>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-brand-border/60 text-center">
            <p className="text-[10px] text-brand-text-muted font-mono tracking-[0.15em]">
              PROVISIONING GRANTED VIA VIEWER ROLE
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
