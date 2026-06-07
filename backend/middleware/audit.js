const fs = require('fs');
const path = require('path');

const auditLog = (req, res, next) => {
  const logDir = path.join(__dirname, '../logs');
  if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
  }

  const logFile = path.join(logDir, 'audit.log');
  
  // Listen for the response to finish to capture status
  res.on('finish', () => {
    const logEntry = {
      timestamp: new Date().toISOString(),
      method: req.method,
      url: req.originalUrl,
      ip: req.ip,
      user: req.user ? req.user.id : 'unauthenticated',
      role: req.user ? req.user.role : 'none',
      status: res.statusCode,
      userAgent: req.headers['user-agent']
    };

    fs.appendFile(logFile, JSON.stringify(logEntry) + '\n', (err) => {
      if (err) console.error('Failed to write to audit log:', err);
    });
  });

  next();
};

module.exports = { auditLog };
