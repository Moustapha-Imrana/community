import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  Dispatch,
  SetStateAction,
} from 'react';
import { ApiResponse, SESSION_EXPIRED_EVENT } from '../lib/apiClient';
import { authService, User } from '../services/authService';
import { forumService } from '../services/forumService';
import { pollService } from '../services/pollService';
import { trainingService } from '../services/trainingService';
import { eventService, CommunityEvent as ApiCommunityEvent, MyEventRegistration } from '../services/eventService';
import { projectService, CommunityProject as ApiCommunityProject } from '../services/projectService';
import { CommunityNotification, notificationService } from '../services/notificationService';
import { INITIAL_USERS } from '../data/mockData';
import {
  CertificateData,
  CommunityEvent,
  ForumQuestion,
  TrainingResource,
  TrainingPathStep,
  UserProfile,
  WorkshopPollOption,
} from '../data/models';

type Tab =
  | 'landing'
  | 'login'
  | 'register'
  | 'dashboard'
  | 'profile'
  | 'settings'
  | string;

interface Toast {
  message: string;
  type: 'success' | 'error' | 'info';
}

interface AppContextType {
  // Auth
  user: User | null;
  currentUser: UserProfile;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  loginWithTokens: (
    access: string,
    refresh: string,
    user: User,
    redirectToHome?: boolean
  ) => void;
  logout: (revokeToken?: boolean) => Promise<void>;
  refreshProfile: () => Promise<void>;

  // Navigation
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;

  events: CommunityEvent[];
  eventsLoading: boolean;
  eventsError: string | null;
  users: UserProfile[];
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
  toggleTalentDirectoryConsent: (enabled: boolean) => void;
  submitMembership: (
    profile: Pick<
      UserProfile,
      | 'firstName'
      | 'lastName'
      | 'email'
      | 'phone'
      | 'city'
      | 'title'
      | 'bio'
      | 'skills'
      | 'isInTalentDirectory'
      | 'role'
    >
  ) => void;

  // Toast
  toast: Toast | null;
  toastMessage: string | null;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  hideToast: () => void;
  isSearchOpen: boolean;
  setIsSearchOpen: Dispatch<SetStateAction<boolean>>;
  certificateModalData: CertificateData | null;
  setCertificateModalData: Dispatch<SetStateAction<CertificateData | null>>;
}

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

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [hasSession, setHasSession] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>(() => {
    const savedTab = sessionStorage.getItem('active_tab');
    return savedTab === 'dashboard' ? 'home' : savedTab || 'landing';
  });
  const [toast, setToast] = useState<Toast | null>(null);
  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState<string | null>(null);
  const [users, setUsers] = useState(INITIAL_USERS);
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
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [certificateModalData, setCertificateModalData] =
    useState<CertificateData | null>(null);
  const [talentDirectoryConsent, setTalentDirectoryConsent] = useState<boolean | null>(
    null
  );

  useEffect(() => {
    sessionStorage.setItem('active_tab', activeTab);
  }, [activeTab]);

  const clearSession = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    setAccessToken(null);
    setHasSession(false);
    setUser(null);
  };

  // L'API client signale que la session ne peut plus être renouvelée
  // (refresh token expiré ou révoqué) : on déconnecte proprement.
  useEffect(() => {
    const onExpired = () => {
      clearSession();
      setActiveTab('login');
      showToast('Session expirée, veuillez vous reconnecter.', 'info');
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, []);

  // Charger l'état d'authentification au démarrage
  useEffect(() => {
    let cancelled = false;

    const savedAccess = localStorage.getItem('access_token');
    const savedRefresh = localStorage.getItem('refresh_token');
    setHasSession(Boolean(savedAccess || savedRefresh));
    // Un access token périmé reste récupérable tant que le refresh token existe :
    // apiClient le renouvelle tout seul lors de l'appel au profil.
    if (!savedAccess && !savedRefresh) {
      setIsLoading(false);
      return;
    }

    let savedUser: User | null = null;
    try {
      savedUser = JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      savedUser = null;
    }
    setAccessToken(savedAccess);
    setUser(savedUser);

    const validate = async () => {
      try {
        const res = await authService.getProfile();
        if (cancelled) return;

        if (res.code === 200 && res.data) {
          setUser(res.data);
          setAccessToken(localStorage.getItem('access_token'));
          localStorage.setItem('user', JSON.stringify(res.data));
        } else if (res.code === 401) {
          // Renouvellement impossible : la session est vraiment terminée.
          clearSession();
        }
      } catch (error) {
        // Serveur injoignable : ce n'est pas un token invalide, on garde la session.
        console.warn('Serveur injoignable, session conservée.', error);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    validate();

    return () => {
      cancelled = true;
    };
  }, []);

  const loginWithTokens = (
    access: string,
    refresh: string,
    newUser: User,
    redirectToHome = true
  ) => {
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
    localStorage.setItem('user', JSON.stringify(newUser));
    setAccessToken(access);
    setHasSession(true);
    setUser(newUser);
    if (redirectToHome) setActiveTab('home');
  };

  const logout = async (revokeToken = true) => {
    const logoutRequest = revokeToken && accessToken ? authService.logout() : null;
    clearSession();
    setActiveTab('landing');
    showToast('Déconnexion réussie', 'success');

    if (logoutRequest) {
      try {
        await logoutRequest;
      } catch (error) {
        console.error('Erreur lors du logout backend:', error);
      }
    }
  };

  const refreshProfile = async () => {
    try {
      const res: ApiResponse<User> = await authService.getProfile();

      if (res.code === 200 && res.data) {
        setUser(res.data);
        localStorage.setItem('user', JSON.stringify(res.data));
      }
    } catch (error) {
      console.error('Impossible de rafraîchir le profil', error);
    }
  };

  const currentUser: UserProfile = {
    id: user?.id || '',
    firstName: user?.first_name || '',
    lastName: user?.last_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    city: user?.city || '',
    title: user?.title || '',
    bio: user?.bio || '',
    skills: user?.skills ? user.skills.split(',').map((skill) => skill.trim()) : [],
    githubUrl: user?.github_url,
    linkedinUrl: user?.linkedin_url,
    role: user?.is_mentor ? 'mentor' : 'member',
    status: 'active',
    isInTalentDirectory: talentDirectoryConsent ?? true,
    joinedAt: '',
    avatarUrl: user?.avatar || undefined,
    completedSteps: {
      registered: true,
      validated: true,
      firstWorkshopAttended: false,
      firstProjectSubmitted: false,
      mentorRole: Boolean(user?.is_mentor),
    },
  };

  const votePollOption = async (optionId: string) => {
    if (hasVotedPoll) {
      throw new Error('Vous avez déjà voté pour un atelier.');
    }
    const response = await pollService.voteForWorkshop(optionId);
    if (response.code !== 200 || !response.data) {
      throw new Error(response.message || 'Impossible d’enregistrer votre vote.');
    }
    setWorkshopPoll(response.data.options);
    setHasVotedPoll(response.data.hasVoted);
  };

  const submitWorkshopSuggestion = async (topic: string) => {
    const response = await pollService.submitTopicSuggestion(topic);
    if (response.code !== 201) {
      throw new Error(response.message || 'Impossible de transmettre votre suggestion.');
    }
  };

  const refreshForumQuestions = async () => {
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
  };

  useEffect(() => {
    let cancelled = false;

    const loadEvents = async () => {
      setEventsLoading(true);
      setEventsError(null);
      try {
        const response = await eventService.getEvents();
        if (response.code !== 200 || !response.data) {
          throw new Error(response.message || 'Impossible de charger les événements.');
        }
        if (!cancelled) setEvents(response.data.map(mapEvent));
      } catch (error) {
        console.error('Impossible de charger les événements.', error);
        if (!cancelled) {
          setEventsError(
            error instanceof Error ? error.message : 'Impossible de charger les événements.'
          );
        }
      } finally {
        if (!cancelled) setEventsLoading(false);
      }
    };

    void loadEvents();
    return () => {
      cancelled = true;
    };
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
    if (!hasSession || !user) {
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
  }, [hasSession, user?.id]);

  const refreshNotifications = async () => {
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
  };

  useEffect(() => {
    let cancelled = false;
    if (!hasSession || !user) {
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
  }, [hasSession, user?.id]);

  const markNotificationRead = async (notificationId: string) => {
    const response = await notificationService.markAsRead(notificationId);
    if (response.code !== 200 || !response.data) {
      throw new Error(response.message || 'Impossible de marquer la notification comme lue.');
    }
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === notificationId ? response.data! : notification
      )
    );
  };

  const markAllNotificationsRead = async () => {
    const response = await notificationService.markAllAsRead();
    if (response.code !== 200 || !response.data) {
      throw new Error(response.message || 'Impossible de marquer les notifications comme lues.');
    }
    const readAt = new Date().toISOString();
    setNotifications((current) =>
      current.map((notification) => ({ ...notification, is_read: true, read_at: readAt }))
    );
  };

  useEffect(() => {
    let cancelled = false;
    if (!hasSession || !user) {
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
  }, [hasSession, user?.id]);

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
    if (!hasSession || !user) {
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
  }, [hasSession, user?.id]);

  const addForumQuestion = async (title: string, content: string, tags: string[]) => {
    const response = await forumService.createQuestion({ title, content, tags });
    if (response.code !== 201 || !response.data) {
      throw new Error(response.message || 'Impossible de publier la question.');
    }
    setForumQuestionsError(null);
    setForumQuestions((questions) => [response.data!, ...questions]);
  };

  const upvoteForumQuestion = async (questionId: string) => {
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
  };

  const registerForEvent = async (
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
    setEvents((current) =>
      current.map((event) =>
        event.id === eventId
          ? { ...event, currentAttendees: event.currentAttendees + 1 }
          : event
      )
    );
  };

  const toggleTalentDirectoryConsent = (enabled: boolean) => {
    setTalentDirectoryConsent(enabled);
    setUsers((current) =>
      current.map((profile) =>
        profile.id === currentUser.id
          ? { ...profile, isInTalentDirectory: enabled }
          : profile
      )
    );
  };

  const submitMembership: AppContextType['submitMembership'] = (profile) => {
    setUsers((current) => [
      {
        ...profile,
        id: crypto.randomUUID(),
        status: 'pending',
        joinedAt: new Date().toISOString().slice(0, 10),
        completedSteps: {
          registered: true,
          validated: false,
          firstWorkshopAttended: false,
          firstProjectSubmitted: false,
          mentorRole: false,
        },
      },
      ...current,
    ]);
  };

  const showToast = (
    message: string,
    type: 'success' | 'error' | 'info' = 'info'
  ) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const hideToast = () => setToast(null);

  return (
    <AppContext.Provider
      value={{
        user,
        currentUser,
        accessToken,
        isAuthenticated: hasSession && !!user,
        isLoading,
        loginWithTokens,
        logout,
        refreshProfile,
        activeTab,
        setActiveTab,
        events,
        eventsLoading,
        eventsError,
        users,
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
        submitMembership,
        toast,
        toastMessage: toast?.message ?? null,
        showToast,
        hideToast,
        isSearchOpen,
        setIsSearchOpen,
        certificateModalData,
        setCertificateModalData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp doit être utilisé à l’intérieur de <AppProvider>');
  }
  return context;
};