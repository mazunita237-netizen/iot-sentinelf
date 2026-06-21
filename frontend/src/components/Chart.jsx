import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { format } from 'date-fns';
import { useTheme } from '../themes/theme-provider';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Chart = ({ data, label, colorHex, unit, dateFormat = 'HH:mm:ss' }) => {
  const { theme } = useTheme();
  const [resolvedColors, setResolvedColors] = useState({
    seriesColor: '#7c3aed',
    gridColor: 'rgba(51, 65, 85, 0.5)',
    textColor: '#64748b',
    tooltipBg: '#1e293b',
    tooltipBorder: '#334155'
  });

  useEffect(() => {
    const style = getComputedStyle(document.documentElement);
    
    // Helper to resolve CSS variables to values
    const resolveVar = (valueStr, fallback) => {
      if (valueStr && valueStr.startsWith('var(')) {
        const varName = valueStr.substring(4, valueStr.length - 1);
        return style.getPropertyValue(varName).trim() || fallback;
      }
      return valueStr || fallback;
    };

    setResolvedColors({
      seriesColor: resolveVar(colorHex, '#7c3aed'),
      gridColor: resolveVar('var(--border)', 'rgba(51, 65, 85, 0.5)'),
      textColor: resolveVar('var(--text-secondary)', '#64748b'),
      tooltipBg: resolveVar('var(--bg-secondary)', '#1e293b'),
      tooltipBorder: resolveVar('var(--border)', '#334155')
    });
  }, [theme, colorHex]);

  const chartData = {
    labels: data.map(d => format(new Date(d.timestamp), dateFormat)),
    datasets: [
      {
        label: `${label} (${unit})`,
        data: data.map(d => d.value),
        borderColor: resolvedColors.seriesColor,
        backgroundColor: `${resolvedColors.seriesColor}22`, // 13% opacity
        fill: true,
        tension: 0.4,
        pointRadius: data.length === 1 ? 4 : 0,
        pointHoverRadius: 6,
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: resolvedColors.tooltipBg,
        titleColor: resolvedColors.textColor,
        bodyColor: resolvedColors.textColor,
        borderColor: resolvedColors.tooltipBorder,
        borderWidth: 1,
        titleFont: { family: 'JetBrains Mono', size: 11 },
        bodyFont: { family: 'JetBrains Mono', size: 11 },
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
          drawBorder: false,
        },
        ticks: {
          color: resolvedColors.textColor,
          font: { family: 'JetBrains Mono', size: 10 },
          maxTicksLimit: 8,
        },
      },
      y: {
        grid: {
          color: resolvedColors.gridColor,
          borderDash: [5, 5],
        },
        ticks: {
          color: resolvedColors.textColor,
          font: { family: 'JetBrains Mono', size: 10 },
        },
      },
    },
    interaction: {
      mode: 'nearest',
      axis: 'x',
      intersect: false,
    },
  };

  return (
    <div className="h-[250px] w-full">
      <Line options={options} data={chartData} />
    </div>
  );
};

export default Chart;
