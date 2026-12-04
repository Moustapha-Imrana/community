import React, { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { useLocation, Outlet, useNavigate } from 'react-router-dom';
import { Toast } from '../shared/components/Toast';
import { useApp } from './providers/AppContext';
import { GOOGLE_PASSWORD_SETUP_NOTICE_KEY } from '../features/auth/authService';

const Sidebar = lazy(() =>
  import('./layout/Sidebar').then(({ Sidebar }) => ({
    default: Sidebar,
  }))
);
const Topbar = lazy(() =>
  import('./layout/Topbar').then(({ Topbar }) => ({
    default: Topbar,
  }))
);
const SearchModal = lazy(() =>
  import('./modals/SearchModal').then(({ SearchModal }) => ({
    default: SearchModal,
  }))
);
const CertificateModal = lazy(() =>
  import('../features/events/CertificateModal').then(({ CertificateModal }) => ({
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
  const navigate = useNavigate();
  const [showPasswordSetupNotice, setShowPasswordSetupNotice] = useState(false);
  const showSidebar = !publicShellPaths.has(location.pathname);
  const openSidebar = useCallback(() => setIsSidebarOpen(true), [setIsSidebarOpen]);
  const closeSidebar = useCallback(() => setIsSidebarOpen(false), [setIsSidebarOpen]);

  useEffect(() => {
    if (
      isAuthenticated &&
      sessionStorage.getItem(GOOGLE_PASSWORD_SETUP_NOTICE_KEY) === '1'
    ) {
      sessionStorage.removeItem(GOOGLE_PASSWORD_SETUP_NOTICE_KEY);
      setShowPasswordSetupNotice(true);
    }
  }, [isAuthenticated, location.pathname]);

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
      {showPasswordSetupNotice && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4"
          role="presentation"
        >
          <section
            aria-labelledby="google-password-notice-title"
            aria-modal="true"
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
            role="dialog"
          >
            <div className="space-y-2">
              <h2
                id="google-password-notice-title"
                className="text-lg font-bold text-slate-900"
              >
                Votre compte Google est prêt
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                Vous pouvez définir un mot de passe pour vous connecter aussi avec votre
                adresse e-mail. Rendez-vous dans votre profil, section « Sécurité ».
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowPasswordSetupNotice(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Plus tard
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowPasswordSetupNotice(false);
                  navigate('/member');
                }}
                className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Aller à mon profil
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
