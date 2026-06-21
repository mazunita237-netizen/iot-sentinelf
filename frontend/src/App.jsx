import React from 'react';
import { AuthProvider } from './context/AuthContext';
import { RBACProvider } from './context/RBACContext';
import { SocketProvider } from './context/SocketContext';
import { ModeProvider } from './context/ModeContext';
import { AppProvider } from './context/AppContext';
import { ThemeProvider } from './themes/theme-provider';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/guards/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Logout from './pages/Logout';
import NotFound from './pages/NotFound';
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
import AssetsDashboard from './pages/AssetsDashboard';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }
  componentDidCatch(error, errorInfo) {
    this.setState({ hasError: true, error, errorInfo });
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '2rem', color: 'red', backgroundColor: '#000', minHeight: '100vh' }}>
          <h2>React App Crashed!</h2>
          <pre style={{ whiteSpace: 'pre-wrap' }}>
            {this.state.error && this.state.error.toString()}
            <br />
            {this.state.errorInfo && this.state.errorInfo.componentStack}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <RBACProvider>
            <SocketProvider>
              <ModeProvider>
                <BrowserRouter>
                  <AppProvider>
                    <Routes>
                      {/* Public Routes */}
                      <Route path="/" element={<LandingPage />} />
                      <Route path="/login" element={<Login />} />
                      <Route path="/register" element={<Register />} />
                      <Route path="/forgot-password" element={<ForgotPassword />} />
                      <Route path="/logout" element={<Logout />} />

                      {/* Protected Dashboard Group */}
                      <Route path="/dashboard" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
                        <Route index element={<Dashboard />} />
                        <Route path="transformers" element={<Transformers />} />
                        <Route path="transformers/:id" element={<TransformerDetail />} />
                        <Route path="gis-map" element={<GisMapDashboard />} />
                        <Route path="mqtt-status" element={<MqttStatus />} />
                        <Route path="alerts" element={<Alerts />} />
                        
                        <Route path="analytics" element={
                          <ProtectedRoute permissions={['report:read']}><Analytics /></ProtectedRoute>
                        } />
                        
                        <Route path="settings" element={
                          <ProtectedRoute roles={['super_admin', 'admin']}><NotificationSettings /></ProtectedRoute>
                        } />

                        <Route path="devices" element={
                          <ProtectedRoute permissions={['transformer:read', 'device:read']}><AssetsDashboard /></ProtectedRoute>
                        } />
                        
                        <Route path="ai-maintenance" element={
                          <ProtectedRoute permissions={['transformer:read']}><AiMaintenance /></ProtectedRoute>
                        } />
                        
                        <Route path="diagnostics/:id" element={
                          <ProtectedRoute permissions={['report:read']}><FullDiagnosticsPage /></ProtectedRoute>
                        } />
                      </Route>

                      {/* Redirections for backwards compatibility */}
                      <Route path="/alerts" element={<Navigate to="/dashboard/alerts" replace />} />
                      <Route path="/analytics" element={<Navigate to="/dashboard/analytics" replace />} />
                      <Route path="/settings" element={<Navigate to="/dashboard/settings" replace />} />
                      <Route path="/devices" element={<Navigate to="/dashboard/devices" replace />} />
                      <Route path="/assets" element={<Navigate to="/dashboard/devices" replace />} />

                      {/* Fallback Custom 404 Experience */}
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </AppProvider>
                </BrowserRouter>
              </ModeProvider>
            </SocketProvider>
          </RBACProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

