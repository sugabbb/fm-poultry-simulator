import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSession } from '../lib/session.js';

export function ProtectedRoute() {
  const { session, isLoading } = useSession();
  const location = useLocation();
  if (isLoading)
    return (
      <div className="loading-screen">
        <span className="spinner" />
        Loading your farm…
      </div>
    );
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}
