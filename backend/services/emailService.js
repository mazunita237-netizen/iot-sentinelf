const nodemailer = require('nodemailer');

let transporter = null;

const getTransporter = async (settings) => {
  if (transporter) return transporter;

  const emailUser = settings?.emailUser || process.env.EMAIL_USER;
  const emailPass = settings?.emailPass || process.env.EMAIL_PASS;

  if (!emailUser || !emailPass) {
    throw new Error('[EMAIL] Missing email credentials');
  }

  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: emailUser,
      pass: emailPass,
    },
  });

  return transporter;
};

const buildHtmlTemplate = (alert) => {
  const severityColors = {
    critical: '#ef4444',
    danger: '#f59e0b',
    warning: '#3b82f6',
  };

  const severityColor = severityColors[alert.severity] || '#6b7280';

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
      <h1>⚡ IoT-SENTINEL ALERT</h1>
      <div class="badge">${alert.severity.toUpperCase()} — ${alert.type.toUpperCase()}</div>
    </div>
    <div class="body">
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
      <div class="message-box">
        ${alert.message}
      </div>
    </div>
    <div class="footer">
      IoT-SENTINEL SCADA MONITORING SYSTEM &bull; AUTOMATED NOTIFICATION
    </div>
  </div>
</body>
</html>`;
};

const sendEmailNotification = async (alert, settings) => {
  const transport = await getTransporter(settings);
  const toEmail = settings?.alertEmail || process.env.ALERT_EMAIL;

  if (!toEmail) {
    throw new Error('[EMAIL] No recipient email configured');
  }

  const subject = `[IoT-SENTINEL] ${alert.severity.toUpperCase()} — ${alert.type.toUpperCase()} — ${alert.transformer_id}`;
  const html = buildHtmlTemplate(alert);

  const info = await transport.sendMail({
    from: process.env.EMAIL_USER,
    to: toEmail,
    subject,
    html,
  });

  return info;
};

module.exports = { sendEmailNotification };
