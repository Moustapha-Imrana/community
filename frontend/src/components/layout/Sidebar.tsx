import React, { memo, useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import {
  CalendarDays,
  ChevronsLeft,
  ChevronsRight,
  Code2,
  GraduationCap,
  Handshake,
  Home,
  Images,
  Info,
  KeyRound,
  LifeBuoy,
  LogIn,
  Menu,
  MessageCircle,
  MessageSquare,
  Network,
  Newspaper,
  Shield,
  Trophy,
  UserPlus,
  Users,
  Vote,
  X,
  type LucideIcon
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

interface SidebarProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  /** Bouton flottant mobile. Par défaut : visiteurs uniquement (les membres utilisent la Topbar). */
  showFloatingTrigger?: boolean;
  /** Compteurs de notifications par id de page, ex. { forum: 3, events: 1 }. 0 ou absent = pas de pastille. */
  badges?: Record<string, number>;
}

type BadgeColor = 'emerald' | 'blue' | 'amber';

interface NavEntry {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: string;
  badgeColor?: BadgeColor;
}

interface NavSection {
  label: string;
  items: NavEntry[];
}

/* ------------------------------------------------------------------ */
/* Données statiques                                                   */
/* ------------------------------------------------------------------ */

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
      { id: 'gallery', label: 'Galerie', icon: Images },
    ]
  },
  {
    label: 'Défis',
    items: [{ id: 'challenge', label: 'La Cellule Challenge', icon: Trophy, badge: 'En cours', badgeColor: 'emerald' }]
  },
  {
    label: 'Communauté',
    items: [
      { id: 'partners', label: 'Partenaires', icon: Handshake },
      { id: 'news', label: 'Actualités', icon: Newspaper }
    ]
  }
];

const adminNavigation: NavSection = {
  label: 'Administration',
  items: [
    { id: 'admin', label: 'Panneau de contrôle', icon: Shield, badge: 'Admin', badgeColor: 'amber' },
    { id: 'admin-rbac', label: 'Gestion RBAC', icon: KeyRound, badge: 'Rôles', badgeColor: 'blue' }
  ]
};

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
  isActive: boolean;
  rail: boolean;
  count?: number;
  onSelect: (id: string) => void;
}

const NavItem = memo<NavItemProps>(({ item, isActive, rail, count, onSelect }) => {
  const Icon = item.icon;
  const hasCount = typeof count === 'number' && count > 0;
  const countLabel = hasCount ? (count > 99 ? '99+' : String(count)) : '';
  const countA11y = hasCount ? `${count} nouveauté${count > 1 ? 's' : ''}` : '';

  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      aria-current={isActive ? 'page' : undefined}
      title={item.label}
      className={`group relative flex w-full items-center rounded-lg text-left text-[13px] transition-colors ${focusRing} ${
        rail ? 'justify-center py-2.5' : 'gap-3 px-3 py-2'
      } ${
        isActive
          ? 'bg-blue-50 font-semibold text-blue-800'
          : 'font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900'
      }`}
    >
      {isActive && <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-blue-600" aria-hidden="true" />}
      <span className="relative shrink-0">
        <Icon
          className={`h-4 w-4 transition-colors ${
            isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'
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
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${
                  badgeStyles[item.badgeColor ?? 'emerald']
                }`}
              >
                {item.badge}
              </span>
            )
          )}
        </>
      )}
    </button>
  );
});
NavItem.displayName = 'NavItem';

interface NavGroupProps {
  section: NavSection;
  activeTab: string;
  rail: boolean;
  isFirst: boolean;
  badges?: Record<string, number>;
  onSelect: (id: string) => void;
}

const NavGroup = memo<NavGroupProps>(({ section, activeTab, rail, isFirst, badges, onSelect }) => {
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
              isActive={activeTab === item.id}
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

const BrandMark = memo(function BrandMark() {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-sm transition-shadow group-hover:shadow-md">
      <svg className="h-6 w-6 text-white" viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <polygon points="50,15 85,32 85,68 50,85 15,68 15,32" stroke="white" strokeWidth="6" strokeLinejoin="round" />
        <circle cx="50" cy="50" r="10" fill="white" />
        <circle cx="50" cy="15" r="5" fill="white" />
        <circle cx="85" cy="68" r="5" fill="white" />
        <circle cx="15" cy="68" r="5" fill="white" />
        <line x1="50" y1="50" x2="50" y2="15" stroke="white" strokeWidth="4" />
        <line x1="50" y1="50" x2="85" y2="68" stroke="white" strokeWidth="4" />
        <line x1="50" y1="50" x2="15" y2="68" stroke="white" strokeWidth="4" />
      </svg>
    </div>
  );
});

interface VisitorActionsProps {
  activeTab: string;
  onSelect: (id: string) => void;
}

const VisitorActions = memo<VisitorActionsProps>(({ activeTab, onSelect }) => (
  <div className="space-y-2">
    <button
      type="button"
      onClick={() => onSelect('register')}
      aria-current={activeTab === 'register' ? 'page' : undefined}
      className={`flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-bold text-white transition-colors ${focusRing} ${
        activeTab === 'register' ? 'bg-blue-700' : 'bg-blue-600 hover:bg-blue-700'
      }`}
    >
      <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
      Créer un compte
    </button>
    <div className="grid grid-cols-2 gap-2">
      {[
        { tab: 'login', label: 'Connexion', icon: LogIn },
        { tab: 'join', label: 'Rejoindre', icon: Users }
      ].map(({ tab, label, icon: Icon }) => (
        <button
          key={tab}
          type="button"
          onClick={() => onSelect(tab)}
          aria-current={activeTab === tab ? 'page' : undefined}
          className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-semibold transition-colors ${focusRing} ${
            activeTab === tab
              ? 'border-blue-200 bg-blue-50 text-blue-700'
              : 'border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {label}
        </button>
      ))}
    </div>
  </div>
));
VisitorActions.displayName = 'VisitorActions';

/* ------------------------------------------------------------------ */
/* Sidebar                                                             */
/* ------------------------------------------------------------------ */

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onOpen, onClose, showFloatingTrigger, badges }) => {
  const { activeTab, setActiveTab, isAuthenticated, currentUser } = useApp();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const [collapsed, setCollapsed] = usePersistedCollapsed();

  // Le mode réduit n'existe qu'en desktop et pour les membres connectés
  const rail = collapsed && isDesktop && isAuthenticated;

  useDrawerBehavior(isOpen, onClose, closeButtonRef);

  const navigateTo = useCallback(
    (tabId: string) => {
      setActiveTab(tabId);
      onClose();
      scrollTop();
    },
    [setActiveTab, onClose]
  );

  const toggleCollapsed = useCallback(() => setCollapsed((value) => !value), [setCollapsed]);

  const canAdmin = isAuthenticated && (currentUser?.role === 'founder' || currentUser?.role === 'admin');

  const navigation = useMemo<NavSection[]>(() => {
    if (!isAuthenticated) return visitorNavigation;
    return canAdmin ? [...authenticatedNavigation, adminNavigation] : authenticatedNavigation;
  }, [isAuthenticated, canAdmin]);

  const displayFloatingTrigger = showFloatingTrigger ?? !isAuthenticated;

  return (
    <>
      {/* Voile derrière le tiroir mobile */}
      <div
        className={`fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[1px] transition-opacity duration-200 lg:hidden ${
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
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
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-[min(18rem,calc(100vw-1rem))] shrink-0 flex-col border-r border-slate-200 bg-white transition-[transform,visibility,width] duration-200 lg:visible lg:sticky lg:top-0 lg:z-30 lg:translate-x-0 ${
          rail ? 'lg:w-[4.5rem]' : 'lg:w-64'
        } ${isOpen ? 'visible translate-x-0 shadow-2xl lg:shadow-none' : 'invisible -translate-x-full'}`}
      >
        {/* En-tête : logo */}
        <div
          className={`flex h-16 shrink-0 items-center gap-2 border-b border-slate-100 ${
            rail ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <button
            type="button"
            onClick={() => navigateTo(isAuthenticated ? 'home' : 'landing')}
            className={`group flex min-w-0 items-center gap-2.5 rounded-xl text-left ${focusRing}`}
            title={isAuthenticated ? 'Aller au tableau de bord' : 'Aller à l’accueil'}
            aria-label="La Cellule Niger"
          >
            <BrandMark />
            {!rail && (
              <span className="min-w-0">
                <span className="flex items-center gap-1.5">
                  <span className="whitespace-nowrap text-sm font-black tracking-tight text-slate-900 transition-colors group-hover:text-blue-600">
                    LA CELLULE
                  </span>
                  <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700 ring-1 ring-inset ring-blue-200">
                    Niger
                  </span>
                </span>
                <span className="mt-0.5 block truncate text-[11px] text-slate-500">Communauté des informaticiens</span>
              </span>
            )}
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

        {/* Navigation : occupe l'espace restant et défile seule */}
        <nav
          aria-label="Sections du site"
          className={`min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain py-4 ${rail ? 'px-2' : 'px-3'}`}
        >
          {navigation.map((section, index) => (
            <NavGroup
              key={section.label}
              section={section}
              activeTab={activeTab}
              rail={rail}
              isFirst={index === 0}
              badges={badges}
              onSelect={navigateTo}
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
                aria-current={activeTab === 'contact' ? 'page' : undefined}
                title="Aide et support"
                aria-label="Aide et support"
                className={`flex items-center rounded-lg text-xs font-medium transition-colors ${focusRing} ${
                  rail ? 'h-9 w-9 justify-center' : 'h-9 min-w-0 flex-1 gap-2.5 px-3'
                } ${
                  activeTab === 'contact'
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
            <VisitorActions activeTab={activeTab} onSelect={navigateTo} />
          )}
        </div>
      </aside>
    </>
  );
};