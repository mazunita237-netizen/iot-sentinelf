const mongoose = require('mongoose');

const DEFAULT_MONGO_URI = 'mongodb://127.0.0.1:27017/iotsentinel';

let mongoServer = null;

const connectDB = async () => {
  const uri = process.env.MONGO_URI || DEFAULT_MONGO_URI;
  const conn = await mongoose.connect(uri);
  console.log(`MongoDB Connected: ${conn.connection.host}`);
};

const startInMemoryMongo = async () => {
  const { MongoMemoryServer } = require('mongodb-memory-server');
  console.log('Starting in-memory MongoDB fallback...');
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  process.env.MONGO_URI = uri;
  console.log(`In-memory MongoDB started at ${uri}`);
  await connectDB();
};

const stopInMemoryMongo = async () => {
  if (mongoServer) {
    await mongoServer.stop();
    mongoServer = null;
  }
};

module.exports = { connectDB, startInMemoryMongo, stopInMemoryMongo };
