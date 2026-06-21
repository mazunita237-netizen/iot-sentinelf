import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../../context/AppContext';
import { Thermometer, Zap, Activity, Droplet } from 'lucide-react';

const Sparkline = ({ data, dataKey, color }) => {
  if (!data || data.length < 2) {
    return (
      <div className="h-12 w-24 flex items-center justify-center text-[10px] text-brand-text-muted font-mono">
        NO DATA
      </div>
    );
  }

  const values = data.map(d => Number(d[dataKey]) || 0);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const width = 96;
  const height = 48;
  const padding = 2;

  const points = values.map((val, idx) => {
    const x = padding + (idx / (values.length - 1)) * (width - 2 * padding);
    const y = padding + (1 - (val - min) / range) * (height - 2 * padding);
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="h-12 w-24">
      <svg width={width} height={height} className="overflow-visible">
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="2"
          points={points}
        />
      </svg>
    </div>
  );
};

const KpiCard = ({ title, value, unit, icon: Icon, color, sparklineData, dataKey }) => {
  const colorMap = {
    'border-l-brand-orange': '#f97316',
    'border-l-brand-purple': '#8b5cf6',
    'border-l-brand-blue': '#3b82f6',
    'border-l-brand-green': '#22c55e'
  };

  return (
    <div className={`glass-card p-5 border-l-4 ${color}`}>
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center gap-2 text-brand-text-muted font-mono text-[10px] uppercase tracking-wider mb-2">
            <Icon size={14} /> {title}
          </div>
          <div className="text-3xl font-display font-bold text-brand-text">
            {value} <span className="text-sm text-brand-text-muted">{unit}</span>
          </div>
        </div>
        <Sparkline data={sparklineData} dataKey={dataKey} color={colorMap[color] || '#7c3aed'} />
      </div>
    </div>
  );
};

const LiveKpiDeck = () => {
  const { transformers } = useContext(AppContext);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (!transformers || transformers.length === 0) return;

    // Compute live averages
    let tempSum = 0, voltSum = 0, curSum = 0, oilSum = 0;
    let count = 0;

    transformers.forEach(t => {
      const tel = t.currentTelemetry;
      if (tel) {
        tempSum += Number(tel.temperature) || 0;
        voltSum += Number(tel.voltage) || 0;
        curSum += Number(tel.current) || 0;
        oilSum += Number(tel.oilLevel) || 0;
        count++;
      }
    });

    if (count === 0) return;

    const currentData = {
      time: Date.now(),
      temp: Math.round(tempSum / count),
      volt: Math.round((voltSum / count) * 10) / 10,
      curr: Math.round(curSum * 10) / 10,
      oil: Math.round(oilSum / count)
    };

    setHistory(prev => {
      const next = [...prev, currentData];
      if (next.length > 20) next.shift(); // Keep last 20 frames for sparkline
      return next;
    });
  }, [transformers]); // Re-run whenever telemetry arrives

  const latest = history[history.length - 1] || { temp: 0, volt: 0, curr: 0, oil: 0 };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <KpiCard title="Avg Temperature" value={latest.temp} unit="°C" icon={Thermometer} color="border-l-brand-orange" sparklineData={history} dataKey="temp" />
      <KpiCard title="Total Load Current" value={latest.curr} unit="A" icon={Activity} color="border-l-brand-purple" sparklineData={history} dataKey="curr" />
      <KpiCard title="Avg Grid Voltage" value={latest.volt} unit="kV" icon={Zap} color="border-l-brand-blue" sparklineData={history} dataKey="volt" />
      <KpiCard title="Avg Oil Level" value={latest.oil} unit="%" icon={Droplet} color="border-l-brand-green" sparklineData={history} dataKey="oil" />
    </div>
  );
};

export default LiveKpiDeck;
