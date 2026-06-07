const { generatePDF } = require('./utils/pdfGenerator');
const path = require('path');

const mockData = {
  telemetry: [
    { timestamp: new Date().toISOString(), temperature: 40, voltage: 11.2, current: 200, oilLevel: 80 }
  ],
  transformers: [
    { transformer_id: 'TR-001', healthScore: 90, status: 'online' }
  ],
  stats: {
    temperature: { avg: '40.0', min: '40.0', max: '40.0' },
    voltage: { avg: '11.2', min: '11.2', max: '11.2' },
    current: { avg: '200.0', min: '200.0', max: '200.0' },
    oilLevel: { avg: '80.0', min: '80.0', max: '80.0' }
  },
  period: { startDate: new Date().toISOString(), endDate: new Date().toISOString() },
  transformerScope: 'all',
  totalRecords: 1
};

generatePDF(mockData, path.join(__dirname, 'test.pdf'))
  .then(() => { console.log('PDF generated successfully'); process.exit(0); })
  .catch(err => { console.error('PDF generation error:', err); process.exit(1); });
