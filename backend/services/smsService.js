const twilio = require('twilio');

const getClient = (settings) => {
  const accountSid = settings?.twilioAccountSid || process.env.TWILIO_ACCOUNT_SID;
  const authToken = settings?.twilioAuthToken || process.env.TWILIO_AUTH_TOKEN;

  if (!accountSid || !authToken) {
    throw new Error('[SMS] Missing Twilio credentials');
  }

  return twilio(accountSid, authToken);
};

const sendSmsNotification = async (alert, settings, overrideToPhone) => {
  const client = getClient(settings);
  const fromPhone = settings?.twilioPhoneNumber || process.env.TWILIO_PHONE;
  const toPhone = overrideToPhone || settings?.alertPhone || process.env.ALERT_PHONE;

  if (!fromPhone) {
    throw new Error('[SMS] No Twilio phone number configured');
  }
  if (!toPhone) {
    throw new Error('[SMS] No alert phone number configured');
  }

  // Look up transformer location/name for the alert content
  let location = alert.transformer_id;
  try {
    const Transformer = require('../models/Transformer');
    const transformer = await Transformer.findOne({
      $or: [{ transformer_id: alert.transformer_id }, { transformerCode: alert.transformer_id }]
    });
    if (transformer) {
      location = transformer.name || transformer.location || alert.transformer_id;
    }
  } catch (err) {
    console.error('[SMS] Failed to fetch transformer details for SMS message:', err.message);
  }

  const formattedTime = new Date(alert.timestamp).toLocaleString('en-US', { hour12: false }) + ' UTC';
  const message = `⚠️ Transformer Alert: ${alert.message}. Location: ${location}. Time: ${formattedTime}`;

  const result = await client.messages.create({
    body: message,
    from: fromPhone,
    to: toPhone,
  });

  return result;
};

module.exports = { sendSmsNotification };
