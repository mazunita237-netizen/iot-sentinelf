import React, { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { RBACContext } from '../../context/RBACContext';
import NotFound from '../../pages/NotFound';

const ProtectedRoute = ({ children, roles = [], permissions = [] }) => {
  const { user, loading: authLoading } = useContext(AuthContext);
  const { hasRole, hasPermission, loading: rbacLoading } = useContext(RBACContext);

  if (authLoading || rbacLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-bg">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
      </div>
    );
  }

  // Not authenticated: dashboard attempts show 404 experience page
  if (!user) {
    return <NotFound />;
  }

  // Authenticated but lacks required roles: show 404 experience page
  if (roles.length > 0 && !hasRole(roles)) {
    return <NotFound />;
  }

  // Authenticated but lacks required permissions: show 404 experience page
  if (permissions.length > 0) {
    const isAuthorized = permissions.every(perm => hasPermission(perm));
    if (!isAuthorized) {
      return <NotFound />;
    }
  }

  return children;
};

export default ProtectedRoute;

