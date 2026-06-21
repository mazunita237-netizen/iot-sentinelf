const express = require('express');
const router = express.Router();
const Settings = require('../models/Settings');
const { protect } = require('../middleware/auth');
const { getSettingsOrDefaults } = require('../services/notificationService');

// @route   GET /api/settings
// @desc    Get current notification settings
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const settings = await getSettingsOrDefaults();
    const obj = settings.toObject();

    // Determine the active values: DB settings take precedence over .env fallbacks
    const activeAccountSid = settings.twilioAccountSid || process.env.TWILIO_ACCOUNT_SID || '';
    const activePhoneNumber = settings.twilioPhoneNumber || process.env.TWILIO_PHONE || '';
    const activeEmailUser = settings.emailUser || process.env.EMAIL_USER || '';

    // Check if passwords/tokens are configured either in DB or env
    const hasAuthToken = !!(settings.twilioAuthToken || process.env.TWILIO_AUTH_TOKEN);
    const hasEmailPass = !!(settings.emailPass || process.env.EMAIL_PASS);

    // Return the safe settings object with masked sensitive fields
    obj.twilioAccountSid = activeAccountSid;
    obj.twilioPhoneNumber = activePhoneNumber;
    obj.emailUser = activeEmailUser;
    obj.twilioAuthToken = hasAuthToken ? '••••••••••••••••' : '';
    obj.emailPass = hasEmailPass ? '••••••••••••••••' : '';

    res.json(obj);
  } catch (error) {
    console.error('[SETTINGS] Error fetching settings:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/settings
// @desc    Update notification settings
// @access  Private
router.put('/', protect, async (req, res) => {
  try {
    const allowedFields = [
      'smsEnabled', 'emailEnabled', 'minSeverity',
      'alertPhone', 'alertEmail',
      'cooldowns', 'recipients',
      'twilioAccountSid', 'twilioAuthToken', 'twilioPhoneNumber',
      'emailUser', 'emailPass'
    ];

    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings();
    }

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        // Prevent overwriting existing passwords/tokens with their masked versions
        if ((field === 'twilioAuthToken' || field === 'emailPass') && req.body[field] === '••••••••••••••••') {
          return;
        }
        settings[field] = req.body[field];
      }
    });

    await settings.save();

    const safeSettings = settings.toObject();
    
    // Mask sensitive fields
    const hasAuthToken = !!(settings.twilioAuthToken || process.env.TWILIO_AUTH_TOKEN);
    const hasEmailPass = !!(settings.emailPass || process.env.EMAIL_PASS);
    
    safeSettings.twilioAccountSid = settings.twilioAccountSid || process.env.TWILIO_ACCOUNT_SID || '';
    safeSettings.twilioPhoneNumber = settings.twilioPhoneNumber || process.env.TWILIO_PHONE || '';
    safeSettings.emailUser = settings.emailUser || process.env.EMAIL_USER || '';
    
    safeSettings.twilioAuthToken = hasAuthToken ? '••••••••••••••••' : '';
    safeSettings.emailPass = hasEmailPass ? '••••••••••••••••' : '';

    console.log('[SETTINGS] Updated by admin');
    res.json(safeSettings);
  } catch (error) {
    console.error('[SETTINGS] Error updating settings:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/settings/test-sms
// @desc    Send a test SMS
// @access  Private
router.post('/test-sms', protect, async (req, res) => {
  try {
    const { sendSmsNotification } = require('../services/smsService');
    const dbSettings = await getSettingsOrDefaults();

    // Create a transient settings object merging DB settings and UI overrides
    const settings = {
      ...dbSettings.toObject(),
      ...req.body
    };

    // If twilioAuthToken is the masked value, keep the saved one
    if (req.body.twilioAuthToken === '••••••••••••••••') {
      settings.twilioAuthToken = dbSettings.twilioAuthToken;
    }

    const testAlert = {
      transformer_id: 'TEST-UNIT',
      type: 'test',
      severity: 'warning',
      message: 'This is a test SMS from IoT-Sentinel system.',
      timestamp: new Date(),
    };

    // Find all active SMS targets
    const smsRecipients = settings.recipients?.filter(r => r.type === 'sms' && r.enabled) || [];
    const smsTargets = smsRecipients.map(r => r.value);
    if (smsTargets.length === 0 && settings.alertPhone) {
      smsTargets.push(settings.alertPhone);
    }

    if (smsTargets.length === 0) {
      return res.status(400).json({ message: 'No SMS recipients or phone number configured' });
    }

    const results = [];
    for (const target of smsTargets) {
      try {
        await sendSmsNotification(testAlert, settings, target);
        results.push({ target, success: true });
      } catch (err) {
        console.error(`[SMS] Test fail for ${target}:`, err.message);
        results.push({ target, success: false, error: err.message });
      }
    }

    const failed = results.filter(r => !r.success);
    if (failed.length === results.length) {
      return res.status(500).json({ message: `Test SMS failed: ${failed[0].error}` });
    }

    console.log('[SMS] Test SMS processed:', results);
    res.json({ message: 'Test SMS completed', results });
  } catch (error) {
    console.error('[SMS] Test SMS failed:', error.message);
    res.status(500).json({ message: `Test SMS failed: ${error.message}` });
  }
});

// @route   POST /api/settings/test-email
// @desc    Send a test email
// @access  Private
router.post('/test-email', protect, async (req, res) => {
  try {
    const { sendEmailNotification } = require('../services/emailService');
    const dbSettings = await getSettingsOrDefaults();

    // Create a transient settings object merging DB settings and UI overrides
    const settings = {
      ...dbSettings.toObject(),
      ...req.body
    };

    // If emailPass is the masked value, keep the saved one
    if (req.body.emailPass === '••••••••••••••••') {
      settings.emailPass = dbSettings.emailPass;
    }

    const testAlert = {
      transformer_id: 'TEST-UNIT',
      type: 'test',
      severity: 'warning',
      message: 'This is a test email from IoT-Sentinel system.',
      timestamp: new Date(),
    };

    // Find all active Email targets
    const emailRecipients = settings.recipients?.filter(r => r.type === 'email' && r.enabled) || [];
    const emailTargets = emailRecipients.map(r => r.value);
    if (emailTargets.length === 0 && settings.alertEmail) {
      emailTargets.push(settings.alertEmail);
    }

    if (emailTargets.length === 0) {
      return res.status(400).json({ message: 'No Email recipients or email address configured' });
    }

    const results = [];
    for (const target of emailTargets) {
      try {
        await sendEmailNotification(testAlert, settings, target);
        results.push({ target, success: true });
      } catch (err) {
        console.error(`[EMAIL] Test fail for ${target}:`, err.message);
        results.push({ target, success: false, error: err.message });
      }
    }

    const failed = results.filter(r => !r.success);
    if (failed.length === results.length) {
      return res.status(500).json({ message: `Test email failed: ${failed[0].error}` });
    }

    console.log('[EMAIL] Test email processed:', results);
    res.json({ message: 'Test email completed', results });
  } catch (error) {
    console.error('[EMAIL] Test email failed:', error.message);
    res.status(500).json({ message: `Test email failed: ${error.message}` });
  }
});

module.exports = router;
