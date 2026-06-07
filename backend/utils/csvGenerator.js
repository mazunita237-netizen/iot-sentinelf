const { Parser } = require('json2csv');
const fs = require('fs');
const path = require('path');

const generateCSV = async (reportData, outputPath) => {
  const { telemetry, transformers } = reportData;

  // Create a fast lookup map for transformer health score
  const healthMap = {};
  transformers.forEach(t => {
    healthMap[t.transformer_id] = t.healthScore || 100;
  });

  const formattedData = telemetry.map(t => ({
    Timestamp: new Date(t.timestamp).toISOString(),
    'Transformer ID': t.transformer_id,
    'Temperature (°C)': t.temperature,
    'Current (A)': t.current,
    'Voltage (kV)': t.voltage,
    'Oil Level (%)': t.oilLevel,
    'Health Score (%)': healthMap[t.transformer_id] || 100
  }));

  const fields = ['Timestamp', 'Transformer ID', 'Temperature (°C)', 'Current (A)', 'Voltage (kV)', 'Oil Level (%)', 'Health Score (%)'];
  const opts = { fields };
  
  try {
    const parser = new Parser(opts);
    const csv = parser.parse(formattedData);
    
    // Ensure dir exists
    const dir = path.dirname(outputPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    fs.writeFileSync(outputPath, csv);
    return outputPath;
  } catch (err) {
    throw new Error('Failed to parse CSV: ' + err.message);
  }
};

module.exports = { generateCSV };
