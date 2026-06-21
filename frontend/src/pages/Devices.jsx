import React, { useState, useEffect, useContext } from 'react';
import { SocketContext } from '../context/SocketContext';
import { API_URL } from '../config';
import { Cpu, Server, HardDrive, Play, Square, RefreshCw, Link as LinkIcon, Unlink } from 'lucide-react';
import SEO from '../components/SEO';

const Devices = () => {
  const socket = useContext(SocketContext);
  const [devices, setDevices] = useState([]);
  const [transformers, setTransformers] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [selectedTransformerId, setSelectedTransformerId] = useState('');
  const [loading, setLoading] = useState(true);

  // Fetch initial state
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { 'Authorization': `Bearer ${token}` };
        
        const [devRes, transRes] = await Promise.all([
          fetch(`${API_URL}/api/v1/devices`, { headers }),
          fetch(`${API_URL}/api/v1/transformers`, { headers })
        ]);

        if (devRes.ok) setDevices(await devRes.json());
        if (transRes.ok) setTransformers(await transRes.json());
      } catch (err) {
        console.error('Failed to fetch provisioning data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Real-time WebSocket updates
  useEffect(() => {
    if (!socket) return;
    
    const handleDeviceUpdate = (updatedDevice) => {
      setDevices(prev => {
        const exists = prev.find(d => d.deviceId === updatedDevice.deviceId);
        if (exists) {
          return prev.map(d => d.deviceId === updatedDevice.deviceId ? updatedDevice : d);
        }
        return [updatedDevice, ...prev];
      });
      if (selectedDevice?.deviceId === updatedDevice.deviceId) {
        setSelectedDevice(updatedDevice);
      }
    };

    socket.on('device_update', handleDeviceUpdate);
    return () => socket.off('device_update', handleDeviceUpdate);
  }, [socket, selectedDevice]);

  const sendCommand = async (command) => {
    if (!selectedDevice) return;
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/api/v1/devices/${selectedDevice.deviceId}/command`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ command, transformerId: selectedTransformerId })
      });
    } catch (err) {
      console.error('Failed to send command', err);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] relative overflow-hidden">
      <SEO title="Device Provisioning" description="IoT Hardware Assignment" />
      <div className="flex items-center gap-3 mb-6 flex-shrink-0">
        <div className="p-2.5 bg-brand-purple/20 rounded-xl border border-brand-purple/30">
          <HardDrive size={24} className="text-brand-purple" />
        </div>
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-100 tracking-wide">Device Management</h1>
          <p className="text-sm text-brand-text-muted font-mono uppercase tracking-wider">Provisioning & Control</p>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0">
        {/* LEFT PANEL: Device List */}
        <div className="lg:col-span-3 flex flex-col glass-panel rounded-2xl border border-brand-border/50 overflow-hidden">
          <div className="p-4 border-b border-brand-border/50 bg-brand-bg/50">
            <h2 className="text-sm font-bold tracking-wider uppercase text-brand-text">Discovered Devices</h2>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {loading ? <p className="text-center text-brand-text-muted mt-4">Scanning...</p> : 
              devices.map(dev => (
                <button
                  key={dev.deviceId}
                  onClick={() => setSelectedDevice(dev)}
                  className={`w-full text-left p-3 rounded-xl border transition-all ${selectedDevice?.deviceId === dev.deviceId ? 'bg-brand-purple/20 border-brand-purple' : 'bg-brand-panel/50 border-brand-border/50 hover:bg-brand-panel'}`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-mono font-bold text-gray-200">{dev.deviceId}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded uppercase font-bold ${
                      dev.status === 'UNASSIGNED' ? 'bg-gray-700 text-gray-300' : 
                      dev.status === 'SIMULATION' ? 'bg-brand-yellow/20 text-brand-yellow' :
                      dev.status === 'ACTIVE' ? 'bg-brand-green/20 text-brand-green' : 'bg-brand-red/20 text-brand-red'
                    }`}>{dev.status}</span>
                  </div>
                  <div className="text-[10px] text-brand-text-muted">
                    Transformer: {dev.assignedTransformer !== 'null' ? dev.assignedTransformer : 'None'}
                  </div>
                </button>
              ))
            }
          </div>
        </div>

        {/* CENTER PANEL: Device Details */}
        <div className="lg:col-span-6 flex flex-col glass-panel rounded-2xl border border-brand-border/50 overflow-hidden">
          <div className="p-4 border-b border-brand-border/50 bg-brand-bg/50">
            <h2 className="text-sm font-bold tracking-wider uppercase text-brand-text">Device Details</h2>
          </div>
          <div className="flex-1 p-6 overflow-y-auto">
            {selectedDevice ? (
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-brand-panel flex items-center justify-center border border-brand-border shadow-neon-purple-sm">
                    <Cpu size={32} className="text-brand-purple" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-mono font-bold text-gray-100">{selectedDevice.deviceId}</h3>
                    <p className="text-sm text-brand-text-muted font-mono">v{selectedDevice.firmwareVersion}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-brand-bg/50 p-4 rounded-xl border border-brand-border/50">
                    <div className="text-[10px] text-brand-text-muted uppercase mb-1">Mode</div>
                    <div className="text-lg font-bold text-gray-200">{selectedDevice.mode}</div>
                  </div>
                  <div className="bg-brand-bg/50 p-4 rounded-xl border border-brand-border/50">
                    <div className="text-[10px] text-brand-text-muted uppercase mb-1">Status</div>
                    <div className="text-lg font-bold text-gray-200">{selectedDevice.status}</div>
                  </div>
                  <div className="bg-brand-bg/50 p-4 rounded-xl border border-brand-border/50">
                    <div className="text-[10px] text-brand-text-muted uppercase mb-1">Network</div>
                    <div className="text-sm font-mono text-brand-green">Wi-Fi: {selectedDevice.wifi ? 'OK' : 'FAIL'}<br/>MQTT: {selectedDevice.mqtt ? 'OK' : 'FAIL'}</div>
                  </div>
                  <div className="bg-brand-bg/50 p-4 rounded-xl border border-brand-border/50">
                    <div className="text-[10px] text-brand-text-muted uppercase mb-1">Uptime</div>
                    <div className="text-lg font-bold font-mono text-gray-200">{selectedDevice.uptime}s</div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-brand-text-muted opacity-50">
                <HardDrive size={64} className="mb-4" />
                <p>Select a device from the list</p>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Controls */}
        <div className="lg:col-span-3 flex flex-col glass-panel rounded-2xl border border-brand-border/50 overflow-hidden">
          <div className="p-4 border-b border-brand-border/50 bg-brand-bg/50">
            <h2 className="text-sm font-bold tracking-wider uppercase text-brand-text">Provisioning Controls</h2>
          </div>
          <div className="flex-1 p-4 space-y-6 overflow-y-auto">
            {selectedDevice ? (
              <>
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-brand-text uppercase tracking-wider">Assignment</h3>
                  {selectedDevice.status === 'UNASSIGNED' ? (
                    <>
                      <select 
                        className="w-full bg-brand-bg border border-brand-border rounded-lg p-2 text-sm text-gray-200"
                        value={selectedTransformerId}
                        onChange={(e) => setSelectedTransformerId(e.target.value)}
                      >
                        <option value="">Select Transformer...</option>
                        {transformers.map(t => <option key={t.transformer_id} value={t.transformer_id}>{t.name} ({t.transformer_id})</option>)}
                      </select>
                      <button 
                        onClick={() => sendCommand('ASSIGN_TRANSFORMER')}
                        disabled={!selectedTransformerId}
                        className="w-full py-2 bg-brand-purple hover:bg-brand-purple-light text-white rounded-lg flex items-center justify-center gap-2 font-bold transition-colors disabled:opacity-50"
                      >
                        <LinkIcon size={16} /> Bind Device
                      </button>
                    </>
                  ) : (
                    <button 
                      onClick={() => sendCommand('UNASSIGN')}
                      className="w-full py-2 bg-brand-bg hover:bg-brand-panel border border-brand-border text-brand-text rounded-lg flex items-center justify-center gap-2 font-bold transition-colors"
                    >
                      <Unlink size={16} /> Unassign Device
                    </button>
                  )}
                </div>

                <hr className="border-brand-border/50" />

                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-brand-text uppercase tracking-wider">Operation Mode</h3>
                  {selectedDevice.mode === 'SIMULATION' ? (
                    <button 
                      onClick={() => sendCommand('DISABLE_SIMULATION')}
                      className="w-full py-2 bg-brand-green/20 hover:bg-brand-green/30 border border-brand-green text-brand-green rounded-lg flex items-center justify-center gap-2 font-bold transition-colors"
                    >
                      <Square size={16} /> Disable Simulation
                    </button>
                  ) : (
                    <button 
                      onClick={() => sendCommand('ENABLE_SIMULATION')}
                      className="w-full py-2 bg-brand-yellow/20 hover:bg-brand-yellow/30 border border-brand-yellow text-brand-yellow rounded-lg flex items-center justify-center gap-2 font-bold transition-colors"
                    >
                      <Play size={16} /> Enable Simulation
                    </button>
                  )}
                  <button 
                      onClick={() => sendCommand('FORCE_SIMULATION')}
                      className="w-full py-2 bg-brand-red/20 hover:bg-brand-red/30 border border-brand-red text-brand-red rounded-lg flex items-center justify-center gap-2 font-bold transition-colors"
                  >
                    Force Simulation
                  </button>
                </div>

                <hr className="border-brand-border/50" />

                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-brand-text uppercase tracking-wider">System</h3>
                  <button 
                    onClick={() => sendCommand('REBOOT')}
                    className="w-full py-2 bg-brand-bg hover:bg-brand-panel border border-brand-border text-gray-300 rounded-lg flex items-center justify-center gap-2 font-bold transition-colors"
                  >
                    <RefreshCw size={16} /> Reboot Device
                  </button>
                </div>
              </>
            ) : (
              <p className="text-sm text-brand-text-muted text-center mt-4">No device selected for control.</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Devices;
