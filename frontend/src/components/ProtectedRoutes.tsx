import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

interface ProtectedRouteProps {
  requiredRole?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ requiredRole }) => {
  const token = localStorage.getItem('accessToken');
  const userRole = localStorage.getItem('userRole'); // e.g. "USER" or "ADMIN"

  if (!token) {
    // Not authenticated, redirect to login
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && userRole !== requiredRole) {
    // Authenticated but does not possess the correct role scope
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};
