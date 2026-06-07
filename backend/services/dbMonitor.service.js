const mongoose = require('mongoose');
const DBMetric = require('../models/DBMetric');

// Limit maximum database size for demo/capacity calculations (e.g. 5GB free tier limit)
const MAX_DB_SIZE_MB = 5000; 

class DBMonitorService {
  constructor() {
    this.interval = null;
    this.lastOpCounts = null;
    this.lastTime = null;
  }

  start(io) {
    if (this.interval) return;
    
    // Poll every 60 seconds (enterprise safe rate)
    this.interval = setInterval(async () => {
      try {
        if (mongoose.connection.readyState !== 1) return;

        const db = mongoose.connection.db;
        const stats = await db.stats();
        let serverStatus = {};
        
        try {
          serverStatus = await db.admin().serverStatus();
        } catch (e) {
          // If running without admin privileges (like some shared hosts), fail gracefully
          console.warn('Could not fetch serverStatus (requires admin privilege)');
        }

        const now = Date.now();
        let opsPerSecond = 0;
        
        if (serverStatus.opcounters && this.lastOpCounts) {
          const timeDiffSec = (now - this.lastTime) / 1000;
          const currentOps = serverStatus.opcounters.insert + serverStatus.opcounters.query + serverStatus.opcounters.update + serverStatus.opcounters.delete;
          const lastOps = this.lastOpCounts.insert + this.lastOpCounts.query + this.lastOpCounts.update + this.lastOpCounts.delete;
          
          if (timeDiffSec > 0) {
            opsPerSecond = Math.max(0, (currentOps - lastOps) / timeDiffSec);
          }
        }
        
        if (serverStatus.opcounters) {
          this.lastOpCounts = { ...serverStatus.opcounters };
          this.lastTime = now;
        }

        const storageSizeMB = stats.storageSize / (1024 * 1024);
        const dataSizeMB = stats.dataSize / (1024 * 1024);
        const indexSizeMB = stats.indexSize / (1024 * 1024);
        const utilizationPercent = Math.min(100, (storageSizeMB / MAX_DB_SIZE_MB) * 100);

        const metric = new DBMetric({
          storageSizeMB,
          dataSizeMB,
          indexSizeMB,
          collections: stats.collections,
          objects: stats.objects,
          opsPerSecond,
          avgLatencyMs: serverStatus.opLatencies ? (serverStatus.opLatencies.reads?.latency || 0) / 1000 : 0,
          utilizationPercent
        });

        await metric.save();

        // Broadcast to Dashboard UI via Websockets
        if (io) {
          io.emit('db_metrics', {
            utilizationPercent,
            storageSizeMB,
            opsPerSecond,
            collections: stats.collections,
            status: utilizationPercent >= 95 ? 'EMERGENCY' : utilizationPercent >= 85 ? 'CRITICAL' : utilizationPercent >= 70 ? 'WARNING' : 'NORMAL'
          });
        }
        
      } catch (error) {
        console.error('DB Monitor Error:', error.message);
      }
    }, 60000); 
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }
}

module.exports = new DBMonitorService();
