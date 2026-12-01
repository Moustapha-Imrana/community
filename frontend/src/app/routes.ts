export const developmentFeatures = [
  { id: 'jobs', title: 'Opportunités' },
  { id: 'mentoring', title: 'Mentorat' },
  { id: 'resources', title: 'Ressources' },
  { id: 'leaderboard', title: 'Classement' },
  { id: 'groups', title: 'Groupes' },
  { id: 'moderation', title: 'Signalements' },
  { id: 'members-admin', title: 'Validation des membres' },
  { id: 'admin', title: 'Administration' }
] as const;

const tabPaths: Record<string, string> = {
  landing: '/',
  login: '/login',
  register: '/register',
  dashboard: '/home',
  home: '/home',
  about: '/about',
  poles: '/poles',
  events: '/events',
  trainings: '/trainings',
  talents: '/talents',
  projects: '/projects',
  partners: '/partners',
  news: '/news',
  contact: '/contact',
  join: '/join',
  member: '/member',
  forum: '/forum',
  poll: '/poll',
  simulator: '/simulator',
  challenge: '/challenge',
  messages: '/messages',
  gallery: '/gallery',
  jobs: '/jobs',
  mentoring: '/mentoring',
  resources: '/resources',
  leaderboard: '/leaderboard',
  groups: '/groups',
  moderation: '/moderation',
  'members-admin': '/members-admin',
  admin: '/admin',
  'github-callback': '/auth/github/callback',
  team: '/about',
};

const pathsToTabs = Object.fromEntries(
  Object.entries(tabPaths).map(([tab, path]) => [path, tab])
);

export const pathForTab = (tab: string): string => tabPaths[tab] ?? '/';

export const tabForPath = (pathname: string): string => {
  const exactTab = pathsToTabs[pathname];
  if (exactTab) return exactTab;
  if (pathname.startsWith('/forum/')) return 'forum';
  return pathname.split('/').filter(Boolean)[0] ?? 'landing';
};
