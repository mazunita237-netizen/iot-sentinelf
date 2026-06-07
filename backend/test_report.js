const mongoose = require('mongoose');
const { getReportDataSnapshot } = require('./controllers/reports.controller');
const { generatePDF } = require('./utils/pdfGenerator');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/iot-sentinel');
    console.log('Connected to DB');
    
    const startDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const endDate = new Date().toISOString();
    
    console.log('Taking snapshot...');
    const reportData = await getReportDataSnapshot(startDate, endDate, 'all');
    
    const filePath = path.join(__dirname, 'test.pdf');
    console.log('Generating PDF...');
    await generatePDF(reportData, filePath);
    
    console.log('Success! Output:', filePath);
    process.exit(0);
  } catch (err) {
    console.error('ERROR OCCURRED:', err);
    process.exit(1);
  }
})();
