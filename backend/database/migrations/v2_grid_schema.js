const mongoose = require('mongoose');

const DB_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/sentinel_iot';

async function safeCreateCollection(db, name) {
  try {
    await db.createCollection(name);
  } catch (err) {
    if (err.code !== 48 && err.codeName !== 'NamespaceExists' && !err.message.includes('already exists')) {
      throw err;
    }
  }
}

async function migrateGridSchema() {
  console.log('--- Phase 3A: v2 Grid Schema Migration ---');
  try {
    await mongoose.connect(DB_URI);
    console.log('Connected to Database.');

    const db = mongoose.connection.db;

    // 1. Create new hierarchical collections if they don't exist
    const collections = await db.listCollections().toArray();
    const colNames = collections.map(c => c.name);

    if (!colNames.includes('substations')) await safeCreateCollection(db, 'substations');
    if (!colNames.includes('feeders')) await safeCreateCollection(db, 'feeders');
    if (!colNames.includes('grid_events')) await safeCreateCollection(db, 'grid_events');

    // 2. Map existing transformers to a default grid hierarchy
    const transformers = await db.collection('transformers').find({}).toArray();
    
    // Create a default Substation and Feeder for legacy transformers to attach to
    let defaultSubstation = await db.collection('substations').findOne({ code: 'SUB-DEFAULT' });
    if (!defaultSubstation) {
      const res = await db.collection('substations').insertOne({
        name: 'Legacy Default Substation',
        code: 'SUB-DEFAULT',
        regionId: 'REG-DEFAULT',
        createdAt: new Date(),
        updatedAt: new Date()
      });
      defaultSubstation = { _id: res.insertedId };
    }

    let defaultFeeder = await db.collection('feeders').findOne({ code: 'FDR-DEFAULT' });
    if (!defaultFeeder) {
      const res = await db.collection('feeders').insertOne({
        name: 'Legacy Default Feeder',
        code: 'FDR-DEFAULT',
        substationId: defaultSubstation._id,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      defaultFeeder = { _id: res.insertedId };
    }

    // 3. Update Transformers to include Grid Hierarchy IDs & Status Enums
    let updatedCount = 0;
    for (const t of transformers) {
      const statusMapping = {
        'online': 'ONLINE',
        'offline': 'OFFLINE',
        'warning': 'WARNING',
        'critical': 'FAULT',
        'pending': 'MAINTENANCE'
      };
      
      const newStatus = statusMapping[t.status] || 'OFFLINE';

      await db.collection('transformers').updateOne(
        { _id: t._id },
        { 
          $set: {
            regionId: 'REG-DEFAULT',
            substationId: defaultSubstation._id.toString(),
            feederId: defaultFeeder._id.toString(),
            status: newStatus,
            firmwareVersion: t.firmwareVersion || '1.0.0',
            lastSeen: t.lastActive || new Date(),
            updatedAt: new Date()
          }
        }
      );
      updatedCount++;
    }

    console.log(`Successfully mapped ${updatedCount} transformers to the new grid hierarchy.`);
  } catch (err) {
    console.error('Migration failed:', err);
    throw err;
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  migrateGridSchema().then(() => process.exit(0)).catch(() => process.exit(1));
}

module.exports = migrateGridSchema;
