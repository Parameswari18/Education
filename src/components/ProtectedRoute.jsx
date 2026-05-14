import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from './Loader';

// Protects student routes — only 'student' role allowed
export default function ProtectedRoute({ children }) {
  const { authUser, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <Loader fullScreen />;

  if (!authUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Admin trying to access student pages → redirect to admin dashboard
  if (authUser.role === 'admin') {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return children;
}
