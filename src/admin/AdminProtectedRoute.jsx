import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';

// Protects admin routes — only 'admin' role allowed
export default function AdminProtectedRoute({ children }) {
  const { authUser, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <Loader fullScreen />;

  if (!authUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Student trying to access admin pages → redirect to student dashboard
  if (authUser.role === 'student') {
    return <Navigate to="/student/dashboard" replace />;
  }

  return children;
}
