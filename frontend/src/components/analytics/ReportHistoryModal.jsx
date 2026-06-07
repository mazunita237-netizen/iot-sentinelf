import React, { useState, useEffect } from 'react';
import { X, FileText, FileSpreadsheet, FileBox, Download, Clock, Database, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../../config';

const ReportHistoryModal = ({ isOpen, onClose }) => {
  const [reports, setReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      fetchHistory();
    }
  }, [isOpen]);

  const fetchHistory = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/api/reports/history`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReports(res.data);
    } catch (error) {
      console.error('Failed to fetch report history', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async (report) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/reports/download/${report.reportId}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob'
      });

      let ext = report.exportFormat === 'excel' ? 'xlsx' : report.exportFormat;
      const filename = `SCADA_Archive_${report.reportId}.${ext}`;

      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
      alert('File may no longer exist on the server.');
    }
  };

  const getFormatIcon = (format) => {
    switch(format) {
      case 'pdf': return <FileText size={18} className="text-red-400" />;
      case 'excel': return <FileSpreadsheet size={18} className="text-green-400" />;
      case 'csv': return <FileBox size={18} className="text-blue-400" />;
      default: return <FileText size={18} />;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-[#0b1020] border border-brand-purple/30 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-brand-border/30 bg-brand-bg/50">
          <div>
            <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
              <Clock className="text-brand-purple" /> Report Archive
            </h2>
            <p className="text-xs font-mono text-brand-text-muted mt-1 uppercase tracking-wider">
              Previously Generated Analytics Reports
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-brand-purple/20 text-brand-text-muted hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {isLoading ? (
            <div className="flex justify-center py-10">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-purple"></div>
            </div>
          ) : reports.length === 0 ? (
            <div className="text-center py-12">
              <Database size={40} className="mx-auto text-brand-text-muted mb-4 opacity-50" />
              <p className="text-brand-text">No reports have been generated yet.</p>
              <p className="text-xs text-brand-text-muted mt-2">Use the Export Report dropdown to generate your first SCADA report.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {reports.map((report) => (
                <div key={report._id} className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-xl border border-brand-border/30 bg-brand-bg/30 hover:bg-brand-purple/5 transition-colors gap-4">
                  
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-brand-bg border border-brand-border/50">
                      {getFormatIcon(report.exportFormat)}
                    </div>
                    <div>
                      <h4 className="font-semibold text-white font-mono text-sm">{report.reportId}</h4>
                      <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-brand-text-muted">
                        <span className="flex items-center gap-1">
                          <Clock size={12} /> {new Date(report.generatedAt).toLocaleString()}
                        </span>
                        {report.metadata && (
                          <span className="flex items-center gap-1 text-brand-cyan">
                            <Database size={12} /> {report.metadata.totalRecords} Records
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {report.generationStatus === 'pending' ? (
                      <span className="text-xs text-yellow-400 animate-pulse flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-yellow-400"></div> Generating...
                      </span>
                    ) : report.generationStatus === 'failed' ? (
                      <span className="text-xs text-red-400 flex items-center gap-1">
                        <AlertCircle size={14} /> Failed
                      </span>
                    ) : (
                      <button
                        onClick={() => handleDownload(report)}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-purple/20 text-brand-purple hover:bg-brand-purple hover:text-white transition-all text-sm font-semibold"
                      >
                        <Download size={14} /> Download
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportHistoryModal;
