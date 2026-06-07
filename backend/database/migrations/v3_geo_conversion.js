const mongoose = require('mongoose');

const DB_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/sentinel_iot';

async function migrateGeoJSON() {
  console.log('--- Phase 3A: v3 GeoJSON Conversion ---');
  try {
    await mongoose.connect(DB_URI);
    console.log('Connected to Database.');

    const db = mongoose.connection.db;
    const transformers = await db.collection('transformers').find({}).toArray();

    let updatedCount = 0;
    for (const t of transformers) {
      // Default coordinates for Cameroon (Yaounde roughly) if location is unknown or missing
      let lat = 3.8480;
      let lng = 11.5021;

      // In the legacy system, 'location' was a generic String (e.g., 'Yaounde, Cameroon')
      // If we had a way to geocode it here we would, but for migration, we assign a default GeoJSON Point
      
      const geoLocation = {
        type: 'Point',
        coordinates: [lng, lat] // GeoJSON requires [longitude, latitude]
      };

      await db.collection('transformers').updateOne(
        { _id: t._id },
        { 
          $set: { geoLocation },
          // Optionally unset the old string location, but we'll keep it as a human-readable 'address' for now
        }
      );
      updatedCount++;
    }

    // Create the 2dsphere index for GIS queries
    console.log('Creating 2dsphere index on geoLocation...');
    await db.collection('transformers').createIndex({ geoLocation: "2dsphere" });

    console.log(`Successfully converted ${updatedCount} transformers to GeoJSON Point format and built 2dsphere index.`);
  } catch (err) {
    console.error('Migration failed:', err);
    throw err;
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  migrateGeoJSON().then(() => process.exit(0)).catch(() => process.exit(1));
}

module.exports = migrateGeoJSON;
