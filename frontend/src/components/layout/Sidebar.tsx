import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  CalendarDays,
  ChevronDown,
  Code2,
  GraduationCap,
  Handshake,
  Home,
  Info,
  KeyRound,
  LogIn,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Network,
  Newspaper,
  Shield,
  Trophy,
  UserCheck,
  UserPlus,
  Users,
  Vote,
  X,
  type LucideIcon
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface SidebarProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

interface NavEntry {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: string;
  badgeColor?: 'emerald' | 'blue' | 'amber';
}

interface NavSection {
  label: string;
  items: NavEntry[];
}

const authenticatedNavigation: NavSection[] = [
  {
    label: 'Espace principal',
    items: [
      { id: 'home', label: 'Tableau de bord', icon: Home },
      { id: 'events', label: 'Événements', icon: CalendarDays },
      { id: 'trainings', label: 'Formations', icon: GraduationCap },
      { id: 'forum', label: 'Fada Tech', icon: MessageSquare },
      { id: 'projects', label: 'Projets', icon: Code2 },
      { id: 'talents', label: 'Talents', icon: Users }
    ]
  },
  {
    label: 'Défis',
    items: [{ id: 'challenge', label: 'La Cellule Challenge', icon: Trophy, badge: 'En cours', badgeColor: 'emerald' }]
  },
  {
    label: 'Communauté',
    items: [
      { id: 'poll', label: 'Sondage', icon: Vote },
      { id: 'partners', label: 'Partenaires', icon: Handshake },
      { id: 'news', label: 'Actualités', icon: Newspaper }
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

const accountMenuItems: {
  tab: string;
  icon: LucideIcon;
  iconClass: string;
  title: string;
  description: string;
}[] = [
  { tab: 'member', icon: UserCheck, iconClass: 'text-blue-600', title: 'Mon espace membre', description: 'Profil, badges et historique' },
  { tab: 'about', icon: Info, iconClass: 'text-blue-600', title: 'À propos de La Cellule', description: 'Manifeste et équipe' },
  { tab: 'contact', icon: Mail, iconClass: 'text-blue-600', title: 'Contactez-nous', description: 'Écrire à l’équipe' }
];

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500';

const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

/* ---------- Navigation ---------- */

interface NavItemProps {
  item: NavEntry;
  isActive: boolean;
  onSelect: (id: string) => void;
}

const NavItem = memo<NavItemProps>(({ item, isActive, onSelect }) => {
  const Icon = item.icon;
  
  const badgeStyles = {
    emerald: 'bg-emerald-50 text-emerald-700',
    blue: 'bg-blue-50 text-blue-700',
    amber: 'bg-amber-50 text-amber-700'
  };

  const badgeClass = item.badgeColor ? badgeStyles[item.badgeColor] : badgeStyles.emerald;

  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      aria-current={isActive ? 'page' : undefined}
      title={item.label}
      className={`relative flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition ${focusRing} ${
        isActive
          ? 'border-blue-200/90 bg-blue-50 text-blue-800 shadow-sm'
          : 'border-transparent text-slate-600 hover:bg-slate-50 hover:text-blue-700'
      }`}
    >
      <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      {item.badge && (
        <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide ${badgeClass}`}>
          {item.badge}
        </span>
      )}
    </button>
  );
});
NavItem.displayName = 'NavItem';

interface NavGroupProps {
  section: NavSection;
  activeTab: string;
  onSelect: (id: string) => void;
}

const NavGroup = memo<NavGroupProps>(({ section, activeTab, onSelect }) => (
  <div>
    <h2 className="mb-2 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
      {section.label}
    </h2>
    <div className="space-y-1">
      {section.items.map((item) => (
        <NavItem
          key={item.id}
          item={item}
          isActive={activeTab === item.id}
          onSelect={onSelect}
        />
      ))}
    </div>
  </div>
));
NavGroup.displayName = 'NavGroup';

/* ---------- Contrôle de fermeture mobile ---------- */

const HeaderControls: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <button
    type="button"
    onClick={onClose}
    className={`shrink-0 rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 lg:hidden ${focusRing}`}
    aria-label="Fermer le menu"
  >
    <X className="h-4 w-4" />
  </button>
);

/* ---------- Menu du compte ---------- */

const AccountMenu: React.FC<{
  onClose: () => void;
}> = ({ onClose }) => {
  const { currentUser, setActiveTab, logout } = useApp();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Fermeture au clic extérieur et sur Échap
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const navigateTo = (tabId: string) => {
    setActiveTab(tabId);
    setOpen(false);
    onClose();
    scrollTop();
  };

  const fullName = `${currentUser?.firstName ?? 'Membre'} ${currentUser?.lastName ?? ''}`.trim();
  const initials = `${currentUser?.firstName?.[0] ?? 'U'}${currentUser?.lastName?.[0] ?? ''}`.toUpperCase();
  const roleLabel =
    currentUser?.role === 'founder' ? 'Co-fondateur' : currentUser?.role === 'mentor' ? 'Mentor' : 'Membre';

  return (
    <div
      ref={rootRef}
      className="relative shrink-0 border-b border-slate-100 px-3 py-3"
    >
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={`flex min-w-0 flex-1 items-center gap-2.5 rounded-lg p-1.5 text-left transition hover:bg-slate-50 ${focusRing}`}
          aria-expanded={open}
          aria-haspopup="menu"
          aria-label="Menu du compte"
          title={fullName}
        >
          <span className="relative shrink-0">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">
              {initials}
            </span>
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs font-bold text-slate-900">{fullName}</span>
            <span className="block truncate text-[10px] font-medium text-blue-600">{roleLabel}</span>
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${
              open ? 'rotate-180 text-blue-600' : ''
            }`}
          />
        </button>
        <HeaderControls onClose={onClose} />
      </div>

      {open && (
        <div
          role="menu"
          className="animate-step-slide absolute left-3 top-full z-50 mt-1 w-64 space-y-1 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl"
        >
          <div className="mb-1 rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2.5">
            <div className="text-xs font-bold text-slate-900">{fullName}</div>
            <div className="truncate text-[11px] text-slate-500">{currentUser?.email}</div>
            <div className="mt-0.5 truncate text-[10px] font-medium text-blue-600">
              {currentUser?.title || 'Développeur'} • {currentUser?.city || 'Niamey'}
            </div>
          </div>

          {accountMenuItems.map(({ tab, icon: Icon, iconClass, title, description }) => (
            <button
              key={title}
              type="button"
              role="menuitem"
              onClick={() => navigateTo(tab)}
              className={`group flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-700 transition hover:bg-blue-50 ${focusRing}`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${iconClass}`} />
              <span>
                <span className="block font-bold text-slate-900 group-hover:text-blue-700">{title}</span>
                <span className="text-[10px] font-normal text-slate-500">{description}</span>
              </span>
            </button>
          ))}

          <div className="border-t border-slate-100 pt-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                logout();
              }}
              className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-red-600 transition hover:bg-red-50 ${focusRing}`}
            >
              <LogOut className="h-4 w-4" />
              <span>Se déconnecter</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------- Sidebar ---------- */

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onOpen, onClose }) => {
  const { activeTab, setActiveTab, isAuthenticated, currentUser } = useApp();

  const navigateTo = useCallback(
    (tabId: string) => {
      setActiveTab(tabId);
      onClose();
      scrollTop();
    },
    [setActiveTab, onClose]
  );

  // Échap ferme le tiroir mobile
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  // Construction de la navigation dynamique
  let navigation = isAuthenticated ? [...authenticatedNavigation] : visitorNavigation;

  // Ajout de la section d'administration (Panneau de contrôle + Gestion RBAC) pour les modérateurs/fondateurs
  if (isAuthenticated && (currentUser?.role === 'founder' || currentUser?.role === 'admin')) {
    navigation = [
      ...navigation,
      {
        label: 'Administration',
        items: [
          { id: 'admin', label: 'Panneau de contrôle', icon: Shield, badge: 'Admin', badgeColor: 'amber' },
          { id: 'admin-rbac', label: 'Gestion RBAC', icon: KeyRound, badge: 'Rôles', badgeColor: 'blue' }
        ]
      }
    ];
  }

  return (
    <>
      {isOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={onClose}
          aria-label="Fermer le menu de navigation"
        />
      )}

      {!isOpen && (
        <button
          type="button"
          onClick={onOpen}
          className={`fixed left-3 top-3 z-30 flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-lg transition hover:border-blue-300 hover:text-blue-700 sm:left-4 sm:top-4 lg:hidden ${focusRing}`}
          aria-label="Ouvrir le menu de navigation"
          title="Ouvrir le menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-[min(18rem,calc(100vw-1rem))] shrink-0 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:sticky lg:top-0 lg:z-30 lg:w-64 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Navigation principale"
      >
        {/* En-tête du compte et fermeture du tiroir mobile */}
        {isAuthenticated ? (
          <AccountMenu onClose={onClose} />
        ) : (
          <div className="flex h-14 shrink-0 items-center justify-end gap-1.5 border-b border-slate-100 px-3">
            <HeaderControls onClose={onClose} />
          </div>
        )}

        {/* Navigation : occupe tout l'espace restant et défile seule */}
        <nav className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-3 py-5">
          {navigation.map((section) => (
            <NavGroup
              key={section.label}
              section={section}
              activeTab={activeTab}
              onSelect={navigateTo}
            />
          ))}
        </nav>

        {/* Pied : actions visiteur puis marque, tout en bas */}
        <div className="shrink-0 border-t border-slate-100 p-4">
          {!isAuthenticated && (
            <div className="mb-3 space-y-2 border-b border-slate-100 pb-3">
              <button
                type="button"
                onClick={() => navigateTo('login')}
                className={`flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${focusRing} ${
                  activeTab === 'login'
                    ? 'border-blue-200 bg-blue-50 text-blue-700'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
                title="Se connecter"
              >
                <LogIn className="h-4 w-4 shrink-0" />
                <span>Se connecter</span>
              </button>
              <button
                type="button"
                onClick={() => navigateTo('register')}
                className={`flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold text-white transition ${focusRing} ${
                  activeTab === 'register' ? 'bg-blue-700' : 'bg-blue-600 hover:bg-blue-700'
                }`}
                title="Créer un compte"
              >
                <UserPlus className="h-4 w-4 shrink-0" />
                <span>Créer un compte</span>
              </button>
              <button
                type="button"
                onClick={() => navigateTo('join')}
                className={`flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 px-3 py-2.5 text-xs font-bold text-blue-700 transition ${focusRing} ${
                  activeTab === 'join' ? 'bg-blue-100' : 'bg-blue-50 hover:bg-blue-100'
                }`}
                title="Rejoindre La Cellule"
              >
                <Users className="h-4 w-4 shrink-0" />
                <span>Rejoindre La Cellule</span>
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => navigateTo(isAuthenticated ? 'home' : 'landing')}
            className={`group flex w-full min-w-0 items-center gap-3 rounded-xl text-left ${focusRing}`}
            title={isAuthenticated ? 'Aller au tableau de bord' : 'Aller à l’accueil'}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-sm transition group-hover:scale-105 group-hover:bg-blue-700">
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
            <span className="min-w-0">
              <span className="flex items-center gap-1.5">
                <span className="whitespace-nowrap text-sm font-black tracking-tight text-slate-900 transition group-hover:text-blue-600">
                  LA CELLULE
                </span>
                <span className="rounded border border-blue-200 bg-blue-50 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-blue-700">
                  Niger
                </span>
              </span>
              <span className="mt-0.5 block truncate text-[10px] font-medium text-slate-500">
                Communauté des Informaticiens
              </span>
            </span>
          </button>
        </div>
      </aside>
    </>
  );
};