import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../config';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [logoutTimer, setLogoutTimer] = useState(null);

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    if (logoutTimer) {
      clearTimeout(logoutTimer);
      setLogoutTimer(null);
    }
  };

  const scheduleAutoLogout = (token) => {
    if (logoutTimer) {
      clearTimeout(logoutTimer);
    }

    try {
      const payloadBase64 = token.split('.')[1];
      const decodedPayload = JSON.parse(atob(payloadBase64));
      const expTimeMs = decodedPayload.exp * 1000;
      const timeRemaining = expTimeMs - Date.now();

      if (timeRemaining <= 0) {
        console.warn('[AUTH] Token is already expired.');
        logout();
      } else {
        // setTimeout max delay is 2147483647 ms (approx 24.8 days) to avoid integer overflow
        const delay = Math.min(timeRemaining, 2147483647);
        const timer = setTimeout(() => {
          const currentRemaining = expTimeMs - Date.now();
          if (currentRemaining > 0) {
            scheduleAutoLogout(token);
          } else {
            console.log('[AUTH] Token expired, performing silent logout.');
            logout();
          }
        }, delay);
        setLogoutTimer(timer);
      }
    } catch (e) {
      console.error('[AUTH] Failed to parse JWT expiration:', e);
    }
  };

  useEffect(() => {
    // Setup Axios request interceptor to attach Bearer token
    const requestInterceptor = axios.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Setup Axios response interceptor to intercept 401
    const responseInterceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response && error.response.status === 401) {
          if (localStorage.getItem('token')) {
            console.warn('[AUTH] Session expired or unauthorized (401). Logging out.');
            logout();
          }
        }
        return Promise.reject(error);
      }
    );

    const checkLoggedIn = async () => {
      let token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await axios.get(`${API_URL}/api/v1/auth/me`);
          setUser(res.data);
          scheduleAutoLogout(token);
        } catch (error) {
          localStorage.removeItem('token');
          setUser(null);
        }
      }
      setLoading(false);
    };

    checkLoggedIn();

    return () => {
      axios.interceptors.request.eject(requestInterceptor);
      axios.interceptors.response.eject(responseInterceptor);
    };
  }, []);

  const login = async (email, password) => {
    const res = await axios.post(`${API_URL}/api/v1/auth/login`, { email, password });
    localStorage.setItem('token', res.data.token);
    setUser(res.data);
    scheduleAutoLogout(res.data.token);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

