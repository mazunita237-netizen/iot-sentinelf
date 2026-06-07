import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Settings, Save, Smartphone, Mail, Bell, RotateCcw, Loader2, CheckCircle, XCircle, TestTube } from 'lucide-react';
import { API_URL } from '../config';
import SEO from '../components/SEO';

const initialSettings = {
  smsEnabled: false,
  emailEnabled: false,
  minSeverity: 'danger',
  alertPhone: '',
  alertEmail: '',
  twilioAccountSid: '',
  twilioPhoneNumber: '',
  emailUser: '',
  cooldowns: {
    temperature: 5,
    oilLevel: 5,
    current: 5,
    voltage: 5,
    offline: 5,
  },
};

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
    baseURL: `${API_URL}/api`,
    headers: { Authorization: `Bearer ${token}` },
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/settings');
      setSettings(res.data);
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

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        smsEnabled: settings.smsEnabled,
        emailEnabled: settings.emailEnabled,
        minSeverity: settings.minSeverity,
        alertPhone: settings.alertPhone,
        alertEmail: settings.alertEmail,
        cooldowns: settings.cooldowns,
      };

      await api.put('/settings', payload);
      showToast('Settings saved successfully', 'success');
    } catch (err) {
      showToast('Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleTestSms = async () => {
    setTestingSms(true);
    try {
      await api.post('/settings/test-sms');
      showToast('Test SMS sent successfully', 'success');
    } catch (err) {
      showToast(`Test SMS failed: ${err.response?.data?.message || err.message}`, 'error');
    } finally {
      setTestingSms(false);
    }
  };

  const handleTestEmail = async () => {
    setTestingEmail(true);
    try {
      await api.post('/settings/test-email');
      showToast('Test email sent successfully', 'success');
    } catch (err) {
      showToast(`Test email failed: ${err.response?.data?.message || err.message}`, 'error');
    } finally {
      setTestingEmail(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 size={32} className="text-scada-green animate-spin" />
        <span className="ml-3 text-scada-text-muted font-mono">LOADING SETTINGS...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <SEO
        title="Notification Settings"
        description="Configure Twilio SMS credentials, SMTP Gmail setups, severity thresholds and cooldown periods for substation telemetry notifications."
      />
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-6 py-3 rounded-lg shadow-2xl border font-mono text-sm flex items-center gap-3 animate-slide-in ${
          toast.type === 'success'
            ? 'bg-scada-green/20 border-scada-green text-scada-green'
            : 'bg-scada-red/20 border-scada-red text-scada-red'
        }`}>
          {toast.type === 'success' ? <CheckCircle size={18} /> : <XCircle size={18} />}
          {toast.message}
        </div>
      )}

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-widest text-white flex items-center gap-3">
            <Settings size={28} className="text-scada-green" />
            NOTIFICATION SETTINGS
          </h1>
          <p className="text-scada-text-muted mt-1 font-mono">SMS & EMAIL ALERT CONFIGURATION</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-scada-green/20 border border-scada-green text-scada-green px-6 py-3 rounded-lg font-bold tracking-wider hover:bg-scada-green/30 transition-all flex items-center gap-2 disabled:opacity-50"
        >
          {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
          {saving ? 'SAVING...' : 'SAVE'}
        </button>
      </div>

      {/* Enable/Disable Toggles */}
      <div className="glass-card p-6">
        <h3 className="font-bold tracking-wider text-white mb-4 flex items-center gap-2">
          <Bell size={18} className="text-scada-green" />
          CHANNEL ENABLEMENT
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <label className="flex items-center justify-between p-4 bg-scada-bg rounded-lg border border-scada-border cursor-pointer hover:border-scada-green/50 transition-all">
            <div className="flex items-center gap-3">
              <Smartphone size={20} className="text-scada-yellow" />
              <div>
                <div className="text-white font-bold">SMS Notifications</div>
                <div className="text-xs text-scada-text-muted">Twilio SMS alerts</div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.smsEnabled}
              onChange={(e) => handleChange('smsEnabled', e.target.checked)}
              className="w-5 h-5 rounded accent-scada-green"
            />
          </label>
          <label className="flex items-center justify-between p-4 bg-scada-bg rounded-lg border border-scada-border cursor-pointer hover:border-scada-green/50 transition-all">
            <div className="flex items-center gap-3">
              <Mail size={20} className="text-blue-400" />
              <div>
                <div className="text-white font-bold">Email Notifications</div>
                <div className="text-xs text-scada-text-muted">Gmail SMTP alerts</div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.emailEnabled}
              onChange={(e) => handleChange('emailEnabled', e.target.checked)}
              className="w-5 h-5 rounded accent-scada-green"
            />
          </label>
        </div>
      </div>

      {/* Alert Threshold */}
      <div className="glass-card p-6">
        <h3 className="font-bold tracking-wider text-white mb-4 flex items-center gap-2">
          <Bell size={18} className="text-scada-yellow" />
          MINIMUM SEVERITY THRESHOLD
        </h3>
        <div className="flex gap-4">
          {['warning', 'danger', 'critical'].map((sev) => (
            <button
              key={sev}
              onClick={() => handleChange('minSeverity', sev)}
              className={`px-6 py-3 rounded-lg font-bold tracking-wider uppercase border transition-all ${
                settings.minSeverity === sev
                  ? sev === 'critical' ? 'bg-scada-red/20 border-scada-red text-scada-red'
                    : sev === 'danger' ? 'bg-scada-yellow/20 border-scada-yellow text-scada-yellow'
                    : 'bg-blue-400/20 border-blue-400 text-blue-400'
                  : 'bg-scada-bg border-scada-border text-scada-text-muted hover:border-white/30'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Contacts */}
      <div className="glass-card p-6">
        <h3 className="font-bold tracking-wider text-white mb-4 flex items-center gap-2">
          <Mail size={18} className="text-blue-400" />
          ALERT CONTACTS
        </h3>
        <p className="text-xs text-scada-text-muted font-mono mb-4">Enter any phone number or email to receive alerts. Changes apply immediately after saving.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-scada-text-muted font-mono uppercase tracking-wider">Alert Phone (SMS)</label>
            <input
              type="text"
              value={settings.alertPhone}
              onChange={(e) => handleChange('alertPhone', e.target.value)}
              placeholder="+237653269673"
              className="w-full mt-1 bg-scada-bg border border-scada-border rounded-lg px-4 py-3 text-white font-mono focus:outline-none focus:border-scada-green"
            />
          </div>
          <div>
            <label className="text-xs text-scada-text-muted font-mono uppercase tracking-wider">Alert Email</label>
            <input
              type="email"
              value={settings.alertEmail}
              onChange={(e) => handleChange('alertEmail', e.target.value)}
              placeholder="NItamazu0@gmail.com"
              className="w-full mt-1 bg-scada-bg border border-scada-border rounded-lg px-4 py-3 text-white font-mono focus:outline-none focus:border-scada-green"
            />
          </div>
        </div>
      </div>

      {/* Twilio & Email Credentials — Fixed from .env */}
      <div className="glass-card p-6">
        <h3 className="font-bold tracking-wider text-white mb-4 flex items-center gap-2">
          <Settings size={18} className="text-scada-green" />
          PROVIDER CREDENTIALS
        </h3>
        <p className="text-xs text-scada-text-muted font-mono mb-4">These credentials are set via the server environment variables and cannot be changed from this panel.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h4 className="text-scada-yellow font-bold flex items-center gap-2"><Smartphone size={16} /> TWILIO SMS</h4>
            <div>
              <label className="text-xs text-scada-text-muted font-mono">Account SID</label>
              <input
                type="text"
                value={settings.twilioAccountSid || 'Not configured'}
                readOnly
                className="w-full mt-1 bg-scada-panel/50 border border-scada-border rounded-lg px-4 py-3 text-scada-text-muted font-mono cursor-not-allowed"
              />
            </div>
            <div>
              <label className="text-xs text-scada-text-muted font-mono">Auth Token</label>
              <input
                type="text"
                value={settings.twilioAccountSid ? '••••••••••••••••' : 'Not configured'}
                readOnly
                className="w-full mt-1 bg-scada-panel/50 border border-scada-border rounded-lg px-4 py-3 text-scada-text-muted font-mono cursor-not-allowed"
              />
            </div>
            <div>
              <label className="text-xs text-scada-text-muted font-mono">Phone Number</label>
              <input
                type="text"
                value={settings.twilioPhoneNumber || 'Not configured'}
                readOnly
                className="w-full mt-1 bg-scada-panel/50 border border-scada-border rounded-lg px-4 py-3 text-scada-text-muted font-mono cursor-not-allowed"
              />
            </div>
          </div>
          <div className="space-y-3">
            <h4 className="text-blue-400 font-bold flex items-center gap-2"><Mail size={16} /> GMAIL SMTP</h4>
            <div>
              <label className="text-xs text-scada-text-muted font-mono">Email Address</label>
              <input
                type="text"
                value={settings.emailUser || 'Not configured'}
                readOnly
                className="w-full mt-1 bg-scada-panel/50 border border-scada-border rounded-lg px-4 py-3 text-scada-text-muted font-mono cursor-not-allowed"
              />
            </div>
            <div>
              <label className="text-xs text-scada-text-muted font-mono">App Password</label>
              <input
                type="text"
                value={settings.emailUser ? '••••••••••••••••' : 'Not configured'}
                readOnly
                className="w-full mt-1 bg-scada-panel/50 border border-scada-border rounded-lg px-4 py-3 text-scada-text-muted font-mono cursor-not-allowed"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Cooldowns */}
      <div className="glass-card p-6">
        <h3 className="font-bold tracking-wider text-white mb-4 flex items-center gap-2">
          <RotateCcw size={18} className="text-scada-green" />
          COOLDOWN SETTINGS (minutes)
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { key: 'temperature', label: 'High Temp' },
            { key: 'oilLevel', label: 'Low Oil' },
            { key: 'current', label: 'Overcurrent' },
            { key: 'voltage', label: 'Low Voltage' },
            { key: 'offline', label: 'Offline' },
          ].map((item) => (
            <div key={item.key} className="bg-scada-bg rounded-lg p-4 border border-scada-border">
              <label className="text-xs text-scada-text-muted font-mono block mb-1">{item.label}</label>
              <input
                type="number"
                min="1"
                max="60"
                value={settings.cooldowns?.[item.key] || 5}
                onChange={(e) => handleCooldownChange(item.key, e.target.value)}
                className="w-full bg-scada-panel border border-scada-border rounded px-3 py-2 text-white font-mono text-center focus:outline-none focus:border-scada-green"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Test Notifications */}
      <div className="glass-card p-6">
        <h3 className="font-bold tracking-wider text-white mb-4 flex items-center gap-2">
          <TestTube size={18} className="text-scada-yellow" />
          TEST NOTIFICATIONS
        </h3>
        <div className="flex gap-4">
          <button
            onClick={handleTestSms}
            disabled={testingSms}
            className="px-6 py-3 bg-scada-yellow/20 border border-scada-yellow text-scada-yellow rounded-lg font-bold tracking-wider hover:bg-scada-yellow/30 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {testingSms ? <Loader2 size={18} className="animate-spin" /> : <Smartphone size={18} />}
            {testingSms ? 'SENDING...' : 'TEST SMS'}
          </button>
          <button
            onClick={handleTestEmail}
            disabled={testingEmail}
            className="px-6 py-3 bg-blue-400/20 border border-blue-400 text-blue-400 rounded-lg font-bold tracking-wider hover:bg-blue-400/30 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {testingEmail ? <Loader2 size={18} className="animate-spin" /> : <Mail size={18} />}
            {testingEmail ? 'SENDING...' : 'TEST EMAIL'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationSettings;
