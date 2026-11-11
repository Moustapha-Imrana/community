import React, { memo, useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  CalendarDays,
  ChevronsLeft,
  ChevronsRight,
  Code2,
  Flag,
  GraduationCap,
  Handshake,
  HeartHandshake,
  Home,
  Images,
  Info,
  Layers,
  LibraryBig,
  LifeBuoy,
  LogIn,
  Medal,
  Menu,
  MessageCircle,
  MessageSquare,
  Network,
  Newspaper,
  Search,
  ShieldCheck,
  Trophy,
  UserCheck,
  UserPlus,
  Users,
  Vote,
  X,
  type LucideIcon
} from 'lucide-react';
import { useApp } from '../providers/AppContext';
import { pathForTab, tabForPath } from '../routes';
import { BrandLogo } from '../../shared/components/BrandLogo';

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type UserRole = 'member' | 'moderator' | 'admin';

interface SidebarProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  /** Bouton flottant mobile. Par défaut : visiteurs uniquement (les membres utilisent la Topbar). */
  showFloatingTrigger?: boolean;
  /** Compteurs de notifications par id de page, ex. { forum: 3, events: 1 }. 0 ou absent = pas de pastille. */
  badges?: Record<string, number>;
  /** Rôle de l'utilisateur connecté. Par défaut : 'member'. */
  role?: UserRole;
  /** Fonctionnalités activées (surcharge DEFAULT_FEATURES), ex. { mentoring: true }. */
  features?: Record<string, boolean>;
  /** Ouvre la palette de recherche globale (Ctrl/⌘ + K). Sans cette prop, la recherche est masquée. */
  onOpenSearch?: () => void;
}

type BadgeColor = 'emerald' | 'blue' | 'amber';

interface NavEntry {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: string;
  badgeColor?: BadgeColor;
  /** Rôles autorisés. Absent = tous les membres connectés. */
  roles?: UserRole[];
  /** Fonctionnalité requise. Absent = toujours visible. */
  flag?: string;
}

interface NavSection {
  label: string;
  items: NavEntry[];
  roles?: UserRole[];
}

/* ------------------------------------------------------------------ */
/* Données statiques                                                   */
/* ------------------------------------------------------------------ */

const STAFF: UserRole[] = ['moderator', 'admin'];

/** Active/désactive une fonctionnalité sans toucher au JSX. */
const DEFAULT_FEATURES: Record<string, boolean> = {
  jobs: true,
  resources: true,
  groups: true,
  leaderboard: true,
  mentoring: false
};

const authenticatedNavigation: NavSection[] = [
  {
    label: 'Espace principal',
    items: [
      { id: 'home', label: 'Tableau de bord', icon: Home },
      { id: 'events', label: 'Événements', icon: CalendarDays },
      { id: 'trainings', label: 'Formations', icon: GraduationCap },
      { id: 'forum', label: 'Fada Tech', icon: MessageSquare },
      { id: 'projects', label: 'Projets', icon: Code2 },
      { id: 'talents', label: 'Talents', icon: Users },
      { id: 'poll', label: 'Sondage', icon: Vote },
      { id: 'messages', label: 'Messages', icon: MessageCircle },
      { id: 'gallery', label: 'Galerie', icon: Images }
    ]
  },
  {
    label: 'Évoluer',
    items: [
      { id: 'jobs', label: 'Opportunités', icon: Briefcase, flag: 'jobs', badge: 'Nouveau', badgeColor: 'blue' },
      { id: 'mentoring', label: 'Mentorat', icon: HeartHandshake, flag: 'mentoring', badge: 'Nouveau', badgeColor: 'blue' },
      { id: 'resources', label: 'Ressources', icon: LibraryBig, flag: 'resources' },
      { id: 'leaderboard', label: 'Classement', icon: Medal, flag: 'leaderboard' }
    ]
  },
  {
    label: 'Défis',
    items: [{ id: 'challenge', label: 'La Cellule Challenge', icon: Trophy, badge: 'En cours', badgeColor: 'emerald' }]
  },
  {
    label: 'Communauté',
    items: [
      { id: 'groups', label: 'Groupes', icon: Layers, flag: 'groups' },
      { id: 'partners', label: 'Partenaires', icon: Handshake },
      { id: 'news', label: 'Actualités', icon: Newspaper }
    ]
  },
  {
    label: 'Gestion',
    roles: STAFF,
    items: [
      { id: 'moderation', label: 'Signalements', icon: Flag, roles: STAFF },
      { id: 'members-admin', label: 'Validation des membres', icon: UserCheck, roles: STAFF },
      { id: 'admin', label: 'Administration', icon: ShieldCheck, roles: ['admin'] }
    ]
  }
];

const visitorNavigation: NavSection[] = [
  {
    label: 'Bienvenue',
    items: [
      { id: 'landing', label: 'Présentation', icon: Home },
      { id: 'about', label: 'À propos', icon: Info },
      { id: 'team', label: 'Équipe fondatrice', icon: Network },
      { id: 'events', label: 'Événements à venir', icon: CalendarDays }
    ]
  }
];

/** Pages dont les sous-routes (/forum/123, /groups/web…) doivent garder l'entrée active. */
const NESTED_ROUTES = new Set(['forum', 'groups', 'jobs', 'resources']);

const badgeStyles: Record<BadgeColor, string> = {
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  blue: 'bg-blue-50 text-blue-700 ring-blue-200',
  amber: 'bg-amber-50 text-amber-700 ring-amber-200'
};

const COLLAPSED_KEY = 'cellule:sidebar:collapsed';
const MOBILE_QUERY = '(max-width: 1023px)';
const DESKTOP_QUERY = '(min-width: 1024px)';

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500';

const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

/** Filtre la navigation selon l'authentification, le rôle et les fonctionnalités actives. */
function buildNavigation(
  isAuthenticated: boolean,
  role: UserRole,
  features: Record<string, boolean>
): NavSection[] {
  if (!isAuthenticated) return visitorNavigation;

  const allowed = (entry: { roles?: UserRole[]; flag?: string }) =>
    (!entry.roles || entry.roles.includes(role)) && (!entry.flag || features[entry.flag] === true);

  return authenticatedNavigation
    .filter((section) => !section.roles || section.roles.includes(role))
    .map((section) => ({ ...section, items: section.items.filter(allowed) }))
    .filter((section) => section.items.length > 0);
}

/* ------------------------------------------------------------------ */
/* Hooks                                                               */
/* ------------------------------------------------------------------ */

/** Mode réduit mémorisé (tolère un localStorage absent ou bloqué). */
function usePersistedCollapsed() {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(COLLAPSED_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(COLLAPSED_KEY, collapsed ? '1' : '0');
    } catch {
      /* stockage indisponible : l'état reste valable pour la session */
    }
  }, [collapsed]);

  return [collapsed, setCollapsed] as const;
}

function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(query);
      media.addEventListener('change', notify);
      return () => media.removeEventListener('change', notify);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}

/** Raccourci global Ctrl/⌘ + K pour ouvrir la recherche. */
function useSearchShortcut(onOpenSearch: (() => void) | undefined, enabled: boolean) {
  useEffect(() => {
    if (!onOpenSearch || !enabled) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        onOpenSearch();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onOpenSearch, enabled]);
}

/**
 * Tiroir mobile : Échap ferme, scroll de la page verrouillé, focus géré,
 * fermeture automatique si l'écran passe en mode desktop.
 */
function useDrawerBehavior(
  isOpen: boolean,
  onClose: () => void,
  closeButtonRef: React.RefObject<HTMLButtonElement | null>
) {
  useEffect(() => {
    if (!isOpen) return;

    const media = window.matchMedia(MOBILE_QUERY);
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;

    if (media.matches) {
      document.body.style.overflow = 'hidden';
      closeButtonRef.current?.focus();
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const onMediaChange = (event: MediaQueryListEvent) => {
      if (!event.matches) onClose();
    };

    document.addEventListener('keydown', onKeyDown);
    media.addEventListener('change', onMediaChange);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      media.removeEventListener('change', onMediaChange);
      previouslyFocused?.focus?.();
    };
  }, [isOpen, onClose, closeButtonRef]);
}

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */

interface NavItemProps {
  item: NavEntry;
  rail: boolean;
  count?: number;
  onSelect: () => void;
}

const NavItem = memo<NavItemProps>(({ item, rail, count, onSelect }) => {
  const Icon = item.icon;
  const hasCount = typeof count === 'number' && count > 0;
  const countLabel = hasCount ? (count > 99 ? '99+' : String(count)) : '';
  const countA11y = hasCount ? `${count} nouveauté${count > 1 ? 's' : ''}` : '';

  return (
    <NavLink
      to={pathForTab(item.id)}
      end={!NESTED_ROUTES.has(item.id)}
      onClick={onSelect}
      title={item.label}
      className={({ isActive }) =>
        `group relative flex w-full items-center rounded-lg text-left text-[13px] transition-colors ${focusRing} ${rail ? 'justify-center py-2.5' : 'gap-3 px-3 py-2'
        } ${isActive
          ? 'bg-blue-50 font-semibold text-blue-800'
          : 'font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900'
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-blue-600" aria-hidden="true" />}
          <span className="relative shrink-0">
            <Icon
              className={`h-4 w-4 transition-colors ${isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'
                }`}
              aria-hidden="true"
            />
            {rail && hasCount && (
              <span
                className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold leading-none text-white ring-2 ring-white"
                aria-hidden="true"
              >
                {countLabel}
              </span>
            )}
          </span>
          {rail ? (
            <span className="sr-only">
              {item.label}
              {hasCount ? `, ${countA11y}` : ''}
            </span>
          ) : (
            <>
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              {hasCount ? (
                <span
                  className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold leading-none text-white"
                  aria-label={countA11y}
                >
                  {countLabel}
                </span>
              ) : (
                item.badge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${badgeStyles[item.badgeColor ?? 'emerald']
                      }`}
                  >
                    {item.badge}
                  </span>
                )
              )}
            </>
          )}
        </>
      )}
    </NavLink>
  );
});
NavItem.displayName = 'NavItem';

interface NavGroupProps {
  section: NavSection;
  rail: boolean;
  isFirst: boolean;
  badges?: Record<string, number>;
  onSelect: () => void;
}

const NavGroup = memo<NavGroupProps>(({ section, rail, isFirst, badges, onSelect }) => {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId}>
      {rail && !isFirst && <div className="mx-3 mb-2 border-t border-slate-100" aria-hidden="true" />}
      <h2
        id={headingId}
        className={rail ? 'sr-only' : 'mb-1.5 px-3 text-[11px] font-semibold tracking-wide text-slate-400'}
      >
        {section.label}
      </h2>
      <ul className="space-y-0.5">
        {section.items.map((item) => (
          <li key={item.id}>
            <NavItem
              item={item}
              rail={rail}
              count={badges?.[item.id]}
              onSelect={onSelect}
            />
          </li>
        ))}
      </ul>
    </section>
  );
});
NavGroup.displayName = 'NavGroup';

/* ------------------------------------------------------------------ */
/* Blocs d'interface                                                   */
/* ------------------------------------------------------------------ */

interface SearchButtonProps {
  rail: boolean;
  onClick: () => void;
}

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.platform);

const SearchButton = memo<SearchButtonProps>(({ rail, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    title="Rechercher (Ctrl+K)"
    aria-label="Rechercher"
    aria-keyshortcuts="Control+K Meta+K"
    className={`flex w-full items-center rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-500 transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-800 ${focusRing} ${rail ? 'h-10 justify-center' : 'h-9 gap-2 px-3'
      }`}
  >
    <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
    {!rail && (
      <>
        <span className="flex-1 truncate text-left">Rechercher…</span>
        <kbd className="hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 font-sans text-[10px] font-semibold text-slate-400 lg:inline">
          {isMac ? '⌘K' : 'Ctrl K'}
        </kbd>
      </>
    )}
  </button>
));
SearchButton.displayName = 'SearchButton';

interface VisitorActionsProps {
  onSelect: () => void;
}

const VisitorActions = memo<VisitorActionsProps>(({ onSelect }) => (
  <div className="space-y-2">
    <NavLink
      to={pathForTab('register')}
      onClick={onSelect}
      className={({ isActive }) =>
        `flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-bold text-white transition-colors ${focusRing} ${isActive ? 'bg-blue-700' : 'bg-blue-600 hover:bg-blue-700'
        }`
      }
    >
      <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
      Créer un compte
    </NavLink>
    <div className="grid grid-cols-2 gap-2">
      {[
        { tab: 'login', label: 'Connexion', icon: LogIn },
        { tab: 'join', label: 'Rejoindre', icon: Users }
      ].map(({ tab, label, icon: Icon }) => (
        <NavLink
          key={tab}
          to={pathForTab(tab)}
          onClick={onSelect}
          className={({ isActive }) =>
            `flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-semibold transition-colors ${focusRing} ${isActive
              ? 'border-blue-200 bg-blue-50 text-blue-700'
              : 'border-slate-200 text-slate-700 hover:bg-slate-50'
            }`
          }
        >
          <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {label}
        </NavLink>
      ))}
    </div>
  </div>
));
VisitorActions.displayName = 'VisitorActions';

/* ------------------------------------------------------------------ */
/* Sidebar                                                             */
/* ------------------------------------------------------------------ */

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
          className={`min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain py-4 ${rail ? 'px-2' : 'px-3'}`}
        >
          {navigation.map((section, index) => (
            <NavGroup
              key={section.label}
              section={section}
              rail={rail}
              isFirst={index === 0}
              badges={notificationBadges}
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