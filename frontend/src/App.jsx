import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { AppProvider } from './context/AppContext';
import { ThemeProvider } from './themes/theme-provider';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import TransformerDetail from './pages/TransformerDetail';
import Analytics from './pages/Analytics';
import Alerts from './pages/Alerts';
import Transformers from './pages/Transformers';
import NotificationSettings from './pages/NotificationSettings';
import AiMaintenance from './pages/AiMaintenance';
import MqttStatus from './pages/MqttStatus';
import FullDiagnosticsPage from './pages/FullDiagnosticsPage';
import GisMapDashboard from './pages/GisMapDashboard';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SocketProvider>
          <AppProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/login" element={<Login />} />

                <Route path="/" element={<Layout />}>
                  <Route index element={<Dashboard />} />
                  <Route path="transformers" element={<Transformers />} />
                  <Route path="transformers/:id" element={<TransformerDetail />} />
                  <Route path="alerts" element={<Alerts />} />
                  <Route path="analytics" element={<Analytics />} />
                  <Route path="ai-maintenance" element={<AiMaintenance />} />
                  <Route path="diagnostics/:id" element={<FullDiagnosticsPage />} />
                  <Route path="gis-map" element={<GisMapDashboard />} />
                  <Route path="mqtt-status" element={<MqttStatus />} />
                  <Route path="settings" element={<NotificationSettings />} />
                </Route>

                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </BrowserRouter>
          </AppProvider>
        </SocketProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
