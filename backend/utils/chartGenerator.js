const axios = require('axios');

/**
 * Generates a high-resolution chart using QuickChart.io
 * @param {Object} chartConfig - Chart.js configuration object
 * @returns {Promise<Buffer>} - Image buffer
 */
const generateChart = async (chartConfig) => {
  try {
    const response = await axios.post('https://quickchart.io/chart', {
      chart: chartConfig,
      width: 800,
      height: 400,
      backgroundColor: '#0f172a', // Deep dark blue background
      devicePixelRatio: 2.0 // High resolution
    }, {
      responseType: 'arraybuffer'
    });
    
    return Buffer.from(response.data, 'binary');
  } catch (error) {
    console.error('Error generating chart from QuickChart:', error.message);
    throw new Error('Failed to generate chart image');
  }
};

const getTemperatureChart = async (telemetryData) => {
  // Downsample if too many points to avoid massive payloads
  const sampled = telemetryData.filter((_, i) => i % Math.ceil(telemetryData.length / 50) === 0);
  
  const config = {
    type: 'line',
    data: {
      labels: sampled.map(t => new Date(t.timestamp).toLocaleTimeString()),
      datasets: [{
        label: 'Avg Temperature (°C)',
        data: sampled.map(t => t.temperature || 0),
        borderColor: '#f97316',
        backgroundColor: 'rgba(249, 115, 22, 0.1)',
        borderWidth: 2,
        fill: true,
        pointRadius: 0
      }]
    },
    options: {
      legend: { labels: { fontColor: '#94a3b8' } },
      scales: {
        xAxes: [{ ticks: { fontColor: '#64748b' }, gridLines: { color: '#1e293b' } }],
        yAxes: [{ ticks: { fontColor: '#64748b' }, gridLines: { color: '#1e293b' } }]
      }
    }
  };

  return generateChart(config);
};

const getVoltageChart = async (telemetryData) => {
  const sampled = telemetryData.filter((_, i) => i % Math.ceil(telemetryData.length / 50) === 0);
  
  const config = {
    type: 'line',
    data: {
      labels: sampled.map(t => new Date(t.timestamp).toLocaleTimeString()),
      datasets: [{
        label: 'Avg Voltage (kV)',
        data: sampled.map(t => t.voltage || 0),
        borderColor: '#0ea5e9',
        backgroundColor: 'rgba(14, 165, 233, 0.1)',
        borderWidth: 2,
        fill: true,
        pointRadius: 0
      }]
    },
    options: {
      legend: { labels: { fontColor: '#94a3b8' } },
      scales: {
        xAxes: [{ ticks: { fontColor: '#64748b' }, gridLines: { color: '#1e293b' } }],
        yAxes: [{ ticks: { fontColor: '#64748b' }, gridLines: { color: '#1e293b' } }]
      }
    }
  };

  return generateChart(config);
};

module.exports = {
  getTemperatureChart,
  getVoltageChart
};
