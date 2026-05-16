const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const { initMqtt } = require('./services/mqttService');
const Transformer = require('./models/Transformer');

// Load env
dotenv.config();

// Connect Database
connectDB();

const app = express();
const server = http.createServer(app);

// Socket.io setup
const io = socketIo(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api', limiter);

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/transformers', require('./routes/transformers'));
app.use('/api/telemetry', require('./routes/telemetry'));
app.use('/api/alerts', require('./routes/alerts'));

// Initialize MQTT
initMqtt(io);

// Socket.IO Connection Event
io.on('connection', (socket) => {
  console.log('New client connected to Socket.IO');
  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

// Background Task: Offline Detection & System Status
setInterval(async () => {
  try {
    const cutoff = new Date(Date.now() - 60000); // 60 seconds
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

    // Emit System Status Heartbeat
    const activeCount = await Transformer.countDocuments({ status: { $ne: 'offline' } });
    io.emit('system_status', {
      sockets: io.engine.clientsCount,
      activeTransformers: activeCount,
      timestamp: new Date()
    });
  } catch (err) {
    console.error('Offline detection error:', err.message);
  }
}, 10000); // Run every 10 seconds

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
