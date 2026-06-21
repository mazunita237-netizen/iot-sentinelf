import React from 'react';
import { RBACContext } from '../../context/RBACContext';

const Can = ({ permission, children, fallback = null }) => {
  const { hasPermission, loading } = React.useContext(RBACContext);

  if (loading) return null;

  if (hasPermission(permission)) {
    return <>{children}</>;
  }

  return fallback;
};

export default Can;
