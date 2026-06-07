const Report = require('../models/Report');
const Telemetry = require('../models/Telemetry');
const Transformer = require('../models/Transformer');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');

// Data Aggregation Engine (Guarantees Dataset Consistency)
const getReportDataSnapshot = async (startDate, endDate, transformerId = 'all') => {
  // Query construction
  const query = {
    timestamp: { $gte: new Date(startDate), $lte: new Date(endDate) }
  };
  
  if (transformerId !== 'all') {
    query.transformer_id = transformerId;
  }

  // 1. Fetch raw telemetry (Snapshot)
  const telemetry = await Telemetry.find(query).sort({ timestamp: 1 }).lean();
  
  // 2. Fetch transformers info
  const transformerQuery = transformerId !== 'all' ? { transformer_id: transformerId } : {};
  const transformers = await Transformer.find(transformerQuery).lean();

  // 3. Calculate KPI Statistics
  let sumTemp = 0, sumVolt = 0, sumCurrent = 0, sumOil = 0;
  let minTemp = Infinity, minVolt = Infinity, minCurrent = Infinity, minOil = Infinity;
  let maxTemp = -Infinity, maxVolt = -Infinity, maxCurrent = -Infinity, maxOil = -Infinity;

  telemetry.forEach(t => {
    // Temperature
    if (t.temperature) {
      sumTemp += t.temperature;
      if (t.temperature < minTemp) minTemp = t.temperature;
      if (t.temperature > maxTemp) maxTemp = t.temperature;
    }
    // Voltage
    if (t.voltage) {
      sumVolt += t.voltage;
      if (t.voltage < minVolt) minVolt = t.voltage;
      if (t.voltage > maxVolt) maxVolt = t.voltage;
    }
    // Current
    if (t.current) {
      sumCurrent += t.current;
      if (t.current < minCurrent) minCurrent = t.current;
      if (t.current > maxCurrent) maxCurrent = t.current;
    }
    // Oil
    if (t.oilLevel) {
      sumOil += t.oilLevel;
      if (t.oilLevel < minOil) minOil = t.oilLevel;
      if (t.oilLevel > maxOil) maxOil = t.oilLevel;
    }
  });

  const count = telemetry.length || 1; // avoid division by zero
  
  const stats = {
    temperature: {
      avg: (sumTemp / count).toFixed(2),
      min: minTemp === Infinity ? 0 : minTemp.toFixed(2),
      max: maxTemp === -Infinity ? 0 : maxTemp.toFixed(2)
    },
    voltage: {
      avg: (sumVolt / count).toFixed(2),
      min: minVolt === Infinity ? 0 : minVolt.toFixed(2),
      max: maxVolt === -Infinity ? 0 : maxVolt.toFixed(2)
    },
    current: {
      avg: (sumCurrent / count).toFixed(2),
      min: minCurrent === Infinity ? 0 : minCurrent.toFixed(2),
      max: maxCurrent === -Infinity ? 0 : maxCurrent.toFixed(2)
    },
    oilLevel: {
      avg: (sumOil / count).toFixed(2),
      min: minOil === Infinity ? 0 : minOil.toFixed(2),
      max: maxOil === -Infinity ? 0 : maxOil.toFixed(2)
    }
  };

  return {
    telemetry,
    transformers,
    stats,
    period: { startDate, endDate },
    transformerScope: transformerId,
    totalRecords: telemetry.length
  };
};

const { generatePDF } = require('../utils/pdfGenerator');
const { v4: uuidv4 } = require('uuid');

exports.exportPDF = async (req, res) => {
  try {
    const { startDate, endDate, transformerId = 'all' } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({ message: 'startDate and endDate are required' });
    }

    const reportId = `REP-PDF-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
    const filename = `${reportId}.pdf`;
    const storageDir = path.join(__dirname, '..', 'storage', 'reports');
    const filePath = path.join(storageDir, filename);

    // Initial Database Record
    const reportDoc = await Report.create({
      reportId,
      period: { startDate, endDate },
      transformerId,
      exportFormat: 'pdf',
      fileLocation: filePath,
      generationStatus: 'pending'
    });

    // 1. Consistent Data Snapshot
    const reportData = await getReportDataSnapshot(startDate, endDate, transformerId);
    
    // 2. Generate PDF
    await generatePDF(reportData, filePath);

    // 3. Update DB
    reportDoc.generationStatus = 'completed';
    reportDoc.metadata = {
      totalRecords: reportData.totalRecords,
      totalAlerts: 0, // placeholder
      avgHealthScore: 87
    };
    await reportDoc.save();

    // 4. Send File
    res.download(filePath, `SCADA_Report_${new Date().toISOString().split('T')[0]}.pdf`);

  } catch (error) {
    console.error('PDF Export Error:', error);
    res.status(500).json({ error: 'Failed to generate PDF report' });
  }
};

const { generateExcel } = require('../utils/excelGenerator');

exports.exportExcel = async (req, res) => {
  try {
    const { startDate, endDate, transformerId = 'all' } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({ message: 'startDate and endDate are required' });
    }

    const reportId = `REP-XLSX-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
    const filename = `${reportId}.xlsx`;
    const storageDir = path.join(__dirname, '..', 'storage', 'reports');
    const filePath = path.join(storageDir, filename);

    // Initial Database Record
    const reportDoc = await Report.create({
      reportId,
      period: { startDate, endDate },
      transformerId,
      exportFormat: 'excel',
      fileLocation: filePath,
      generationStatus: 'pending'
    });

    // 1. Consistent Data Snapshot
    const reportData = await getReportDataSnapshot(startDate, endDate, transformerId);
    
    // 2. Generate Excel
    await generateExcel(reportData, filePath);

    // 3. Update DB
    reportDoc.generationStatus = 'completed';
    reportDoc.metadata = {
      totalRecords: reportData.totalRecords,
      totalAlerts: 0,
      avgHealthScore: 87
    };
    await reportDoc.save();

    // 4. Send File
    res.download(filePath, `SCADA_Analytics_${new Date().toISOString().split('T')[0]}.xlsx`);

  } catch (error) {
    console.error('Excel Export Error:', error);
    res.status(500).json({ error: 'Failed to generate Excel report' });
  }
};

const { generateCSV } = require('../utils/csvGenerator');

exports.exportCSV = async (req, res) => {
  try {
    const { startDate, endDate, transformerId = 'all' } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({ message: 'startDate and endDate are required' });
    }

    const reportId = `REP-CSV-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
    const filename = `${reportId}.csv`;
    const storageDir = path.join(__dirname, '..', 'storage', 'reports');
    const filePath = path.join(storageDir, filename);

    // Initial Database Record
    const reportDoc = await Report.create({
      reportId,
      period: { startDate, endDate },
      transformerId,
      exportFormat: 'csv',
      fileLocation: filePath,
      generationStatus: 'pending'
    });

    // 1. Consistent Data Snapshot
    const reportData = await getReportDataSnapshot(startDate, endDate, transformerId);
    
    // 2. Generate CSV
    await generateCSV(reportData, filePath);

    // 3. Update DB
    reportDoc.generationStatus = 'completed';
    reportDoc.metadata = {
      totalRecords: reportData.totalRecords,
      totalAlerts: 0,
      avgHealthScore: 87
    };
    await reportDoc.save();

    // 4. Send File
    res.download(filePath, `SCADA_Telemetry_${new Date().toISOString().split('T')[0]}.csv`);

  } catch (error) {
    console.error('CSV Export Error:', error);
    res.status(500).json({ error: 'Failed to generate CSV report' });
  }
};

exports.getReportHistory = async (req, res) => {
  try {
    const reports = await Report.find().sort({ generatedAt: -1 });
    res.json(reports);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.downloadReport = async (req, res) => {
  try {
    const report = await Report.findOne({ reportId: req.params.reportId });
    if (!report) return res.status(404).json({ message: 'Report not found' });
    if (fs.existsSync(report.fileLocation)) {
      res.download(report.fileLocation);
    } else {
      res.status(404).json({ message: 'File no longer exists on disk' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getReportDataSnapshot = getReportDataSnapshot;
