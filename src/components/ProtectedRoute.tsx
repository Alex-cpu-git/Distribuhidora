import React, { type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './ProtectedRoute.css';

interface ProtectedRouteProps {
  children: ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { usuario, cargando, esFirebaseActivo } = useAuth();

  if (!esFirebaseActivo) {
    return <>{children}</>;
  }

  if (cargando) {
    return (
      <div className="auth-loading">
        <div className="auth-loading-card glass-panel">
          <p>Cargando sesión...</p>
        </div>
      </div>
    );
  }

  if (!usuario) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
