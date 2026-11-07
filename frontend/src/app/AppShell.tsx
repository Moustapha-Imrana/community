import React from 'react';
import { useLocation, Outlet } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { Topbar } from '../components/layout/Topbar';
import { Toast } from '../components/common/Toast';
import { SearchModal } from '../components/modals/SearchModal';
import { CertificateModal } from '../components/modals/CertificateModal';
import { useApp } from '../context/AppContext';

const publicShellPaths = new Set([
  '/',
  '/login',
  '/register',
  '/auth/github/callback',
]);

export const AppShell: React.FC = () => {
  const { isAuthenticated, isLoading } = useApp();
  const location = useLocation();
  const showSidebar = !publicShellPaths.has(location.pathname);
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  if (isLoading) {
    return (
      <div
        className="flex min-h-dvh items-center justify-center bg-white text-sm text-slate-600"
        role="status"
        aria-live="polite"
      >
        Restauration de votre session...
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh w-full bg-white text-slate-900 transition-colors">
      {showSidebar && (
        <Sidebar
          isOpen={sidebarOpen}
          onOpen={() => setSidebarOpen(true)}
          onClose={() => setSidebarOpen(false)}
        />
      )}
      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
        {showSidebar && isAuthenticated && (
          <Topbar onMenuClick={() => setSidebarOpen(true)} />
        )}
        <div className="flex w-full min-w-0 flex-1 flex-col">
          <Outlet />
        </div>
      </div>
      <Toast />
      <SearchModal />
      <CertificateModal />
    </div>
  );
};
