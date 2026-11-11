import {
  Briefcase,
  CalendarDays,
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
  Medal,
  MessageCircle,
  MessageSquare,
  Network,
  Newspaper,
  ShieldCheck,
  Trophy,
  UserCheck,
  Users,
  Vote
} from 'lucide-react';
import type { BadgeColor, NavSection, UserRole } from './types';

export const STAFF: UserRole[] = ['moderator', 'admin'];

/** Active/désactive une fonctionnalité sans toucher au JSX. */
export const DEFAULT_FEATURES: Record<string, boolean> = {
  jobs: true,
  resources: true,
  groups: true,
  leaderboard: true,
  mentoring: false
};

export const authenticatedNavigation: NavSection[] = [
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

export const visitorNavigation: NavSection[] = [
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
export const NESTED_ROUTES = new Set(['forum', 'groups', 'jobs', 'resources']);

export const badgeStyles: Record<BadgeColor, string> = {
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  blue: 'bg-blue-50 text-blue-700 ring-blue-200',
  amber: 'bg-amber-50 text-amber-700 ring-amber-200'
};

export const COLLAPSED_KEY = 'cellule:sidebar:collapsed';
export const MOBILE_QUERY = '(max-width: 1023px)';
export const DESKTOP_QUERY = '(min-width: 1024px)';

export const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500';

export const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

/** Filtre la navigation selon l'authentification, le rôle et les fonctionnalités actives. */
export function buildNavigation(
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