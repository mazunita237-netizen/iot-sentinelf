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

const dbMonitorService = require('./services/dbMonitor.service');

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/transformers', transformerRoutes);
app.use('/api/v1/telemetry', telemetryRoutes);
app.use('/api/v1/alerts', alertRoutes);
app.use('/api/v1/settings', settingsRoutes);
app.use('/api/v1/reports', reportsRoutes);
app.use('/api/v1/database', databaseRoutes);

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

const seedAdmin = async () => {
  const adminEmail = 'admin@iot-sentinel.com';
  const existing = await User.findOne({ email: adminEmail });
  if (!existing) {
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash('Admin123!', salt);
    await User.create({ email: adminEmail, password: hashed, role: 'admin' });
    console.log('Admin user seeded: admin@iot-sentinel.com / Admin123!');
  }
  console.log('Admin user found/created');
};

const startBackgroundTasks = () => {
  setInterval(async () => {
    try {
      const cutoff = new Date(Date.now() - 60000);
      const offlineTransformers = await Transformer.find({
        lastActive: { $lt: cutoff },
        status: { $ne: 'offline' }
      });

      if (offlineTransformers.length > 0) {
        for (let t of offlineTransformers) {
          t.status = 'offline';
          await t.save();
          console.log(`[SYSTEM] Transformer ${t.transformer_id} marked OFFLINE (No telemetry for 60s)`);
          io.emit('transformer_status', { transformer_id: t.transformer_id, status: 'offline' });
        }
      }

      for (let t of offlineTransformers) {
        await processOfflineNotification(t, io);
      }

      const activeCount = await Transformer.countDocuments({ status: { $ne: 'offline' } });
      io.emit('system_status', {
        sockets: io.engine.clientsCount,
        activeTransformers: activeCount,
        timestamp: new Date()
      });
    } catch (err) {
      if (err.message && !err.message.includes('buffering timed out')) {
        console.error('Offline detection error:', err.message);
      }
    }
  }, 10000);
};

const startServer = async () => {
  try {
    await connectDB();
  } catch (err) {
    console.log(`MongoDB connection failed: ${err.message}`);
    console.log('Falling back to in-memory MongoDB...');
    await startInMemoryMongo();
  }

  await seedAdmin();
  const { executeMigrations } = require('./database/migrations/runner');
  await executeMigrations();
  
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
