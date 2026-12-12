import React, { useEffect } from 'react';
import { useEventora } from '../context/EventoraContext';
import { getDashboardRoute } from '../utils/formatters';

/**
 * Route-level access guard for authenticated pages and role-specific dashboards.
 * Redirects unauthenticated visitors to /login and unauthorized roles to their own dashboard.
 */
export default function ProtectedRoute({
  allowedRoles = null,
  currentPath = '',
  navigate,
  children
}) {
  const { currentUser, showToast } = useEventora();

  const isAuthenticated = Boolean(currentUser && currentUser.user_id);
  const hasAllowedRole =
    !allowedRoles || (currentUser && allowedRoles.includes(currentUser.role));

  useEffect(() => {
    if (!isAuthenticated) {
      showToast('Please sign in to access Eventora.', 'info');
      const nextParam = currentPath ? `?next=${encodeURIComponent(currentPath)}` : '';
      navigate(`/login${nextParam}`);
      return;
    }

    if (!hasAllowedRole) {
      showToast('Redirected to your assigned workspace.', 'info');
      navigate(getDashboardRoute(currentUser.role));
    }
  }, [isAuthenticated, hasAllowedRole, currentUser?.role, currentPath]);

  if (!isAuthenticated || !hasAllowedRole) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-secondary" role="status" aria-label="Redirecting" />
      </div>
    );
  }

  return children;
}
