import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Activity, ArrowLeft, KeyRound } from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../config';
import SEO from '../components/SEO';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const res = await axios.post(`${API_URL}/api/v1/auth/forgot-password`, { email });
      setSuccess(res.data.message || 'If an account exists with this email, recovery instructions have been sent.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit recovery request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4 relative overflow-hidden">
      <SEO
        title="Account Recovery"
        description="Recover your operator credentials for access to the IoT-Sentinel SCADA system."
      />
      {/* Background grid */}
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
          {/* Header */}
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
              Access Key Recovery
            </p>
          </div>

          {/* Feedback */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-brand-red/10 border border-brand-red/30 text-brand-red px-4 py-3 rounded-xl mb-6 text-sm font-mono flex items-center gap-2"
            >
              <Mail size={14} />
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

          {/* Disabled Notice */}
          <div className="space-y-6 text-center font-mono">
            <p className="text-xs text-brand-text-muted leading-relaxed border-y border-brand-border/10 py-6">
              Self-service access key recovery is disabled for this SCADA gateway interface.
              <br /><br />
              Please coordinate directly with your system administrator (<span className="text-brand-purple">admin@iot-sentinel.com</span>) to request profile credential overrides.
            </p>
          </div>

          {/* Links */}
          <div className="mt-6 flex justify-between items-center font-mono text-xs">
            <Link to="/login" className="text-brand-text-muted hover:text-white flex items-center gap-1.5 transition-colors">
              <ArrowLeft size={12} /> Return to Login
            </Link>
          </div>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-brand-border/60 text-center">
            <p className="text-[10px] text-brand-text-muted font-mono tracking-[0.15em]">
              CREDENTIAL SECURITY CONTROL ST-12
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ForgotPassword;
