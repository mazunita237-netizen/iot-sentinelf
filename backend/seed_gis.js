const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Transformer = require('./models/Transformer');

dotenv.config();

const regions = [
  { name: 'Centre', bounds: [[3.2, 10.5], [5.5, 12.8]], cities: ['Yaounde', 'Mbalmayo', 'Bafia'] },
  { name: 'Littoral', bounds: [[3.5, 9.5], [5.0, 10.5]], cities: ['Douala', 'Edea', 'Nkongsamba'] },
  { name: 'North', bounds: [[7.0, 13.0], [10.0, 15.0]], cities: ['Garoua', 'Guider', 'Figuil'] },
  { name: 'Far North', bounds: [[10.0, 13.5], [13.0, 15.5]], cities: ['Maroua', 'Kousseri', 'Mokolo'] },
  { name: 'South', bounds: [[2.2, 9.8], [3.5, 13.5]], cities: ['Ebolowa', 'Kribi', 'Sangmelima'] },
  { name: 'East', bounds: [[3.0, 12.5], [6.0, 16.0]], cities: ['Bertoua', 'Batouri', 'Abong-Mbang'] },
  { name: 'West', bounds: [[5.0, 9.8], [6.0, 11.0]], cities: ['Bafoussam', 'Dschang', 'Foumban'] },
  { name: 'North West', bounds: [[5.5, 9.5], [7.0, 11.2]], cities: ['Bamenda', 'Kumbo', 'Wum'] },
  { name: 'South West', bounds: [[4.0, 8.5], [6.0, 9.8]], cities: ['Buea', 'Limbe', 'Kumba'] },
  { name: 'Adamawa', bounds: [[6.0, 11.5], [8.0, 15.0]], cities: ['Ngaoundere', 'Banyo', 'Meiganga'] }
];

const statuses = ['online', 'online', 'online', 'warning', 'critical', 'offline'];

const randomInRange = (min, max) => Math.random() * (max - min) + min;

const seedGIS = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/iotsentinel');
    console.log('Connected to DB. Clearing old transformers...');
    await Transformer.deleteMany({});

    const dummyTransformers = [];
    let idCounter = 1;

    for (const region of regions) {
      // Create 20 transformers per region (200 total)
      for (let i = 0; i < 20; i++) {
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        const healthScore = status === 'critical' ? randomInRange(20, 50) : status === 'warning' ? randomInRange(50, 80) : randomInRange(80, 100);
        
        // Leaflet expects [lat, lng] for markers, but our old GIS Map passed it differently.
        // Actually, MongoDB GeoJSON is [lng, lat]. Let's just generate raw lat and lng properties and then formulate it later,
        // Wait, the existing map reads `t.geoLocation?.coordinates || [11.5021, 3.8480]`. (Which is [lng, lat]).
        const lat = randomInRange(region.bounds[0][0], region.bounds[1][0]);
        const lng = randomInRange(region.bounds[0][1], region.bounds[1][1]);
        
        dummyTransformers.push({
          transformer_id: `TRF-${region.name.substring(0, 3).toUpperCase()}-${String(idCounter).padStart(4, '0')}`,
          name: `${region.cities[Math.floor(Math.random() * region.cities.length)]} Substation ${i+1}`,
          location: region.cities[Math.floor(Math.random() * region.cities.length)],
          region: region.name,
          status: status,
          healthScore: Math.floor(healthScore),
          capacity: [250, 500, 1000][Math.floor(Math.random() * 3)],
          lastMaintenanceDate: new Date(Date.now() - randomInRange(1, 100) * 24 * 60 * 60 * 1000),
          statusHistory: [
            { status: 'online', timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), reason: 'Routine start' },
            { status: status, timestamp: new Date(), reason: 'Current state' }
          ],
          // Mongoose schema doesn't have geoLocation by default unless we add it or use mixed.
          // In the controller, we can simulate telemetry or we can just append it via the frontend.
          // Let's add geoLocation directly (Mongoose will save it as Mixed if schema has { strict: false } or we just alter schema).
          // Wait, Transformer schema doesn't have geoLocation! It only has `location` string.
          // Let's fix that.
        });
        idCounter++;
      }
    }

    await Transformer.insertMany(dummyTransformers);
    console.log(`Seeded ${dummyTransformers.length} transformers.`);
    
    // Quick schema fix for geoLocation
    await mongoose.connection.collection('transformers').updateMany(
      {},
      [{
        $set: {
          geoLocation: {
            type: 'Point',
            coordinates: [
              { $add: [ 8, { $multiply: [ { $rand: {} }, 8 ] } ] }, // lng: 8 to 16
              { $add: [ 2, { $multiply: [ { $rand: {} }, 11 ] } ] } // lat: 2 to 13
            ]
          }
        }
      }]
    );
    console.log('Added geo coordinates to all.');

    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
};

seedGIS();
