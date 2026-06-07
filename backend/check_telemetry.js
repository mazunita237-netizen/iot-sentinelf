const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Telemetry = require('./models/Telemetry');

dotenv.config();

const check = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/iotsentinel');
    const count = await Telemetry.countDocuments();
    console.log(`Total telemetry records: ${count}`);
    
    if (count > 0) {
      const first = await Telemetry.findOne().sort({ timestamp: 1 });
      const last = await Telemetry.findOne().sort({ timestamp: -1 });
      console.log(`Oldest: ${first.timestamp}`);
      console.log(`Newest: ${last.timestamp}`);
    }
    process.exit(0);
  } catch(e) {
    console.error(e);
    process.exit(1);
  }
};

check();
