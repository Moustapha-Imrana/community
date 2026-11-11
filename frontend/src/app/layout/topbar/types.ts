import type { LucideIcon } from 'lucide-react';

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

export interface TopbarProps {
  /** Ouvre la sidebar sur mobile (le bouton n'apparaît que si fourni) */
  onMenuClick?: () => void;
}

export interface AccountMenuItem {
  tab: string;
  icon: LucideIcon;
  title: string;
  description: string;
}