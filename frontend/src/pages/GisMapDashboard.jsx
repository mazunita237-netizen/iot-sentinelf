import { useState, useEffect, useContext } from 'react';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, ZoomControl, FeatureGroup, Circle, Polygon } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import { SocketContext } from '../context/SocketContext';
import { API_URL } from '../config';
import { Cpu, Maximize2 } from 'lucide-react';
import SEO from '../components/SEO';

import GisControlPanel from '../components/gis/GisControlPanel';
import GisAnalyticsPanel from '../components/gis/GisAnalyticsPanel';
import { useNavigate } from 'react-router-dom';
window.type = '';

// Custom Map Markers matching the Sentinel Theme
const createIcon = (color) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div class="relative flex items-center justify-center w-8 h-8">
        <div class="absolute w-full h-full rounded-full opacity-40 animate-ping" style="background-color: ${color}"></div>
        <div class="relative w-4 h-4 rounded-full border-2 border-[#0b1020] shadow-[0_0_10px_${color}]" style="background-color: ${color}"></div>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
  });
};

const icons = {
  ONLINE: createIcon('#22c55e'),     // brand-green
  ACTIVE: createIcon('#22c55e'),     // brand-green
  WARNING: createIcon('#f59e0b'),    // brand-orange
  FAULT: createIcon('#ef4444'),      // brand-red
  CRITICAL: createIcon('#ef4444'),   // brand-red
  SIMULATION: createIcon('#eab308'), // brand-yellow
  OFFLINE: createIcon('#94a3b8'),    // gray
  UNASSIGNED: createIcon('#475569'), // darker gray
  PENDING_IOT: createIcon('#475569'),// darker gray for no device
  GPS_MISMATCH: createIcon('#3b82f6')// blue
};

const createClusterCustomIcon = function (cluster) {
  return L.divIcon({
    html: `<div class="w-10 h-10 rounded-full bg-brand-purple/20 border-2 border-brand-purple flex items-center justify-center text-white font-bold shadow-neon-purple-sm backdrop-blur-md"><span>${cluster.getChildCount()}</span></div>`,
    className: 'custom-cluster-marker',
    iconSize: L.point(40, 40, true),
  });
};

const GisMapDashboard = () => {
  const socket = useContext(SocketContext);
  const [transformers, setTransformers] = useState([]);
  const [overview, setOverview] = useState(null);
  const [faultFreq, setFaultFreq] = useState([]);
  const [geofences, setGeofences] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    region: 'All',
    status: 'All',
    search: ''
  });

  // Center of Cameroon
  const centerPosition = [5.3698, 12.3547];
  
  // Soft boundary restriction (maxBoundsViscosity: 0.8)
  const cameroonBounds = [
    [1.6, 8.4],   // South West corner
    [13.1, 16.3]  // North East corner
  ];

  useEffect(() => {
    let mounted = true;
    const fetchGridData = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { 'Authorization': `Bearer ${token}` };

        const queryParams = new URLSearchParams();
        if (filters.region !== 'All') queryParams.append('region', filters.region);
        if (filters.status !== 'All') queryParams.append('status', filters.status.toLowerCase());
        if (filters.search) queryParams.append('search', filters.search);

        const [transformersRes, overviewRes, faultFreqRes, geofencesRes] = await Promise.all([
          fetch(`${API_URL}/api/v1/transformers?${queryParams.toString()}`, { headers }),
          fetch(`${API_URL}/api/v1/grid/overview`, { headers }),
          fetch(`${API_URL}/api/v1/analytics/fault-frequency`, { headers }),
          fetch(`${API_URL}/api/v1/geofences`, { headers })
        ]);

        if (transformersRes.ok && overviewRes.ok && mounted) {
          setTransformers(await transformersRes.json());
          setOverview(await overviewRes.json());
          if (faultFreqRes.ok) setFaultFreq(await faultFreqRes.json());
          if (geofencesRes.ok) setGeofences(await geofencesRes.json());
          setIsLoading(false);
        }
      } catch (err) {
        console.error("Failed to load GIS Data:", err);
        if (mounted) setIsLoading(false);
      }
    };

    fetchGridData();
    return () => { mounted = false; };
  }, [filters]);

  // Real-time synchronization
  useEffect(() => {
    if (!socket) return;
    const handleDigitalTwinUpdate = (data) => {
      setTransformers(prev => prev.map(t => t._id === data.transformerId ? { ...t, status: data.status, healthScore: data.healthScore, telemetry: data.telemetry } : t));
    };
    socket.on('digital_twin_update', handleDigitalTwinUpdate);
    return () => socket.off('digital_twin_update', handleDigitalTwinUpdate);
  }, [socket]);

  // Geofencing Draw Handlers
  const _onCreated = async (e) => {
    const { layerType, layer } = e;
    const geoJson = layer.toGeoJSON();
    
    let type = 'polygon';
    let radius = null;
    let coordinates = geoJson.geometry.coordinates;

    if (layerType === 'circle') {
      type = 'circle';
      radius = layer.getRadius();
      // Circle toGeoJSON gives a Point, but doesn't include radius in standard GeoJSON.
      coordinates = [layer.getLatLng().lng, layer.getLatLng().lat];
    }

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/v1/geofences`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: `Zone ${new Date().toISOString().substring(11, 19)}`,
          type,
          radius,
          geometry: {
            type: layerType === 'circle' ? 'Point' : 'Polygon',
            coordinates
          },
          color: layerType === 'circle' ? '#ef4444' : '#8b5cf6'
        })
      });

      if (res.ok) {
        const newGeofence = await res.json();
        setGeofences(prev => [...prev, newGeofence]);
        console.log("Geofence saved to database:", newGeofence);
      }
    } catch (err) {
      console.error("Failed to save geofence:", err);
    }
  };

  return (
    <div className={`w-full flex flex-col lg:flex-row gap-4 ${isFullscreen ? 'fixed inset-0 z-50 bg-brand-bg p-4' : 'h-[calc(100vh-8rem)] md:h-[calc(100vh-6rem)] min-h-[500px]'}`}>
      <SEO title="GIS Intelligence Center" description="Enterprise Smart Grid Command Center" />

      {/* LEFT COLUMN: Controls & Filters */}
      <div className={`hidden lg:block ${isFullscreen ? 'w-80' : 'w-72'} flex-shrink-0`}>
        <GisControlPanel filters={filters} setFilters={setFilters} />
      </div>

      {/* CENTER COLUMN: Interactive GIS Map */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="flex-1 glass-panel rounded-2xl overflow-hidden relative border border-brand-border/50 shadow-glass flex flex-col"
      >
        {/* Map Header Status */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[400] bg-brand-panel/90 backdrop-blur-md px-6 py-2 rounded-full border border-brand-border shadow-lg flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-brand-green animate-pulse shadow-[0_0_8px_#22c55e]"></div>
          <span className="text-xs font-mono font-bold tracking-widest text-brand-text">LIVE <span className="text-brand-text-muted">| SYSTEM SYNCED</span></span>
        </div>

        {/* Fullscreen Toggle */}
        <button 
          onClick={() => setIsFullscreen(!isFullscreen)}
          className="absolute top-4 right-4 z-[400] p-2 bg-brand-panel/90 backdrop-blur-md rounded-lg border border-brand-border hover:text-brand-purple transition-colors"
        >
          <Maximize2 size={18} />
        </button>

        {isLoading && (
          <div className="absolute inset-0 z-50 bg-brand-bg/80 backdrop-blur-sm flex flex-col items-center justify-center">
            <div className="w-12 h-12 border-4 border-brand-purple/30 border-t-brand-purple rounded-full animate-spin"></div>
            <p className="mt-4 font-mono text-sm text-brand-purple animate-pulse">Initializing GIS Layers...</p>
          </div>
        )}
        
        <MapContainer 
          center={centerPosition} 
          zoom={6} 
          minZoom={5}
          maxBounds={cameroonBounds}
          maxBoundsViscosity={0.8}
          zoomControl={false}
          className="h-full w-full dark-map"
          style={{ background: '#0b1020' }}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ZoomControl position="bottomright" />

          {/* Geofencing Drawing Layer (Temporarily Disabled due to Vite compilation error) */}
          <FeatureGroup>
             {/* EditControl removed */}
          </FeatureGroup>

          {/* Render Saved Geofences */}
          {geofences.map(gf => {
            if (gf.type === 'circle' && gf.geometry.type === 'Point') {
              const pos = [gf.geometry.coordinates[1], gf.geometry.coordinates[0]];
              return <Circle key={gf._id} center={pos} radius={gf.radius || 1000} pathOptions={{ color: gf.color || '#ef4444' }} />;
            }
            if (gf.type === 'polygon' && gf.geometry.type === 'Polygon') {
              // GeoJSON coordinates are [lng, lat], Leaflet wants [lat, lng]
              const positions = gf.geometry.coordinates[0].map(coord => [coord[1], coord[0]]);
              return <Polygon key={gf._id} positions={positions} pathOptions={{ color: gf.color || '#8b5cf6' }} />;
            }
            return null;
          })}

          {/* Transformer Markers Layer */}
          <MarkerClusterGroup
            chunkedLoading
            iconCreateFunction={createClusterCustomIcon}
            showCoverageOnHover={false}
            maxClusterRadius={50}
          >
            {transformers.map(t => {
              const coords = t.geoLocation?.coordinates || [11.5021, 3.8480];
              const position = [coords[1], coords[0]]; 
              const loadPercent = t.telemetry?.loadKW && t.capacity ? Math.round((t.telemetry.loadKW / t.capacity) * 100) : 0;
              const dateStr = t.lastMaintenanceDate ? new Date(t.lastMaintenanceDate).toLocaleDateString() : 'N/A';
              
              return (
                <Marker 
                  key={t._id} 
                  position={position}
                  icon={icons[t.status?.toUpperCase()] || icons.OFFLINE}
                >
                  <Popup className="sentinel-popup min-w-[280px]">
                    <div className="flex flex-col text-xs font-mono">
                      {/* ZONE A: Header */}
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-brand-border/60">
                        <div className="flex items-center gap-2">
                          <Cpu size={18} className="text-brand-purple" />
                          <span className="font-display font-bold text-sm text-gray-100">{t.name}</span>
                        </div>
                        <span className={`px-2 py-0.5 rounded-sm uppercase tracking-wider text-[10px] font-bold ${
                          ['online', 'active'].includes(t.status?.toLowerCase()) ? 'bg-brand-green/20 text-brand-green' :
                          ['fault', 'critical'].includes(t.status?.toLowerCase()) ? 'bg-brand-red/20 text-brand-red' :
                          t.status?.toLowerCase() === 'warning' ? 'bg-brand-orange/20 text-brand-orange' : 'bg-brand-text-muted/20 text-brand-text-muted'
                        }`}>{t.status}</span>
                      </div>

                      {/* ZONE B: Core Metrics */}
                      <div className="grid grid-cols-2 gap-4 mb-4 bg-brand-bg/50 p-3 rounded-lg border border-brand-border/50">
                        <div>
                          <div className="text-[10px] text-brand-text-muted mb-1">Load %</div>
                          <div className="text-sm font-bold text-gray-200">{loadPercent}%</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-brand-text-muted mb-1">Temp</div>
                          <div className="text-sm font-bold text-gray-200">{t.telemetry?.temperature || '--'}°C</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-brand-text-muted mb-1">Health</div>
                          <div className="text-sm font-bold text-brand-purple">{t.healthScore || 100}%</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-brand-text-muted mb-1">Voltage</div>
                          <div className="text-sm font-bold text-gray-200">{t.telemetry?.voltage || '--'}V</div>
                        </div>
                      </div>

                      {/* ZONE C: Operational Info */}
                      <div className="space-y-2 mb-4">
                        <div className="flex justify-between">
                          <span className="text-brand-text-muted text-[10px] uppercase">Region</span>
                          <span className="text-gray-300">{t.region || 'Unknown'} / {t.location}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-brand-text-muted text-[10px] uppercase">Last Maint</span>
                          <span className="text-gray-300">{dateStr}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-brand-text-muted text-[10px] uppercase">Active Alerts</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            ['fault', 'critical'].includes(t.status?.toLowerCase()) ? 'bg-brand-red text-white' : 'bg-brand-panel text-brand-text-muted'
                          }`}>
                            {['fault', 'critical'].includes(t.status?.toLowerCase()) ? '1 Critical' : '0 Alerts'}
                          </span>
                        </div>
                      </div>

                      {t.status === 'PENDING_IOT' ? (
                        <button 
                          onClick={() => navigate('/dashboard/devices')}
                          className="w-full py-2.5 bg-brand-bg hover:bg-brand-panel border border-brand-border text-brand-purple font-bold tracking-wider rounded transition-colors flex items-center justify-center gap-2"
                        >
                          [ Attach IoT Device ]
                        </button>
                      ) : (
                        <button 
                          onClick={() => navigate(`/dashboard/transformers/${t.transformer_id}`)}
                          className="w-full py-2.5 bg-brand-purple hover:bg-brand-purple-light text-white font-bold tracking-wider rounded transition-colors flex items-center justify-center gap-2"
                        >
                          View Full Analytics
                        </button>
                      )}
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MarkerClusterGroup>
        </MapContainer>
      </motion.div>

      {/* RIGHT COLUMN: Analytics & Fault Detection */}
      <div className={`hidden xl:block ${isFullscreen ? 'w-80' : 'w-72'} flex-shrink-0`}>
        <GisAnalyticsPanel transformers={transformers} faultFreq={faultFreq} />
      </div>
    </div>
  );
};

export default GisMapDashboard;
