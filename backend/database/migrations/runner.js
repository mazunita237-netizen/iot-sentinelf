const mongoose = require('mongoose');

async function safeCreateCollection(db, name) {
  try {
    await db.createCollection(name);
  } catch (err) {
    if (err.code !== 48 && err.codeName !== 'NamespaceExists' && !err.message.includes('already exists')) {
      throw err;
    }
  }
}

async function executeMigrations() {
  console.log('--- Executing In-Memory Bootstrapping / Migrations ---');
  
  const db = mongoose.connection.db;
  const collections = await db.listCollections().toArray();
  const colNames = collections.map(c => c.name);

  // 1. Create Hierarchical Collections
  if (!colNames.includes('substations')) await safeCreateCollection(db, 'substations');
  if (!colNames.includes('feeders')) await safeCreateCollection(db, 'feeders');
  if (!colNames.includes('grid_events')) await safeCreateCollection(db, 'grid_events');

  // 2. Create Default Grid Topology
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

  // 3. Migrate any seeded legacy transformers
  const transformers = await db.collection('transformers').find({}).toArray();
  let updatedCount = 0;
  for (const t of transformers) {
    if (!t.regionId) {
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
            updatedAt: new Date(),
            geoLocation: {
              type: 'Point',
              coordinates: [11.5021, 3.8480]
            }
          }
        }
      );
      updatedCount++;
    }
  }
  
  try {
    await db.collection('transformers').createIndex({ geoLocation: "2dsphere" });
    console.log('2dsphere index created on transformers.');
  } catch (e) {
    console.log('Could not create 2dsphere index (possibly already exists).');
  }

  console.log(`Bootstrapped grid topology and migrated ${updatedCount} transformers.`);
}

module.exports = { executeMigrations };
