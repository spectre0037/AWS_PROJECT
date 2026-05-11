import { useContext } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

import Loader from '../components/Loader';
import { AuthContext } from '../context/AuthContext';

export default function ProtectedRoute({ roles, children }) {
  const { loading, isAuthenticated, role } = useContext(AuthContext);
  const location = useLocation();

  if (loading) {
    return <Loader fullscreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (roles && !roles.includes(role)) {
    const fallback = role === 'admin' ? '/dashboard/admin' : role === 'society' ? '/dashboard/society' : '/dashboard/student';
    return <Navigate to={fallback} replace />;
  }

  return children || <Outlet />;
}