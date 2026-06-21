const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

const Transformer = require('./models/Transformer');

async function fix() {
  const uri = 'mongodb://127.0.0.1:27017/iotsentinel';
  console.log(`Connecting to ${uri}...`);
  try {
    await mongoose.connect(uri);
    const db = mongoose.connection.db;
    const transformers = await db.collection('transformers').find().toArray();
    console.log('Transformers in DB:');
    for (const t of transformers) {
      console.log(`Transformer: id=${t.transformer_id || t.transformerCode}, status=${t.status}`);
      if (t.status === 'offline' || t.status === 'online' || t.status === 'warning' || t.status === 'critical') {
        const mapped = t.status.toUpperCase();
        await db.collection('transformers').updateOne({ _id: t._id }, { $set: { status: mapped } });
        console.log(`Updated status to ${mapped}`);
      }
    }
    await mongoose.disconnect();
    console.log('Status alignment successful!');
  } catch (err) {
    console.error(err);
  }
  process.exit(0);
}
fix();
