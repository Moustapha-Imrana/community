import type { LucideIcon } from 'lucide-react';

export type UserRole = 'member' | 'moderator' | 'admin';

export type BadgeColor = 'emerald' | 'blue' | 'amber';

export interface SidebarProps {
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

export interface NavEntry {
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

export interface NavSection {
  label: string;
  items: NavEntry[];
  roles?: UserRole[];
}