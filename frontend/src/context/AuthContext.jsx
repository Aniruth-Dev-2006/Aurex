import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const rawApi = (import.meta.env.VITE_API_URL || '').trim();
const inBrowser = typeof window !== 'undefined';
const isLocalhost = inBrowser && ['localhost', '127.0.0.1'].includes(window.location.hostname);
const API = isLocalhost
  ? (rawApi ? (/^https?:\/\//i.test(rawApi) ? rawApi : `https://${rawApi}`) : 'http://localhost:3000').replace(/\/$/, '')
  : '';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true); // true while fetching /me on mount

  // ── Fetch current session user ──────────────────────────────────────────────
  const fetchMe = useCallback(async () => {
    try {
      const res = await fetch(`${API}/api/auth/me`, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  // ── Sign Up ─────────────────────────────────────────────────────────────────
  const signup = async ({ firstName, lastName, email, password, workspaceName }) => {
    const res = await fetch(`${API}/api/auth/signup`, {
      method:      'POST',
      credentials: 'include',
      headers:     { 'Content-Type': 'application/json' },
      body:        JSON.stringify({ firstName, lastName, email, password, workspaceName }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Signup failed.');
    setUser(data.user);
    return data.user;
  };

  // ── Sign In ─────────────────────────────────────────────────────────────────
  const login = async ({ email, password }) => {
    const res = await fetch(`${API}/api/auth/login`, {
      method:      'POST',
      credentials: 'include',
      headers:     { 'Content-Type': 'application/json' },
      body:        JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Login failed.');
    setUser(data.user);
    return data.user;
  };

  // ── Logout ──────────────────────────────────────────────────────────────────
  const logout = async () => {
    await fetch(`${API}/api/auth/logout`, { method: 'POST', credentials: 'include' });
    setUser(null);
  };

  // ── Update Profile ──────────────────────────────────────────────────────────
  const updateProfile = async (fields) => {
    const res = await fetch(`${API}/api/profile`, {
      method:      'PUT',
      credentials: 'include',
      headers:     { 'Content-Type': 'application/json' },
      body:        JSON.stringify(fields),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Profile update failed.');
    setUser(data.user);
    return data.user;
  };

  // ── Upload Avatar ────────────────────────────────────────────────────────────
  const uploadAvatar = async (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    const res = await fetch(`${API}/api/profile/avatar`, {
      method:      'POST',
      credentials: 'include',
      body:        formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Avatar upload failed.');
    setUser(data.user);
    return data.user;
  };

  // ── Set / Change Password ────────────────────────────────────────────────────
  const setPassword = async (password) => {
    const res = await fetch(`${API}/api/auth/set-password`, {
      method:      'POST',
      credentials: 'include',
      headers:     { 'Content-Type': 'application/json' },
      body:        JSON.stringify({ password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to set password.');
    return data;
  };

  const changePassword = async ({ currentPassword, newPassword }) => {
    const res = await fetch(`${API}/api/auth/change-password`, {
      method:      'POST',
      credentials: 'include',
      headers:     { 'Content-Type': 'application/json' },
      body:        JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to change password.');
    return data;
  };

  // ── Google OAuth ─────────────────────────────────────────────────────────────
  const loginWithGoogle = () => {
    window.location.href = `${API}/api/auth/google`;
  };

  const value = {
    user,
    loading,
    signup,
    login,
    logout,
    updateProfile,
    uploadAvatar,
    setPassword,
    changePassword,
    loginWithGoogle,
    refreshUser: fetchMe,
    API,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
};
