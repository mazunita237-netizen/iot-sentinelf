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

    delete obj.twilioAuthToken;
    delete obj.emailPass;
    delete obj.twilioAccountSid;
    delete obj.emailUser;

    obj.twilioAccountSid = process.env.TWILIO_ACCOUNT_SID || '';
    obj.twilioPhoneNumber = process.env.TWILIO_PHONE || '';
    obj.emailUser = process.env.EMAIL_USER || '';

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
    ];

    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings();
    }

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        settings[field] = req.body[field];
      }
    });

    await settings.save();

    const safeSettings = settings.toObject();
    delete safeSettings.twilioAuthToken;
    delete safeSettings.emailPass;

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
    const settings = await getSettingsOrDefaults();

    const testAlert = {
      transformer_id: 'TEST-UNIT',
      type: 'test',
      severity: 'warning',
      message: 'This is a test SMS from IoT-Sentinel system.',
      timestamp: new Date(),
    };

    await sendSmsNotification(testAlert, settings);
    console.log('[SMS] Test SMS sent successfully');
    res.json({ message: 'Test SMS sent successfully' });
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
    const settings = await getSettingsOrDefaults();

    const testAlert = {
      transformer_id: 'TEST-UNIT',
      type: 'test',
      severity: 'warning',
      message: 'This is a test email from IoT-Sentinel system.',
      timestamp: new Date(),
    };

    await sendEmailNotification(testAlert, settings);
    console.log('[EMAIL] Test email sent successfully');
    res.json({ message: 'Test email sent successfully' });
  } catch (error) {
    console.error('[EMAIL] Test email failed:', error.message);
    res.status(500).json({ message: `Test email failed: ${error.message}` });
  }
});

module.exports = router;
