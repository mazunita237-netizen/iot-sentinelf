import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../themes/theme-provider';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar, Doughnut, Pie } from 'react-chartjs-2';
import AiMaintenancePanel from './AiMaintenancePanel';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

const generateTempData = () => {
  const labels = [];
  const temps = [];
  for (let i = 0; i < 24; i++) {
    labels.push(`${i}:00`);
    temps.push(65 + Math.sin(i / 4) * 12 + Math.random() * 6);
  }
  return { labels, temps };
};

const generateLoadData = () => [
  { name: 'TX-001', value: 35, color: '#8155ff' },
  { name: 'TX-002', value: 25, color: '#10b981' },
  { name: 'TX-003', value: 20, color: '#22d3ee' },
  { name: 'TX-004', value: 15, color: '#f59e0b' },
  { name: 'TX-005', value: 5, color: '#ef4444' },
];

const generateAlertData = () => ({
  labels: ['Critical', 'Danger', 'Warning', 'Info'],
  counts: [3, 7, 12, 8],
  colors: ['#ef4444', '#f59e0b', '#22d3ee', '#8155ff'],
});

const generateHealthData = () => ({
  labels: ['Healthy', 'Warning', 'Critical', 'Offline'],
  values: [55, 25, 15, 5],
  colors: ['#10b981', '#f59e0b', '#ef4444', '#6b7280'],
});

const ChartsSection = ({ transformers }) => {
  const { theme } = useTheme();
  
  const [resolvedColors, setResolvedColors] = useState({
    text: '#6b7280',
    grid: '#1d202b',
    tooltipBg: 'rgba(17, 19, 26, 0.95)',
    tooltipBorder: 'rgba(129, 85, 255, 0.3)'
  });

  useEffect(() => {
    const style = getComputedStyle(document.documentElement);
    setResolvedColors({
      text: style.getPropertyValue('--text-secondary').trim() || '#6b7280',
      grid: style.getPropertyValue('--border').trim() || '#1d202b',
      tooltipBg: style.getPropertyValue('--bg-secondary').trim() || 'rgba(17, 19, 26, 0.95)',
      tooltipBorder: style.getPropertyValue('--border').trim() || 'rgba(129, 85, 255, 0.3)'
    });
  }, [theme]);

  const palette = {
    'dark-cyber': { primary: '#8155ff', secondary: '#10b981', accent: '#22d3ee', warning: '#f59e0b', danger: '#ef4444' },
    'light-enterprise': { primary: '#2563eb', secondary: '#16a34a', accent: '#0ea5e9', warning: '#f59e0b', danger: '#dc2626' },
    'cyberpunk-neon': { primary: '#00f5ff', secondary: '#ff00d4', accent: '#6d7cff', warning: '#ffc400', danger: '#ff2e63' },
    'glassmorphism': { primary: '#60a5fa', secondary: '#34d399', accent: '#93c5fd', warning: '#fbbf24', danger: '#f87171' },
  }[theme] || {
    primary: '#8155ff', secondary: '#10b981', accent: '#22d3ee', warning: '#f59e0b', danger: '#ef4444'
  };

  const [tempData, setTempData] = useState(generateTempData);

  useEffect(() => {
    const interval = setInterval(() => {
      setTempData(generateTempData());
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        enabled: true,
        backgroundColor: resolvedColors.tooltipBg,
        titleColor: resolvedColors.text,
        bodyColor: resolvedColors.text,
        titleFont: { family: 'JetBrains Mono', size: 11 },
        bodyFont: { family: 'JetBrains Mono', size: 11 },
        borderColor: resolvedColors.tooltipBorder,
        borderWidth: 1,
        padding: 8,
        cornerRadius: 8,
      },
    },
  };

  const tempChartData = {
    labels: tempData.labels,
    datasets: [
      {
        label: 'Temperature',
        data: tempData.temps,
        borderColor: palette.primary,
        backgroundColor: `${palette.primary}22`,
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 4,
      },
    ],
  };

  const tempOptions = {
    ...options,
    scales: {
      x: {
        grid: { color: resolvedColors.grid, drawBorder: false },
        ticks: { color: resolvedColors.text, font: { size: 10, family: 'JetBrains Mono' } },
      },
      y: {
        grid: { color: resolvedColors.grid, drawBorder: false },
        ticks: { color: resolvedColors.text, font: { size: 10, family: 'JetBrains Mono' } },
        min: 50,
        max: 100,
      },
    },
  };

  const loadData = generateLoadData().map((item, index) => ({
    ...item,
    color: [palette.primary, palette.secondary, palette.accent, palette.warning, palette.danger][index % 5],
  }));
  const loadChartData = {
    labels: loadData.map(d => d.name),
    datasets: [
      {
        data: loadData.map(d => d.value),
        backgroundColor: loadData.map(d => d.color),
        borderWidth: 0,
        hoverOffset: 8,
      },
    ],
  };

  const alertData = {
    ...generateAlertData(),
    colors: [palette.danger, palette.warning, palette.accent, palette.primary],
  };
  const alertChartData = {
    labels: alertData.labels,
    datasets: [
      {
        label: 'Alerts',
        data: alertData.counts,
        backgroundColor: alertData.colors,
        borderRadius: 4,
        borderSkipped: false,
      },
    ],
  };

  const alertOptions = {
    ...options,
    scales: {
      x: {
        grid: { display: false, drawBorder: false },
        ticks: { color: resolvedColors.text, font: { size: 10, family: 'JetBrains Mono' } },
      },
      y: {
        grid: { color: resolvedColors.grid, drawBorder: false },
        ticks: { color: resolvedColors.text, font: { size: 10, family: 'JetBrains Mono' } },
        beginAtZero: true,
      },
    },
  };

  const healthData = {
    ...generateHealthData(),
    colors: [palette.secondary, palette.warning, palette.danger, '#94a3b8'],
  };
  const healthChartData = {
    labels: healthData.labels,
    datasets: [
      {
        data: healthData.values,
        backgroundColor: healthData.colors,
        borderWidth: 0,
        hoverOffset: 8,
      },
    ],
  };

  const donutOptions = {
    ...options,
    plugins: {
      ...options.plugins,
      legend: {
        display: true,
        position: 'bottom',
        labels: {
          color: resolvedColors.text,
          font: { size: 10, family: 'JetBrains Mono' },
          padding: 12,
          usePointStyle: true,
        },
      },
    },
    cutout: '60%',
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 min-w-0">
      {/* Chart 1: Temperature Trend */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card rounded-3xl p-5 col-span-1 md:col-span-2 lg:col-span-2 xl:col-span-2 min-w-0"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-sm font-semibold text-brand-text">Temperature Trend</h4>
            <p className="text-[10px] font-mono text-brand-text-muted">Last 24 hours &bull; Realtime</p>
          </div>
          <span className="badge badge-green">Live</span>
        </div>
        <div className="h-[280px] relative w-full">
          <Line data={tempChartData} options={tempOptions} />
        </div>
      </motion.div>

      {/* Chart 2: Load Distribution */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="glass-card rounded-3xl p-5 col-span-1 min-w-0"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-sm font-semibold text-brand-text">Load Distribution</h4>
            <p className="text-[10px] font-mono text-brand-text-muted">Per unit &bull; Current</p>
          </div>
        </div>
        <div className="h-[280px] flex items-center justify-center relative w-full">
          <Doughnut data={loadChartData} options={{
            ...donutOptions,
            cutout: '55%',
            plugins: { ...donutOptions.plugins, legend: { display: false } },
          }} />
        </div>
      </motion.div>

      {/* Chart 3: Alerts Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card rounded-3xl p-5 col-span-1 md:col-span-2 lg:col-span-1 xl:col-span-1 min-w-0"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-sm font-semibold text-brand-text">Alerts Overview</h4>
            <p className="text-[10px] font-mono text-brand-text-muted">By severity &bull; Today</p>
          </div>
        </div>
        <div className="h-[280px] relative w-full">
          <Bar data={alertChartData} options={alertOptions} />
        </div>
      </motion.div>

      {/* Chart 4: Transformer Health */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="glass-card rounded-3xl p-5 col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1 min-w-0"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-sm font-semibold text-brand-text">Transformer Health</h4>
            <p className="text-[10px] font-mono text-brand-text-muted">Overall status &bull; Live</p>
          </div>
        </div>
        <div className="h-[280px] flex items-center justify-center relative w-full">
          <Doughnut data={healthChartData} options={donutOptions} />
        </div>
      </motion.div>

      {/* AI Panel */}
      <div className="col-span-1 md:col-span-2 lg:col-span-3 xl:col-span-3 flex min-w-0">
        <div className="w-full h-full flex-1">
          <AiMaintenancePanel transformers={transformers} />
        </div>
      </div>
    </div>
  );
};

export default ChartsSection;
