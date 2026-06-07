const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const reportsController = require('../controllers/reports.controller');

// All report generation routes are protected
router.use(protect);

// Export Routes
router.get('/pdf', reportsController.exportPDF);
router.get('/excel', reportsController.exportExcel);
router.get('/csv', reportsController.exportCSV);

// History Routes
router.get('/history', reportsController.getReportHistory);
router.get('/download/:reportId', reportsController.downloadReport);

module.exports = router;
