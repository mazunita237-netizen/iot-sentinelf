const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { requireAuth: protect } = require('../middleware/rbac');

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const formattedEmail = email ? email.trim().toLowerCase() : '';
    // Populate the role and its nested permissions
    const user = await User.findOne({ email: formattedEmail }).populate({
      path: 'role',
      populate: { path: 'permissions' }
    });

    if (user && (await bcrypt.compare(password, user.password))) {
      // Check if user is active
      if (user.status !== 'active') {
        return res.status(403).json({ message: `Account is ${user.status}. Please contact an administrator.` });
      }

      const roleName = user.role ? user.role.name : 'viewer';
      const rolePermissions = user.role && user.role.permissions 
        ? user.role.permissions.map(p => p.name) 
        : [];
      
      const userDirectPermissions = user.permissions || [];
      const mergedPermissions = [...new Set([...rolePermissions, ...userDirectPermissions])];

      res.json({
        _id: user._id,
        email: user.email,
        role: roleName,
        permissions: mergedPermissions,
        token: generateToken(user._id, roleName, mergedPermissions),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select('-password')
      .populate({ path: 'role', populate: { path: 'permissions' } });
      
    if (!user) return res.status(404).json({ message: 'User not found' });

    const roleName = user.role ? user.role.name : 'viewer';
    const rolePermissions = user.role && user.role.permissions 
      ? user.role.permissions.map(p => p.name) 
      : [];
    const mergedPermissions = [...new Set([...rolePermissions, ...(user.permissions || [])])];

    res.json({
      _id: user._id,
      email: user.email,
      role: roleName,
      permissions: mergedPermissions,
      status: user.status
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

const Role = require('../models/Role');

// @route   POST /api/v1/auth/register
// @desc    Register a new operator (default to viewer role)
// @access  Public
router.post('/register', async (req, res) => {
  const { email, password } = req.body;

  try {
    const formattedEmail = email ? email.trim().toLowerCase() : '';
    
    // Check if user already exists
    const userExists = await User.findOne({ email: formattedEmail });
    if (userExists) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Find the default viewer role
    const viewerRole = await Role.findOne({ name: 'viewer' });
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const newUser = await User.create({
      email: formattedEmail,
      password: hashedPassword,
      role: viewerRole ? viewerRole._id : null,
      status: 'active',
      permissions: []
    });

    res.status(201).json({
      _id: newUser._id,
      email: newUser.email,
      role: 'viewer',
      status: newUser.status,
      message: 'User registered successfully'
    });
  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500).json({ message: 'Server error during registration', error: error.message });
  }
});

// @route   POST /api/v1/auth/forgot-password
// @desc    Self-service recovery is disabled
// @access  Public
router.post('/forgot-password', async (req, res) => {
  return res.status(403).json({ message: 'Self-service access key recovery is disabled on this terminal.' });
});

// Generate JWT
const generateToken = (id, role, permissions) => {
  return jwt.sign({ id, role, permissions }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

module.exports = router;

