import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
  ReactNode,
} from 'react';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { authService } from '../services/authService';
import { forumService } from '../services/forumService';
import { pollService } from '../services/pollService';
import { trainingService } from '../services/trainingService';
import { eventService, CommunityEvent as ApiCommunityEvent, MyEventRegistration } from '../services/eventService';
import { projectService, CommunityProject as ApiCommunityProject } from '../services/projectService';
import { CommunityNotification, notificationService } from '../services/notificationService';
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
  const [projects, setProjects] = useState<ApiCommunityProject[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [projectsError, setProjectsError] = useState<string | null>(null);
  const [trainingResources, setTrainingResources] = useState<TrainingResource[]>([]);
  const [trainingResourcesLoading, setTrainingResourcesLoading] = useState(true);
  const [trainingResourcesError, setTrainingResourcesError] = useState<string | null>(null);
  const [trainingPath, setTrainingPath] = useState<TrainingPathStep[]>([]);
  const [trainingPathLoading, setTrainingPathLoading] = useState(true);
  const [trainingPathError, setTrainingPathError] = useState<string | null>(null);
  const [forumQuestions, setForumQuestions] = useState<ForumQuestion[]>([]);
  const [forumQuestionsLoading, setForumQuestionsLoading] = useState(true);
  const [forumQuestionsError, setForumQuestionsError] = useState<string | null>(null);
  const [registrations, setRegistrations] = useState<MyEventRegistration[]>([]);
  const [registrationsLoading, setRegistrationsLoading] = useState(true);
  const [registrationsError, setRegistrationsError] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<CommunityNotification[]>([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationsError, setNotificationsError] = useState<string | null>(null);
  const [workshopPoll, setWorkshopPoll] = useState<WorkshopPollOption[]>([]);
  const [workshopPollLoading, setWorkshopPollLoading] = useState(true);
  const [workshopPollError, setWorkshopPollError] = useState<string | null>(null);
  const [hasVotedPoll, setHasVotedPoll] = useState(false);
  const votePollOption = useCallback(async (optionId: string) => {
    if (hasVotedPoll) {
      throw new Error('Vous avez déjà voté pour un atelier.');
    }
    const response = await pollService.voteForWorkshop(optionId);
    if (response.code !== 200 || !response.data) {
      throw new Error(response.message || 'Impossible d’enregistrer votre vote.');
    }
    setWorkshopPoll(response.data.options);
    setHasVotedPoll(response.data.hasVoted);
  }, [hasVotedPoll]);

  const submitWorkshopSuggestion = useCallback(async (topic: string) => {
    const response = await pollService.submitTopicSuggestion(topic);
    if (response.code !== 201) {
      throw new Error(response.message || 'Impossible de transmettre votre suggestion.');
    }
  }, []);

  const refreshForumQuestions = useCallback(async () => {
    setForumQuestionsLoading(true);
    setForumQuestionsError(null);
    try {
      const response = await forumService.getQuestions();
      if (response.code !== 200 || !response.data) {
        throw new Error(response.message || 'Impossible de charger le forum.');
      }
      setForumQuestions(response.data);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Impossible de charger le forum.';
      setForumQuestionsError(message);
      throw error;
    } finally {
      setForumQuestionsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadProjects = async () => {
      setProjectsLoading(true);
      setProjectsError(null);
      try {
        const response = await projectService.getProjects();
        if (response.code !== 200 || !response.data) {
          throw new Error(response.message || 'Impossible de charger les projets.');
        }
        if (!cancelled) setProjects(response.data);
      } catch (error) {
        console.error('Impossible de charger les projets.', error);
        if (!cancelled) {
          setProjectsError(
            error instanceof Error ? error.message : 'Impossible de charger les projets.'
          );
        }
      } finally {
        if (!cancelled) setProjectsLoading(false);
      }
    };

    void loadProjects();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!isAuthenticated || !user) {
      setRegistrations([]);
      setRegistrationsError(null);
      setRegistrationsLoading(false);
      return;
    }

    const loadRegistrations = async () => {
      setRegistrationsLoading(true);
      setRegistrationsError(null);
      try {
        const response = await eventService.getMyRegistrations();
        if (response.code !== 200 || !response.data) {
          throw new Error(response.message || 'Impossible de charger vos inscriptions.');
        }
        if (!cancelled) setRegistrations(response.data);
      } catch (error) {
        console.error('Impossible de charger vos inscriptions.', error);
        if (!cancelled) {
          setRegistrationsError(
            error instanceof Error ? error.message : 'Impossible de charger vos inscriptions.'
          );
        }
      } finally {
        if (!cancelled) setRegistrationsLoading(false);
      }
    };

    void loadRegistrations();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, user?.id]);

  const refreshNotifications = useCallback(async () => {
    setNotificationsLoading(true);
    setNotificationsError(null);
    try {
      const response = await notificationService.getNotifications();
      if (response.code !== 200 || !response.data) {
        throw new Error(response.message || 'Impossible de charger les notifications.');
      }
      setNotifications(response.data);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Impossible de charger les notifications.';
      setNotificationsError(message);
      throw error;
    } finally {
      setNotificationsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!isAuthenticated || !user) {
      setNotifications([]);
      setNotificationsError(null);
      setNotificationsLoading(false);
      return;
    }

    const loadNotifications = async () => {
      setNotificationsLoading(true);
      setNotificationsError(null);
      try {
        const response = await notificationService.getNotifications();
        if (response.code !== 200 || !response.data) {
          throw new Error(response.message || 'Impossible de charger les notifications.');
        }
        if (!cancelled) setNotifications(response.data);
      } catch (error) {
        console.error('Impossible de charger les notifications.', error);
        if (!cancelled) {
          setNotificationsError(
            error instanceof Error ? error.message : 'Impossible de charger les notifications.'
          );
        }
      } finally {
        if (!cancelled) setNotificationsLoading(false);
      }
    };

    void loadNotifications();
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') void loadNotifications();
    }, 60_000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [isAuthenticated, user?.id]);

  const markNotificationRead = useCallback(async (notificationId: string) => {
    const response = await notificationService.markAsRead(notificationId);
    if (response.code !== 200 || !response.data) {
      throw new Error(response.message || 'Impossible de marquer la notification comme lue.');
    }
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === notificationId ? response.data! : notification
      )
    );
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    const response = await notificationService.markAllAsRead();
    if (response.code !== 200 || !response.data) {
      throw new Error(response.message || 'Impossible de marquer les notifications comme lues.');
    }
    const readAt = new Date().toISOString();
    setNotifications((current) =>
      current.map((notification) => ({ ...notification, is_read: true, read_at: readAt }))
    );
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!isAuthenticated || !user) {
      setForumQuestions([]);
      setForumQuestionsError(null);
      setForumQuestionsLoading(false);
      return;
    }

    const loadQuestions = async () => {
      setForumQuestionsLoading(true);
      setForumQuestionsError(null);
      try {
        const response = await forumService.getQuestions();
        if (cancelled) return;
        if (response.code !== 200 || !response.data) {
          throw new Error(response.message || 'Impossible de charger le forum.');
        }
        setForumQuestions(response.data);
      } catch (error) {
        console.error('Impossible de charger les questions du forum.', error);
        if (!cancelled) {
          setForumQuestionsError(
            error instanceof Error ? error.message : 'Impossible de charger le forum.'
          );
          showToast('Impossible de charger le forum.', 'error');
        }
      } finally {
        if (!cancelled) setForumQuestionsLoading(false);
      }
    };

    void loadQuestions();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, user?.id]);

  useEffect(() => {
    let cancelled = false;
    trainingService.getResources()
      .then((response) => {
        if (response.code !== 200 || !response.data) {
          throw new Error(response.message || 'Impossible de charger les supports de formation.');
        }
        if (!cancelled) {
          setTrainingResources(response.data);
          setTrainingResourcesError(null);
        }
      })
      .catch((error: unknown) => {
        console.error('Impossible de charger les supports de formation.', error);
        if (!cancelled) {
          setTrainingResourcesError(
            error instanceof Error
              ? error.message
              : 'Impossible de charger les supports de formation.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setTrainingResourcesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    trainingService.getLearningPath()
      .then((response) => {
        if (response.code !== 200 || !response.data) {
          throw new Error(response.message || 'Impossible de charger le parcours débutant.');
        }
        if (!cancelled) {
          setTrainingPath(response.data);
          setTrainingPathError(null);
        }
      })
      .catch((error: unknown) => {
        console.error('Impossible de charger le parcours débutant.', error);
        if (!cancelled) {
          setTrainingPathError(
            error instanceof Error
              ? error.message
              : 'Impossible de charger le parcours débutant.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setTrainingPathLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!isAuthenticated || !user) {
      setWorkshopPoll([]);
      setHasVotedPoll(false);
      setWorkshopPollError(null);
      setWorkshopPollLoading(false);
      return;
    }

    setWorkshopPollLoading(true);
    setWorkshopPollError(null);
    pollService.getWorkshopPoll()
      .then((response) => {
        if (response.code !== 200 || !response.data) {
          throw new Error(response.message || 'Impossible de charger le sondage.');
        }
        if (!cancelled) {
          setWorkshopPoll(response.data.options);
          setHasVotedPoll(response.data.hasVoted);
        }
      })
      .catch((error: unknown) => {
        console.error('Impossible de charger le sondage.', error);
        if (!cancelled) {
          setWorkshopPollError(
            error instanceof Error ? error.message : 'Impossible de charger le sondage.'
          );
          showToast('Impossible de charger le sondage.', 'error');
        }
      })
      .finally(() => {
        if (!cancelled) setWorkshopPollLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, user?.id]);

  const addForumQuestion = useCallback(async (title: string, content: string, tags: string[]) => {
    const response = await forumService.createQuestion({ title, content, tags });
    if (response.code !== 201 || !response.data) {
      throw new Error(response.message || 'Impossible de publier la question.');
    }
    setForumQuestionsError(null);
    setForumQuestions((questions) => [response.data!, ...questions]);
  }, []);

  const upvoteForumQuestion = useCallback(async (questionId: string) => {
    const response = await forumService.toggleQuestionVote(questionId);
    if (response.code !== 200 || !response.data) {
      throw new Error(response.message || 'Impossible de voter pour cette question.');
    }
    setForumQuestionsError(null);
    setForumQuestions((questions) =>
      questions.map((question) =>
        question.id === questionId ? response.data! : question
      )
    );
  }, []);

  const registerForEvent = useCallback(async (
    eventId: string,
    details: { name: string; email: string; phone: string }
  ): Promise<void> => {
    const response = await eventService.registerToEvent(eventId, details);
    if (response.code !== 201 || !response.data) {
      throw new Error(response.message || 'Impossible d’enregistrer votre inscription.');
    }

    if (user) {
      setRegistrations((current) => [response.data!, ...current]);
    }
    await queryClient.invalidateQueries({ queryKey: queryKeys.events.all });
  }, [queryClient, user]);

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
  }, [updateUser]);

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
      forumQuestionsLoading,
      hasVotedPoll,
      markAllNotificationsRead,
      markNotificationRead,
      loadMoreEvents,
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