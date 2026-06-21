import React, { createContext, useContext, useEffect, useState } from 'react';
import { AuthContext } from './AuthContext';

export const RBACContext = createContext();

export const RBACProvider = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  const [role, setRole] = useState('viewer');
  const [permissions, setPermissions] = useState([]);

  useEffect(() => {
    if (user) {
      setRole(user.role || 'viewer');
      setPermissions(user.permissions || []);
    } else {
      setRole('viewer');
      setPermissions([]);
    }
  }, [user]);

  const hasPermission = (permission) => {
    if (role === 'super_admin') return true;
    return permissions.includes(permission);
  };

  const hasRole = (allowedRoles) => {
    if (role === 'super_admin') return true;
    return allowedRoles.includes(role);
  };

  return (
    <RBACContext.Provider value={{ role, permissions, hasPermission, hasRole, loading }}>
      {children}
    </RBACContext.Provider>
  );
};

export const useRBAC = () => useContext(RBACContext);

export const usePermission = (permission) => {
  const { hasPermission } = useRBAC();
  return hasPermission(permission);
};

export const useRole = (allowedRoles) => {
  const { hasRole } = useRBAC();
  return hasRole(allowedRoles);
};
