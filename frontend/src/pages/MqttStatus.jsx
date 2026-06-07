import React, { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AppContext } from '../context/AppContext';
import { SocketContext } from '../context/SocketContext';
import SEO from '../components/SEO';
import axios from 'axios';
import { API_URL } from '../config';
import {
  Wifi, Server, Terminal, Radio, ShieldCheck,
  Cpu, Copy, Check
} from 'lucide-react';

const MqttStatus = () => {
  const { systemStatus } = useContext(AppContext);
  const socket = useContext(SocketContext);
  const [mqttLogs, setMqttLogs] = useState([]);
  const [copiedIndex, setCopiedIndex] = useState(null);

  // Fetch initial raw logs from the backend
  useEffect(() => {
    const fetchRecentLogs = async () => {
      const token = localStorage.getItem('token');
      try {
        const res = await axios.get(`${API_URL}/api/telemetry/mqtt/recent`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setMqttLogs(res.data || []);
      } catch (err) {
        console.error('Failed to load recent MQTT messages:', err);
      }
    };
    fetchRecentLogs();
  }, []);

  // Listen to socket telemetry events to stream messages in real-time
  useEffect(() => {
    if (socket) {
      const handleTelemetry = (data) => {
        setMqttLogs(prev => {
          const newLogs = [
            {
              topic: `sentinel/transformers/${data.transformer_id}`,
              payload: data,
              timestamp: new Date().toISOString()
            },
            ...prev
          ];
          if (newLogs.length > 20) newLogs.pop();
          return newLogs;
        });
      };

      socket.on('telemetry', handleTelemetry);
      return () => socket.off('telemetry', handleTelemetry);
    }
  }, [socket]);

  const handleCopy = (text, index) => {
    navigator.clipboard.writeText(JSON.stringify(text, null, 2));
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="space-y-6">
      <SEO
        title="MQTT Broker Status"
        description="Monitor Live HiveMQ Broker Status, SCADA telemetry event subscriptions, and raw JSON message payload throughput."
      />

      {/* Heading */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-widest text-white flex items-center gap-3">
            <Wifi className={systemStatus.mqttConnected ? 'text-brand-green' : 'text-brand-red animate-pulse'} size={32} />
            MQTT BROKER STATUS
          </h1>
          <p className="text-brand-text-muted mt-1 font-mono uppercase text-xs tracking-wider">
            SCADA HiveMQ Message Broker Diagnostics
          </p>
        </div>
      </div>

      {/* Connection telemetry cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="glass-card p-5 border-brand-border/60">
          <p className="text-xs font-mono text-brand-text-muted uppercase tracking-wider">Connection State</p>
          <div className="flex items-center gap-2 mt-1">
            <span className={`status-dot ${systemStatus.mqttConnected ? 'green' : 'red'}`} />
            <h3 className={`text-2xl font-bold font-mono ${systemStatus.mqttConnected ? 'text-brand-green' : 'text-brand-red'}`}>
              {systemStatus.mqttConnected ? 'CONNECTED' : 'DISCONNECTED'}
            </h3>
          </div>
        </div>
        <div className="glass-card p-5 border-brand-border/60">
          <p className="text-xs font-mono text-brand-text-muted uppercase tracking-wider">Active Client Sockets</p>
          <h3 className="text-2xl font-bold text-white font-mono mt-1">{systemStatus.sockets || 1}</h3>
        </div>
        <div className="glass-card p-5 border-brand-border/60">
          <p className="text-xs font-mono text-brand-text-muted uppercase tracking-wider">Monitored Transformer Units</p>
          <h3 className="text-2xl font-bold text-white font-mono mt-1">{systemStatus.activeTransformers || 0}</h3>
        </div>
        <div className="glass-card p-5 border-brand-border/60">
          <p className="text-xs font-mono text-brand-text-muted uppercase tracking-wider">Message Throughput</p>
          <h3 className="text-2xl font-bold text-brand-blue font-mono mt-1">
            {systemStatus.mqttConnected ? '6.0 msg/min' : '0.0 msg/min'}
          </h3>
        </div>
      </div>

      {/* Grid: Broker Metadata + Live Terminal Log */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Metadata Details */}
        <div className="glass-card p-6 border-brand-border/60 h-fit space-y-6">
          <h3 className="font-bold text-white font-mono tracking-wider uppercase flex items-center gap-2">
            <Radio className="text-brand-purple" size={18} />
            BROKER PARAMETERS
          </h3>

          <div className="space-y-4 font-mono text-xs">
            <div>
              <span className="text-brand-text-muted block uppercase tracking-wider text-[10px]">Broker Endpoint</span>
              <div className="bg-brand-bg/60 border border-brand-border/50 rounded-lg p-3 text-white truncate mt-1">
                hiv-sentinel-cluster.s1.hivemq.cloud
              </div>
            </div>
            <div>
              <span className="text-brand-text-muted block uppercase tracking-wider text-[10px]">Topic Subscription</span>
              <div className="bg-brand-bg/60 border border-brand-border/50 rounded-lg p-3 text-brand-purple mt-1 font-bold">
                sentinel/transformers/#
              </div>
            </div>
            <div>
              <span className="text-brand-text-muted block uppercase tracking-wider text-[10px]">Protocol / Port</span>
              <div className="bg-brand-bg/60 border border-brand-border/50 rounded-lg p-3 text-white mt-1">
                MQTTS / 8883 (SSL Encrypted)
              </div>
            </div>
            <div>
              <span className="text-brand-text-muted block uppercase tracking-wider text-[10px]">Security Standard</span>
              <div className="bg-brand-bg/60 border border-brand-border/50 rounded-lg p-3 text-brand-green flex items-center gap-1.5 mt-1 font-bold">
                <ShieldCheck size={14} /> TLS 1.3 Certified
              </div>
            </div>
          </div>
        </div>

        {/* Right: Live Terminal Log Feed */}
        <div className="lg:col-span-2 glass-card p-6 border-brand-border/60 flex flex-col min-h-[500px]">
          <div className="flex justify-between items-center mb-4 border-b border-brand-border/50 pb-4">
            <h3 className="font-bold text-white font-mono tracking-wider uppercase flex items-center gap-2">
              <Terminal className="text-brand-purple" size={18} />
              SCADA EVENT STREAM (Live Terminal)
            </h3>
            <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-brand-purple/15 text-brand-purple border border-brand-purple/30 uppercase tracking-widest animate-pulse">
              STREAMING
            </span>
          </div>

          <div className="bg-black border border-brand-border/80 rounded-xl p-4 font-mono text-xs flex-1 overflow-y-auto max-h-[450px] space-y-4 text-brand-green shadow-inner">
            {mqttLogs.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full py-20 text-brand-text-muted/40">
                <Server size={32} className="mb-2 animate-bounce" />
                <p>AWAITING INCOMING TELEMETRY ON TOPICS...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {mqttLogs.map((log, index) => (
                  <div key={index} className="border-b border-brand-border/30 pb-3 last:border-b-0">
                    <div className="flex items-center justify-between text-[10px] text-brand-text-muted mb-1.5">
                      <span className="flex items-center gap-1.5 text-brand-purple font-bold">
                        <Terminal size={10} />
                        topic: {log.topic}
                      </span>
                      <div className="flex items-center gap-2">
                        <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                        <button
                          onClick={() => handleCopy(log.payload, index)}
                          className="hover:text-white p-1 rounded transition-colors"
                          title="Copy Raw JSON"
                        >
                          {copiedIndex === index ? <Check size={12} className="text-brand-green" /> : <Copy size={12} />}
                        </button>
                      </div>
                    </div>
                    <pre className="text-brand-green bg-brand-bg/50 p-2.5 rounded-lg overflow-x-auto text-[11px]">
                      {JSON.stringify(log.payload, null, 2)}
                    </pre>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MqttStatus;
