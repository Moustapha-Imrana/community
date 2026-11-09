import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Info,
  LogOut,
  Mail,
  Menu,
  Search,
  UserCheck,
  type LucideIcon
} from 'lucide-react';
import { useApp } from '../providers/AppContext';
import { pathForTab, tabForPath } from '../routes';

/* ------------------------------------------------------------------ */
/* Constantes (hors composant : aucune recréation à chaque rendu)      */
/* ------------------------------------------------------------------ */

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500';

const ghostButton = `flex h-9 items-center gap-2 rounded-lg px-2.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-blue-700 ${focusRing}`;

const accountMenuItems: {
  tab: string;
  icon: LucideIcon;
  title: string;
  description: string;
}[] = [
    { tab: 'member', icon: UserCheck, title: 'Mon espace membre', description: 'Profil, badges et historique' },
    { tab: 'about', icon: Info, title: 'À propos de La Cellule', description: 'Manifeste et équipe' },
    { tab: 'contact', icon: Mail, title: 'Contactez-nous', description: 'Écrire à l’équipe' }
  ];

const pageLabels: Record<string, string> = {
  home: 'Tableau de bord',
  events: 'Événements',
  trainings: 'Formations',
  forum: 'Fada Tech',
  gallery: 'Galerie',
  projects: 'Projets',
  talents: 'Talents',
  messages: 'Messages',
  challenge: 'La Cellule Challenge',
  poll: 'Sondage',
  partners: 'Partenaires',
  news: 'Actualités',
  member: 'Mon espace membre',
  about: 'À propos',
  contact: 'Contact'
};

const roleStyles: Record<string, { label: string; className: string }> = {
  founder: { label: 'Co-fondateur', className: 'bg-amber-50 text-amber-700 ring-amber-200' },
  mentor: { label: 'Mentor', className: 'bg-violet-50 text-violet-700 ring-violet-200' },
  member: { label: 'Membre', className: 'bg-blue-50 text-blue-700 ring-blue-200' }
};

const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export interface TopbarNotification {
  id: string;
  title: string;
  description?: string;
  /** Texte déjà formaté, ex. « Il y a 5 min » */
  time: string;
  read?: boolean;
  /** Onglet à ouvrir au clic */
  tab?: string;
}

interface TopbarProps {
  /** Ouvre la sidebar sur mobile (le bouton n'apparaît que si fourni) */
  onMenuClick?: () => void;
}

/* ------------------------------------------------------------------ */
/* Hooks utilitaires                                                   */
/* ------------------------------------------------------------------ */

/** Ferme un menu au clic extérieur (souris + tactile) et à la touche Échap. */
function useDismiss(open: boolean, ref: React.RefObject<HTMLElement | null>, onClose: () => void) {
  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) onClose();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, ref, onClose]);
}

/* ------------------------------------------------------------------ */
/* Date / heure de Niamey (isolée pour ne pas re-render toute la barre)*/
/* ------------------------------------------------------------------ */

const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'Africa/Niamey'
});
const timeFormatter = new Intl.DateTimeFormat('fr-FR', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Africa/Niamey'
});

const LiveClock = memo(function LiveClock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    // Synchronisation sur le début de la minute puis toutes les 60 s
    let interval: ReturnType<typeof setInterval>;
    const timeout = setTimeout(() => {
      setNow(new Date());
      interval = setInterval(() => setNow(new Date()), 60_000);
    }, 60_000 - (Date.now() % 60_000));

    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, []);

  return (
    <div
      className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 xl:flex"
      title="Heure de Niamey (WAT)"
    >
      <CalendarDays className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
      <time dateTime={now.toISOString()} className="text-xs font-medium capitalize text-slate-600">
        {dateFormatter.format(now)}
        <span className="mx-1.5 text-slate-300" aria-hidden="true">|</span>
        <span className="tabular-nums text-slate-900">{timeFormatter.format(now)}</span>
      </time>
    </div>
  );
});

/* ------------------------------------------------------------------ */
/* Notifications                                                       */
/* ------------------------------------------------------------------ */

interface NotificationsMenuProps {
  items: TopbarNotification[];
  onSelect: (item: TopbarNotification) => void;
  onMarkAllRead: () => void;
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  loadingMore: boolean;
  onLoadMore: () => void;
}

const NotificationsMenu = memo(function NotificationsMenu({
  items,
  onSelect,
  onMarkAllRead,
  loading,
  error,
  hasMore,
  loadingMore,
  onLoadMore
}: NotificationsMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, rootRef, close);

  const unread = useMemo(() => items.filter((item) => !item.read).length, [items]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={`relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-blue-700 ${focusRing}`}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={unread > 0 ? `Notifications, ${unread} non lue${unread > 1 ? 's' : ''}` : 'Notifications'}
        title="Notifications"
      >
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold leading-none text-white ring-2 ring-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="animate-step-slide absolute right-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <h2 className="text-sm font-bold text-slate-900">Notifications</h2>
            {unread > 0 && (
              <button
                type="button"
                onClick={() => void onMarkAllRead()}
                className={`rounded text-[11px] font-semibold text-blue-600 hover:text-blue-800 ${focusRing}`}
              >
                Tout marquer comme lu
              </button>
            )}
          </div>

          {loading ? (
            <p className="px-4 py-8 text-center text-xs text-slate-500" role="status">
              Chargement des notifications…
            </p>
          ) : error ? (
            <p className="px-4 py-8 text-center text-xs text-red-700" role="alert">{error}</p>
          ) : items.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <Bell className="mx-auto h-6 w-6 text-slate-300" aria-hidden="true" />
              <p className="mt-2 text-xs font-semibold text-slate-700">Aucune notification</p>
              <p className="mt-0.5 text-[11px] text-slate-500">Les nouveautés de la communauté s’afficheront ici.</p>
            </div>
          ) : (
            <>
              <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                {items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        onSelect(item);
                      }}
                      className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 ${focusRing}`}
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.read ? 'bg-transparent' : 'bg-blue-600'}`}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1">
                        <span className={`block text-xs ${item.read ? 'font-medium text-slate-600' : 'font-bold text-slate-900'}`}>
                          {item.title}
                        </span>
                        {item.description && (
                          <span className="mt-0.5 line-clamp-2 block text-[11px] text-slate-500">{item.description}</span>
                        )}
                        <span className="mt-1 block text-[10px] text-slate-400">{item.time}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              {hasMore && (
                <button
                  type="button"
                  onClick={onLoadMore}
                  disabled={loadingMore}
                  className={`w-full border-t border-slate-100 px-4 py-2.5 text-[11px] font-semibold text-blue-600 hover:bg-slate-50 disabled:opacity-60 ${focusRing}`}
                >
                  {loadingMore ? 'Chargement…' : 'Afficher plus'}
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
});

/* ------------------------------------------------------------------ */
/* Topbar                                                              */
/* ------------------------------------------------------------------ */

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
            <nav aria-label="Fil d’Ariane" className="hidden items-center gap-1 text-[11px] font-medium text-slate-500 sm:flex">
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
                  <span className="truncate text-slate-700" aria-current="page">{pageLabel}</span>
                </>
              )}
            </nav>
            <h1 className="truncate text-base font-bold leading-tight text-slate-900 sm:text-lg">{pageLabel}</h1>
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
            <span className="flex-1 truncate text-xs text-slate-500">Rechercher un membre, un projet, une formation…</span>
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
            onLoadMore={() => void loadMoreNotifications().catch((error: unknown) => {
              console.error('Impossible de charger plus de notifications.', error);
              showToast('Impossible de charger plus de notifications.', 'error');
            })}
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
                <span className="block max-w-36 truncate text-xs font-bold leading-tight text-slate-900">{fullName}</span>
                <span className="block truncate text-[11px] font-medium text-slate-500">{role.label}</span>
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180 text-blue-600' : ''}`}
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
                {location && <p className="truncate px-3 pb-2 text-[11px] text-slate-500">{location}</p>}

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
                      <span className="block text-xs font-bold text-slate-900 group-hover:text-blue-700">{title}</span>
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