const Alert = require('../models/Alert');
const Transformer = require('../models/Transformer');
const { processAlertNotification } = require('./notificationService');

let alertIo = null;

const setAlertIo = (io) => {
  alertIo = io;
};

const checkThresholds = async (data) => {
  const alerts = [];
  const { transformer_id, temperature, current, oilLevel, voltage } = data;

  if (temperature > 90) {
    alerts.push({
      transformer_id,
      type: 'temperature',
      message: `Critical high temperature detected: ${temperature}°C`,
      severity: 'critical'
    });
  } else if (temperature > 80) {
    alerts.push({
      transformer_id,
      type: 'temperature',
      message: `High temperature warning: ${temperature}°C`,
      severity: 'warning'
    });
  }

  if (current > 8) {
    alerts.push({
      transformer_id,
      type: 'current',
      message: `Overcurrent condition: ${current}A`,
      severity: 'danger'
    });
  }

  if (oilLevel < 30) {
    alerts.push({
      transformer_id,
      type: 'oilLevel',
      message: `Critical low oil level: ${oilLevel}%`,
      severity: 'critical'
    });
  }

  if (voltage < 11) {
    alerts.push({
      transformer_id,
      type: 'voltage',
      message: `Undervoltage detected: ${voltage}kV`,
      severity: 'danger'
    });
  }

  if (alerts.length > 0) {
    await Alert.insertMany(alerts);
    for (const alert of alerts) {
      await processAlertNotification(alert, alertIo);
    }
  }

  // Auto-resolve alerts if metrics have returned to normal
  const resolvedTypes = [];
  
  if (temperature <= 80) {
    const res = await Alert.updateMany(
      { transformer_id, type: 'temperature', resolved: false },
      { $set: { resolved: true } }
    );
    if (res.modifiedCount > 0) resolvedTypes.push('temperature');
  }

  if (current <= 8) {
    const res = await Alert.updateMany(
      { transformer_id, type: 'current', resolved: false },
      { $set: { resolved: true } }
    );
    if (res.modifiedCount > 0) resolvedTypes.push('current');
  }

  if (oilLevel >= 30) {
    const res = await Alert.updateMany(
      { transformer_id, type: 'oilLevel', resolved: false },
      { $set: { resolved: true } }
    );
    if (res.modifiedCount > 0) resolvedTypes.push('oilLevel');
  }

  if (voltage >= 11) {
    const res = await Alert.updateMany(
      { transformer_id, type: 'voltage', resolved: false },
      { $set: { resolved: true } }
    );
    if (res.modifiedCount > 0) resolvedTypes.push('voltage');
  }

  if (resolvedTypes.length > 0 && alertIo) {
    alertIo.emit('alerts_resolved', { transformer_id, resolvedTypes });
  }

  return alerts;
};

const calculateHealthScore = (data) => {
  let score = 100;
  
  // Deduct based on temperature
  if (data.temperature > 85) score -= 20;
  else if (data.temperature > 75) score -= 10;

  // Deduct based on current
  if (data.current > 7.5) score -= 15;
  
  // Deduct based on oil level
  if (data.oilLevel < 40) score -= 25;
  
  // Deduct based on voltage anomalies (Assuming nominal is ~12kV)
  if (data.voltage < 11.5 || data.voltage > 12.5) score -= 10;

  return Math.max(0, score);
};

module.exports = { checkThresholds, calculateHealthScore, setAlertIo };
