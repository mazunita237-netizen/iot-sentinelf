import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { SocketContext } from '../context/SocketContext';
import { AppContext } from '../context/AppContext';
import { ArrowLeft, Thermometer, Zap, Activity, Droplet, Download, Loader2, Trash2 } from 'lucide-react';
import Chart from '../components/Chart';
import TelemetryCard from '../components/TelemetryCard';
import { API_URL } from '../config';
import SEO from '../components/SEO';
import Can from '../components/guards/Can';
import { ModeContext } from '../context/ModeContext';

const TransformerDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [telemetry, setTelemetry] = useState([]);
  const [currentData, setCurrentData] = useState(null);
  const socket = useContext(SocketContext);
  const { transformers, simulatedTelemetry } = useContext(AppContext);
  const { isSimulation } = useContext(ModeContext);
  const transformer = transformers.find(t => t.transformer_id === id);

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('token');
      try {
        if (isSimulation) {
          const simHistory = simulatedTelemetry[id] || [];
          setTelemetry(simHistory);
          if (simHistory.length > 0) {
            setCurrentData(simHistory[simHistory.length - 1]);
          } else if (transformer?.currentTelemetry) {
            setCurrentData(transformer.currentTelemetry);
          } else {
            setCurrentData({ temperature: 0, voltage: 0, current: 0, oilLevel: 0 });
          }
          return;
        }

        const telemRes = await axios.get(`${API_URL}/api/v1/telemetry/${id}?limit=50`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setTelemetry(telemRes.data);
        if (telemRes.data.length > 0) {
          setCurrentData(telemRes.data[telemRes.data.length - 1]);
        } else if (transformer?.currentTelemetry) {
          setCurrentData(transformer.currentTelemetry);
        } else {
          // Absolute fallback so it doesn't spin forever
          setCurrentData({ temperature: 0, voltage: 0, current: 0, oilLevel: 0 });
        }
      } catch (error) {
        console.error('Error fetching details', error);
        // Fallback on error to prevent infinite loading
        setCurrentData(transformer?.currentTelemetry || { temperature: 0, voltage: 0, current: 0, oilLevel: 0 });
      }
    };
    if (transformer) {
      fetchData();
    }
  }, [id, transformer, isSimulation]);

  // Keep simulated telemetry updated in real-time
  useEffect(() => {
    if (isSimulation && simulatedTelemetry[id]) {
      setTelemetry(simulatedTelemetry[id]);
    }
  }, [simulatedTelemetry, id, isSimulation]);

  useEffect(() => {
    if (socket) {
      const handleTelemetry = (data) => {
        if (data.transformer_id === id) {
          setCurrentData(data);
          setTelemetry(prev => {
            const newTelem = [...prev, { ...data, timestamp: new Date().toISOString() }];
            if (newTelem.length > 50) newTelem.shift();
            return newTelem;
          });
        }
      };
      socket.on('telemetry', handleTelemetry);
      return () => socket.off('telemetry', handleTelemetry);
    }
  }, [socket, id]);

  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    if (isSimulation) {
      // In simulation mode, we export the simulated telemetry directly
      try {
        setIsExporting(true);
        if (telemetry.length === 0) throw new Error("No data to export");
        
        let csvContent = "data:text/csv;charset=utf-8,";
        csvContent += "timestamp,temperature,voltage,current,oilLevel\n";
        telemetry.forEach(row => {
          csvContent += `${row.timestamp},${row.temperature},${row.voltage},${row.current},${row.oilLevel}\n`;
        });
        
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `SIMULATED_Telemetry_${id}_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
      } catch (err) {
        alert('Failed to generate simulation export.');
      } finally {
        setIsExporting(false);
      }
      return;
    }

    const token = localStorage.getItem('token');
    try {
      setIsExporting(true);
      const endDate = new Date().toISOString();
      const startDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(); // Last 24 hours

      const res = await axios.get(`${API_URL}/api/reports/csv`, {
        params: { startDate, endDate, transformerId: id },
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `SCADA_Telemetry_${id}_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      console.error('Error exporting data', error);
      alert('Failed to generate CSV export. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to permanently delete transformer ${id}?`)) return;
    try {
      setIsDeleting(true);
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/api/v1/transformers/${transformer._id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      window.dispatchEvent(new Event('refresh_transformers'));
      navigate('/dashboard/transformers');
    } catch (error) {
      console.error('Failed to delete transformer', error);
      alert('Failed to delete transformer. Please check permissions.');
      setIsDeleting(false);
    }
  };

  if (!transformer || !currentData) {
    return <div className="text-white text-center py-20 animate-pulse font-mono">LOADING TELEMETRY STREAM...</div>;
  }

  const chartDataTemp = telemetry.map(t => ({ timestamp: t.timestamp, value: t.temperature }));
  const chartDataVoltage = telemetry.map(t => ({ timestamp: t.timestamp, value: t.voltage }));
  const chartDataCurrent = telemetry.map(t => ({ timestamp: t.timestamp, value: t.current }));
  const chartDataOil = telemetry.map(t => ({ timestamp: t.timestamp, value: t.oilLevel }));

  return (
    <div className="space-y-6">
      <SEO
        title={`Unit ${id} Telemetry`}
        description={`Real-time telemetry streams, voltage readings, temperature checks and oil levels for substation transformer Unit ${id}.`}
      />
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Link to="/dashboard" className="p-2 bg-scada-panel hover:bg-scada-border rounded-lg text-scada-text-muted transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-widest text-white flex items-center gap-3">
              UNIT: {id}
              <span className={`text-sm px-3 py-1 rounded-full font-bold tracking-normal ${
                ['online', 'active'].includes(transformer.status?.toLowerCase()) ? 'bg-scada-green/20 text-scada-green border border-scada-green' :
                transformer.status?.toLowerCase() === 'warning' ? 'bg-scada-yellow/20 text-scada-yellow border border-scada-yellow' :
                'bg-scada-red/20 text-scada-red border border-scada-red'
              }`}>
                {transformer.status?.toUpperCase()}
              </span>
            </h1>
            <p className="text-scada-text-muted mt-1 font-mono">LOCATION: {transformer.location.toUpperCase()} | HEALTH: {transformer.healthScore}%</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Can permission="transformer:delete">
            <button 
              onClick={handleDelete}
              disabled={isDeleting}
              className="flex items-center gap-2 px-4 py-2 bg-brand-red/10 border border-brand-red/30 hover:bg-brand-red/20 text-brand-red rounded-lg transition-colors font-bold text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isDeleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
              {isDeleting ? 'DELETING...' : 'DELETE'}
            </button>
          </Can>
          <button 
            onClick={handleExport}
            disabled={isExporting}
            className="flex items-center gap-2 px-4 py-2 bg-scada-panel border border-scada-border hover:border-scada-green hover:text-scada-green rounded-lg transition-colors font-bold text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isExporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            {isExporting ? 'GENERATING...' : 'EXPORT CSV'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <TelemetryCard title="Temperature" value={currentData.temperature} unit="°C" icon={Thermometer} color="red" />
        <TelemetryCard title="Voltage" value={currentData.voltage} unit="kV" icon={Zap} color="yellow" />
        <TelemetryCard title="Current" value={currentData.current} unit="A" icon={Activity} color="blue" />
        <TelemetryCard title="Oil Level" value={currentData.oilLevel} unit="%" icon={Droplet} color="green" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h3 className="font-bold tracking-wider mb-4 flex items-center gap-2">
            <Thermometer size={18} className="text-scada-red" />
            TEMPERATURE HISTORY
          </h3>
          <Chart data={chartDataTemp} label="Temperature" colorHex="#ef4444" unit="°C" />
        </div>
        <div className="glass-card p-6">
          <h3 className="font-bold tracking-wider mb-4 flex items-center gap-2">
            <Zap size={18} className="text-scada-yellow" />
            VOLTAGE HISTORY
          </h3>
          <Chart data={chartDataVoltage} label="Voltage" colorHex="#f59e0b" unit="kV" />
        </div>
        <div className="glass-card p-6">
          <h3 className="font-bold tracking-wider mb-4 flex items-center gap-2">
            <Activity size={18} className="text-blue-400" />
            CURRENT HISTORY
          </h3>
          <Chart data={chartDataCurrent} label="Current" colorHex="#60a5fa" unit="A" />
        </div>
        <div className="glass-card p-6">
          <h3 className="font-bold tracking-wider mb-4 flex items-center gap-2">
            <Droplet size={18} className="text-scada-green" />
            OIL LEVEL HISTORY
          </h3>
          <Chart data={chartDataOil} label="Oil Level" colorHex="#10b981" unit="%" />
        </div>
      </div>
    </div>
  );
};

export default TransformerDetail;
