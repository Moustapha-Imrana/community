import { Info, Mail, UserCheck } from 'lucide-react';
import type { AccountMenuItem } from './types';

export const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500';

export const ghostButton = `flex h-9 items-center gap-2 rounded-lg px-2.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-blue-700 ${focusRing}`;

export const accountMenuItems: AccountMenuItem[] = [
  { tab: 'member', icon: UserCheck, title: 'Mon espace membre', description: 'Profil, badges et historique' },
  { tab: 'about', icon: Info, title: 'À propos de La Cellule', description: 'Manifeste et équipe' },
  { tab: 'contact', icon: Mail, title: 'Contactez-nous', description: 'Écrire à l’équipe' }
];

export const pageLabels: Record<string, string> = {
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

export const roleStyles: Record<string, { label: string; className: string }> = {
  founder: { label: 'Co-fondateur', className: 'bg-amber-50 text-amber-700 ring-amber-200' },
  mentor: { label: 'Mentor', className: 'bg-violet-50 text-violet-700 ring-violet-200' },
  member: { label: 'Membre', className: 'bg-blue-50 text-blue-700 ring-blue-200' }
};

export const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });