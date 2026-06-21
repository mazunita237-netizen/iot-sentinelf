const mongoose = require('mongoose');

const DEFAULT_MONGO_URI = 'mongodb://127.0.0.1:27017/iotsentinel';

let mongoServer = null;

const connectDB = async () => {
  const uri = process.env.MONGO_URI || DEFAULT_MONGO_URI;
  const conn = await mongoose.connect(uri);
  console.log(`MongoDB Connected: ${conn.connection.host}`);
};

const path = require('path');
const fs = require('fs');

const startInMemoryMongo = async () => {
  const { MongoMemoryServer } = require('mongodb-memory-server');
  console.log('Starting local persistent MongoDB fallback...');
  
  // Ensure data directory exists
  const dbPath = path.join(__dirname, '..', '.mongo_data');
  if (!fs.existsSync(dbPath)) {
    fs.mkdirSync(dbPath, { recursive: true });
  }

  process.env.MONGOMS_DEBUG = '1';
  mongoServer = await MongoMemoryServer.create({
    instance: {
      port: 27018,
      dbPath: dbPath,
      storageEngine: 'wiredTiger' // Needed for persistence
    }
  });
  const uri = mongoServer.getUri();
  process.env.MONGO_URI = uri;
  console.log(`Persistent local MongoDB started at ${uri}`);
  await connectDB();
};

const stopInMemoryMongo = async () => {
  if (mongoServer) {
    await mongoServer.stop();
    mongoServer = null;
  }
};

module.exports = { connectDB, startInMemoryMongo, stopInMemoryMongo };
