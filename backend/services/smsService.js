const twilio = require('twilio');

let twilioClient = null;

const getClient = (settings) => {
  if (twilioClient) return twilioClient;

  const accountSid = settings?.twilioAccountSid || process.env.TWILIO_ACCOUNT_SID;
  const authToken = settings?.twilioAuthToken || process.env.TWILIO_AUTH_TOKEN;

  if (!accountSid || !authToken) {
    throw new Error('[SMS] Missing Twilio credentials');
  }

  twilioClient = twilio(accountSid, authToken);
  return twilioClient;
};

const sendSmsNotification = async (alert, settings) => {
  const client = getClient(settings);
  const fromPhone = settings?.twilioPhoneNumber || process.env.TWILIO_PHONE;
  const toPhone = settings?.alertPhone || process.env.ALERT_PHONE;

  if (!fromPhone) {
    throw new Error('[SMS] No Twilio phone number configured');
  }
  if (!toPhone) {
    throw new Error('[SMS] No alert phone number configured');
  }

  const severityTag = alert.severity.toUpperCase();
  const message = `[IoT-SENTINEL] ${severityTag}: ${alert.transformer_id} — ${alert.message} at ${new Date(alert.timestamp).toLocaleString('en-US', { timeZone: 'UTC' })} UTC`;

  const result = await client.messages.create({
    body: message,
    from: fromPhone,
    to: toPhone,
  });

  return result;
};

module.exports = { sendSmsNotification };
