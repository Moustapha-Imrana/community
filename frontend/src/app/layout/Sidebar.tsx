import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronsLeft, ChevronsRight, LifeBuoy, Menu, X } from 'lucide-react';
import { useApp } from '../providers/AppContext';
import { pathForTab, tabForPath } from '../routes';
import { BrandLogo } from '../../shared/components/BrandLogo';
import {
  buildNavigation,
  DEFAULT_FEATURES,
  DESKTOP_QUERY,
  focusRing,
  scrollTop
} from './sidebar/constants';
import {
  useDrawerBehavior,
  useMediaQuery,
  usePersistedCollapsed,
  useSearchShortcut
} from './sidebar/hooks';
import { NavGroup } from './sidebar/NavGroup';
import { SearchButton } from './sidebar/SearchButton';
import { VisitorActions } from './sidebar/VisitorActions';
import type { SidebarProps } from './sidebar/types';

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onOpen,
  onClose,
  showFloatingTrigger,
  badges,
  role = 'member',
  features,
  onOpenSearch
}) => {
  const { isAuthenticated, notifications } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const routeTab = tabForPath(location.pathname);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const [collapsed, setCollapsed] = usePersistedCollapsed();

  const notificationBadges = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const notification of notifications) {
      if (!notification.is_read) {
        counts[notification.target_tab] = (counts[notification.target_tab] ?? 0) + 1;
      }
    }
    return { ...counts, ...badges };
  }, [badges, notifications]);

  // Le mode réduit n'existe qu'en desktop et pour les membres connectés
  const rail = collapsed && isDesktop && isAuthenticated;

  useDrawerBehavior(isOpen, onClose, closeButtonRef);
  useSearchShortcut(onOpenSearch, isAuthenticated);

  const navigateTo = useCallback(
    (tabId: string) => {
      navigate(pathForTab(tabId));
      onClose();
      scrollTop();
    },
    [navigate, onClose]
  );

  const onNavigation = useCallback(() => {
    onClose();
    scrollTop();
  }, [onClose]);

  const openSearch = useCallback(() => {
    onClose();
    onOpenSearch?.();
  }, [onClose, onOpenSearch]);

  const toggleCollapsed = useCallback(() => setCollapsed((value) => !value), [setCollapsed]);

  const featuresKey = JSON.stringify(features ?? null);
  const navigation = useMemo(
    () => buildNavigation(isAuthenticated, role, { ...DEFAULT_FEATURES, ...features }),
    // featuresKey évite de recalculer si l'appelant recrée l'objet à chaque rendu
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isAuthenticated, role, featuresKey]
  );
  const activeSection = navigation.find((section) =>
    section.items.some((item) => item.id === routeTab)
  )?.label;
  const [openSection, setOpenSection] = useState<string | null>(
    () => activeSection ?? navigation[0]?.label ?? null
  );

  useEffect(() => {
    if (activeSection) {
      setOpenSection(activeSection);
    } else {
      setOpenSection((current) =>
        navigation.some((section) => section.label === current)
          ? current
          : navigation[0]?.label ?? null
      );
    }
  }, [activeSection, navigation]);

  const displayFloatingTrigger = showFloatingTrigger ?? !isAuthenticated;
  const showSearch = isAuthenticated && Boolean(onOpenSearch);

  return (
    <>
      {/* Voile derrière le tiroir mobile */}
      <div
        className={`fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[1px] transition-opacity duration-200 lg:hidden ${isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {!isOpen && displayFloatingTrigger && (
        <button
          type="button"
          onClick={onOpen}
          className={`fixed left-3 top-3 z-30 flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-lg transition-colors hover:border-blue-300 hover:text-blue-700 sm:left-4 sm:top-4 lg:hidden ${focusRing}`}
          aria-label="Ouvrir le menu de navigation"
          title="Ouvrir le menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      )}

      <aside
        aria-label="Navigation principale"
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-[min(18rem,calc(100vw-1rem))] shrink-0 flex-col border-r border-slate-200 bg-white transition-[transform,visibility,width] duration-200 lg:visible lg:sticky lg:top-0 lg:z-30 lg:translate-x-0 ${rail ? 'lg:w-[4.5rem]' : 'lg:w-64'
          } ${isOpen ? 'visible translate-x-0 shadow-2xl lg:shadow-none' : 'invisible -translate-x-full'}`}
      >
        <div
          className={`flex h-16 shrink-0 items-center gap-2 border-b border-slate-100 ${rail ? 'justify-center px-2' : 'justify-between px-4'
            }`}
        >
          <button
            type="button"
            onClick={() => navigateTo(isAuthenticated ? 'home' : 'landing')}
            className={`group flex min-w-0 items-center gap-2.5 rounded-xl text-left ${focusRing}`}
            title={isAuthenticated ? 'Aller au tableau de bord' : 'Aller à l’accueil'}
            aria-label={isAuthenticated ? 'Aller au tableau de bord' : 'Aller à l’accueil'}
          >
            <BrandLogo markOnly={rail} />
          </button>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className={`shrink-0 rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 lg:hidden ${focusRing}`}
            aria-label="Fermer le menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {showSearch && (
          <div className={`shrink-0 pt-3 ${rail ? 'px-2' : 'px-3'}`}>
            <SearchButton rail={rail} onClick={openSearch} />
          </div>
        )}

        {/* Navigation : occupe l'espace restant et défile seule */}
        <nav
          aria-label="Sections du site"
          className={`min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain py-4 ${rail ? 'px-2' : 'px-3'
            }`}
        >
          {navigation.map((section, index) => (
            <NavGroup
              key={section.label}
              section={section}
              rail={rail}
              isFirst={index === 0}
              isOpen={openSection === section.label}
              badges={notificationBadges}
              onToggle={() =>
                setOpenSection((current) =>
                  current === section.label ? null : section.label
                )
              }
              onSelect={onNavigation}
            />
          ))}
        </nav>

        {/* Pied */}
        <div className={`shrink-0 border-t border-slate-100 ${rail ? 'p-2' : 'p-3'}`}>
          {isAuthenticated ? (
            <div className={`flex items-center gap-1 ${rail ? 'flex-col' : ''}`}>
              <button
                type="button"
                onClick={() => navigateTo('contact')}
                aria-current={routeTab === 'contact' ? 'page' : undefined}
                title="Aide et support"
                aria-label="Aide et support"
                className={`flex items-center rounded-lg text-xs font-medium transition-colors ${focusRing} ${rail ? 'h-9 w-9 justify-center' : 'h-9 min-w-0 flex-1 gap-2.5 px-3'
                  } ${routeTab === 'contact'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                  }`}
              >
                <LifeBuoy className="h-4 w-4 shrink-0" aria-hidden="true" />
                {!rail && <span className="truncate">Aide et support</span>}
              </button>

              {isDesktop && (
                <button
                  type="button"
                  onClick={toggleCollapsed}
                  aria-pressed={collapsed}
                  title={collapsed ? 'Développer le menu' : 'Réduire le menu'}
                  aria-label={collapsed ? 'Développer le menu' : 'Réduire le menu'}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 ${focusRing}`}
                >
                  {collapsed ? (
                    <ChevronsRight className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ChevronsLeft className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              )}
            </div>
          ) : (
            <VisitorActions onSelect={onNavigation} />
          )}
        </div>
      </aside>
    </>
  );
};