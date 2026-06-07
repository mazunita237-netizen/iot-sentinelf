import React, { useState, useEffect, useContext } from 'react';
import { SocketContext } from '../context/SocketContext';
import { AppContext } from '../context/AppContext';
import { Bug, X } from 'lucide-react';

const TelemetryDebugPanel = () => {
  const socket = useContext(SocketContext);
  const { globalStats } = useContext(AppContext);
  const [isOpen, setIsOpen] = useState(false);
  
  const [lastMqtt, setLastMqtt] = useState(null);
  const [lastEventBus, setLastEventBus] = useState(null);
  const [lastSocketMsg, setLastSocketMsg] = useState(null);

  useEffect(() => {
    if (!socket) return;

    const onMqtt = (data) => setLastMqtt(data);
    const onEventBus = (data) => setLastEventBus(data);
    const onTelemetry = (data) => setLastSocketMsg(data);

    socket.on('debug:mqtt_raw', onMqtt);
    socket.on('debug:event_bus', onEventBus);
    socket.on('telemetry', onTelemetry);

    return () => {
      socket.off('debug:mqtt_raw', onMqtt);
      socket.off('debug:event_bus', onEventBus);
      socket.off('telemetry', onTelemetry);
    };
  }, [socket]);

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 left-4 z-50 bg-brand-panel/90 border border-brand-border text-brand-text p-3 rounded-full hover:bg-brand-primary/20 transition-colors shadow-lg backdrop-blur-md"
        title="Open Telemetry Debugger"
      >
        <Bug size={24} className="text-brand-primary" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 left-4 z-50 w-96 max-h-[80vh] overflow-y-auto bg-brand-panel border border-brand-border shadow-2xl rounded-xl flex flex-col font-mono text-xs text-brand-text-muted backdrop-blur-xl">
      <div className="flex justify-between items-center p-3 border-b border-brand-border bg-brand-panel-dark rounded-t-xl">
        <h3 className="font-bold text-brand-primary flex items-center gap-2">
          <Bug size={16} /> END-TO-END TELEMETRY DEBUGGER
        </h3>
        <button onClick={() => setIsOpen(false)} className="hover:text-brand-text">
          <X size={16} />
        </button>
      </div>

      <div className="p-4 space-y-4">
        {/* Stage 1: MQTT Received */}
        <div>
          <div className="font-bold text-brand-text mb-1 bg-brand-panel-dark px-2 py-1 rounded inline-block">1. LAST MQTT PACKET (Wokwi)</div>
          <pre className="bg-black/50 p-2 rounded border border-brand-border/50 overflow-x-auto whitespace-pre-wrap break-words">
            {lastMqtt ? JSON.stringify(lastMqtt, null, 2) : 'Awaiting MQTT from Wokwi...'}
          </pre>
        </div>

        {/* Stage 2: Event Bus */}
        <div>
          <div className="font-bold text-brand-text mb-1 bg-brand-panel-dark px-2 py-1 rounded inline-block">2. INTERNAL EVENT BUS</div>
          <pre className="bg-black/50 p-2 rounded border border-brand-border/50 overflow-x-auto whitespace-pre-wrap break-words">
            {lastEventBus ? JSON.stringify(lastEventBus, null, 2) : 'Awaiting DIGITAL_TWIN_UPDATED...'}
          </pre>
        </div>

        {/* Stage 3: Socket.io Emit */}
        <div>
          <div className="font-bold text-brand-text mb-1 bg-brand-panel-dark px-2 py-1 rounded inline-block">3. WEBSOCKET BROADCAST</div>
          <pre className="bg-black/50 p-2 rounded border border-brand-border/50 overflow-x-auto whitespace-pre-wrap break-words">
            {lastSocketMsg ? JSON.stringify(lastSocketMsg, null, 2) : 'Awaiting "telemetry" emit...'}
          </pre>
        </div>

        {/* Stage 4: Frontend State */}
        <div>
          <div className="font-bold text-brand-text mb-1 bg-brand-panel-dark px-2 py-1 rounded inline-block">4. FRONTEND STATE (AppContext)</div>
          <pre className="bg-black/50 p-2 rounded border border-brand-border/50 overflow-x-auto whitespace-pre-wrap break-words">
            {JSON.stringify(globalStats, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
};

export default TelemetryDebugPanel;
