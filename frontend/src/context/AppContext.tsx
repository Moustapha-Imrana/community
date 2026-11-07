import React, {
  createContext,
  useContext,
  useMemo,
  useCallback,
  ReactNode,
} from 'react';
import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { authService } from '../services/authService';
import { forumService } from '../services/forumService';
import { pollService } from '../services/pollService';
import { trainingService } from '../services/trainingService';
import { eventService, CommunityEvent as ApiCommunityEvent, MyEventRegistration } from '../services/eventService';
import { projectService, CommunityProject as ApiCommunityProject } from '../services/projectService';
import { CommunityNotification, notificationService } from '../services/notificationService';
import type { WorkshopPollState } from '../services/pollService';
import {
  CommunityEvent,
  ForumQuestion,
  TrainingResource,
  TrainingPathStep,
  WorkshopPollOption,
} from '../types';
import { queryKeys } from '../lib/queryKeys';
import { requireApiData } from '../lib/apiClient';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { useUi } from './UiContext';

interface AppDataContextType {

  events: CommunityEvent[];
  eventsLoading: boolean;
  eventsError: string | null;
  eventsHasNextPage: boolean;
  eventsLoadingMore: boolean;
  loadMoreEvents: () => Promise<void>;
  projects: ApiCommunityProject[];
  projectsLoading: boolean;
  projectsError: string | null;
  trainingResources: TrainingResource[];
  trainingResourcesLoading: boolean;
  trainingResourcesError: string | null;
  trainingPath: TrainingPathStep[];
  trainingPathLoading: boolean;
  trainingPathError: string | null;
  forumQuestions: ForumQuestion[];
  forumQuestionsLoading: boolean;
  forumQuestionsError: string | null;
  forumHasNextPage: boolean;
  forumLoadingMore: boolean;
  loadMoreForumQuestions: () => Promise<void>;
  registrations: MyEventRegistration[];
  registrationsLoading: boolean;
  registrationsError: string | null;
  notifications: CommunityNotification[];
  notificationsLoading: boolean;
  notificationsError: string | null;
  refreshNotifications: () => Promise<void>;
  markNotificationRead: (notificationId: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  workshopPoll: WorkshopPollOption[];
  workshopPollLoading: boolean;
  workshopPollError: string | null;
  votePollOption: (optionId: string) => Promise<void>;
  hasVotedPoll: boolean;
  submitWorkshopSuggestion: (topic: string) => Promise<void>;
  refreshForumQuestions: () => Promise<void>;
  addForumQuestion: (title: string, content: string, tags: string[]) => Promise<void>;
  upvoteForumQuestion: (questionId: string) => Promise<void>;
  registerForEvent: (
    eventId: string,
    details: { name: string; email: string; phone: string }
  ) => Promise<void>;
  toggleTalentDirectoryConsent: (enabled: boolean) => Promise<void>;
}

type AppContextType = AppDataContextType &
  ReturnType<typeof useAuth> &
  ReturnType<typeof useToast> &
  ReturnType<typeof useUi> & { toastMessage: string | null };

const splitEventItems = (value?: string | null): string[] =>
  value?.split(/\r?\n/).map((item) => item.trim()).filter(Boolean) ?? [];

const mapEvent = (event: ApiCommunityEvent): CommunityEvent => ({
  id: event.id_event,
  title: event.title,
  poleId: event.pole_id,
  poleName: event.pole_name,
  category: event.category,
  summary: event.summary,
  description: event.description,
  location: event.location,
  city: event.city,
  date: event.date,
  time: event.time,
  duration: event.duration,
  maxAttendees: event.max_attendees,
  currentAttendees: event.current_attendees,
  waitingListCount: event.waiting_list_count,
  isOnline: event.is_online,
  meetingLink: event.meeting_link ?? undefined,
  speakers: [],
  prerequisites: splitEventItems(event.prerequisites),
  materialsProvided: splitEventItems(event.materials_provided),
  isFeatured: event.is_featured,
});

const AppContext = createContext<AppDataContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user, updateUser, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const eventsQuery = useInfiniteQuery({
    queryKey: queryKeys.events.list(),
    initialPageParam: 1,
    queryFn: async ({ pageParam, signal }) =>
      requireApiData(await eventService.getEventsPage(pageParam, { signal })),
    getNextPageParam: (lastPage) => {
      if (!lastPage.next) return undefined;
      const nextPage = Number(
        new URL(lastPage.next, window.location.origin).searchParams.get('page')
      );
      return Number.isInteger(nextPage) && nextPage > 0 ? nextPage : undefined;
    },
  });
  const events = useMemo(
    () => eventsQuery.data?.pages.flatMap((page) => page.results.map(mapEvent)) ?? [],
    [eventsQuery.data]
  );
  const eventsLoading = eventsQuery.isLoading;
  const eventsError = eventsQuery.error instanceof Error
    ? eventsQuery.error.message
    : eventsQuery.error
      ? 'Impossible de charger les événements.'
      : null;
  const eventsHasNextPage = eventsQuery.hasNextPage ?? false;
  const eventsLoadingMore = eventsQuery.isFetchingNextPage;
  const loadMoreEvents = useCallback(async () => {
    await eventsQuery.fetchNextPage();
  }, [eventsQuery.fetchNextPage]);
  const forumQuery = useInfiniteQuery({
    queryKey: queryKeys.forum.questions(user?.id),
    enabled: isAuthenticated && Boolean(user),
    initialPageParam: 1,
    queryFn: async ({ pageParam, signal }) =>
      requireApiData(await forumService.getQuestionsPage(pageParam, { signal })),
    getNextPageParam: (lastPage) => {
      if (!lastPage.next) return undefined;
      const nextPage = Number(
        new URL(lastPage.next, window.location.origin).searchParams.get('page')
      );
      return Number.isInteger(nextPage) && nextPage > 0 ? nextPage : undefined;
    },
  });
  const forumQuestions = useMemo(
    () => forumQuery.data?.pages.flatMap((page) => page.results) ?? [],
    [forumQuery.data]
  );
  const forumQuestionsLoading = forumQuery.isLoading;
  const forumQuestionsError = forumQuery.error instanceof Error
    ? forumQuery.error.message
    : forumQuery.error
      ? 'Impossible de charger le forum.'
      : null;
  const forumHasNextPage = forumQuery.hasNextPage ?? false;
  const forumLoadingMore = forumQuery.isFetchingNextPage;
  const loadMoreForumQuestions = useCallback(async () => {
    await forumQuery.fetchNextPage();
  }, [forumQuery.fetchNextPage]);
  const projectsQuery = useQuery({
    queryKey: queryKeys.projects.list(),
    queryFn: async ({ signal }) =>
      requireApiData(await projectService.getProjects(undefined, { signal })),
  });
  const projects = projectsQuery.data ?? [];
  const projectsLoading = projectsQuery.isLoading;
  const projectsError = projectsQuery.error instanceof Error
    ? projectsQuery.error.message
    : projectsQuery.error
      ? 'Impossible de charger les projets.'
      : null;
  const resourcesQuery = useQuery({
    queryKey: queryKeys.trainings.resources(),
    queryFn: async ({ signal }) =>
      requireApiData(await trainingService.getResources({ signal })),
  });
  const trainingResources = resourcesQuery.data ?? [];
  const trainingResourcesLoading = resourcesQuery.isLoading;
  const trainingResourcesError = resourcesQuery.error instanceof Error
    ? resourcesQuery.error.message
    : resourcesQuery.error
      ? 'Impossible de charger les supports de formation.'
      : null;
  const learningPathQuery = useQuery({
    queryKey: queryKeys.trainings.learningPath(),
    queryFn: async ({ signal }) =>
      requireApiData(await trainingService.getLearningPath({ signal })),
  });
  const trainingPath = learningPathQuery.data ?? [];
  const trainingPathLoading = learningPathQuery.isLoading;
  const trainingPathError = learningPathQuery.error instanceof Error
    ? learningPathQuery.error.message
    : learningPathQuery.error
      ? 'Impossible de charger le parcours débutant.'
      : null;
  const registrationsQuery = useQuery({
    queryKey: queryKeys.events.registrations(user?.id),
    enabled: isAuthenticated && Boolean(user),
    queryFn: async ({ signal }) =>
      requireApiData(await eventService.getMyRegistrations({ signal })),
  });
  const registrations = registrationsQuery.data ?? [];
  const registrationsLoading = registrationsQuery.isLoading;
  const registrationsError = registrationsQuery.error instanceof Error
    ? registrationsQuery.error.message
    : registrationsQuery.error
      ? 'Impossible de charger vos inscriptions.'
      : null;
  const notificationsQuery = useQuery({
    queryKey: queryKeys.notifications.list(user?.id),
    enabled: isAuthenticated && Boolean(user),
    queryFn: async ({ signal }) =>
      requireApiData(await notificationService.getNotifications({ signal })),
    refetchInterval: () =>
      document.visibilityState === 'visible' ? 60_000 : false,
  });
  const notifications = notificationsQuery.data ?? [];
  const notificationsLoading = notificationsQuery.isLoading;
  const notificationsError = notificationsQuery.error instanceof Error
    ? notificationsQuery.error.message
    : notificationsQuery.error
      ? 'Impossible de charger les notifications.'
      : null;
  const pollQuery = useQuery({
    queryKey: queryKeys.poll.workshop(user?.id),
    enabled: isAuthenticated && Boolean(user),
    queryFn: async ({ signal }) =>
      requireApiData(await pollService.getWorkshopPoll({ signal })),
  });
  const workshopPoll = pollQuery.data?.options ?? [];
  const workshopPollLoading = pollQuery.isLoading;
  const workshopPollError = pollQuery.error instanceof Error
    ? pollQuery.error.message
    : pollQuery.error
      ? 'Impossible de charger le sondage.'
      : null;
  const hasVotedPoll = pollQuery.data?.hasVoted ?? false;
  const votePollOption = useCallback(async (optionId: string) => {
    if (hasVotedPoll) {
      throw new Error('Vous avez déjà voté pour un atelier.');
    }
    const response = await pollService.voteForWorkshop(optionId);
    if (response.code !== 200 || !response.data) {
      throw new Error(response.message || 'Impossible d’enregistrer votre vote.');
    }
    queryClient.setQueryData<WorkshopPollState>(
      queryKeys.poll.workshop(user?.id),
      response.data
    );
    await queryClient.invalidateQueries({
      queryKey: queryKeys.poll.workshop(user?.id),
    });
  }, [hasVotedPoll, queryClient, user?.id]);

  const submitWorkshopSuggestion = useCallback(async (topic: string) => {
    const response = await pollService.submitTopicSuggestion(topic);
    if (response.code !== 201) {
      throw new Error(response.message || 'Impossible de transmettre votre suggestion.');
    }
    await queryClient.invalidateQueries({
      queryKey: queryKeys.poll.workshop(user?.id),
    });
  }, [queryClient, user?.id]);

  const refreshNotifications = useCallback(async () => {
    const result = await notificationsQuery.refetch();
    if (result.error) throw result.error;
  }, [notificationsQuery.refetch]);

  const markNotificationRead = useCallback(async (notificationId: string) => {
    const response = await notificationService.markAsRead(notificationId);
    if (response.code !== 200 || !response.data) {
      throw new Error(response.message || 'Impossible de marquer la notification comme lue.');
    }
    queryClient.setQueryData<CommunityNotification[]>(
      queryKeys.notifications.list(user?.id),
      (current = []) => current.map((notification) =>
        notification.id === notificationId ? response.data! : notification
      )
    );
    await queryClient.invalidateQueries({
      queryKey: queryKeys.notifications.list(user?.id),
    });
  }, [queryClient, user?.id]);

  const markAllNotificationsRead = useCallback(async () => {
    const response = await notificationService.markAllAsRead();
    if (response.code !== 200 || !response.data) {
      throw new Error(response.message || 'Impossible de marquer les notifications comme lues.');
    }
    const readAt = new Date().toISOString();
    queryClient.setQueryData<CommunityNotification[]>(
      queryKeys.notifications.list(user?.id),
      (current = []) => current.map((notification) => ({
        ...notification,
        is_read: true,
        read_at: readAt,
      }))
    );
    await queryClient.invalidateQueries({
      queryKey: queryKeys.notifications.list(user?.id),
    });
  }, [queryClient, user?.id]);

  const refreshForumQuestions = useCallback(async () => {
    const result = await forumQuery.refetch();
    if (result.error) throw result.error;
  }, [forumQuery.refetch]);

  const addForumQuestion = useCallback(async (title: string, content: string, tags: string[]) => {
    const response = await forumService.createQuestion({ title, content, tags });
    if (response.code !== 201 || !response.data) {
      throw new Error(response.message || 'Impossible de publier la question.');
    }
    await queryClient.invalidateQueries({ queryKey: queryKeys.forum.all });
  }, [queryClient]);

  const upvoteForumQuestion = useCallback(async (questionId: string) => {
    const response = await forumService.toggleQuestionVote(questionId);
    if (response.code !== 200 || !response.data) {
      throw new Error(response.message || 'Impossible de voter pour cette question.');
    }
    await queryClient.invalidateQueries({ queryKey: queryKeys.forum.all });
  }, [queryClient]);

  const registerForEvent = useCallback(async (
    eventId: string,
    details: { name: string; email: string; phone: string }
  ): Promise<void> => {
    const response = await eventService.registerToEvent(eventId, details);
    if (response.code !== 201 || !response.data) {
      throw new Error(response.message || 'Impossible d’enregistrer votre inscription.');
    }

    await queryClient.invalidateQueries({ queryKey: queryKeys.events.all });
  }, [queryClient]);

  const toggleTalentDirectoryConsent = useCallback(async (enabled: boolean): Promise<void> => {
    const response = await authService.updateProfile({
      talent_directory_consent: enabled,
    });
    if (response.code !== 200 || !response.data) {
      throw new Error(
        response.message || 'Impossible de mettre à jour le consentement à l’annuaire.'
      );
    }
    updateUser(response.data);
    await queryClient.invalidateQueries({ queryKey: queryKeys.auth.talentDirectory });
  }, [queryClient, updateUser]);

  const value = useMemo<AppDataContextType>(
    () => ({
      events,
      eventsLoading,
      eventsError,
      eventsHasNextPage,
      eventsLoadingMore,
      loadMoreEvents,
      projects,
      projectsLoading,
      projectsError,
      trainingResources,
      trainingResourcesLoading,
      trainingResourcesError,
      trainingPath,
      trainingPathLoading,
      trainingPathError,
      forumQuestions,
      forumQuestionsLoading,
      forumQuestionsError,
      forumHasNextPage,
      forumLoadingMore,
      loadMoreForumQuestions,
      registrations,
      registrationsLoading,
      registrationsError,
      notifications,
      notificationsLoading,
      notificationsError,
      refreshNotifications,
      markNotificationRead,
      markAllNotificationsRead,
      workshopPoll,
      votePollOption,
      workshopPollLoading,
      workshopPollError,
      hasVotedPoll,
      submitWorkshopSuggestion,
      refreshForumQuestions,
      addForumQuestion,
      upvoteForumQuestion,
      registerForEvent,
      toggleTalentDirectoryConsent,
    }),
    [
      addForumQuestion,
      events,
      eventsError,
      eventsHasNextPage,
      eventsLoadingMore,
      eventsLoading,
      forumQuestions,
      forumQuestionsError,
      forumHasNextPage,
      forumQuestionsLoading,
      forumLoadingMore,
      hasVotedPoll,
      markAllNotificationsRead,
      markNotificationRead,
      loadMoreEvents,
      loadMoreForumQuestions,
      notifications,
      notificationsError,
      notificationsLoading,
      projects,
      projectsError,
      projectsLoading,
      refreshForumQuestions,
      refreshNotifications,
      registerForEvent,
      registrations,
      registrationsError,
      registrationsLoading,
      submitWorkshopSuggestion,
      toggleTalentDirectoryConsent,
      trainingPath,
      trainingPathError,
      trainingPathLoading,
      trainingResources,
      trainingResourcesError,
      trainingResourcesLoading,
      upvoteForumQuestion,
      votePollOption,
      workshopPoll,
      workshopPollError,
      workshopPollLoading,
    ]
  );

  return (
    <AppContext.Provider value={value}>{children}</AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp doit être utilisé à l’intérieur de <AppProvider>');
  }
  const auth = useAuth();
  const toast = useToast();
  const ui = useUi();
  return useMemo(
    () => ({
      ...context,
      ...auth,
      ...toast,
      ...ui,
      toastMessage: toast.toast?.message ?? null,
    }),
    [auth, context, toast, ui]
  );
};