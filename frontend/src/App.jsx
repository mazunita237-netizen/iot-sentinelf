import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import TransformerDetail from './pages/TransformerDetail';

import Analytics from './pages/Analytics';
import Alerts from './pages/Alerts';
import Transformers from './pages/Transformers';

// Placeholder pages for incomplete routes
const Placeholder = ({ title }) => (
  <div className="flex flex-col items-center justify-center h-full text-scada-text-muted">
    <h1 className="text-3xl font-mono mb-4 border-b-2 border-scada-green pb-2">{title}</h1>
    <p>Module under construction. Check back in next deployment.</p>
  </div>
);

function App() {
  return (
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
              <Route path="settings" element={<Placeholder title="SYSTEM CONFIGURATION" />} />
            </Route>

            <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </BrowserRouter>
        </AppProvider>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
