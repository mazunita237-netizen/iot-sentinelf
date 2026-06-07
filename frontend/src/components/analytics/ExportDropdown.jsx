import React, { useState, useRef, useEffect } from 'react';
import { Download, FileText, FileSpreadsheet, FileBox, Loader2, ChevronDown } from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../../config';

const ExportDropdown = ({ timeRangeHours }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(null); // 'pdf', 'excel', 'csv', or null
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleExport = async (format) => {
    try {
      setIsExporting(format);
      setIsOpen(false);

      const endDate = new Date().toISOString();
      const startDate = new Date(Date.now() - timeRangeHours * 60 * 60 * 1000).toISOString();
      const token = localStorage.getItem('token');

      const response = await axios.get(`${API_URL}/api/reports/${format}`, {
        params: { startDate, endDate, transformerId: 'all' },
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob'
      });

      // Extract filename from headers if possible, else default
      const contentDisposition = response.headers['content-disposition'];
      let filename = `SCADA_Report_${format.toUpperCase()}.${format === 'excel' ? 'xlsx' : format}`;
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="?([^"]+)"?/);
        if (filenameMatch && filenameMatch.length >= 2) {
          filename = filenameMatch[1];
        }
      }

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
      console.error('Export failed:', error);
      alert('Failed to generate report. Please try again.');
    } finally {
      setIsExporting(null);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => isExporting ? null : setIsOpen(!isOpen)}
        disabled={!!isExporting}
        className="flex items-center gap-2 px-4 py-2 rounded-xl border border-brand-border/60 bg-brand-bg hover:bg-brand-purple/10 text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-wait"
      >
        {isExporting ? (
          <><Loader2 size={16} className="text-brand-purple animate-spin" /> Generating {isExporting.toUpperCase()}...</>
        ) : (
          <><Download size={16} className="text-brand-blue" /> Export Report <ChevronDown size={14} className="ml-1" /></>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 rounded-xl border border-brand-border/60 bg-[#0b1020] shadow-2xl overflow-hidden z-50">
          <div className="py-1">
            <button
              onClick={() => handleExport('pdf')}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm text-brand-text hover:bg-brand-purple/20 transition-colors"
            >
              <FileText size={16} className="text-red-400" /> Export PDF Report
            </button>
            <button
              onClick={() => handleExport('excel')}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm text-brand-text hover:bg-brand-purple/20 transition-colors"
            >
              <FileSpreadsheet size={16} className="text-green-400" /> Export Excel Analytics
            </button>
            <button
              onClick={() => handleExport('csv')}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm text-brand-text hover:bg-brand-purple/20 transition-colors"
            >
              <FileBox size={16} className="text-blue-400" /> Export CSV Raw
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExportDropdown;
