const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const DB_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/sentinel_iot';

async function rollback(backupFilename) {
  console.log('--- Phase 3A: Rollback to v1 Backup ---');
  try {
    if (!backupFilename) {
      throw new Error('Please provide the backup filename to restore (e.g. backup_v1_12345.json)');
    }

    const backupFile = path.join(__dirname, '../backups', backupFilename);
    if (!fs.existsSync(backupFile)) {
      throw new Error(`Backup file not found at ${backupFile}`);
    }

    const backupData = JSON.parse(fs.readFileSync(backupFile, 'utf-8'));

    await mongoose.connect(DB_URI);
    console.log('Connected to Database.');

    const db = mongoose.connection.db;

    // Drop current collections to restore cleanly
    const collections = await db.listCollections().toArray();
    for (const c of collections) {
      console.log(`Dropping collection ${c.name}...`);
      await db.collection(c.name).drop();
    }

    // Restore Transformers
    if (backupData.transformers && backupData.transformers.length > 0) {
      // Re-hydrate ObjectIds from strings
      const transformersToInsert = backupData.transformers.map(t => ({
        ...t,
        _id: new mongoose.Types.ObjectId(t._id),
        lastActive: t.lastActive ? new Date(t.lastActive) : new Date(),
        createdAt: t.createdAt ? new Date(t.createdAt) : new Date(),
        updatedAt: t.updatedAt ? new Date(t.updatedAt) : new Date()
      }));
      await db.collection('transformers').insertMany(transformersToInsert);
      console.log(`Restored ${backupData.transformers.length} transformers.`);
    }

    // Restore Users
    if (backupData.users && backupData.users.length > 0) {
      const usersToInsert = backupData.users.map(u => ({
        ...u,
        _id: new mongoose.Types.ObjectId(u._id)
      }));
      await db.collection('users').insertMany(usersToInsert);
      console.log(`Restored ${backupData.users.length} users.`);
    }

    console.log('Rollback completed successfully.');
  } catch (err) {
    console.error('Rollback failed:', err);
    throw err;
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  const fileArg = process.argv[2];
  rollback(fileArg).then(() => process.exit(0)).catch(() => process.exit(1));
}

module.exports = rollback;
