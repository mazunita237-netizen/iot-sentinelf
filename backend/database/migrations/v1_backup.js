const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

// Temporary connection for migration
const DB_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/sentinel_iot';

async function backup() {
  console.log('--- Phase 3A: v1 Backup ---');
  try {
    await mongoose.connect(DB_URI);
    console.log('Connected to Database.');

    // Fetch existing legacy collections (Transformers, Users)
    const transformers = await mongoose.connection.db.collection('transformers').find({}).toArray();
    const users = await mongoose.connection.db.collection('users').find({}).toArray();

    const backupData = {
      timestamp: new Date().toISOString(),
      transformers,
      users
    };

    const backupDir = path.join(__dirname, '../backups');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    const backupFile = path.join(backupDir, `backup_v1_${Date.now()}.json`);
    fs.writeFileSync(backupFile, JSON.stringify(backupData, null, 2));

    console.log(`Successfully backed up ${transformers.length} transformers and ${users.length} users to ${backupFile}`);
  } catch (err) {
    console.error('Backup failed:', err);
    throw err;
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  backup().then(() => process.exit(0)).catch(() => process.exit(1));
}

module.exports = backup;
