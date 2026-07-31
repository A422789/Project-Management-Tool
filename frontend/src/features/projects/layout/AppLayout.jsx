import { Outlet, Navigate } from 'react-router-dom';
import AppNavbar from './AppNavbar';
import Breadcrumbs from '../../../components/Breadcrumbs';
import { useAuth } from '../../auth/useAuth';

function AppLayout() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-gray-50 text-xs text-gray-400">
        Authenticating...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-gray-50">
      <AppNavbar />
      <main className="flex-1 overflow-y-auto p-6">
        <div className="max-w-7xl mx-auto mb-6">
          <Breadcrumbs />
        </div>
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;
