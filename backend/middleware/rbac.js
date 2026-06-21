const jwt = require('jsonwebtoken');

const requireAuth = (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded; // { id, role, permissions }
      return next();
    } catch (error) {
      console.error(error);
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(403).json({ message: 'Access denied. Insufficient permissions.' });
    }
    
    // Super admin overrides everything
    if (req.user.role === 'super_admin') return next();

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied. Insufficient permissions.' });
    }
    next();
  };
};

const requirePermission = (...requiredPermissions) => {
  return (req, res, next) => {
    if (!req.user || !req.user.permissions) {
      return res.status(403).json({ message: 'Access denied. Insufficient permissions.' });
    }

    // Super admin implicitly has all permissions (handled by seed script, but good fallback)
    if (req.user.role === 'super_admin') return next();

    // Check if the user has ALL required permissions for this route
    const hasPermission = requiredPermissions.every(perm => req.user.permissions.includes(perm));

    if (!hasPermission) {
      return res.status(403).json({ message: 'Access denied. Insufficient permissions.' });
    }
    
    next();
  };
};

module.exports = { requireAuth, requireRole, requirePermission };
