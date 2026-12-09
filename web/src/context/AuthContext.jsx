import React, { createContext, useContext, useState, useEffect } from 'react';
import { api, supabase } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('generisk_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('generisk_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function initSession() {
      const savedToken = localStorage.getItem('generisk_token');
      if (savedToken || supabase) {
        try {
          if (supabase) {
            const { data } = await supabase.auth.getSession();
            if (!data?.session) {
              if (active && savedToken) logout();
              if (active) setLoading(false);
              return;
            }
          }
          const profile = await api.getMe();
          if (active) {
            setUser(profile);
            localStorage.setItem('generisk_user', JSON.stringify(profile));
            if (!savedToken && supabase) {
              const { data } = await supabase.auth.getSession();
              if (data?.session?.access_token) {
                setToken(data.session.access_token);
                localStorage.setItem('generisk_token', data.session.access_token);
              }
            }
          }
        } catch (err) {
          console.warn('Session expired or invalid:', err);
          if (active && savedToken) logout();
        }
      }
      if (active) setLoading(false);
    }
    initSession();
    return () => {
      active = false;
    };
  }, []);

  const login = async (email, password) => {
    const res = await api.login({ email, password });
    setToken(res.access_token);
    setUser(res.user);
    localStorage.setItem('generisk_token', res.access_token);
    localStorage.setItem('generisk_user', JSON.stringify(res.user));
    return res.user;
  };

  const register = async (email, password, fullName, displayName) => {
    const res = await api.register({
      email,
      password,
      full_name: fullName,
      display_name: displayName,
      consent_given: true,
    });
    if (res.email_confirmation_required || !res.access_token) {
      return { emailConfirmationRequired: true, user: res.user };
    }
    setToken(res.access_token);
    setUser(res.user);
    localStorage.setItem('generisk_token', res.access_token);
    localStorage.setItem('generisk_user', JSON.stringify(res.user));
    return { emailConfirmationRequired: false, user: res.user };
  };

  const logout = () => {
    try {
      if (token) api.logout();
    } catch (e) {
      // ignore
    }
    setToken(null);
    setUser(null);
    localStorage.removeItem('generisk_token');
    localStorage.removeItem('generisk_user');
  };

  const updateProfile = async (updates) => {
    const updated = await api.updateProfile(updates);
    setUser(updated);
    localStorage.setItem('generisk_user', JSON.stringify(updated));
    return updated;
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateProfile, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
