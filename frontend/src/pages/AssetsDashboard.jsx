import React, { useState, useEffect, useContext } from 'react';
import { SocketContext } from '../context/SocketContext';
import { API_URL } from '../config';
import { Server, HardDrive, Link as LinkIcon, Plus, QrCode, Search, CheckCircle, AlertTriangle } from 'lucide-react';
import SEO from '../components/SEO';
import Can from '../components/guards/Can';

const AssetsDashboard = () => {
  const socket = useContext(SocketContext);
  const [activeTab, setActiveTab] = useState('transformers'); // transformers, devices, assignments
  
  const [transformers, setTransformers] = useState([]);
  const [devices, setDevices] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [showAddTransformer, setShowAddTransformer] = useState(false);
  const [showQrScanner, setShowQrScanner] = useState(false);
  const [provisionTarget, setProvisionTarget] = useState(null); // Transformer ID to bind to

  // Form State
  const [newAsset, setNewAsset] = useState({ name: '', capacityKVA: '', latitude: '', longitude: '', region: 'Unknown' });
  const [scanResult, setScanResult] = useState('');

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };
      
      const [transRes, devRes, assignRes] = await Promise.all([
        fetch(`${API_URL}/api/v1/assets/transformers`, { headers }),
        fetch(`${API_URL}/api/v1/assets/devices`, { headers }),
        fetch(`${API_URL}/api/v1/assets/assignments`, { headers })
      ]);

      if (transRes.ok) setTransformers(await transRes.json());
      if (devRes.ok) setDevices(await devRes.json());
      if (assignRes.ok) setAssignments(await assignRes.json());
    } catch (err) {
      console.error('Failed to fetch assets', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  useEffect(() => {
    if (!socket) return;
    const handleDeviceUpdate = (updatedDevice) => {
      setDevices(prev => {
        const exists = prev.find(d => d.deviceId === updatedDevice.deviceId);
        if (exists) return prev.map(d => d.deviceId === updatedDevice.deviceId ? updatedDevice : d);
        return [updatedDevice, ...prev];
      });
    };
    socket.on('device_update', handleDeviceUpdate);
    return () => socket.off('device_update', handleDeviceUpdate);
  }, [socket]);

  const handleAddTransformer = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/v1/assets/transformers`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(newAsset)
      });
      if (res.ok) {
        setShowAddTransformer(false);
        fetchData();
        setNewAsset({ name: '', capacityKVA: '', latitude: '', longitude: '', region: 'Unknown' });
      }
    } catch (err) { console.error('Creation failed', err); }
  };

  const handleProvision = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/v1/assets/provision`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ transformerId: provisionTarget, deviceId: scanResult }) // Simplistic simulated QR scanner string == deviceId
      });
      if (res.ok) {
        setShowQrScanner(false);
        setProvisionTarget(null);
        setScanResult('');
        fetchData();
      } else {
        const data = await res.json();
        alert(`Provisioning Failed: ${data.message}`);
      }
    } catch (err) { console.error('Provision error', err); }
  };

  const detectedDevices = devices.filter(d => d.assignmentStatus === 'UNASSIGNED');

  return (
    <div className="flex flex-col h-full min-h-screen">
      <SEO title="Asset Management" description="Digital Twin Asset Provisioning" />
      
      <div className="mb-6 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-display font-bold text-gray-100">Asset Management</h1>
          <p className="text-sm text-brand-text-muted font-mono uppercase">Provisioning & IoT Registry</p>
        </div>
        {activeTab === 'transformers' && (
          <Can permission="transformer:create">
            <button
              onClick={() => setShowAddTransformer(true)}
              className="px-4 py-2 bg-gradient-to-r from-brand-purple to-indigo-600 hover:from-indigo-600 hover:to-brand-purple text-white rounded-lg shadow-neon-purple-sm transition-all flex items-center gap-2 font-medium"
            >
              <Plus size={18} /> Add Transformer
            </button>
          </Can>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-brand-border/50 mb-6">
        <button onClick={() => setActiveTab('transformers')} className={`pb-3 px-2 font-bold uppercase tracking-wider text-sm transition-all border-b-2 ${activeTab === 'transformers' ? 'text-brand-purple border-brand-purple' : 'text-brand-text-muted border-transparent hover:text-gray-300'}`}>Transformers</button>
        <button onClick={() => setActiveTab('devices')} className={`pb-3 px-2 font-bold uppercase tracking-wider text-sm transition-all border-b-2 ${activeTab === 'devices' ? 'text-brand-purple border-brand-purple' : 'text-brand-text-muted border-transparent hover:text-gray-300'}`}>IoT Registry</button>
        <button onClick={() => setActiveTab('assignments')} className={`pb-3 px-2 font-bold uppercase tracking-wider text-sm transition-all border-b-2 ${activeTab === 'assignments' ? 'text-brand-purple border-brand-purple' : 'text-brand-text-muted border-transparent hover:text-gray-300'}`}>Assignments Log</button>
      </div>

      {/* CONTENT: TRANSFORMERS */}
      {activeTab === 'transformers' && (
        <div className="glass-panel rounded-2xl border border-brand-border/50 overflow-hidden flex-1">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-brand-bg/50 text-xs uppercase font-bold tracking-wider text-brand-text-muted border-b border-brand-border/50">
                <th className="p-4">Name / ID</th>
                <th className="p-4">Capacity</th>
                <th className="p-4">Location (GPS)</th>
                <th className="p-4">Device</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {transformers.map(t => (
                <tr key={t.transformer_id} className="border-b border-brand-border/20 hover:bg-brand-panel/30 transition-colors">
                  <td className="p-4">
                    <div className="font-bold text-gray-200">{t.name}</div>
                    <div className="text-[10px] text-brand-text-muted font-mono">{t.transformer_id}</div>
                  </td>
                  <td className="p-4 text-sm font-mono text-gray-300">{t.capacityKVA || '--'} KVA</td>
                  <td className="p-4 text-xs text-brand-text-muted">
                    {t.location && t.location !== 'Unknown' ? t.location : t.region}<br/>
                    {t.latitude && t.longitude ? `${t.latitude}, ${t.longitude}` : 'No GPS'}
                  </td>
                  <td className="p-4 text-xs font-mono text-brand-purple">{t.assignedDeviceId || 'Unassigned'}</td>
                  <td className="p-4">
                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
                      t.status?.toUpperCase() === 'PENDING_IOT' ? 'bg-gray-700 text-gray-300' :
                      ['ACTIVE', 'ONLINE'].includes(t.status?.toUpperCase()) ? 'bg-brand-green/20 text-brand-green' :
                      ['CRITICAL', 'FAULT'].includes(t.status?.toUpperCase()) ? 'bg-brand-red/20 text-brand-red' :
                      'bg-brand-yellow/20 text-brand-yellow'
                    }`}>{t.status}</span>
                  </td>
                  <td className="p-4 text-right">
                    {t.status === 'PENDING_IOT' && (
                      <Can permission="device:create">
                        <button onClick={() => { setProvisionTarget(t.transformer_id); setShowQrScanner(true); }} className="text-[10px] bg-brand-purple/20 text-brand-purple px-3 py-1.5 rounded uppercase font-bold hover:bg-brand-purple/40 transition-colors flex items-center justify-end gap-1 ml-auto">
                          <LinkIcon size={12} /> Provision Device
                        </button>
                      </Can>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* CONTENT: IOT DEVICES */}
      {activeTab === 'devices' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
          {/* Registry Table */}
          <div className="lg:col-span-8 glass-panel rounded-2xl border border-brand-border/50 overflow-hidden flex-1">
            <div className="p-4 border-b border-brand-border/50 bg-brand-bg/50">
              <h2 className="text-sm font-bold tracking-wider uppercase text-brand-text">Device Registry</h2>
            </div>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand-panel/30 text-[10px] uppercase font-bold tracking-wider text-brand-text-muted border-b border-brand-border/50">
                  <th className="p-4">Device ID</th>
                  <th className="p-4">Hardware</th>
                  <th className="p-4">Network</th>
                  <th className="p-4">State</th>
                  <th className="p-4">Assignment</th>
                </tr>
              </thead>
              <tbody>
                {devices.map(d => (
                  <tr key={d.deviceId} className="border-b border-brand-border/20 text-sm">
                    <td className="p-4 font-mono font-bold text-gray-200">{d.deviceId}</td>
                    <td className="p-4 text-xs text-brand-text-muted">{d.hardwareVersion}<br/>v{d.firmwareVersion}</td>
                    <td className="p-4 text-xs">
                      Batt: {d.batteryLevel || '--'}%<br/>Sig: {d.signalStrength || '--'}dBm
                    </td>
                    <td className="p-4">
                      <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
                        d.activationStatus === 'ACTIVE' ? 'bg-brand-green/20 text-brand-green' :
                        d.activationStatus === 'INACTIVE' ? 'bg-gray-700 text-gray-300' :
                        'bg-brand-yellow/20 text-brand-yellow'
                      }`}>{d.activationStatus}</span>
                    </td>
                    <td className="p-4 text-xs font-mono text-brand-purple">{d.assignmentStatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Detected Devices Panel (Auto-Discovery) */}
          <div className="lg:col-span-4 glass-panel rounded-2xl border border-brand-border/50 overflow-hidden flex flex-col">
            <div className="p-4 border-b border-brand-border/50 bg-brand-bg/50 flex items-center justify-between">
              <h2 className="text-sm font-bold tracking-wider uppercase text-brand-text">Detected Devices</h2>
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-purple opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-brand-purple"></span>
              </span>
            </div>
            <div className="p-4 space-y-3 overflow-y-auto flex-1">
              {detectedDevices.length === 0 ? (
                <p className="text-sm text-brand-text-muted text-center mt-4">No unassigned devices discovered in range.</p>
              ) : detectedDevices.map(d => (
                <div key={d.deviceId} className="bg-brand-panel/50 border border-brand-border/50 p-3 rounded-lg flex flex-col gap-2">
                  <div className="flex justify-between items-center">
                    <span className="font-mono font-bold text-sm text-gray-200">{d.deviceId}</span>
                    <span className="text-[10px] font-bold text-brand-green uppercase">Pinged {(Math.floor((Date.now() - new Date(d.lastSeen).getTime())/1000))}s ago</span>
                  </div>
                  <div className="text-xs text-brand-text-muted">
                    Signal: {d.signalStrength}dBm | Pending Assignment
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CONTENT: ASSIGNMENTS LOG */}
      {activeTab === 'assignments' && (
        <div className="glass-panel rounded-2xl border border-brand-border/50 overflow-hidden flex-1 p-6">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-brand-bg/50 text-xs uppercase font-bold tracking-wider text-brand-text-muted border-b border-brand-border/50">
                <th className="p-4">Transformer</th>
                <th className="p-4">Device Bound</th>
                <th className="p-4">Timestamp</th>
                <th className="p-4">Authorizer</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {assignments.map(a => (
                <tr key={a._id} className="border-b border-brand-border/20 text-sm">
                  <td className="p-4 font-mono text-gray-200">{a.transformerId}</td>
                  <td className="p-4 font-mono text-brand-purple font-bold">{a.deviceId}</td>
                  <td className="p-4 text-xs text-brand-text-muted">{new Date(a.assignedAt).toLocaleString()}</td>
                  <td className="p-4 text-xs text-brand-text-muted">{a.assignedBy}</td>
                  <td className="p-4 text-brand-green text-[10px] font-bold uppercase tracking-wider">{a.verificationStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Transformer Modal */}
      {showAddTransformer && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-brand-bg border border-brand-border shadow-2xl rounded-2xl w-full max-w-md overflow-hidden">
            <div className="p-4 border-b border-brand-border/50 bg-brand-panel/50">
              <h2 className="font-display font-bold text-gray-100">Add New Transformer Asset</h2>
            </div>
            <form onSubmit={handleAddTransformer} className="p-6 space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-brand-text-muted mb-1">Asset Name</label>
                <input type="text" required value={newAsset.name} onChange={e => setNewAsset({...newAsset, name: e.target.value})} className="w-full bg-brand-panel border border-brand-border rounded-lg p-2.5 text-sm text-gray-200 focus:border-brand-purple outline-none" placeholder="e.g. Substation Alpha" />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-brand-text-muted mb-1">Capacity (KVA)</label>
                <input type="number" required value={newAsset.capacityKVA} onChange={e => setNewAsset({...newAsset, capacityKVA: e.target.value})} className="w-full bg-brand-panel border border-brand-border rounded-lg p-2.5 text-sm text-gray-200 focus:border-brand-purple outline-none" placeholder="e.g. 500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-brand-text-muted mb-1">Latitude</label>
                  <input type="text" value={newAsset.latitude} onChange={e => setNewAsset({...newAsset, latitude: e.target.value})} className="w-full bg-brand-panel border border-brand-border rounded-lg p-2.5 text-sm text-gray-200" placeholder="e.g. 4.051" />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-brand-text-muted mb-1">Longitude</label>
                  <input type="text" value={newAsset.longitude} onChange={e => setNewAsset({...newAsset, longitude: e.target.value})} className="w-full bg-brand-panel border border-brand-border rounded-lg p-2.5 text-sm text-gray-200" placeholder="e.g. 9.708" />
                </div>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-brand-text-muted mb-1">Region</label>
                <select value={newAsset.region} onChange={e => setNewAsset({...newAsset, region: e.target.value})} className="w-full bg-brand-panel border border-brand-border rounded-lg p-2.5 text-sm text-gray-200 focus:border-brand-purple outline-none">
                  <option value="Littoral">Littoral</option>
                  <option value="Centre">Centre</option>
                  <option value="South">South</option>
                  <option value="West">West</option>
                  <option value="North">North</option>
                  <option value="Unknown">Unknown</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setShowAddTransformer(false)} className="px-4 py-2 rounded-lg font-bold text-sm text-brand-text-muted hover:text-gray-300 transition-colors">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-brand-purple hover:bg-brand-purple-light text-white rounded-lg font-bold text-sm transition-colors">Create Asset</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Scanner / Provisioning Modal */}
      {showQrScanner && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-brand-bg border border-brand-border shadow-2xl rounded-2xl w-full max-w-sm overflow-hidden flex flex-col items-center p-8">
            <QrCode size={48} className="text-brand-purple mb-4" />
            <h2 className="font-display font-bold text-xl text-gray-100 mb-2">Bind IoT Device</h2>
            <p className="text-xs text-brand-text-muted text-center mb-6">Scan the QR code on the physical ESP32 enclosure or enter the Device ID manually to bind to <strong className="text-brand-purple">{provisionTarget}</strong>.</p>
            
            <input 
              type="text" 
              value={scanResult} 
              onChange={e => setScanResult(e.target.value)} 
              className="w-full bg-brand-panel border border-brand-border rounded-lg p-3 text-center font-mono font-bold text-gray-200 tracking-widest focus:border-brand-purple focus:ring-1 focus:ring-brand-purple outline-none mb-6" 
              placeholder="e.g. DEV-8F2A" 
              autoFocus
            />

            <div className="flex w-full gap-3">
              <button onClick={() => { setShowQrScanner(false); setScanResult(''); }} className="flex-1 py-2.5 rounded-lg font-bold text-sm bg-brand-panel border border-brand-border text-brand-text-muted hover:text-gray-300 transition-colors">Cancel</button>
              <button onClick={handleProvision} disabled={!scanResult} className="flex-1 py-2.5 bg-brand-purple hover:bg-brand-purple-light disabled:opacity-50 text-white rounded-lg font-bold text-sm transition-colors flex items-center justify-center gap-2">
                <LinkIcon size={16} /> Bind
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssetsDashboard;
