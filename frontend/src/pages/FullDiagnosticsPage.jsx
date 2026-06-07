import { useState, useEffect, useContext, useRef } from 'react';
import { motion } from 'framer-motion';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, AlertTriangle, Activity, Thermometer, Zap, 
  Download, Loader2, Cpu, ShieldAlert, FileText 
} from 'lucide-react';
import { 
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler, Legend 
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { SocketContext } from '../context/SocketContext';
import { API_URL } from '../config';
import { format } from 'date-fns';
import html2pdf from 'html2pdf.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler, Legend);

const FullDiagnosticsPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const socket = useContext(SocketContext);
  const printRef = useRef(null);
  
  // Try to use transformer passed in state, otherwise fallback to id
  const transformer = location.state?.transformer || { transformer_id: id };

  const [telemetryHistory, setTelemetryHistory] = useState([]);
  const [diagnostics, setDiagnostics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      if (!transformer?.transformer_id) return;
      
      setIsLoading(true);
      setError(null);
      
      try {
        const token = localStorage.getItem('token');
        const headers = { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' };

        // 1. Fetch AI Diagnostics
        const diagRes = await fetch(`${API_URL}/api/transformers/ai/diagnostics`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ transformer_id: transformer.transformer_id })
        });
        
        if (!diagRes.ok) throw new Error('Failed to fetch diagnostics');
        const diagData = await diagRes.json();
        
        // 2. Fetch Historical Telemetry
        const histRes = await fetch(`${API_URL}/api/telemetry/${transformer.transformer_id}?limit=50`, {
          headers
        });
        
        if (!histRes.ok) throw new Error('Failed to fetch telemetry history');
        const histData = await histRes.json();

        if (mounted) {
          setDiagnostics(diagData);
          setTelemetryHistory(histData.map(d => ({
            ...d,
            timeLabel: format(new Date(d.timestamp), 'HH:mm:ss')
          })));
          setIsLoading(false);
        }
      } catch (err) {
        if (mounted) {
          setError(err.message);
          setIsLoading(false);
        }
      }
    };

    fetchData();

    return () => { mounted = false; };
  }, [transformer?.transformer_id]);

  // Realtime Socket Updates
  useEffect(() => {
    if (!socket || !transformer?.transformer_id) return;

    const handleTelemetry = (data) => {
      if (data.transformer_id === transformer.transformer_id) {
        setTelemetryHistory(prev => {
          const newData = [...prev, { ...data, timeLabel: format(new Date(), 'HH:mm:ss') }];
          if (newData.length > 50) newData.shift();
          return newData;
        });
        
        setDiagnostics(prev => prev ? { ...prev, diagnosticScore: data.healthScore || prev.diagnosticScore } : prev);
      }
    };

    socket.on('telemetry', handleTelemetry);
    return () => {
      socket.off('telemetry', handleTelemetry);
    };
  }, [socket, transformer?.transformer_id]);

  const handleExportPDF = () => {
    if (!printRef.current) return;
    setIsExporting(true);

    const opt = {
      margin:       10,
      filename:     `Diagnostics_${transformer.transformer_id}_${format(new Date(), 'yyyyMMdd_HHmm')}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, logging: false },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    setTimeout(() => {
      html2pdf().set(opt).from(printRef.current).save().then(() => {
        setIsExporting(false);
      }).catch(err => {
        console.error('PDF Export error:', err);
        setIsExporting(false);
      });
    }, 100);
  };

  const riskLevel = diagnostics?.diagnosticScore < 50 ? 'Critical' 
                  : diagnostics?.diagnosticScore < 70 ? 'High Risk' 
                  : diagnostics?.diagnosticScore < 90 ? 'Warning' 
                  : 'Healthy';
  
  const riskColor = diagnostics?.diagnosticScore < 50 ? 'text-brand-red border-brand-red bg-brand-red/10' 
                  : diagnostics?.diagnosticScore < 70 ? 'text-brand-orange border-brand-orange bg-brand-orange/10' 
                  : diagnostics?.diagnosticScore < 90 ? 'text-brand-yellow border-brand-yellow bg-brand-yellow/10' 
                  : 'text-brand-green border-brand-green bg-brand-green/10';

  const failureProb = Math.max(0, 100 - (diagnostics?.diagnosticScore || 100));

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        titleColor: '#8b5cf6',
        bodyColor: '#e2e8f0',
        borderColor: 'rgba(139, 92, 246, 0.3)',
        borderWidth: 1,
        padding: 10,
        displayColors: true,
      }
    },
    scales: {
      x: {
        grid: { display: false, drawBorder: false },
        ticks: { color: 'rgba(255,255,255,0.4)', font: { size: 10 } }
      },
      y: {
        grid: { color: 'rgba(255,255,255,0.05)', drawBorder: false },
        ticks: { color: 'rgba(255,255,255,0.4)', font: { size: 10 } }
      }
    },
    interaction: { mode: 'nearest', axis: 'x', intersect: false },
  };

  const tempChartData = {
    labels: telemetryHistory.map(d => d.timeLabel),
    datasets: [{
      label: 'Temperature (°C)',
      data: telemetryHistory.map(d => d.temperature),
      borderColor: '#f59e0b',
      backgroundColor: 'rgba(245, 158, 11, 0.1)',
      borderWidth: 2,
      fill: true,
      tension: 0.4,
      pointRadius: 0,
      pointHoverRadius: 4,
    }]
  };

  const currentChartData = {
    labels: telemetryHistory.map(d => d.timeLabel),
    datasets: [{
      label: 'Current (A)',
      data: telemetryHistory.map(d => d.current),
      borderColor: '#8b5cf6',
      backgroundColor: 'rgba(139, 92, 246, 0.1)',
      borderWidth: 2,
      fill: true,
      tension: 0.4,
      pointRadius: 0,
      pointHoverRadius: 4,
    }]
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 h-full flex flex-col gap-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between glass-panel p-5 rounded-3xl border border-brand-purple/30 shadow-[0_0_50px_rgba(124,58,237,0.15)]">
        <div>
          <button 
            onClick={() => navigate(-1)} 
            className="flex items-center gap-2 text-brand-text-muted hover:text-brand-purple transition-colors text-sm mb-2 font-mono uppercase tracking-wider"
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-brand-text flex items-center gap-2">
            <Activity className="text-brand-purple" size={32} />
            Full Diagnostics
          </h2>
          <p className="text-sm font-mono text-brand-text-muted mt-1">
            {transformer?.name || transformer?.transformer_id} {transformer?.location ? `• ${transformer.location}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-3 mt-4 sm:mt-0">
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleExportPDF}
            disabled={isLoading || isExporting}
            className="flex items-center gap-2 px-5 py-3 rounded-xl border border-brand-border/60 bg-brand-panel hover:bg-brand-purple/20 text-brand-text-muted hover:text-brand-purple transition-all text-sm font-semibold shadow-lg"
          >
            {isExporting ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
            <span>{isExporting ? 'Exporting...' : 'Export PDF'}</span>
          </motion.button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 glass-panel rounded-3xl p-6 border border-brand-border/30 overflow-y-auto">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full gap-4">
            <Loader2 size={32} className="text-brand-purple animate-spin" />
            <p className="text-sm font-mono text-brand-text-muted animate-pulse">Running AI diagnostic models...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-full gap-4 text-brand-red">
            <AlertTriangle size={48} />
            <p className="text-sm font-mono">{error}</p>
          </div>
        ) : (
          <div ref={printRef} className="space-y-6">
            
            {/* Section 1: AI Health Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className={`col-span-1 md:col-span-1 glass-card p-6 rounded-2xl border ${riskColor} flex flex-col items-center justify-center text-center relative overflow-hidden shadow-xl`}>
                <div className="absolute -right-4 -top-4 w-32 h-32 bg-current opacity-10 rounded-full blur-3xl pointer-events-none" />
                <p className="text-xs font-mono uppercase tracking-widest mb-2 opacity-80">Health Score</p>
                <div className="text-6xl font-display font-bold mb-2">{diagnostics?.diagnosticScore || 100}</div>
                <div className="text-sm font-semibold px-4 py-1.5 rounded-full border border-current bg-current/10 uppercase tracking-widest">
                  {riskLevel}
                </div>
              </div>
              
              <div className="col-span-1 md:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="glass-card p-5 rounded-2xl border-brand-border/40 flex flex-col justify-between">
                  <div className="flex items-center gap-2 mb-2 text-brand-text-muted">
                    <ShieldAlert size={18} />
                    <span className="text-xs font-mono uppercase tracking-wider">Failure Probability</span>
                  </div>
                  <div>
                    <span className="text-4xl font-display font-bold text-brand-text">{failureProb.toFixed(1)}%</span>
                    <div className="w-full h-1.5 mt-3 bg-brand-bg/50 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-brand-green via-brand-orange to-brand-red" style={{ width: `${failureProb}%` }} />
                    </div>
                  </div>
                </div>
                
                <div className="glass-card p-5 rounded-2xl border-brand-border/40 flex flex-col justify-between">
                  <div className="flex items-center gap-2 mb-2 text-brand-text-muted">
                    <Thermometer size={18} />
                    <span className="text-xs font-mono uppercase tracking-wider">Cooling Efficiency</span>
                  </div>
                  <span className="text-4xl font-display font-bold text-brand-blue">{diagnostics?.coolingEfficiency || 100}%</span>
                </div>

                <div className="glass-card p-5 rounded-2xl border-brand-border/40 flex flex-col justify-between">
                  <div className="flex items-center gap-2 mb-2 text-brand-text-muted">
                    <Cpu size={18} />
                    <span className="text-xs font-mono uppercase tracking-wider">Winding Stress</span>
                  </div>
                  <span className={`text-2xl font-display font-bold ${diagnostics?.windingStress === 'Critical' ? 'text-brand-red' : diagnostics?.windingStress === 'Elevated' ? 'text-brand-orange' : 'text-brand-green'}`}>
                    {diagnostics?.windingStress || 'Normal'}
                  </span>
                </div>
              </div>
            </div>

            {/* Section 2: Chart.js Graphs */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* Temperature Trend */}
              <div className="glass-card p-6 rounded-2xl border-brand-border/40">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-semibold text-brand-text flex items-center gap-2"><Thermometer size={18} className="text-brand-orange"/> Temperature Trend (°C)</h3>
                  <span className="flex items-center gap-1.5 text-xs text-brand-green font-mono animate-pulse"><span className="w-2 h-2 rounded-full bg-brand-green" /> Live</span>
                </div>
                <div className="h-[280px] w-full">
                  <Line options={chartOptions} data={tempChartData} />
                </div>
              </div>

              {/* Load / Current Behavior */}
              <div className="glass-card p-6 rounded-2xl border-brand-border/40">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-semibold text-brand-text flex items-center gap-2"><Zap size={18} className="text-brand-purple"/> Current Load Behavior (A)</h3>
                </div>
                <div className="h-[280px] w-full">
                  <Line options={chartOptions} data={currentChartData} />
                </div>
              </div>
            </div>

            {/* Section 3: AI Recommendations & Oil / DGA Analysis */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-2 glass-card p-6 rounded-2xl border-brand-border/40">
                <h3 className="text-base font-semibold text-brand-text mb-4 flex items-center gap-2"><FileText size={18} className="text-brand-blue" /> AI-Generated Recommendations</h3>
                <div className="p-5 rounded-xl bg-brand-panel border border-brand-border/50 shadow-inner">
                  <p className="text-base text-brand-text leading-relaxed">
                    {diagnostics?.recommendation || "No immediate action required. Continue routine telemetry polling."}
                  </p>
                </div>
                
                <div className="mt-5 grid grid-cols-2 gap-5">
                  <div className="p-4 rounded-xl bg-brand-bg/30 border border-brand-border/30">
                    <p className="text-xs font-mono text-brand-text-muted uppercase mb-2">Estimated Time Before Failure</p>
                    <p className={`text-base font-semibold ${failureProb > 50 ? 'text-brand-red' : failureProb > 20 ? 'text-brand-orange' : 'text-brand-green'}`}>
                      {failureProb > 80 ? '< 48 Hours' : failureProb > 50 ? '1-2 Weeks' : failureProb > 20 ? '1-3 Months' : '> 6 Months'}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-brand-bg/30 border border-brand-border/30">
                    <p className="text-xs font-mono text-brand-text-muted uppercase mb-2">Predicted Fault Type</p>
                    <p className="text-base font-semibold text-brand-text">
                      {failureProb > 50 ? 'Thermal Degradation / Arcing' : failureProb > 20 ? 'Accelerated Ageing' : 'None Detected'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="glass-card p-6 rounded-2xl border-brand-border/40">
                <h3 className="text-base font-semibold text-brand-text mb-5">Dissolved Gas Analysis (DGA)</h3>
                <div className="space-y-4">
                  {[
                    { label: 'Hydrogen (H2)', value: diagnostics?.dga?.hydrogen || 0, threshold: 50 },
                    { label: 'Methane (CH4)', value: diagnostics?.dga?.methane || 0, threshold: 30 },
                    { label: 'Ethylene (C2H4)', value: diagnostics?.dga?.ethylene || 0, threshold: 20 },
                    { label: 'Carbon Monoxide', value: diagnostics?.dga?.carbonMonoxide || 0, threshold: 300 },
                  ].map((gas, i) => (
                    <div key={i}>
                      <div className="flex justify-between text-xs font-mono mb-1.5">
                        <span className="text-brand-text-muted">{gas.label}</span>
                        <span className={gas.value > gas.threshold ? 'text-brand-red font-bold' : 'text-brand-text'}>{gas.value} ppm</span>
                      </div>
                      <div className="w-full h-1.5 bg-brand-bg/50 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${gas.value > gas.threshold ? 'bg-brand-red' : 'bg-brand-green'}`} 
                          style={{ width: `${Math.min(100, (gas.value / (gas.threshold * 2)) * 100)}%` }} 
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-6 pt-5 border-t border-brand-border/30">
                  <p className="text-xs font-mono text-brand-text-muted uppercase mb-2">Insulation Ageing Factor</p>
                  <p className="text-2xl font-display font-bold text-brand-text">{diagnostics?.insulationAgeing || 1}x Normal Rate</p>
                </div>
              </div>
            </div>

          </div>
        )}
      </div>
    </motion.div>
  );
};

export default FullDiagnosticsPage;
