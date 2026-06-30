const mongoose = require('mongoose');
const Transformer = require('./transformer.model');
const TelemetryCurrent = require('./telemetry-current.model');
const TelemetryHistory = require('./telemetry-history.model');
const { eventBus, SYSTEM_EVENTS } = require('../../shared/events/eventBus');

// Digital Twin Event Processor
class TransformerService {
  constructor() {
    this.setupEventListeners();
  }

  setupEventListeners() {
    eventBus.on(SYSTEM_EVENTS.MQTT_TELEMETRY_RECEIVED, async (data) => {
      await this.processTelemetry(data);
    });
  }

  async processTelemetry({ region, substation, transformerCode, payload, timestamp, deviceId }) {
    try {
      // 1. Find Transformer by Code/ID
      // The old schema uses transformer_id, the new uses transformerCode. We must support whichever is active.
      let transformer = await Transformer.findOne({ 
        $or: [ { transformer_id: transformerCode }, { transformerCode: transformerCode } ] 
      });
      
      // Strict verification: Ensure there is a registered active/provisioned device assigned to this transformer
      const Device = require('../../models/Device');
      let device = null;
      if (deviceId) {
        device = await Device.findOne({ deviceId });
      } else if (transformer) {
        device = await Device.findOne({ assignedTransformer: transformer.transformer_id || transformer.transformerCode });
      } else {
        device = await Device.findOne({ assignedTransformer: transformerCode });
      }

      if (!device || !['ACTIVE', 'SIMULATION', 'OFFLINE', 'FAULT'].includes(device.activationStatus)) {
        console.warn(`[Digital Twin] Dropping telemetry for ${transformerCode}: No active/provisioned device registered.`);
        return;
      }
      
      if (!transformer) {
        console.warn(`[Digital Twin] Telemetry received for unknown transformer: ${transformerCode}. Auto-registering...`);
        
        try {
          const db = mongoose.connection.db;
          const statusOptions = Transformer.schema.path('status').enumValues;
          const activeStatus = statusOptions.includes('ACTIVE') ? 'ACTIVE' : (statusOptions.includes('ONLINE') ? 'ONLINE' : 'online');
          
          const createData = {
            transformerCode: transformerCode,
            name: `Auto-Registered ${transformerCode}`,
            status: activeStatus,
            healthScore: 100,
            mqttTopic: `sentinel/transformers/${transformerCode}`
          };

          // Handle legacy schema field
          if (Transformer.schema.path('transformer_id')) {
            createData.transformer_id = transformerCode;
          }

          // Handle new modular schema requirements
          if (Transformer.schema.path('regionId')) {
            const defaultSub = await db.collection('substations').findOne({ code: 'SUB-DEFAULT' });
            const defaultFdr = await db.collection('feeders').findOne({ code: 'FDR-DEFAULT' });
            
            createData.regionId = 'REG-DEFAULT';
            createData.substationId = defaultSub ? defaultSub._id : new mongoose.Types.ObjectId();
            createData.feederId = defaultFdr ? defaultFdr._id : new mongoose.Types.ObjectId();
            createData.geoLocation = {
              type: 'Point',
              coordinates: [11.5021, 3.8480]
            };
          }

          transformer = await Transformer.create(createData);
        } catch (createErr) {
          console.error("Auto-registration failed:", createErr);
          return;
        }
      }

      // 2. Health & Status Engine (Simplified for Digital Twin)
      const statusOptions = Transformer.schema.path('status').enumValues;
      let currentStatus = statusOptions.includes('ACTIVE') ? 'ACTIVE' : 'ONLINE';
      let faultProb = 0;
      let health = 100;

      if (payload.temperature > 85 || payload.oilLevel < 30) {
        currentStatus = statusOptions.includes('CRITICAL') ? 'CRITICAL' : 'FAULT';
        faultProb = 85;
        health = 30;
      } else if (payload.temperature > 70 || payload.oilLevel < 50) {
        currentStatus = 'WARNING';
        faultProb = 45;
        health = 65;
      }

      // 3. Update Transformer State (Digital Twin Sync)
      transformer.status = currentStatus;
      transformer.healthScore = health;
      if (transformer.faultProbability !== undefined) transformer.faultProbability = faultProb;
      transformer.lastSeen = new Date();
      transformer.lastActive = new Date();
      await transformer.save();

      // Normalize telemetry payload from Wokwi or other sources
      const standardizedTelemetry = {
        transformer_id: transformerCode, // Send standard ID expected by frontend
        transformerCode: transformerCode,
        voltage: payload.voltage || payload.v || 0,
        current: payload.current || payload.c || 0,
        loadKW: payload.loadKW || payload.load || 0,
        temperature: payload.temperature || payload.temp || 0,
        oilLevel: payload.oilLevel || payload.oil || 100,
        timestamp
      };

      // 4. Update Current Telemetry
      await TelemetryCurrent.findOneAndUpdate(
        { transformerId: transformer._id },
        { $set: { ...standardizedTelemetry, transformerId: transformer._id } },
        { upsert: true }
      );

      // 5. Store Historical Telemetry
      await TelemetryHistory.create({
        ...standardizedTelemetry,
        transformerId: transformer._id
      });

      const digitalTwinUpdate = {
        transformerId: transformerCode, // Frontend identifies by code 'TRF-DEMO-01'
        transformerCode: transformerCode,
        status: transformer.status,
        healthScore: transformer.healthScore,
        telemetry: standardizedTelemetry,
        geoLocation: transformer.geoLocation
      };

      // 5.5 Trigger Legacy Alert Engine for SMS / DB Persistance
      try {
        const { checkThresholds } = require('../../services/alertEngine');
        await checkThresholds(standardizedTelemetry);
      } catch (err) {
        console.error(`[Digital Twin] Failed to process SMS/Email alerts:`, err);
      }

      console.log(`[2] EVENT EMITTED: DIGITAL_TWIN_UPDATED for ${transformerCode}`, digitalTwinUpdate.telemetry);

      // 6. Emit Digital Twin Update for GIS and WebSocket sync
      eventBus.emit(SYSTEM_EVENTS.DIGITAL_TWIN_UPDATED, digitalTwinUpdate);

    } catch (err) {
      console.error(`[Digital Twin] Error processing telemetry for ${transformerCode}:`, err);
    }
  }
}

// Instantiate singleton service
const transformerService = new TransformerService();

module.exports = transformerService;
