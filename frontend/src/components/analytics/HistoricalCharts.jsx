import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, AreaChart, Area } from 'recharts';
import { API_URL } from '../../config';
import { Loader2 } from 'lucide-react';
import { format } from 'date-fns';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0b1020] border border-brand-purple/30 p-3 rounded-lg shadow-xl shadow-black/50">
        <p className="text-brand-text-muted text-xs font-mono mb-2">{format(new Date(label), 'MMM dd, HH:mm')}</p>
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center gap-2 text-sm font-mono font-bold" style={{ color: entry.color }}>
            <span>{entry.name}:</span>
            <span>{entry.value.toFixed(1)}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const HistoricalCharts = ({ timeRangeHours }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchData = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/api/v1/analytics/history?hours=${timeRangeHours}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok && mounted) {
          const json = await res.json();
          setData(json);
        }
      } catch (err) {
        console.error("Failed to fetch historical data", err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchData();
    return () => { mounted = false; };
  }, [timeRangeHours]);

  if (loading && data.length === 0) {
    return (
      <div className="h-64 flex flex-col items-center justify-center gap-3">
        <Loader2 className="animate-spin text-brand-purple" size={32} />
        <p className="text-xs font-mono text-brand-text-muted">Loading historical data...</p>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center">
        <p className="text-sm font-mono text-brand-text-muted">No historical data available for this timeframe.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
      {/* Temperature Trend */}
      <div className="glass-card p-5">
        <h3 className="font-semibold text-brand-text mb-4 text-sm uppercase tracking-wider">Temperature Trend (°C)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="time" tickFormatter={(tick) => format(new Date(tick), 'HH:mm')} stroke="rgba(255,255,255,0.2)" tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <YAxis stroke="rgba(255,255,255,0.2)" tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="temperature" name="Avg Temp" stroke="#f97316" strokeWidth={2} fillOpacity={1} fill="url(#colorTemp)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Voltage Stability */}
      <div className="glass-card p-5">
        <h3 className="font-semibold text-brand-text mb-4 text-sm uppercase tracking-wider">Voltage Stability (kV)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="time" tickFormatter={(tick) => format(new Date(tick), 'HH:mm')} stroke="rgba(255,255,255,0.2)" tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <YAxis domain={['dataMin - 1', 'dataMax + 1']} stroke="rgba(255,255,255,0.2)" tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="stepAfter" dataKey="voltage" name="Voltage" stroke="#3b82f6" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Load/Current Distribution */}
      <div className="glass-card p-5">
        <h3 className="font-semibold text-brand-text mb-4 text-sm uppercase tracking-wider">Current Load (A)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorCurr" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="time" tickFormatter={(tick) => format(new Date(tick), 'HH:mm')} stroke="rgba(255,255,255,0.2)" tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <YAxis stroke="rgba(255,255,255,0.2)" tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="current" name="Current" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorCurr)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Oil Level History */}
      <div className="glass-card p-5">
        <h3 className="font-semibold text-brand-text mb-4 text-sm uppercase tracking-wider">Oil Level History (%)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="time" tickFormatter={(tick) => format(new Date(tick), 'HH:mm')} stroke="rgba(255,255,255,0.2)" tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <YAxis domain={[0, 100]} stroke="rgba(255,255,255,0.2)" tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="oilLevel" name="Oil Level" stroke="#22c55e" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default HistoricalCharts;
