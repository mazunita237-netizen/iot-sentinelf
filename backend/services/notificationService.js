const Settings = require('../models/Settings');
const NotificationLog = require('../models/NotificationLog');
const { sendSmsNotification } = require('./smsService');
const { sendEmailNotification } = require('./emailService');

const cooldownMap = new Map();

const getCooldownKey = (transformerId, alertType) => `${transformerId}:${alertType}`;

const isInCooldown = (transformerId, alertType) => {
  const key = getCooldownKey(transformerId, alertType);
  if (!cooldownMap.has(key)) return false;
  const expiresAt = cooldownMap.get(key);
  if (Date.now() < expiresAt) return true;
  cooldownMap.delete(key);
  return false;
};

const setCooldown = (transformerId, alertType, minutes) => {
  const key = getCooldownKey(transformerId, alertType);
  cooldownMap.set(key, Date.now() + minutes * 60 * 1000);
  console.log(`[COOLDOWN] Set ${minutes}m cooldown for ${key}`);
};

const severityRank = { warning: 0, danger: 1, critical: 2 };

const meetsMinSeverity = (alertSeverity, minSeverity) => {
  return severityRank[alertSeverity] >= severityRank[minSeverity];
};

const getSettingsOrDefaults = async () => {
  let settings = await Settings.findOne();
  if (!settings) {
    settings = new Settings({
      smsEnabled: !!process.env.TWILIO_ACCOUNT_SID,
      emailEnabled: !!process.env.EMAIL_USER,
      minSeverity: 'danger',
      alertPhone: process.env.ALERT_PHONE || '',
      alertEmail: process.env.ALERT_EMAIL || '',
    });
    await settings.save();
    console.log('[SETTINGS] Created default settings from environment');
  }
  return settings;
};

const processAlertNotification = async (alert, io) => {
  try {
    const settings = await getSettingsOrDefaults();

    if (!meetsMinSeverity(alert.severity, settings.minSeverity)) {
      console.log(`[ALERT] Severity ${alert.severity} below threshold ${settings.minSeverity}, skipping notifications`);
      return;
    }

    const cooldownMinutes = settings.cooldowns?.[alert.type] || 5;

    if (isInCooldown(alert.transformer_id, alert.type)) {
      console.log(`[COOLDOWN] Skipping notification for ${getCooldownKey(alert.transformer_id, alert.type)} — cooldown active`);
      return;
    }

    setCooldown(alert.transformer_id, alert.type, cooldownMinutes);

    const results = [];

    // Resolve SMS Targets
    const smsRecipients = settings.recipients?.filter(r => r.type === 'sms' && r.enabled) || [];
    const smsTargets = smsRecipients.map(r => r.value);
    if (smsTargets.length === 0 && settings.alertPhone) {
      smsTargets.push(settings.alertPhone);
    }

    // Resolve Email Targets
    const emailRecipients = settings.recipients?.filter(r => r.type === 'email' && r.enabled) || [];
    const emailTargets = emailRecipients.map(r => r.value);
    if (emailTargets.length === 0 && settings.alertEmail) {
      emailTargets.push(settings.alertEmail);
    }

    if (settings.smsEnabled) {
      for (const target of smsTargets) {
        results.push(await sendWithRetry('sms', alert, settings, target));
      }
    }

    if (settings.emailEnabled) {
      for (const target of emailTargets) {
        results.push(await sendWithRetry('email', alert, settings, target));
      }
    }

    if (io) {
      io.emit('notification_result', {
        transformer_id: alert.transformer_id,
        alertType: alert.type,
        severity: alert.severity,
        results,
      });
    }
  } catch (err) {
    console.error(`[ALERT] Notification processing error: ${err.message}`);
  }
};

const sendWithRetry = async (channel, alert, settings, target, maxRetries = 3) => {
  let lastError = null;
  let logEntry = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      let providerResponse;
      let status = 'sent';

      console.log(`[${channel.toUpperCase()}] Sending ${channel} for ${alert.transformer_id} to ${target} (attempt ${attempt}/${maxRetries})`);

      if (channel === 'sms') {
        const result = await sendSmsNotification(alert, settings, target);
        providerResponse = result.sid || JSON.stringify(result);
      } else {
        const result = await sendEmailNotification(alert, settings, target);
        providerResponse = result.messageId || JSON.stringify(result);
      }

      logEntry = await NotificationLog.create({
        transformer_id: alert.transformer_id,
        alertType: alert.type,
        alertSeverity: alert.severity,
        channel,
        recipient: target,
        status,
        providerResponse,
        retryCount: attempt,
        maxRetries,
        sentAt: new Date(),
        deliveredAt: new Date(),
      });

      console.log(`[${channel.toUpperCase()}] Sent successfully to ${target} (attempt ${attempt}) — log: ${logEntry._id}`);
      return { channel, success: true, logId: logEntry._id, attempt, recipient: target };

    } catch (err) {
      lastError = err;
      console.error(`[${channel.toUpperCase()}] Attempt ${attempt}/${maxRetries} failed for ${target}: ${err.message}`);

      if (attempt < maxRetries) {
        const delay = Math.pow(2, attempt) * 1000;
        console.log(`[${channel.toUpperCase()}] Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  logEntry = await NotificationLog.create({
    transformer_id: alert.transformer_id,
    alertType: alert.type,
    alertSeverity: alert.severity,
    channel,
    recipient: target,
    status: 'failed',
    providerResponse: '',
    retryCount: maxRetries,
    maxRetries,
    sentAt: new Date(),
    errorMessage: lastError?.message || 'Unknown error',
  });

  console.log(`[${channel.toUpperCase()}] All ${maxRetries} attempts failed for ${alert.transformer_id} to ${target}`);
  return { channel, success: false, logId: logEntry._id, error: lastError?.message, recipient: target };
};

const processOfflineNotification = async (transformer, io) => {
  const alert = {
    transformer_id: transformer.transformer_id,
    type: 'offline',
    severity: 'critical',
    message: `Transformer ${transformer.transformer_id} is OFFLINE — no telemetry received for over 60 seconds`,
    timestamp: new Date(),
  };
  await processAlertNotification(alert, io);
};

module.exports = {
  processAlertNotification,
  processOfflineNotification,
  getSettingsOrDefaults,
};
