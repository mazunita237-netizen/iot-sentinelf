import React from 'react';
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

const Chart = ({ data, label, colorHex, unit }) => {
  const chartData = {
    labels: data.map(d => format(new Date(d.timestamp), 'HH:mm:ss')),
    datasets: [
      {
        label: `${label} (${unit})`,
        data: data.map(d => d.value),
        borderColor: colorHex,
        backgroundColor: `${colorHex}33`, // 20% opacity
        fill: true,
        tension: 0.4,
        pointRadius: 0,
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
        backgroundColor: '#1e293b',
        titleColor: '#94a3b8',
        bodyColor: '#f8fafc',
        borderColor: '#334155',
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
          drawBorder: false,
        },
        ticks: {
          color: '#64748b',
          maxTicksLimit: 8,
        },
      },
      y: {
        grid: {
          color: '#334155',
          borderDash: [5, 5],
        },
        ticks: {
          color: '#64748b',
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
