const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Role = require('../models/Role');
const Permission = require('../models/Permission');
const User = require('../models/User');

dotenv.config({ path: path.join(__dirname, '../.env') });

const allPermissions = [
  { name: 'user:create', resource: 'user', action: 'create', description: 'Create new users' },
  { name: 'user:read', resource: 'user', action: 'read', description: 'View users' },
  { name: 'user:update', resource: 'user', action: 'update', description: 'Update user profiles and roles' },
  { name: 'user:delete', resource: 'user', action: 'delete', description: 'Delete users' },
  { name: 'transformer:create', resource: 'transformer', action: 'create', description: 'Register new transformers' },
  { name: 'transformer:read', resource: 'transformer', action: 'read', description: 'View transformers and GIS' },
  { name: 'transformer:update', resource: 'transformer', action: 'update', description: 'Edit transformer details' },
  { name: 'transformer:delete', resource: 'transformer', action: 'delete', description: 'Remove transformers' },
  { name: 'transformer:update_maintenance', resource: 'transformer', action: 'update_maintenance', description: 'Update maintenance logs' },
  { name: 'device:create', resource: 'device', action: 'create', description: 'Provision IoT devices' },
  { name: 'device:read', resource: 'device', action: 'read', description: 'View device list' },
  { name: 'device:update', resource: 'device', action: 'update', description: 'Configure devices' },
  { name: 'device:delete', resource: 'device', action: 'delete', description: 'Remove devices' },
  { name: 'device:control', resource: 'device', action: 'control', description: 'Send SCADA MQTT commands' },
  { name: 'telemetry:read', resource: 'telemetry', action: 'read', description: 'View live dashboard telemetry' },
  { name: 'report:read', resource: 'report', action: 'read', description: 'View analytics and reports' },
  { name: 'settings:manage', resource: 'settings', action: 'manage', description: 'Manage global settings' },
];

const roleMappings = {
  super_admin: ['*'], // Will be mapped to all permissions
  admin: [
    'transformer:create', 'transformer:read', 'transformer:update', 'transformer:delete',
    'device:create', 'device:read', 'device:update', 'device:delete',
    'telemetry:read', 'report:read', 'user:read'
  ],
  operator: [
    'transformer:read', 'device:read', 'device:control', 'telemetry:read'
  ],
  technician: [
    'transformer:read', 'transformer:update_maintenance', 'device:create', 'device:read', 'telemetry:read'
  ],
  viewer: [
    'transformer:read', 'device:read', 'telemetry:read', 'report:read'
  ]
};

const seedDatabase = async () => {
  try {
    // 1. Sync Permissions
    console.log('Syncing Permissions...');
    const permissionMap = {};
    for (const permData of allPermissions) {
      let perm = await Permission.findOne({ name: permData.name });
      if (!perm) {
        perm = await Permission.create(permData);
      }
      permissionMap[perm.name] = perm._id;
    }
    const allPermIds = Object.values(permissionMap);

    // 2. Sync Roles
    console.log('Syncing Roles...');
    for (const [roleName, perms] of Object.entries(roleMappings)) {
      let rolePermIds = [];
      if (perms.includes('*')) {
        rolePermIds = allPermIds;
      } else {
        rolePermIds = perms.map(p => permissionMap[p]).filter(Boolean);
      }

      let role = await Role.findOne({ name: roleName });
      if (role) {
        role.permissions = rolePermIds;
        await role.save();
      } else {
        await Role.create({ name: roleName, permissions: rolePermIds });
      }
    }

    // 3. Migrate Users (convert old string roles to ObjectIds)
    console.log('Migrating existing users...');
    const superAdminRole = await Role.findOne({ name: 'super_admin' });
    const adminRole = await Role.findOne({ name: 'admin' });

    // We do a raw collection update to avoid Mongoose casting errors on the read phase
    const users = await mongoose.connection.collection('users').find({}).toArray();
    for (let u of users) {
      if (typeof u.role === 'string') {
        const roleToAssign = u.role === 'admin' ? adminRole._id : superAdminRole._id;
        await mongoose.connection.collection('users').updateOne(
          { _id: u._id },
          { $set: { role: roleToAssign, status: 'active', permissions: [] } }
        );
        console.log(`Migrated user ${u.email} from string '${u.role}' to ObjectId`);
      }
    }

    console.log('RBAC Database Seed & Migration Complete!');
  } catch (error) {
    console.error('Migration failed:', error);
  }
};

module.exports = { seedDatabase };
