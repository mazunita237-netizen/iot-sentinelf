import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../../context/AppContext';
import { Thermometer, Zap, Activity, Droplet } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line } from 'recharts';

const Sparkline = ({ data, dataKey, color }) => (
  <div className="h-12 w-24">
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data}>
        <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2} dot={false} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  </div>
);

const KpiCard = ({ title, value, unit, icon: Icon, color, sparklineData, dataKey }) => (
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
      <Sparkline data={sparklineData} dataKey={dataKey} color={color.replace('border-l-brand-', 'var(--brand-')} />
    </div>
  </div>
);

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
