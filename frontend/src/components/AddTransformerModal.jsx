import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, AlertCircle, MapPin, Zap, Activity, Shield, 
  Cpu, Thermometer, CheckCircle2, ChevronDown, Save, Loader2 
} from 'lucide-react';
import { API_URL } from '../config';

const RESERVED_NAMES = ['admin', 'system', 'null', 'undefined'];

const AddTransformerModal = ({ isOpen, onClose, onSuccess, existingTransformers }) => {
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    capacity: '',
    voltageRating: '',
    currentThreshold: '',
    temperatureThreshold: '',
    oilMonitoringEnabled: false,
    firmwareVersion: '1.0.0',
    mqttTopic: ''
  });

  const [uuid, setUuid] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [locationStatus, setLocationStatus] = useState('pending'); // pending, detecting, detected, failed
  const [deviceStatus, setDeviceStatus] = useState('checking'); // checking, online, offline
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // Generate UUID and get location on mount
  useEffect(() => {
    if (isOpen) {
      setUuid(`TRF-${Math.random().toString(36).substr(2, 8).toUpperCase()}`);
      detectLocation();
      checkDeviceStatus();
      setSuccess(false);
      setIsSubmitting(false);
      setErrors({});
      setFormData(prev => ({ ...prev, name: '', location: '' }));
    }
  }, [isOpen]);

  const detectLocation = () => {
    setLocationStatus('detecting');
    if (!navigator.geolocation) {
      setLocationStatus('failed');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          // Attempt reverse geocoding via free API
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`);
          const data = await res.json();
          const city = data.address.city || data.address.town || data.address.state || 'Unknown City';
          const country = data.address.country || 'Unknown Country';
          setFormData(prev => ({ ...prev, location: `${city}, ${country}` }));
          setLocationStatus('detected');
        } catch (e) {
          // Fallback if API fails
          setFormData(prev => ({ ...prev, location: `${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)}` }));
          setLocationStatus('detected');
        }
      },
      () => {
        setLocationStatus('failed');
      },
      { timeout: 10000 }
    );
  };

  const checkDeviceStatus = () => {
    setDeviceStatus('checking');
    setTimeout(() => {
      // Simulate an 80% chance of being online
      setDeviceStatus(Math.random() > 0.2 ? 'online' : 'offline');
    }, 1500);
  };

  const validate = () => {
    const newErrors = {};
    const nameRegex = /^[a-zA-Z0-9-_ ]+$/;
    
    if (!formData.name) {
      newErrors.name = 'Transformer name is required.';
    } else if (formData.name.length < 3 || formData.name.length > 30) {
      newErrors.name = 'Name must be between 3 and 30 characters.';
    } else if (!nameRegex.test(formData.name)) {
      newErrors.name = 'Only letters, numbers, hyphens, underscores, and spaces allowed.';
    } else if (RESERVED_NAMES.includes(formData.name.toLowerCase())) {
      newErrors.name = 'This name is reserved and cannot be used.';
    } else if (existingTransformers?.some(t => t.name?.toLowerCase() === formData.name.toLowerCase())) {
      newErrors.name = 'Transformer name already exists.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    setIsSubmitting(true);
    
    // Simulate API call delay
    await new Promise(r => setTimeout(r, 1500));

    try {
      let lat = null;
      let lng = null;

      if (formData.location) {
        try {
          const geoRes = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(formData.location)}&format=json&limit=1`);
          const geoData = await geoRes.json();
          if (geoData && geoData.length > 0) {
            lat = parseFloat(geoData[0].lat);
            lng = parseFloat(geoData[0].lon);
          }
        } catch (err) {
          console.warn('Silent geocoding failed', err);
        }
      }

      const token = localStorage.getItem('token');
      const payload = {
        ...formData,
        transformer_id: uuid,
        location: formData.location || 'Location pending device sync...',
        latitude: lat,
        longitude: lng
      };

      const res = await fetch(`${API_URL}/api/v1/transformers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        let errorMessage = 'Failed to register transformer';
        try {
          const errorData = await res.json();
          errorMessage = errorData.message || errorMessage;
        } catch(e) {
          errorMessage = `Server Error (${res.status})`;
        }
        throw new Error(errorMessage);
      }

      setSuccess(true);
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 2000);
      
    } catch (err) {
      setErrors({ submit: err.message });
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-bg/80 backdrop-blur-xl"
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          className="relative w-full max-w-2xl overflow-hidden glass-panel rounded-3xl border border-brand-purple/30 shadow-[0_0_50px_rgba(124,58,237,0.15)] flex flex-col max-h-[90vh]"
        >
          {success ? (
            <div className="flex flex-col items-center justify-center p-12 text-center h-[60vh]">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', damping: 12 }}
                className="w-24 h-24 mb-6 rounded-full bg-brand-green/20 border border-brand-green/40 flex items-center justify-center"
              >
                <CheckCircle2 size={48} className="text-brand-green" />
              </motion.div>
              <h2 className="text-2xl font-display font-bold text-brand-text mb-2">Transformer Successfully Registered</h2>
              <p className="text-brand-text-muted font-mono text-sm">System ID: {uuid}</p>
              <p className="text-brand-text-muted mt-4 text-xs animate-pulse">Initializing telemetry streams...</p>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-brand-border/40 bg-brand-panel/40">
                <div>
                  <h2 className="text-xl font-display font-bold text-brand-text flex items-center gap-2">
                    <Zap className="text-brand-purple" size={20} />
                    Register New Transformer
                  </h2>
                  <p className="text-xs font-mono text-brand-text-muted mt-1">
                    Connect and monitor a new node in the IoT-Sentinel network.
                  </p>
                </div>
                <button 
                  onClick={onClose}
                  className="p-2 rounded-xl hover:bg-brand-purple/10 text-brand-text-muted hover:text-brand-purple transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Scrollable Form Body */}
              <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
                {/* System ID & Status */}
                <div className="flex flex-col sm:flex-row gap-4 mb-8">
                  <div className="flex-1 glass-card p-4 rounded-2xl border-brand-border/40">
                    <p className="text-[10px] font-mono text-brand-text-muted uppercase tracking-wider mb-1">Internal System ID</p>
                    <p className="font-mono font-bold text-brand-purple tracking-wider">{uuid}</p>
                  </div>
                  <div className="flex-1 glass-card p-4 rounded-2xl border-brand-border/40">
                    <p className="text-[10px] font-mono text-brand-text-muted uppercase tracking-wider mb-1">Device Status</p>
                    <div className="flex items-center gap-2">
                      {deviceStatus === 'checking' && <Loader2 size={16} className="text-brand-orange animate-spin" />}
                      {deviceStatus === 'online' && <span className="w-2 h-2 rounded-full bg-brand-green animate-pulse" />}
                      {deviceStatus === 'offline' && <span className="w-2 h-2 rounded-full bg-brand-red" />}
                      <span className={`font-mono text-sm font-semibold capitalize
                        ${deviceStatus === 'online' ? 'text-brand-green' : deviceStatus === 'offline' ? 'text-brand-red' : 'text-brand-orange'}
                      `}>
                        {deviceStatus}
                      </span>
                    </div>
                  </div>
                </div>

                {deviceStatus === 'offline' && (
                  <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 p-3 rounded-xl bg-brand-orange/10 border border-brand-orange/20 flex items-start gap-3">
                    <AlertCircle size={16} className="text-brand-orange flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-brand-orange">Device currently offline. Transformer will register once connection is restored.</p>
                  </motion.div>
                )}

                {errors.submit && (
                  <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 p-3 rounded-xl bg-brand-red/10 border border-brand-red/20 flex items-start gap-3">
                    <AlertCircle size={16} className="text-brand-red flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-brand-red">{errors.submit}</p>
                  </motion.div>
                )}

                <form id="add-transformer-form" onSubmit={handleSubmit} className="space-y-5">
                  {/* Transformer Name */}
                  <div>
                    <label className="block text-xs font-semibold text-brand-text mb-2">Transformer Name <span className="text-brand-red">*</span></label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="e.g. TX-NorthGrid-03"
                      className={`w-full glass-input px-4 py-3 rounded-xl text-sm font-mono text-brand-text placeholder:text-brand-text-muted/50 focus:outline-none focus:ring-2 transition-all
                        ${errors.name ? 'border-brand-red focus:ring-brand-red/30' : 'border-brand-border/60 focus:border-brand-purple focus:ring-brand-purple/30'}
                      `}
                    />
                    <AnimatePresence>
                      {errors.name && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                          <p className="text-xs text-brand-red mt-2 flex items-center gap-1"><AlertCircle size={12} /> {errors.name}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Auto Location */}
                  <div>
                    <label className="block text-xs font-semibold text-brand-text mb-2 flex items-center justify-between">
                      <span>Location</span>
                      <span className="text-[9px] font-mono text-brand-text-muted uppercase tracking-widest bg-brand-panel px-2 py-0.5 rounded-full border border-brand-border/50">Auto-Detected</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        {locationStatus === 'detecting' ? (
                          <Loader2 size={16} className="text-brand-purple animate-spin" />
                        ) : (
                          <MapPin size={16} className={locationStatus === 'detected' ? 'text-brand-green' : 'text-brand-text-muted'} />
                        )}
                      </div>
                      <input
                        type="text"
                        readOnly
                        value={formData.location}
                        placeholder={locationStatus === 'detecting' ? 'Detecting location...' : 'Location pending device sync...'}
                        className="w-full glass-input bg-brand-bg/50 px-4 py-3 pl-10 rounded-xl text-sm font-mono text-brand-text-muted border-brand-border/40 cursor-not-allowed"
                      />
                    </div>
                  </div>

                  {/* Advanced Configuration Accordion */}
                  <div className="pt-4 mt-4 border-t border-brand-border/30">
                    <button
                      type="button"
                      onClick={() => setShowAdvanced(!showAdvanced)}
                      className="flex items-center justify-between w-full p-3 rounded-xl hover:bg-brand-panel/50 transition-colors group"
                    >
                      <div className="flex items-center gap-2">
                        <Shield size={16} className="text-brand-text-muted group-hover:text-brand-purple transition-colors" />
                        <span className="text-xs font-semibold text-brand-text group-hover:text-brand-purple transition-colors">Advanced Configuration (Optional)</span>
                      </div>
                      <ChevronDown size={16} className={`text-brand-text-muted transition-transform duration-300 ${showAdvanced ? 'rotate-180' : ''}`} />
                    </button>

                    <AnimatePresence>
                      {showAdvanced && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-[10px] font-mono text-brand-text-muted uppercase mb-1">Capacity (kVA)</label>
                              <input type="number" className="w-full glass-input px-3 py-2 rounded-lg text-sm text-brand-text border-brand-border/40" placeholder="e.g. 500" value={formData.capacity} onChange={e => setFormData({...formData, capacity: e.target.value})} />
                            </div>
                            <div>
                              <label className="block text-[10px] font-mono text-brand-text-muted uppercase mb-1">Voltage Rating</label>
                              <input type="text" className="w-full glass-input px-3 py-2 rounded-lg text-sm text-brand-text border-brand-border/40" placeholder="e.g. 11kV/415V" value={formData.voltageRating} onChange={e => setFormData({...formData, voltageRating: e.target.value})} />
                            </div>
                            <div>
                              <label className="block text-[10px] font-mono text-brand-text-muted uppercase mb-1">Current Thresh (A)</label>
                              <input type="number" className="w-full glass-input px-3 py-2 rounded-lg text-sm text-brand-text border-brand-border/40" placeholder="e.g. 800" value={formData.currentThreshold} onChange={e => setFormData({...formData, currentThreshold: e.target.value})} />
                            </div>
                            <div>
                              <label className="block text-[10px] font-mono text-brand-text-muted uppercase mb-1">Temp Thresh (°C)</label>
                              <input type="number" className="w-full glass-input px-3 py-2 rounded-lg text-sm text-brand-text border-brand-border/40" placeholder="e.g. 90" value={formData.temperatureThreshold} onChange={e => setFormData({...formData, temperatureThreshold: e.target.value})} />
                            </div>
                            <div className="sm:col-span-2 p-3 rounded-xl border border-brand-border/40 bg-brand-bg/30 flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Thermometer size={14} className="text-brand-text-muted" />
                                <span className="text-xs text-brand-text">Enable Advanced Oil Monitoring</span>
                              </div>
                              <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" className="sr-only peer" checked={formData.oilMonitoringEnabled} onChange={e => setFormData({...formData, oilMonitoringEnabled: e.target.checked})} />
                                <div className="w-9 h-5 bg-brand-border/50 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-purple"></div>
                              </label>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </form>
              </div>

              {/* Footer */}
              <div className="p-6 border-t border-brand-border/40 bg-brand-bg/50 flex justify-end gap-3">
                <button 
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold text-brand-text-muted hover:text-brand-text hover:bg-brand-panel transition-all"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <motion.button
                  whileHover={{ scale: 1.02, boxShadow: '0 0 20px rgba(124,58,237,0.3)' }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  form="add-transformer-form"
                  disabled={isSubmitting}
                  className={`px-6 py-2.5 rounded-xl text-xs font-bold text-white flex items-center gap-2 transition-all
                    ${isSubmitting ? 'bg-brand-purple/50 cursor-not-allowed' : 'bg-gradient-to-r from-brand-purple to-indigo-600 shadow-[0_0_15px_rgba(124,58,237,0.4)] hover:shadow-[0_0_25px_rgba(124,58,237,0.6)]'}
                  `}
                >
                  {isSubmitting ? (
                    <><Loader2 size={14} className="animate-spin" /> Provisioning...</>
                  ) : (
                    <><Save size={14} /> Register Transformer</>
                  )}
                </motion.button>
              </div>
            </>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AddTransformerModal;
