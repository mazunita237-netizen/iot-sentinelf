import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { Activity, Lock, Mail } from 'lucide-react';
import { motion } from 'framer-motion';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, user } = useContext(AuthContext);

  if (user) {
    return <Navigate to="/" />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
    } catch (err) {
      setError('Invalid credentials. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-scada-bg flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-scada-green/10 blur-[100px] rounded-full"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-scada-yellow/10 blur-[100px] rounded-full"></div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="glass-card w-full max-w-md p-8 relative z-10"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-full bg-scada-green/20 border border-scada-green flex items-center justify-center mb-4 shadow-neon-green">
            <Activity size={32} className="text-scada-green" />
          </div>
          <h1 className="text-2xl font-bold tracking-wider text-white">IoT<span className="text-scada-green">-Sentinel</span></h1>
          <p className="text-scada-text-muted text-sm mt-2">Secure Industrial Access Portal</p>
        </div>

        {error && (
          <div className="bg-scada-red/10 border border-scada-red text-scada-red px-4 py-3 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-scada-text-muted mb-2">Operator Email</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail size={18} className="text-scada-text-muted" />
              </div>
              <input
                type="email"
                required
                className="w-full bg-scada-bg border border-scada-border rounded-lg py-2 pl-10 pr-4 text-white focus:outline-none focus:border-scada-green focus:ring-1 focus:ring-scada-green transition-colors"
                placeholder="admin@iot-sentinel.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-scada-text-muted mb-2">Access Key</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock size={18} className="text-scada-text-muted" />
              </div>
              <input
                type="password"
                required
                className="w-full bg-scada-bg border border-scada-border rounded-lg py-2 pl-10 pr-4 text-white focus:outline-none focus:border-scada-green focus:ring-1 focus:ring-scada-green transition-colors"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-scada-green hover:bg-emerald-400 text-scada-bg font-bold py-3 rounded-lg transition-all shadow-neon-green mt-4 flex justify-center items-center gap-2"
          >
            Authenticate <Lock size={18} />
          </button>
        </form>
        
        <div className="mt-8 text-center text-xs text-scada-text-muted font-mono">
          <p>UNAUTHORIZED ACCESS PROHIBITED</p>
          <p className="mt-1 opacity-50">CONNECTION: ENCRYPTED TLS</p>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
