import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  seedAdmins, getAdmins, findAdmin, addAdmin, updateAdmin, deleteAdmin,
  getAdminSession, saveAdminSession, clearAdminSession,
  getAllUsersData, getPlatformStats, logActivity, getActivityLog,
} from '../utils/adminStorage';
import { getTheme, saveTheme } from '../utils/localStorage';

const AdminContext = createContext(null);

export const TOAST_TYPES = { SUCCESS: 'success', ERROR: 'error', INFO: 'info', WARNING: 'warning' };

export function AdminProvider({ children }) {
  const [admin, setAdmin]             = useState(null);
  const [isLoading, setIsLoading]     = useState(true);
  const [theme, setThemeState]        = useState('light');
  const [toasts, setToasts]           = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    seedAdmins();
    const t = getTheme();
    applyTheme(t);
    setThemeState(t);
    const id = getAdminSession();
    if (id) {
      const found = getAdmins().find((a) => a.id === id);
      if (found) setAdmin(found);
    }
    setIsLoading(false);
  }, []);

  const applyTheme = (t) => {
    if (t === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  };

  const login = async ({ username, password }) => {
    const found = findAdmin(username, password);
    if (!found) return { success: false, error: 'Invalid credentials. Try Admin@gmail.com / admin123' };
    // update lastLogin
    updateAdmin({ ...found, lastLogin: new Date().toISOString() });
    const updated = getAdmins().find((a) => a.id === found.id);
    saveAdminSession(updated.id);
    setAdmin(updated);
    logActivity(updated.id, updated.name, 'LOGIN', `Logged in as ${updated.role}`);
    showToast(`Welcome back, ${updated.name}!`, TOAST_TYPES.SUCCESS);
    return { success: true };
  };

  const logout = () => {
    if (admin) logActivity(admin.id, admin.name, 'LOGOUT', 'Admin logged out');
    clearAdminSession();
    setAdmin(null);
    showToast('Logged out successfully', TOAST_TYPES.INFO);
  };

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setThemeState(next); saveTheme(next); applyTheme(next);
  };

  const fetchAllUsers       = () => getAllUsersData();
  const fetchPlatformStats  = () => getPlatformStats();
  const fetchActivityLog    = () => getActivityLog();
  const fetchAdmins         = () => getAdmins();

  const handleAddAdmin = (data) => {
    const res = addAdmin(data);
    if (!res.success) return res;
    logActivity(admin.id, admin.name, 'ADD_STAFF', `Added: ${data.name}`);
    showToast('Staff member added!', TOAST_TYPES.SUCCESS);
    return res;
  };

  const handleUpdateAdmin = (updated) => {
    updateAdmin(updated);
    logActivity(admin.id, admin.name, 'UPDATE_STAFF', `Updated: ${updated.name}`);
    showToast('Staff updated!', TOAST_TYPES.SUCCESS);
  };

  const handleDeleteAdmin = (id, name) => {
    deleteAdmin(id);
    logActivity(admin.id, admin.name, 'DELETE_STAFF', `Deleted: ${name}`);
    showToast(`${name} removed`, TOAST_TYPES.WARNING);
  };

  const showToast = useCallback((message, type = TOAST_TYPES.INFO) => {
    const id = Date.now() + Math.random();
    setToasts((p) => [...p, { id, message, type }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 3500);
  }, []);

  const removeToast = (id) => setToasts((p) => p.filter((t) => t.id !== id));

  return (
    <AdminContext.Provider value={{
      admin, isLoading, login, logout,
      theme, toggleTheme,
      fetchAllUsers, fetchPlatformStats, fetchActivityLog, fetchAdmins,
      handleAddAdmin, handleUpdateAdmin, handleDeleteAdmin,
      toasts, removeToast, showToast,
      sidebarOpen, setSidebarOpen,
    }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used within AdminProvider');
  return ctx;
}
