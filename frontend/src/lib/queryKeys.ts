import type { ProjectFilters } from '../services/projectService';

export const queryKeys = {
  auth: {
    profile: ['auth', 'profile'] as const,
    talentDirectory: ['auth', 'talent-directory'] as const,
  },
  events: {
    all: ['events'] as const,
    list: () => [...queryKeys.events.all, 'list'] as const,
    registrations: (userId?: string) =>
      [...queryKeys.events.all, 'registrations', userId] as const,
  },
  projects: {
    all: ['projects'] as const,
    list: (filters?: ProjectFilters) => [...queryKeys.projects.all, 'list', filters] as const,
    detail: (id: string) => [...queryKeys.projects.all, 'detail', id] as const,
    contributions: (id: string) =>
      [...queryKeys.projects.all, 'contributions', id] as const,
    mine: (userId?: string) => [...queryKeys.projects.all, 'my-contributions', userId] as const,
  },
  trainings: {
    all: ['trainings'] as const,
    resources: () => [...queryKeys.trainings.all, 'resources'] as const,
    detail: (id: string) => [...queryKeys.trainings.all, 'detail', id] as const,
    learningPath: () => [...queryKeys.trainings.all, 'learning-path'] as const,
  },
  forum: {
    all: ['forum'] as const,
    questions: (userId?: string) =>
      [...queryKeys.forum.all, 'questions', userId] as const,
    answers: (questionId: string) =>
      [...queryKeys.forum.all, 'answers', questionId] as const,
  },
  notifications: {
    all: ['notifications'] as const,
    list: (userId?: string) =>
      [...queryKeys.notifications.all, 'list', userId] as const,
  },
  poll: {
    workshop: (userId?: string) => ['poll', 'workshop', userId] as const,
  },
  partners: {
    all: ['partners'] as const,
    list: ['partners', 'list'] as const,
  },
  news: {
    all: ['news'] as const,
    list: ['news', 'list'] as const,
    detail: (id: string) => [...queryKeys.news.all, 'detail', id] as const,
  },
} as const;
