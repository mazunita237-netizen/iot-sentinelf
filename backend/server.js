const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const rateLimit = require('express-rate-limit');
const { connectDB, startInMemoryMongo } = require('./config/db');
const { initMqtt } = require('./modules/mqtt/mqttManager');
const { setAlertIo } = require('./services/alertEngine');
const { processOfflineNotification } = require('./services/notificationService');
const User = require('./models/User');
const Transformer = require('./models/Transformer');
const bcrypt = require('bcryptjs');

// Load env
const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const server = http.createServer(app);

// Socket.io setup
const io = socketIo(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

setAlertIo(io);

// Middleware
app.use(cors());
app.use(express.json());

const { auditLog } = require('./middleware/audit');

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api', limiter);

// Audit Logging
app.use('/api', auditLog);

// Routes
const authRoutes = require('./routes/auth');
const transformerRoutes = require('./routes/transformers');
const telemetryRoutes = require('./routes/telemetry');
const alertRoutes = require('./routes/alerts');
const settingsRoutes = require('./routes/settings');
const reportsRoutes = require('./routes/reports');
const databaseRoutes = require('./routes/database');
const devicesRoutes = require('./routes/devices');
const assetsRoutes = require('./routes/assets');

const dbMonitorService = require('./services/dbMonitor.service');

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/transformers', transformerRoutes);
app.use('/api/v1/telemetry', telemetryRoutes);
app.use('/api/v1/alerts', alertRoutes);
app.use('/api/v1/settings', settingsRoutes);
app.use('/api/v1/reports', reportsRoutes);
app.use('/api/v1/database', databaseRoutes);
app.use('/api/v1/devices', devicesRoutes);
app.use('/api/v1/assets', assetsRoutes);

// Smart Grid Modular APIs (v1)
app.use('/api/v1/grid', require('./modules/smart-grid/grid.routes'));
app.use('/api/v1/transformers', require('./modules/transformers/transformer.routes'));
app.use('/api/v1/analytics', require('./modules/analytics/analytics.routes'));
app.use('/api/v1/geofences', require('./modules/smart-grid/geofence.routes'));

// Start DB Monitoring
dbMonitorService.start(io);

// Socket.IO Connection Event
io.on('connection', (socket) => {
  console.log('New client connected to Socket.IO');
  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

const Role = require('./models/Role');

const seedDefaultUsers = async () => {
  const defaultUsers = [
    { email: 'admin@iot-sentinel.com', password: 'Admin123!', roleName: 'super_admin' },
    { email: 'operator@iot-sentinel.com', password: 'Operator123!', roleName: 'operator' },
    { email: 'technician@iot-sentinel.com', password: 'Tech123!', roleName: 'technician' },
    { email: 'viewer@iot-sentinel.com', password: 'Viewer123!', roleName: 'viewer' }
  ];

  for (const user of defaultUsers) {
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(user.password, salt);
    
    const roleDoc = await Role.findOne({ name: user.roleName });
    
    const updateData = {
      password: hashed, 
      role: roleDoc ? roleDoc._id : null,
      permissions: user.roleName === 'super_admin' ? ['*'] : [],
      status: 'active'
    };

    const existing = await User.findOne({ email: user.email });
    if (!existing) {
      await User.create({ email: user.email, ...updateData });
      console.log(`User seeded: ${user.email} / ${user.password}`);
    } else if (user.email === 'admin@iot-sentinel.com') {
      await User.updateOne({ email: user.email }, { $set: updateData });
    }
  }
};

const Device = require('./models/Device');

const startBackgroundTasks = () => {
  setInterval(async () => {
    try {
      const now = Date.now();
      // 1 Miss (60s) -> Warning, 3 Misses (180s) -> Offline, 5 Misses (300s) -> Fault/Critical
      
      const devices = await Device.find({ activationStatus: { $ne: 'INACTIVE' } });
      
      for (let d of devices) {
        const timeSince = now - new Date(d.lastSeen || d.lastHeartbeat || d.updatedAt).getTime();
        let newStatus = d.activationStatus;
        
        if (timeSince > 300000) {
          newStatus = 'FAULT'; // 5 misses
        } else if (timeSince > 180000) {
          newStatus = 'OFFLINE'; // 3 misses
        } else if (timeSince > 60000) {
          newStatus = 'WARNING'; // 1 miss
        } else {
          // Recover if it was offline but is now sending heartbeats within 60s
          if (['FAULT', 'OFFLINE', 'WARNING'].includes(d.activationStatus)) {
            newStatus = 'ACTIVE';
          }
        }

        if (newStatus !== d.activationStatus) {
          d.activationStatus = newStatus;
          await d.save();
          console.log(`[HEARTBEAT] Device ${d.deviceId} transitioned to ${newStatus} (${Math.floor(timeSince/1000)}s since last ping)`);
          io.emit('device_update', d);
          
          // Propagate offline status to Transformer if assigned
          if (d.assignedTransformer && d.assignedTransformer !== 'null') {
            await Transformer.findOneAndUpdate(
              { transformer_id: d.assignedTransformer },
              { status: newStatus === 'ACTIVE' ? 'ACTIVE' : (newStatus === 'FAULT' ? 'CRITICAL' : 'OFFLINE') }
            );
          }
        }
      }

      // Legacy Transformer checks for backwards compatibility
      const cutoff = new Date(Date.now() - 60000);
      const offlineTransformers = await Transformer.find({
        lastActive: { $lt: cutoff },
        status: { $nin: ['OFFLINE', 'PENDING_IOT'] },
        assignedDeviceId: { $in: [null, 'null', ''] } // Only auto-offline if no device is controlling it
      });

      if (offlineTransformers.length > 0) {
        for (let t of offlineTransformers) {
          t.status = 'OFFLINE';
          await t.save();
          io.emit('transformer_status', { transformer_id: t.transformer_id, status: 'OFFLINE' });
        }
      }

      const activeCount = await Transformer.countDocuments({ status: { $nin: ['OFFLINE', 'PENDING_IOT'] } });
      io.emit('system_status', {
        sockets: io.engine.clientsCount,
        activeTransformers: activeCount,
        timestamp: new Date()
      });
    } catch (err) {
      if (err.message && !err.message.includes('buffering timed out')) {
        console.error('Background tasks error:', err.message);
      }
    }
  }, 10000); // Check every 10 seconds
};

const startServer = async () => {
  try {
    await connectDB();
  } catch (err) {
    console.log(`MongoDB connection failed: ${err.message}`);
    console.log('Falling back to in-memory MongoDB...');
    await startInMemoryMongo();
  }

  const { executeMigrations } = require('./database/migrations/runner');
  await executeMigrations();

  const { seedDatabase } = require('./scripts/seedRoles');
  await seedDatabase();
  
  await seedDefaultUsers();
  
  // Initialize internal services (Digital Twin Event Listeners)
  require('./modules/transformers/transformer.service');
  const { initSocketManager } = require('./websocket/socketManager');
  initSocketManager(io);
  
  initMqtt(io);
  startBackgroundTasks();

  const PORT = process.env.PORT || 5000;
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer().catch(err => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
