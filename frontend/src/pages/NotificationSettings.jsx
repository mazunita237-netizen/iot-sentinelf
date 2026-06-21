import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Settings, Save, Smartphone, Mail, Bell, RotateCcw, Loader2, CheckCircle, XCircle, TestTube, AlertTriangle, ShieldAlert, Info, User, Lock, Users, Trash2, Plus } from 'lucide-react';
import { API_URL } from '../config';
import SEO from '../components/SEO';
import { motion, AnimatePresence } from 'framer-motion';

const initialSettings = {
  smsEnabled: false,
  emailEnabled: false,
  minSeverity: 'danger',
  alertPhone: '',
  alertEmail: '',
  twilioAccountSid: '',
  twilioAuthToken: '',
  twilioPhoneNumber: '',
  emailUser: '',
  emailPass: '',
  recipients: [],
  cooldowns: {
    temperature: 5,
    oilLevel: 5,
    current: 5,
    voltage: 5,
    offline: 5,
  },
};

const CustomToggle = ({ checked, onChange }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-6 w-12 items-center rounded-full transition-all duration-300 focus:outline-none ${checked ? 'bg-gradient-to-r from-brand-purple to-[#8a4dff] shadow-neon-purple-sm' : 'bg-brand-border/60'}`}
  >
    <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition-transform duration-300 ${checked ? 'translate-x-7' : 'translate-x-1'}`} />
  </button>
);

const NotificationSettings = () => {
  const { user } = useContext(AuthContext);
  const [settings, setSettings] = useState(initialSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testingSms, setTestingSms] = useState(false);
  const [testingEmail, setTestingEmail] = useState(false);
  const [toast, setToast] = useState(null);

  const token = localStorage.getItem('token');
  const api = axios.create({
    baseURL: `${API_URL}/api/v1`,
    headers: { Authorization: `Bearer ${token}` },
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/settings');
      setSettings({
        ...initialSettings,
        ...res.data,
        recipients: res.data.recipients || []
      });
    } catch (err) {
      showToast('Failed to load settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleChange = (field, value) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleCooldownChange = (field, value) => {
    setSettings(prev => ({
      ...prev,
      cooldowns: { ...prev.cooldowns, [field]: parseInt(value) || 5 },
    }));
  };

  const validateRecipients = (recipients) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^\+[1-9]\d{1,14}$/;

    for (let i = 0; i < recipients.length; i++) {
      const r = recipients[i];
      const val = r.value.trim();
      if (!val) {
        return `Recipient #${i + 1} value cannot be empty`;
      }
      if (r.type === 'email' && !emailRegex.test(val)) {
        return `Invalid email format for "${r.value}" (expected: user@example.com)`;
      }
      if (r.type === 'sms') {
        const cleanedPhone = val.replace(/[\s\-\(\)]/g, '');
        if (!phoneRegex.test(cleanedPhone)) {
          return `Invalid phone number format for "${r.value}" (expected: +1234567890 in E.164 format)`;
        }
      }
    }
    return null;
  };

  const addRecipient = () => {
    setSettings(prev => ({
      ...prev,
      recipients: [...(prev.recipients || []), { type: 'email', value: '', enabled: true }]
    }));
  };

  const removeRecipient = (index) => {
    setSettings(prev => ({
      ...prev,
      recipients: (prev.recipients || []).filter((_, i) => i !== index)
    }));
  };

  const updateRecipient = (index, field, value) => {
    setSettings(prev => {
      const nextRecipients = [...(prev.recipients || [])];
      nextRecipients[index] = { ...nextRecipients[index], [field]: value };
      return { ...prev, recipients: nextRecipients };
    });
  };

  const handleSave = async () => {
    const cleanedRecipients = (settings.recipients || []).map(r => {
      if (r.type === 'sms') {
        return { ...r, value: r.value.trim().replace(/[\s\-\(\)]/g, '') };
      }
      return { ...r, value: r.value.trim() };
    });

    const errorMsg = validateRecipients(cleanedRecipients);
    if (errorMsg) {
      showToast(errorMsg, 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        smsEnabled: settings.smsEnabled,
        emailEnabled: settings.emailEnabled,
        minSeverity: settings.minSeverity,
        alertPhone: settings.alertPhone,
        alertEmail: settings.alertEmail,
        cooldowns: settings.cooldowns,
        twilioAccountSid: settings.twilioAccountSid,
        twilioAuthToken: settings.twilioAuthToken,
        twilioPhoneNumber: settings.twilioPhoneNumber,
        emailUser: settings.emailUser,
        emailPass: settings.emailPass,
        recipients: cleanedRecipients,
      };

      await api.put('/settings', payload);
      setSettings(prev => ({ ...prev, recipients: cleanedRecipients }));
      showToast('Settings saved successfully', 'success');
    } catch (err) {
      showToast('Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleTestSms = async () => {
    const cleanedRecipients = (settings.recipients || []).map(r => {
      if (r.type === 'sms') {
        return { ...r, value: r.value.trim().replace(/[\s\-\(\)]/g, '') };
      }
      return { ...r, value: r.value.trim() };
    });

    setTestingSms(true);
    try {
      await api.post('/settings/test-sms', { ...settings, recipients: cleanedRecipients });
      showToast('Test SMS sent successfully', 'success');
    } catch (err) {
      showToast(`Test SMS failed: ${err.response?.data?.message || err.message}`, 'error');
    } finally {
      setTestingSms(false);
    }
  };

  const handleTestEmail = async () => {
    const cleanedRecipients = (settings.recipients || []).map(r => {
      if (r.type === 'sms') {
        return { ...r, value: r.value.trim().replace(/[\s\-\(\)]/g, '') };
      }
      return { ...r, value: r.value.trim() };
    });

    setTestingEmail(true);
    try {
      await api.post('/settings/test-email', { ...settings, recipients: cleanedRecipients });
      showToast('Test email sent successfully', 'success');
    } catch (err) {
      showToast(`Test email failed: ${err.response?.data?.message || err.message}`, 'error');
    } finally {
      setTestingEmail(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 size={40} className="text-brand-purple animate-spin" />
          <span className="text-brand-text-muted font-medium tracking-widest text-sm uppercase">Loading Settings...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <SEO
        title="Notification Settings | IoT Sentinel"
        description="Configure SMS, Email, and alert thresholds for transformer telemetry."
      />
      
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`fixed top-8 right-8 z-50 px-6 py-4 rounded-xl shadow-2xl backdrop-blur-md border text-sm font-medium flex items-center gap-3 ${
            toast.type === 'success'
              ? 'bg-green-500/10 border-green-500/30 text-green-400'
              : 'bg-red-500/10 border-red-500/30 text-red-400'
          }`}>
            {toast.type === 'success' ? <CheckCircle size={20} /> : <XCircle size={20} />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-black text-brand-text flex items-center gap-4 tracking-tight">
            <div className="p-3 bg-brand-purple/10 rounded-2xl border border-brand-purple/20">
              <Settings size={28} className="text-brand-purple" />
            </div>
            Notification Settings
          </h1>
          <p className="text-brand-text-muted mt-2 text-sm font-medium">
            Configure system-wide alerts, thresholds, and notification delivery channels.
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full md:w-auto bg-gradient-to-r from-brand-purple to-[#8a4dff] hover:from-[#8a4dff] hover:to-brand-purple text-white px-8 py-3.5 rounded-xl font-bold transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-3 shadow-neon-purple disabled:opacity-70 disabled:hover:scale-100 disabled:cursor-not-allowed border-none"
        >
          {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
          {saving ? 'Saving Changes...' : 'Save Settings'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Notification Channels */}
          <div className="bg-brand-panel/40 backdrop-blur-md border border-brand-border/50 rounded-2xl p-6 lg:p-8 shadow-glass transition-all hover:border-brand-purple/30">
            <div className="flex items-center gap-3 mb-6">
              <Bell size={20} className="text-brand-purple" />
              <h3 className="text-lg font-bold text-brand-text">Notification Channels</h3>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className={`p-5 rounded-xl border transition-all duration-300 flex items-start justify-between ${settings.smsEnabled ? 'bg-brand-purple/5 border-brand-purple/40 shadow-neon-purple-sm' : 'bg-brand-bg/50 border-brand-border/60 hover:border-brand-border'}`}>
                <div className="flex gap-4">
                  <div className={`p-2.5 rounded-lg ${settings.smsEnabled ? 'bg-brand-purple/20 text-brand-purple' : 'bg-brand-panel text-brand-text-muted'}`}>
                    <Smartphone size={20} />
                  </div>
                  <div>
                    <h4 className={`font-semibold ${settings.smsEnabled ? 'text-brand-purple' : 'text-brand-text'}`}>SMS Alerts</h4>
                    <p className="text-xs text-brand-text-muted mt-1 leading-relaxed">Instant delivery via Twilio</p>
                  </div>
                </div>
                <CustomToggle checked={settings.smsEnabled} onChange={(v) => handleChange('smsEnabled', v)} />
              </div>

              <div className={`p-5 rounded-xl border transition-all duration-300 flex items-start justify-between ${settings.emailEnabled ? 'bg-brand-blue/5 border-brand-blue/40 shadow-neon-blue-sm' : 'bg-brand-bg/50 border-brand-border/60 hover:border-brand-border'}`}>
                <div className="flex gap-4">
                  <div className={`p-2.5 rounded-lg ${settings.emailEnabled ? 'bg-brand-blue/20 text-brand-blue' : 'bg-brand-panel text-brand-text-muted'}`}>
                    <Mail size={20} />
                  </div>
                  <div>
                    <h4 className={`font-semibold ${settings.emailEnabled ? 'text-brand-blue' : 'text-brand-text'}`}>Email Alerts</h4>
                    <p className="text-xs text-brand-text-muted mt-1 leading-relaxed">Detailed reports via SMTP</p>
                  </div>
                </div>
                <CustomToggle checked={settings.emailEnabled} onChange={(v) => handleChange('emailEnabled', v)} />
              </div>
            </div>
          </div>

          {/* Alert Recipients */}
          <div className="bg-brand-panel/40 backdrop-blur-md border border-brand-border/50 rounded-2xl p-6 lg:p-8 shadow-glass transition-all hover:border-brand-purple/30">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Users size={20} className="text-brand-blue" />
                <h3 className="text-lg font-bold text-brand-text">Alert Recipients</h3>
              </div>
              <button
                type="button"
                onClick={addRecipient}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-purple/10 hover:bg-brand-purple/20 text-brand-purple rounded-xl border border-brand-purple/20 transition-all text-xs font-semibold"
              >
                <Plus size={14} /> Add Recipient
              </button>
            </div>
            <p className="text-sm text-brand-text-muted mb-6">
              Configure multiple target phone numbers and email addresses to receive alert broadcasts.
            </p>
            
            <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
              {(!settings.recipients || settings.recipients.length === 0) ? (
                <div className="text-center py-8 border border-dashed border-brand-border/40 rounded-xl bg-brand-bg/10">
                  <p className="text-xs text-brand-text-muted">No custom alert recipients configured.</p>
                  <p className="text-[10px] text-brand-text-muted/65 mt-1">Alerts will fall back to primary alert contacts above if set.</p>
                </div>
              ) : (
                settings.recipients.map((rec, idx) => (
                  <div key={idx} className="flex flex-col sm:flex-row items-center gap-3 p-3 bg-brand-bg/50 border border-brand-border/60 rounded-xl transition-all hover:border-brand-border">
                    {/* Recipient Type */}
                    <div className="w-full sm:w-32">
                      <select
                        value={rec.type}
                        onChange={(e) => updateRecipient(idx, 'type', e.target.value)}
                        className="w-full px-3 py-2 bg-brand-panel border border-brand-border/50 rounded-lg text-brand-text font-semibold text-xs focus:outline-none focus:border-brand-purple"
                      >
                        <option value="email">Email</option>
                        <option value="sms">SMS (Phone)</option>
                      </select>
                    </div>

                    {/* Recipient Value */}
                    <div className="relative flex-1 w-full">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        {rec.type === 'sms' ? (
                          <Smartphone size={14} className="text-brand-text-muted" />
                        ) : (
                          <Mail size={14} className="text-brand-text-muted" />
                        )}
                      </div>
                      <input
                        type="text"
                        value={rec.value || ''}
                        onChange={(e) => updateRecipient(idx, 'value', e.target.value)}
                        placeholder={rec.type === 'sms' ? '+237670000001' : 'recipient@example.com'}
                        className="w-full pl-9 pr-3 py-2 bg-brand-panel border border-brand-border/50 rounded-lg text-brand-text text-xs focus:outline-none focus:border-brand-purple"
                      />
                    </div>

                    {/* Toggle and Delete Controls */}
                    <div className="flex items-center gap-3 justify-end w-full sm:w-auto">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase font-semibold text-brand-text-muted">Enabled</span>
                        <CustomToggle
                          checked={rec.enabled}
                          onChange={(v) => updateRecipient(idx, 'enabled', v)}
                        />
                      </div>
                      
                      <button
                        type="button"
                        onClick={() => removeRecipient(idx)}
                        className="p-1.5 hover:bg-brand-red/10 text-brand-red hover:text-red-400 rounded-lg border border-transparent hover:border-brand-red/25 transition-all"
                        title="Remove Recipient"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Provider Credentials */}
          <div className="bg-brand-panel/40 backdrop-blur-md border border-brand-border/50 rounded-2xl p-6 lg:p-8 shadow-glass transition-all hover:border-brand-purple/30">
            <div className="flex items-center gap-3 mb-2">
              <Lock size={20} className="text-brand-purple" />
              <h3 className="text-lg font-bold text-brand-text">Provider Credentials</h3>
            </div>
            <p className="text-sm text-brand-text-muted mb-6">
              Optional credentials for Twilio SMS and Gmail SMTP. (Falls back to server environment variables if empty).
            </p>
            
            <div className="space-y-6">
              {/* Twilio Section */}
              <div className="border border-brand-border/30 rounded-xl p-5 bg-brand-bg/20">
                <h4 className="text-sm font-bold text-brand-text mb-4 uppercase tracking-wider text-brand-purple">Twilio Configuration</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-brand-text-muted uppercase tracking-wider">Account SID</label>
                    <input
                      type="text"
                      value={settings.twilioAccountSid || ''}
                      onChange={(e) => handleChange('twilioAccountSid', e.target.value)}
                      placeholder="AC..."
                      className="w-full px-4 py-2.5 bg-brand-bg/85 border border-brand-border/60 rounded-xl text-brand-text font-medium placeholder:text-brand-text-muted/40 focus:outline-none focus:border-brand-purple focus:ring-1 focus:ring-brand-purple/50 transition-all text-xs"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-brand-text-muted uppercase tracking-wider">Auth Token</label>
                    <input
                      type="password"
                      value={settings.twilioAuthToken || ''}
                      onChange={(e) => handleChange('twilioAuthToken', e.target.value)}
                      placeholder={settings.twilioAuthToken ? '••••••••••••••••' : 'Enter Token'}
                      className="w-full px-4 py-2.5 bg-brand-bg/85 border border-brand-border/60 rounded-xl text-brand-text font-medium placeholder:text-brand-text-muted/40 focus:outline-none focus:border-brand-purple focus:ring-1 focus:ring-brand-purple/50 transition-all text-xs"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-brand-text-muted uppercase tracking-wider">Twilio Phone Number</label>
                    <input
                      type="text"
                      value={settings.twilioPhoneNumber || ''}
                      onChange={(e) => handleChange('twilioPhoneNumber', e.target.value)}
                      placeholder="+1..."
                      className="w-full px-4 py-2.5 bg-brand-bg/85 border border-brand-border/60 rounded-xl text-brand-text font-medium placeholder:text-brand-text-muted/40 focus:outline-none focus:border-brand-purple focus:ring-1 focus:ring-brand-purple/50 transition-all text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Email Section */}
              <div className="border border-brand-border/30 rounded-xl p-5 bg-brand-bg/20">
                <h4 className="text-sm font-bold text-brand-text mb-4 uppercase tracking-wider text-brand-blue">Gmail SMTP Configuration</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-brand-text-muted uppercase tracking-wider">Sender Email Username</label>
                    <input
                      type="email"
                      value={settings.emailUser || ''}
                      onChange={(e) => handleChange('emailUser', e.target.value)}
                      placeholder="user@gmail.com"
                      className="w-full px-4 py-2.5 bg-brand-bg/85 border border-brand-border/60 rounded-xl text-brand-text font-medium placeholder:text-brand-text-muted/40 focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue/50 transition-all text-xs"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-brand-text-muted uppercase tracking-wider">App Password</label>
                    <input
                      type="password"
                      value={settings.emailPass || ''}
                      onChange={(e) => handleChange('emailPass', e.target.value)}
                      placeholder={settings.emailPass ? '••••••••••••••••' : 'Enter App Password'}
                      className="w-full px-4 py-2.5 bg-brand-bg/85 border border-brand-border/60 rounded-xl text-brand-text font-medium placeholder:text-brand-text-muted/40 focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue/50 transition-all text-xs"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Alert Cooldowns */}
          <div className="bg-brand-panel/40 backdrop-blur-md border border-brand-border/50 rounded-2xl p-6 lg:p-8 shadow-glass transition-all hover:border-brand-purple/30">
             <div className="flex items-center gap-3 mb-2">
              <RotateCcw size={20} className="text-green-400" />
              <h3 className="text-lg font-bold text-brand-text">Notification Cooldowns</h3>
            </div>
            <p className="text-sm text-brand-text-muted mb-6">Prevent alert fatigue by specifying a minimum delay (in minutes) between identical alerts.</p>
            
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {[
                { key: 'temperature', label: 'High Temp', color: 'group-focus-within:text-red-400' },
                { key: 'oilLevel', label: 'Low Oil', color: 'group-focus-within:text-yellow-400' },
                { key: 'current', label: 'High Current', color: 'group-focus-within:text-orange-400' },
                { key: 'voltage', label: 'Voltage Drop', color: 'group-focus-within:text-blue-400' },
                { key: 'offline', label: 'Offline Node', color: 'group-focus-within:text-gray-400' },
              ].map((item) => (
                <div key={item.key} className="group flex flex-col items-center">
                  <label className={`text-xs font-semibold text-brand-text-muted mb-2 transition-colors ${item.color}`}>{item.label}</label>
                  <div className="relative w-full">
                    <input
                      type="number"
                      min="1"
                      max="120"
                      value={settings.cooldowns?.[item.key] || 5}
                      onChange={(e) => handleCooldownChange(item.key, e.target.value)}
                      className="w-full bg-brand-bg/80 border border-brand-border/60 rounded-xl py-2.5 text-center text-brand-text font-bold focus:outline-none focus:border-brand-purple focus:ring-1 focus:ring-brand-purple/50 transition-all"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-brand-text-muted/50 pointer-events-none">min</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Thresholds */}
          <div className="bg-brand-panel/40 backdrop-blur-md border border-brand-border/50 rounded-2xl p-6 shadow-glass">
            <div className="flex items-center gap-3 mb-6">
              <ShieldAlert size={20} className="text-brand-yellow" />
              <h3 className="text-lg font-bold text-brand-text">Minimum Severity</h3>
            </div>
            
            <div className="space-y-3">
              {[
                { id: 'warning', label: 'Warning & Above', desc: 'Receive all system alerts', icon: Info, color: 'text-brand-blue', bg: 'bg-brand-blue/10', border: 'border-brand-blue/40' },
                { id: 'danger', label: 'Danger & Above', desc: 'Critical and high risk only', icon: AlertTriangle, color: 'text-brand-yellow', bg: 'bg-brand-yellow/10', border: 'border-brand-yellow/40' },
                { id: 'critical', label: 'Critical Only', desc: 'Only catastrophic failures', icon: ShieldAlert, color: 'text-red-400', bg: 'bg-red-400/10', border: 'border-red-400/40' },
              ].map((sev) => (
                <button
                  key={sev.id}
                  onClick={() => handleChange('minSeverity', sev.id)}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border text-left transition-all duration-300 transform hover:scale-[1.02] ${
                    settings.minSeverity === sev.id
                      ? 'bg-gradient-to-r from-brand-purple to-[#8a4dff] text-white shadow-neon-purple border-transparent'
                      : 'bg-brand-bg/30 border-brand-border/50 hover:bg-brand-bg/60'
                  }`}
                >
                  <div className={`p-2 rounded-lg ${settings.minSeverity === sev.id ? 'bg-white/20 text-white' : 'bg-brand-panel text-brand-text-muted'}`}>
                    <sev.icon size={18} />
                  </div>
                  <div>
                    <div className={`font-semibold ${settings.minSeverity === sev.id ? 'text-white' : 'text-brand-text'}`}>{sev.label}</div>
                    <div className={`text-xs mt-0.5 ${settings.minSeverity === sev.id ? 'text-white/80' : 'text-brand-text-muted'}`}>{sev.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Test Notifications */}
          <div className="bg-brand-panel/40 backdrop-blur-md border border-brand-border/50 rounded-2xl p-6 shadow-glass">
            <div className="flex items-center gap-3 mb-2">
              <TestTube size={20} className="text-brand-purple" />
              <h3 className="text-lg font-bold text-brand-text">System Tests</h3>
            </div>
            <p className="text-sm text-brand-text-muted mb-6">Send a test payload to verify your provider credentials and connectivity.</p>
            
            <div className="space-y-3">
              <button
                onClick={handleTestSms}
                disabled={testingSms || !settings.smsEnabled}
                className="w-full py-3.5 bg-gradient-to-r from-brand-purple to-[#8a4dff] hover:from-[#8a4dff] hover:to-brand-purple text-white shadow-neon-purple border-none rounded-xl font-bold transition-all duration-300 transform hover:scale-[1.02] flex justify-center items-center gap-2 disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed"
              >
                {testingSms ? <Loader2 size={16} className="animate-spin" /> : <Smartphone size={16} />}
                {testingSms ? 'Sending SMS...' : 'Test SMS Delivery'}
              </button>
              
              <button
                onClick={handleTestEmail}
                disabled={testingEmail || !settings.emailEnabled}
                className="w-full py-3.5 bg-gradient-to-r from-brand-purple to-[#8a4dff] hover:from-[#8a4dff] hover:to-brand-purple text-white shadow-neon-purple border-none rounded-xl font-bold transition-all duration-300 transform hover:scale-[1.02] flex justify-center items-center gap-2 disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed"
              >
                {testingEmail ? <Loader2 size={16} className="animate-spin" /> : <Mail size={16} />}
                {testingEmail ? 'Sending Email...' : 'Test Email Delivery'}
              </button>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default NotificationSettings;
