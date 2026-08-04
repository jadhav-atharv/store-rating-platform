import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // If a specific role is required and user doesn't have it, redirect them to their respective default dashboard
  if (allowedRoles && !allowedRoles.includes(user.role?.name)) {
    switch (user.role?.name) {
      case 'ADMIN':
        return <Navigate to="/admin/dashboard" replace />;
      case 'STORE_OWNER':
        return <Navigate to="/owner/dashboard" replace />;
      case 'USER':
        return <Navigate to="/user/dashboard" replace />;
      default:
        return <Navigate to="/login" replace />;
    }
  }

  return children;
};
