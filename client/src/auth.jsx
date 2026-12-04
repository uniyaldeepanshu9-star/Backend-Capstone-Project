import React, { createContext, useContext, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import api from './api';

const Auth = createContext(null);
export const useAuth = () => useContext(Auth);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('cc_token'));
  useEffect(() => {
    if (!localStorage.getItem('cc_token')) return;
    api.get('/auth/me').then(r => setUser(r.data.user))
      .catch(() => localStorage.removeItem('cc_token'))
      .finally(() => setLoading(false));
  }, []);
  const login = data => { localStorage.setItem('cc_token', data.token); setUser(data.user); };
  const logout = () => { localStorage.removeItem('cc_token'); setUser(null); };
  return <Auth.Provider value={{ user, setUser, login, logout, loading }}>{children}</Auth.Provider>;
}

export function Protected({ roles, children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="empty">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <div className="panel">You do not have access to this page.</div>;
  return children;
}
