import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  Search
} from 'lucide-react';

import { pathForTab, tabForPath } from '../routes';
import type { TopbarNotification, TopbarProps } from './topbar/types';
import { useDismiss } from './topbar/hooks';
import { accountMenuItems, focusRing, ghostButton, pageLabels, roleStyles, scrollTop } from './topbar/constants';
import { useApp } from '../providers/AppContext';
import { LiveClock } from './topbar/LiveClock';
import { NotificationsMenu } from './topbar/NotificationsMenu';

const relativeNotificationTime = (date: string): string => {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60_000));
  if (minutes < 1) return 'À l’instant';
  if (minutes < 60) return `Il y a ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Il y a ${hours} h`;
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short' }).format(new Date(date));
};

export const Topbar: React.FC<TopbarProps> = ({ onMenuClick }) => {
  const {
    currentUser,
    setIsSearchOpen,
    logout,
    notifications,
    notificationsLoading,
    notificationsError,
    markNotificationRead,
    notificationsHasNextPage,
    notificationsLoadingMore,
    loadMoreNotifications,
    markAllNotificationsRead,
    showToast
  } = useApp();
  const routeLocation = useLocation();
  const navigate = useNavigate();
  const routeTab = tabForPath(routeLocation.pathname);
  const [open, setOpen] = useState(false);
  const [avatarUnavailable, setAvatarUnavailable] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const closeAccount = useCallback(() => setOpen(false), []);
  useDismiss(open, rootRef, closeAccount);

  useEffect(() => {
    setAvatarUnavailable(false);
  }, [currentUser.avatarUrl]);

  const navigateTo = useCallback(
    (tabId: string) => {
      navigate(pathForTab(tabId));
      setOpen(false);
      scrollTop();
    },
    [navigate]
  );

  const handleNotificationSelect = useCallback(
    (item: TopbarNotification) => {
      if (!item.read) {
        void markNotificationRead(item.id).catch((error: unknown) => {
          console.error('Impossible de marquer la notification comme lue.', error);
          showToast(
            error instanceof Error ? error.message : 'Impossible de mettre à jour la notification.',
            'error'
          );
        });
      }
      if (item.tab) navigateTo(item.tab);
    },
    [markNotificationRead, navigateTo, showToast]
  );

  const notificationItems = useMemo<TopbarNotification[]>(
    () =>
      notifications.map((item) => ({
        id: item.id,
        title: item.title,
        description: item.message,
        time: relativeNotificationTime(item.created_at),
        read: item.is_read,
        tab: item.target_tab
      })),
    [notifications]
  );

  const handleMarkAllRead = useCallback(() => {
    void markAllNotificationsRead().catch((error: unknown) => {
      console.error('Impossible de marquer toutes les notifications comme lues.', error);
      showToast(
        error instanceof Error ? error.message : 'Impossible de mettre à jour les notifications.',
        'error'
      );
    });
  }, [markAllNotificationsRead, showToast]);

  const { fullName, initials, role } = useMemo(() => {
    const first = currentUser?.firstName ?? '';
    const last = currentUser?.lastName ?? '';
    return {
      fullName: `${first || 'Membre'} ${last}`.trim(),
      initials: `${first[0] ?? 'U'}${last[0] ?? ''}`.toUpperCase(),
      role: roleStyles[currentUser?.role ?? 'member'] ?? roleStyles.member
    };
  }, [currentUser?.firstName, currentUser?.lastName, currentUser?.role]);

  const shortcutLabel = useMemo(
    () => (typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.platform) ? '⌘ K' : 'Ctrl K'),
    []
  );

  const pageLabel = pageLabels[routeTab] ?? 'La Cellule';
  const isHome = routeTab === 'home';
  const location = [currentUser?.title, currentUser?.city].filter(Boolean).join(' • ');

  return (
    <header className="sticky top-0 z-40 h-16 shrink-0 border-b border-slate-200 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="flex h-full items-center gap-2 px-3 sm:gap-3 sm:px-4 xl:px-6">
        {/* Gauche : menu mobile + fil d'Ariane */}
        <div className="flex min-w-0 items-center gap-2">
          {onMenuClick && (
            <button
              type="button"
              onClick={onMenuClick}
              className={`flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 lg:hidden ${focusRing}`}
              aria-label="Ouvrir le menu de navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}

          <div className="min-w-0">
            <nav
              aria-label="Fil d’Ariane"
              className="hidden items-center gap-1 text-[11px] font-medium text-slate-500 sm:flex"
            >
              <button
                type="button"
                onClick={() => navigateTo('home')}
                className={`rounded transition-colors hover:text-blue-600 ${focusRing}`}
              >
                Espace membre
              </button>
              {!isHome && (
                <>
                  <ChevronRight className="h-3 w-3 text-slate-300" aria-hidden="true" />
                  <span className="truncate text-slate-700" aria-current="page">
                    {pageLabel}
                  </span>
                </>
              )}
            </nav>
            <h1 className="truncate text-base font-bold leading-tight text-slate-900 sm:text-lg">
              {pageLabel}
            </h1>
          </div>
        </div>

        {/* Centre : champ de recherche */}
        <div className="hidden flex-1 justify-center px-2 xl:flex">
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            className={`group flex h-10 w-full max-w-md items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-left transition-colors hover:border-blue-300 hover:bg-white ${focusRing}`}
            aria-label="Rechercher dans La Cellule"
          >
            <Search className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-blue-600" />
            <span className="flex-1 truncate text-xs text-slate-500">
              Rechercher un membre, un projet, une formation…
            </span>
            <kbd className="hidden rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-sans text-[10px] font-medium text-slate-500 lg:inline">
              {shortcutLabel}
            </kbd>
          </button>
        </div>

        {/* Droite : actions */}
        <div className="ml-auto flex h-full shrink-0 items-center gap-1 sm:gap-1.5 md:ml-0">
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            className={`flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-blue-700 xl:hidden ${focusRing}`}
            aria-label="Rechercher dans La Cellule"
          >
            <Search className="h-4 w-4" />
          </button>

          <LiveClock />

          <button
            type="button"
            onClick={() => navigateTo('events')}
            className={`${ghostButton} ${routeTab === 'events' ? 'bg-blue-50 text-blue-700' : ''}`}
            aria-label="Voir les événements"
            title="Événements"
          >
            <CalendarDays className="h-4 w-4" />
            <span className="hidden text-xs font-semibold xl:inline">Événements</span>
          </button>

          <NotificationsMenu
            items={notificationItems}
            onSelect={handleNotificationSelect}
            onMarkAllRead={handleMarkAllRead}
            loading={notificationsLoading}
            error={notificationsError}
            hasMore={notificationsHasNextPage}
            loadingMore={notificationsLoadingMore}
            onLoadMore={() =>
              void loadMoreNotifications().catch((error: unknown) => {
                console.error('Impossible de charger plus de notifications.', error);
                showToast('Impossible de charger plus de notifications.', 'error');
              })
            }
          />

          <span className="mx-1 h-7 w-px bg-slate-200" aria-hidden="true" />

          {/* Menu du compte */}
          <div ref={rootRef} className="relative flex h-full items-center">
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className={`flex h-11 min-w-0 items-center gap-2.5 rounded-xl px-1.5 text-left transition-colors hover:bg-slate-50 ${focusRing}`}
              aria-expanded={open}
              aria-haspopup="menu"
              aria-label="Menu du compte"
              title={fullName}
            >
              <span className="relative shrink-0">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-xs font-bold text-white">
                  {currentUser.avatarUrl && !avatarUnavailable ? (
                    <img
                      src={currentUser.avatarUrl}
                      alt=""
                      onError={() => setAvatarUnavailable(true)}
                      className="h-full w-full rounded-full object-cover"
                    />
                  ) : (
                    initials
                  )}
                </span>
                <span
                  className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500"
                  title="En ligne"
                />
              </span>
              <span className="hidden min-w-0 sm:block">
                <span className="block max-w-36 truncate text-xs font-bold leading-tight text-slate-900">
                  {fullName}
                </span>
                <span className="block truncate text-[11px] font-medium text-slate-500">
                  {role.label}
                </span>
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                  open ? 'rotate-180 text-blue-600' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {open && (
              <div
                role="menu"
                className="animate-step-slide absolute right-0 top-full z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 bg-white p-2 shadow-xl"
              >
                <div className="mb-1 flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-sm font-bold text-white">
                    {currentUser.avatarUrl && !avatarUnavailable ? (
                      <img
                        src={currentUser.avatarUrl}
                        alt=""
                        onError={() => setAvatarUnavailable(true)}
                        className="h-full w-full rounded-full object-cover"
                      />
                    ) : (
                      initials
                    )}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-slate-900">{fullName}</div>
                    {currentUser?.email && (
                      <div className="truncate text-[11px] text-slate-500">{currentUser.email}</div>
                    )}
                    <span
                      className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${role.className}`}
                    >
                      {role.label}
                    </span>
                  </div>
                </div>
                {location && (
                  <p className="truncate px-3 pb-2 text-[11px] text-slate-500">{location}</p>
                )}

                {accountMenuItems.map(({ tab, icon: Icon, title, description }) => (
                  <button
                    key={tab}
                    type="button"
                    role="menuitem"
                    onClick={() => navigateTo(tab)}
                    className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-blue-50 ${focusRing}`}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-blue-600 transition-colors group-hover:bg-white">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-bold text-slate-900 group-hover:text-blue-700">
                        {title}
                      </span>
                      <span className="block truncate text-[11px] text-slate-500">{description}</span>
                    </span>
                  </button>
                ))}

                <div className="mt-1 border-t border-slate-100 pt-1">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpen(false);
                      logout();
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 ${focusRing}`}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-50">
                      <LogOut className="h-4 w-4" />
                    </span>
                    <span>Se déconnecter</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};