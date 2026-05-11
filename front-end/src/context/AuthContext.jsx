import { createContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';

import authService from '../services/authService';
import api from '../services/api';

export const AuthContext = createContext(null);

const STORAGE_KEY = 'unipulse-auth';

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (auth?.accessToken) {
      api.defaults.headers.common.Authorization = `Bearer ${auth.accessToken}`;
    } else {
      delete api.defaults.headers.common.Authorization;
    }
  }, [auth]);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      if (!auth?.accessToken) {
        setLoading(false);
        return;
      }

      try {
        const response = await authService.me();
        if (!active) return;

        const nextAuth = {
          ...auth,
          user: response.data.user
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
        setAuth(nextAuth);
      } catch (error) {
        localStorage.removeItem(STORAGE_KEY);
        setAuth(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    hydrate();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const sync = () => {
      const stored = localStorage.getItem(STORAGE_KEY);
      setAuth(stored ? JSON.parse(stored) : null);
    };

    window.addEventListener('unipulse-auth-changed', sync);
    return () => window.removeEventListener('unipulse-auth-changed', sync);
  }, []);

  const login = async ({ role, email, password }) => {
    const endpointMap = {
      student: authService.studentLogin,
      society: authService.societyLogin,
      admin: authService.adminLogin
    };

    const response = await endpointMap[role]({ email, password });
    const nextAuth = { ...response.data, role };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
    setAuth(nextAuth);
    return response.data;
  };

  const signup = async (payload) => {
    const response = await authService.studentSignup(payload);
    return response.data;
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setAuth(null);
    delete api.defaults.headers.common.Authorization;
    toast.success('Logged out');
  };

  const value = useMemo(() => ({
    auth,
    loading,
    isAuthenticated: Boolean(auth?.accessToken),
    user: auth?.user || null,
    role: auth?.role || auth?.user?.role || null,
    login,
    signup,
    logout
  }), [auth, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}