const nodemailer = require('nodemailer');

const getTransporter = async (settings) => {
  const emailUser = settings?.emailUser || process.env.EMAIL_USER;
  const emailPass = settings?.emailPass || process.env.EMAIL_PASS;

  if (!emailUser || !emailPass) {
    throw new Error('[EMAIL] Missing email credentials');
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: emailUser,
      pass: emailPass,
    },
  });
};

const buildHtmlTemplate = (alert, transformerName) => {
  const severityColors = {
    critical: '#ef4444',
    danger: '#f59e0b',
    warning: '#3b82f6',
  };

  const severityColor = severityColors[alert.severity] || '#6b7280';

  const recommendedActions = {
    temperature: "Schedule immediate maintenance. Check cooling fan and oil temperature indicators. Reduce transformer load if necessary.",
    current: "Inspect load distribution. Check for downstream short circuits or overloading. Perform thermal scanning on connections.",
    oilLevel: "Inspect for oil leaks immediately. Refill transformer oil to nominal level. Check gasket integrity.",
    voltage: "Check grid voltage regulator. Inspect tap changer settings. Coordinate with utility substation operators.",
    offline: "Verify communication module power supply. Check cellular/Wi-Fi signal strength. Restart telemetry gateway.",
  };

  const action = recommendedActions[alert.type] || "Inspect transformer unit and check telemetry log history.";

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { background: #0a0a0f; font-family: 'Courier New', monospace; color: #e5e5e5; padding: 20px; }
    .container { max-width: 600px; margin: 0 auto; background: #14141f; border: 1px solid #2a2a3a; border-radius: 8px; overflow: hidden; }
    .header { background: #1a1a2e; padding: 20px; text-align: center; border-bottom: 2px solid ${severityColor}; }
    .header h1 { font-size: 18px; font-weight: bold; letter-spacing: 2px; }
    .header .badge { display: inline-block; padding: 4px 12px; border-radius: 4px; font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; margin-top: 8px; background: ${severityColor}20; color: ${severityColor}; border: 1px solid ${severityColor}; }
    .body { padding: 24px; }
    .field { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #2a2a3a; }
    .field:last-child { border-bottom: none; }
    .field .label { color: #6b7280; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; }
    .field .value { color: #e5e5e5; font-size: 14px; font-weight: bold; }
    .value.critical { color: #ef4444; }
    .value.danger { color: #f59e0b; }
    .value.warning { color: #3b82f6; }
    .message-box { background: #0a0a0f; border: 1px solid #2a2a3a; border-left: 3px solid ${severityColor}; padding: 12px; margin: 16px 0; border-radius: 4px; font-size: 13px; color: #d1d5db; }
    .recommendation-box { background: #1a1a2e; border: 1px solid #2a2a3a; border-left: 3px solid #3b82f6; padding: 12px; margin: 16px 0; border-radius: 4px; font-size: 13px; color: #cbd5e1; }
    .footer { background: #1a1a2e; padding: 16px; text-align: center; border-top: 1px solid #2a2a3a; font-size: 10px; color: #6b7280; letter-spacing: 1px; }
    .status-dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 6px; }
    .status-dot.critical { background: #ef4444; box-shadow: 0 0 8px #ef4444; }
    .status-dot.danger { background: #f59e0b; box-shadow: 0 0 8px #f59e0b; }
    .status-dot.warning { background: #3b82f6; box-shadow: 0 0 8px #3b82f6; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>⚡ IoT-SENTINEL CRITICAL ALERT</h1>
      <div class="badge">${alert.severity.toUpperCase()} — ${alert.type.toUpperCase()}</div>
    </div>
    <div class="body">
      <div class="field">
        <span class="label">Device Name</span>
        <span class="value">${transformerName}</span>
      </div>
      <div class="field">
        <span class="label">Unit ID</span>
        <span class="value">${alert.transformer_id}</span>
      </div>
      <div class="field">
        <span class="label">Alert Type</span>
        <span class="value">${alert.type.toUpperCase()}</span>
      </div>
      <div class="field">
        <span class="label">Severity</span>
        <span class="value ${alert.severity}"><span class="status-dot ${alert.severity}"></span>${alert.severity.toUpperCase()}</span>
      </div>
      <div class="field">
        <span class="label">Timestamp</span>
        <span class="value">${new Date(alert.timestamp).toLocaleString('en-US', { timeZone: 'UTC', dateStyle: 'full', timeStyle: 'medium' })} UTC</span>
      </div>
      <div class="field">
        <span class="label">Sensor Readings</span>
        <span class="value">${alert.message}</span>
      </div>
      <div class="message-box">
        <strong>Details:</strong> ${alert.message}
      </div>
      <div class="recommendation-box">
        <strong>Recommended Action:</strong><br/>
        ${action}
      </div>
    </div>
    <div class="footer">
      IoT-SENTINEL SCADA MONITORING SYSTEM &bull; AUTOMATED NOTIFICATION
    </div>
  </div>
</body>
</html>`;
};

const sendEmailNotification = async (alert, settings, overrideToEmail) => {
  const transport = await getTransporter(settings);
  const toEmail = overrideToEmail || settings?.alertEmail || process.env.ALERT_EMAIL;

  if (!toEmail) {
    throw new Error('[EMAIL] No recipient email configured');
  }

  // Look up transformer details
  let transformerName = alert.transformer_id;
  try {
    const Transformer = require('../models/Transformer');
    const transformer = await Transformer.findOne({
      $or: [{ transformer_id: alert.transformer_id }, { transformerCode: alert.transformer_id }]
    });
    if (transformer) {
      transformerName = transformer.name || alert.transformer_id;
    }
  } catch (err) {
    console.error('[EMAIL] Failed to fetch transformer details for email:', err.message);
  }

  const subject = `IoT Sentinel Critical Alert: ${alert.type.toUpperCase()} — ${transformerName}`;
  const html = buildHtmlTemplate(alert, transformerName);

  const info = await transport.sendMail({
    from: settings?.emailUser || process.env.EMAIL_USER,
    to: toEmail,
    subject,
    html,
  });

  return info;
};

module.exports = { sendEmailNotification };
