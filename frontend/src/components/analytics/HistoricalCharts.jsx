import React, { useState, useEffect } from 'react';
import { API_URL } from '../../config';
import { Loader2 } from 'lucide-react';
import Chart from '../Chart';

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

  // Format data for Chart component
  const chartDataTemp = data.map(d => ({ timestamp: d.time, value: d.temperature }));
  const chartDataVoltage = data.map(d => ({ timestamp: d.time, value: d.voltage }));
  const chartDataCurrent = data.map(d => ({ timestamp: d.time, value: d.current }));
  const chartDataOil = data.map(d => ({ timestamp: d.time, value: d.oilLevel }));

  const dateFormat = timeRangeHours > 24 ? 'MMM dd' : 'HH:mm';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
      {/* Temperature Trend */}
      <div className="glass-card p-5">
        <h3 className="font-semibold text-brand-text mb-4 text-sm uppercase tracking-wider">Temperature Trend (°C)</h3>
        <Chart data={chartDataTemp} label="Temperature" colorHex="#f97316" unit="°C" dateFormat={dateFormat} />
      </div>

      {/* Voltage Stability */}
      <div className="glass-card p-5">
        <h3 className="font-semibold text-brand-text mb-4 text-sm uppercase tracking-wider">Voltage Stability (kV)</h3>
        <Chart data={chartDataVoltage} label="Voltage" colorHex="#3b82f6" unit="kV" dateFormat={dateFormat} />
      </div>

      {/* Load/Current Distribution */}
      <div className="glass-card p-5">
        <h3 className="font-semibold text-brand-text mb-4 text-sm uppercase tracking-wider">Current Load (A)</h3>
        <Chart data={chartDataCurrent} label="Current" colorHex="#8b5cf6" unit="A" dateFormat={dateFormat} />
      </div>

      {/* Oil Level History */}
      <div className="glass-card p-5">
        <h3 className="font-semibold text-brand-text mb-4 text-sm uppercase tracking-wider">Oil Level History (%)</h3>
        <Chart data={chartDataOil} label="Oil Level" colorHex="#22c55e" unit="%" dateFormat={dateFormat} />
      </div>
    </div>
  );
};

export default HistoricalCharts;
