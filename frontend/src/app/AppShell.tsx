import React, { lazy, Suspense, useCallback } from 'react';
import { useLocation, Outlet } from 'react-router-dom';
import { Toast } from '../components/common/Toast';
import { useApp } from '../context/AppContext';

const Sidebar = lazy(() =>
  import('../components/layout/Sidebar').then(({ Sidebar }) => ({
    default: Sidebar,
  }))
);
const Topbar = lazy(() =>
  import('../components/layout/Topbar').then(({ Topbar }) => ({
    default: Topbar,
  }))
);
const SearchModal = lazy(() =>
  import('../components/modals/SearchModal').then(({ SearchModal }) => ({
    default: SearchModal,
  }))
);
const CertificateModal = lazy(() =>
  import('../components/modals/CertificateModal').then(({ CertificateModal }) => ({
    default: CertificateModal,
  }))
);

const publicShellPaths = new Set([
  '/',
  '/login',
  '/register',
  '/auth/github/callback',
]);

export const AppShell: React.FC = () => {
  const {
    isAuthenticated,
    isLoading,
    isSidebarOpen,
    setIsSidebarOpen,
    isSearchOpen,
    certificateModalData,
  } = useApp();
  const location = useLocation();
  const showSidebar = !publicShellPaths.has(location.pathname);
  const openSidebar = useCallback(() => setIsSidebarOpen(true), [setIsSidebarOpen]);
  const closeSidebar = useCallback(() => setIsSidebarOpen(false), [setIsSidebarOpen]);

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
      <Suspense fallback={null}>
        {showSidebar && (
          <Sidebar
            isOpen={isSidebarOpen}
            onOpen={openSidebar}
            onClose={closeSidebar}
          />
        )}
      </Suspense>
      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
        <Suspense fallback={null}>
          {showSidebar && isAuthenticated && (
            <Topbar onMenuClick={openSidebar} />
          )}
        </Suspense>
        <div className="flex w-full min-w-0 flex-1 flex-col">
          <Outlet />
        </div>
      </div>
      <Toast />
      <Suspense fallback={null}>
        {isSearchOpen && <SearchModal />}
        {certificateModalData && <CertificateModal />}
      </Suspense>
    </div>
  );
};
