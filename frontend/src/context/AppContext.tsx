import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  UserProfile,
  CommunityEvent,
  EventRegistration,
  CertificateData,
  CommunityProject,
  Partner,
  NewsArticle,
  TrainingResource,
  WorkshopBudget,
  ForumQuestion,
  WorkshopPollOption
} from '../types';
import {
  INITIAL_EVENTS,
  INITIAL_USERS,
  INITIAL_PROJECTS,
  INITIAL_PARTNERS,
  INITIAL_NEWS,
  INITIAL_TRAINING_RESOURCES,
  INITIAL_WORKSHOP_BUDGET,
  INITIAL_FORUM_QUESTIONS,
  INITIAL_WORKSHOP_POLL
} from '../data/mockData';

interface AppContextType {
  // Appearance & Mobile Network modes
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  solarMode: boolean;
  toggleSolarMode: () => void;
  dataSaver: boolean;
  toggleDataSaver: () => void;
  isOnline: boolean;
  dataSavedKb: number;

  // Active navigation
  activeTab: string;
  setActiveTab: (tab: string) => void;

  // Global search modal
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;

  // Certificate generator modal
  certificateModalData: CertificateData | null;
  setCertificateModalData: (data: CertificateData | null) => void;

  // Events & Registration
  events: CommunityEvent[];
  registrations: EventRegistration[];
  registerForEvent: (eventId: string, attendee?: { name: string; email: string; phone: string }) => { success: boolean; message: string; ticketCode?: string };
  cancelRegistration: (registrationId: string) => void;
  markAttendance: (ticketCode: string) => { success: boolean; message: string };

  // Users & Members
  users: UserProfile[];
  currentUser: UserProfile;
  setCurrentUser: (user: UserProfile) => void;
  submitMembership: (data: Partial<UserProfile>) => { success: boolean; message: string };
  approveMember: (userId: string) => void;
  rejectMember: (userId: string) => void;
  toggleTalentDirectoryConsent: (consent: boolean) => void;

  // Admin & Workshop budget in FCFA
  workshopBudget: WorkshopBudget;
  updateWorkshopBudget: (patch: Partial<WorkshopBudget>) => void;

  // Resources, Projects, Partners, News
  projects: CommunityProject[];
  partners: Partner[];
  news: NewsArticle[];
  trainingResources: TrainingResource[];

  // Forum Q&A
  forumQuestions: ForumQuestion[];
  addForumQuestion: (title: string, content: string, tags: string[]) => void;
  upvoteForumQuestion: (id: string) => void;

  // Workshop Topic Poll
  workshopPoll: WorkshopPollOption[];
  votePollOption: (id: string) => void;
  hasVotedPoll: boolean;

  // Authentication & Session
  isAuthenticated: boolean;
  login: (email: string, password?: string) => { success: boolean; message: string };
  register: (data: {
    firstName: string;
    lastName: string;
    email: string;
    password?: string;
    title: string;
    city: string;
    phone?: string;
    role?: string;
  }) => { success: boolean; message: string };
  logout: () => void;

  // Feedback notifications
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useEffect(() => {
    localStorage.removeItem('lacellule_jobs');
  }, []);

  // Theme state: defaults to clean light/white theme
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('lacellule_theme');
    return (saved as 'light' | 'dark') || 'light';
  });

  const [solarMode, setSolarMode] = useState<boolean>(() => {
    return localStorage.getItem('lacellule_solar') === 'true';
  });

  const [dataSaver, setDataSaver] = useState<boolean>(() => {
    return localStorage.getItem('lacellule_datasaver') === 'true';
  });

  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [dataSavedKb, setDataSavedKb] = useState<number>(() => {
    return parseInt(localStorage.getItem('lacellule_datasaved_kb') || '420', 10);
  });

  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('lacellule_auth') === 'true';
  });

  const [users, setUsers] = useState<UserProfile[]>(() => {
    const saved = localStorage.getItem('lacellule_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [currentUser, setCurrentUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('lacellule_current_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // fallback
      }
    }
    return INITIAL_USERS[0];
  });

  const getInitialTabFromLocation = (): string => {
    if (typeof window === 'undefined') return 'landing';
    const path = window.location.pathname.replace(/^\/|\/$/g, '').toLowerCase();
    const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
    const target = path || hash;
    const auth = localStorage.getItem('lacellule_auth') === 'true';

    if (target === 'login') return 'login';
    if (target === 'register') return 'register';
    if (target === 'landing') return 'landing';
    if (target === 'admin') return 'admin';

    // If not authenticated, always direct to landing page first
    if (!auth) {
      return 'landing';
    }

    if (['home', 'about', 'poles', 'events', 'trainings', 'talents', 'projects', 'partners', 'news', 'contact', 'join', 'member', 'forum', 'poll', 'simulator', 'challenge', 'messages', 'gallery'].includes(target)) {
      return target;
    }
    return 'home';
  };

  const [activeTab, setActiveTabState] = useState<string>(getInitialTabFromLocation);

  const setActiveTab = (tab: string) => {
    setActiveTabState(tab);
    if (typeof window !== 'undefined') {
      const targetPath = (tab === 'home' || tab === 'landing') ? '/' : `/${tab}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ tab }, '', targetPath);
      }
    }
  };

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [certificateModalData, setCertificateModalData] = useState<CertificateData | null>(null);

  // Community data with localStorage persistence
  const [events, setEvents] = useState<CommunityEvent[]>(() => {
    const saved = localStorage.getItem('lacellule_events');
    return saved ? JSON.parse(saved) : INITIAL_EVENTS;
  });

  const [registrations, setRegistrations] = useState<EventRegistration[]>(() => {
    const saved = localStorage.getItem('lacellule_registrations');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'reg-001',
        eventId: 'evt-001',
        userId: 'usr-001',
        userName: 'Ibrahim Salifou',
        userEmail: 'ibrahim.salifou@lacellule.ne',
        userPhone: '+227 96 12 34 56',
        registeredAt: '2026-10-18T10:00:00Z',
        status: 'confirmed',
        attended: true,
        ticketCode: 'CEL-GIT01'
      }
    ];
  });

  const [workshopBudget, setWorkshopBudget] = useState<WorkshopBudget>(() => {
    const saved = localStorage.getItem('lacellule_budget');
    return saved ? JSON.parse(saved) : INITIAL_WORKSHOP_BUDGET;
  });

  // Forum Q&A state
  const [forumQuestions, setForumQuestions] = useState<ForumQuestion[]>(() => {
    const saved = localStorage.getItem('lacellule_forum');
    return saved ? JSON.parse(saved) : INITIAL_FORUM_QUESTIONS;
  });

  // Poll state
  const [workshopPoll, setWorkshopPoll] = useState<WorkshopPollOption[]>(() => {
    const saved = localStorage.getItem('lacellule_poll');
    return saved ? JSON.parse(saved) : INITIAL_WORKSHOP_POLL;
  });

  const [hasVotedPoll, setHasVotedPoll] = useState<boolean>(() => {
    return localStorage.getItem('lacellule_has_voted_poll') === 'true';
  });

  // Sync with DOM
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('lacellule_theme', theme);
  }, [theme]);

  useEffect(() => {
    const body = document.body;
    if (solarMode) {
      body.classList.add('solar-mode');
    } else {
      body.classList.remove('solar-mode');
    }
    localStorage.setItem('lacellule_solar', String(solarMode));
  }, [solarMode]);

  useEffect(() => {
    const body = document.body;
    if (dataSaver) {
      body.classList.add('data-saver-mode');
    } else {
      body.classList.remove('data-saver-mode');
    }
    localStorage.setItem('lacellule_datasaver', String(dataSaver));
  }, [dataSaver]);

  // Online / offline listeners
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      showToast('Connexion rétablie !');
    };
    const handleOffline = () => {
      setIsOnline(false);
      showToast('Mode hors-ligne actif. Données en cache local.');
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Listen to browser forward/back and manual URL navigation
  useEffect(() => {
    const handleUrlChange = () => {
      const tabFromUrl = getInitialTabFromLocation();
      setActiveTabState(tabFromUrl);
    };

    window.addEventListener('popstate', handleUrlChange);
    window.addEventListener('hashchange', handleUrlChange);

    return () => {
      window.removeEventListener('popstate', handleUrlChange);
      window.removeEventListener('hashchange', handleUrlChange);
    };
  }, []);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('lacellule_events', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem('lacellule_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('lacellule_registrations', JSON.stringify(registrations));
  }, [registrations]);

  useEffect(() => {
    localStorage.setItem('lacellule_budget', JSON.stringify(workshopBudget));
  }, [workshopBudget]);

  useEffect(() => {
    localStorage.setItem('lacellule_forum', JSON.stringify(forumQuestions));
  }, [forumQuestions]);

  useEffect(() => {
    localStorage.setItem('lacellule_poll', JSON.stringify(workshopPoll));
  }, [workshopPoll]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const toggleSolarMode = () => {
    setSolarMode(prev => {
      const next = !prev;
      showToast(next ? 'Mode Plein Soleil (Contraste Sahel) activé' : 'Mode Plein Soleil désactivé');
      return next;
    });
  };

  const toggleDataSaver = () => {
    setDataSaver(prev => {
      const next = !prev;
      if (next) {
        setDataSavedKb(k => {
          const updated = k + 150;
          localStorage.setItem('lacellule_datasaved_kb', String(updated));
          return updated;
        });
        showToast('Mode Éco Données (3G) activé : bande passante préservée');
      } else {
        showToast('Mode standard réactivé');
      }
      return next;
    });
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(prev => (prev === msg ? null : prev));
    }, 3800);
  };

  const registerForEvent = (eventId: string, attendee?: { name: string; email: string; phone: string }) => {
    const targetEvent = events.find(e => e.id === eventId);
    if (!targetEvent) return { success: false, message: 'Événement introuvable.' };

    const emailToUse = attendee ? attendee.email.trim().toLowerCase() : currentUser.email.toLowerCase();
    const existing = registrations.find(r => r.eventId === eventId && r.userEmail.toLowerCase() === emailToUse);
    if (existing) {
      return { success: false, message: 'Vous êtes déjà inscrit(e) à cet événement avec cette adresse.' };
    }

    const isFull = targetEvent.currentAttendees >= targetEvent.maxAttendees;
    const regStatus = isFull ? 'waiting' : 'confirmed';
    const randCode = 'CEL-' + Math.random().toString(36).substring(2, 8).toUpperCase();

    const newReg: EventRegistration = {
      id: 'reg-' + Date.now(),
      eventId,
      userId: currentUser.id,
      userName: attendee ? attendee.name : `${currentUser.firstName} ${currentUser.lastName}`,
      userEmail: emailToUse,
      userPhone: attendee ? attendee.phone : currentUser.phone,
      registeredAt: new Date().toISOString(),
      status: regStatus,
      attended: false,
      ticketCode: randCode
    };

    setRegistrations(prev => [newReg, ...prev]);

    setEvents(prev =>
      prev.map(evt => {
        if (evt.id === eventId) {
          if (!isFull) {
            return { ...evt, currentAttendees: evt.currentAttendees + 1 };
          } else {
            return { ...evt, waitingListCount: evt.waitingListCount + 1 };
          }
        }
        return evt;
      })
    );

    const msg = isFull
      ? `Jauge atteinte : Vous êtes inscrit(e) sur LISTE D'ATTENTE (Billet ${randCode}). Vous serez contacté(e) en cas de désistement.`
      : `Inscription confirmée ! Votre code d'émargement est : ${randCode}. Un e-mail de rappel a été programmé.`;

    showToast(msg);
    return { success: true, message: msg, ticketCode: randCode };
  };

  const cancelRegistration = (registrationId: string) => {
    const reg = registrations.find(r => r.id === registrationId);
    if (!reg) return;

    setRegistrations(prev => prev.filter(r => r.id !== registrationId));
    setEvents(prev =>
      prev.map(evt => {
        if (evt.id === reg.eventId && reg.status === 'confirmed') {
          return { ...evt, currentAttendees: Math.max(0, evt.currentAttendees - 1) };
        }
        return evt;
      })
    );
    showToast('Votre inscription a bien été annulée. La place a été libérée.');
  };

  const markAttendance = (ticketCodeOrId: string) => {
    const cleanCode = ticketCodeOrId.trim().toUpperCase();
    const regIndex = registrations.findIndex(r => r.ticketCode.toUpperCase() === cleanCode || r.id === ticketCodeOrId);
    
    if (regIndex === -1) {
      return { success: false, message: `Billet "${cleanCode}" introuvable dans la base d'émargement.` };
    }

    const reg = registrations[regIndex];
    if (reg.attended) {
      return { success: false, message: `Ce billet (${reg.userName}) a DÉJÀ été émargé précédemment.` };
    }

    const updated = [...registrations];
    updated[regIndex] = { ...reg, attended: true };
    setRegistrations(updated);

    // Also update user's step progress if user is registered member
    setUsers(prev =>
      prev.map(u => {
        if (u.id === reg.userId || u.email.toLowerCase() === reg.userEmail.toLowerCase()) {
          return {
            ...u,
            completedSteps: {
              ...u.completedSteps,
              firstWorkshopAttended: true
            }
          };
        }
        return u;
      })
    );

    const successMsg = `Pointage validé pour : ${reg.userName} (${reg.ticketCode}) ! Présence enregistrée.`;
    showToast(successMsg);
    return { success: true, message: successMsg };
  };

  const submitMembership = (data: Partial<UserProfile>) => {
    const newId = 'usr-' + Date.now();
    const newUser: UserProfile = {
      id: newId,
      firstName: data.firstName || 'Nouveau',
      lastName: data.lastName || 'Membre',
      email: data.email || `membre_${Date.now()}@lacellule.ne`,
      phone: data.phone || '+227 90 00 00 00',
      city: data.city || 'Niamey',
      title: data.title || 'Passionné d’informatique',
      bio: data.bio || '',
      skills: data.skills && data.skills.length > 0 ? data.skills : ['Informatique générale'],
      githubUrl: data.githubUrl || '',
      linkedinUrl: data.linkedinUrl || '',
      role: 'member',
      status: 'pending',
      isInTalentDirectory: data.isInTalentDirectory ?? false,
      joinedAt: new Date().toISOString().split('T')[0],
      completedSteps: {
        registered: true,
        validated: false,
        firstWorkshopAttended: false,
        firstProjectSubmitted: false,
        mentorRole: false
      }
    };

    setUsers(prev => [newUser, ...prev]);
    setCurrentUser(newUser);
    showToast('Candidature soumise avec succès ! Un administrateur va valider votre dossier.');
    return {
      success: true,
      message: 'Votre adhésion a été enregistrée en attente de validation par le bureau.'
    };
  };

  const approveMember = (userId: string) => {
    setUsers(prev =>
      prev.map(u => {
        if (u.id === userId) {
          return {
            ...u,
            status: 'active',
            completedSteps: {
              ...u.completedSteps,
              validated: true
            }
          };
        }
        return u;
      })
    );
    showToast('Membre validé ! Invitation transmise vers les canaux officiels Telegram/WhatsApp.');
  };

  const rejectMember = (userId: string) => {
    setUsers(prev => prev.filter(u => u.id !== userId));
    showToast('Demande supprimée du registre.');
  };

  const toggleTalentDirectoryConsent = (consent: boolean) => {
    setCurrentUser(prev => ({ ...prev, isInTalentDirectory: consent }));
    setUsers(prev =>
      prev.map(u => (u.id === currentUser.id ? { ...u, isInTalentDirectory: consent } : u))
    );
    showToast(
      consent
        ? 'Votre profil est désormais visible dans l’Annuaire des Talents'
        : 'Votre profil a été retiré de l’Annuaire public'
    );
  };

  const updateWorkshopBudget = (patch: Partial<WorkshopBudget>) => {
    setWorkshopBudget(prev => ({ ...prev, ...patch }));
  };

  // Forum Q&A actions
  const addForumQuestion = (title: string, content: string, tags: string[]) => {
    const newQ: ForumQuestion = {
      id: 'faq-' + Date.now(),
      title,
      authorName: `${currentUser.firstName} ${currentUser.lastName}`,
      authorCity: currentUser.city,
      authorRole: currentUser.title || 'Membre La Cellule',
      date: new Date().toISOString().split('T')[0],
      content,
      answersCount: 0,
      upvotes: 1,
      isResolved: false,
      tags: tags.length > 0 ? tags : ['Général']
    };
    setForumQuestions(prev => [newQ, ...prev]);
    showToast('Votre question a été publiée sur la Fada Tech !');
  };

  const upvoteForumQuestion = (id: string) => {
    setForumQuestions(prev =>
      prev.map(q => (q.id === id ? { ...q, upvotes: q.upvotes + 1 } : q))
    );
    showToast('Vote enregistré ! (+1)');
  };

  // Poll voting
  const votePollOption = (id: string) => {
    if (hasVotedPoll) {
      showToast('Vous avez déjà voté pour le thème de ce mois.');
      return;
    }
    setWorkshopPoll(prev =>
      prev.map(opt => (opt.id === id ? { ...opt, votes: opt.votes + 1 } : opt))
    );
    setHasVotedPoll(true);
    localStorage.setItem('lacellule_has_voted_poll', 'true');
    showToast('Votre vote pour le prochain atelier a été comptabilisé ! Merci pour votre participation.');
  };

  // Authentication actions
  const login = (email: string, password?: string): { success: boolean; message: string } => {
    const trimmedEmail = email.trim().toLowerCase();
    const foundUser = users.find(u => u.email.toLowerCase() === trimmedEmail);
    const userToLogin: UserProfile = foundUser || {
      id: `usr-${Date.now()}`,
      firstName: email.split('@')[0].split('.')[0] ? (email.split('@')[0].split('.')[0].charAt(0).toUpperCase() + email.split('@')[0].split('.')[0].slice(1)) : 'Membre',
      lastName: email.split('@')[0].split('.')[1] ? (email.split('@')[0].split('.')[1].charAt(0).toUpperCase() + email.split('@')[0].split('.')[1].slice(1)) : 'LaCellule',
      email: trimmedEmail,
      phone: '+227 90 00 00 00',
      city: 'Niamey',
      title: 'Informaticien Membre',
      bio: 'Membre actif de la communauté La Cellule Niger.',
      skills: ['Informatique', 'Développement Web'],
      role: 'member',
      status: 'active',
      isInTalentDirectory: true,
      joinedAt: new Date().toISOString().split('T')[0],
      completedSteps: {
        registered: true,
        validated: true,
        firstWorkshopAttended: false,
        firstProjectSubmitted: false,
        mentorRole: false
      }
    };

    setIsAuthenticated(true);
    setCurrentUser(userToLogin);
    localStorage.setItem('lacellule_auth', 'true');
    localStorage.setItem('lacellule_current_user', JSON.stringify(userToLogin));
    setActiveTab('home');
    showToast(`Bienvenue ${userToLogin.firstName} ! Accès complet au site débloqué.`);
    return { success: true, message: 'Connexion réussie !' };
  };

  const register = (data: {
    firstName: string;
    lastName: string;
    email: string;
    password?: string;
    title: string;
    city: string;
    phone?: string;
    role?: string;
  }): { success: boolean; message: string } => {
    const trimmedEmail = data.email.trim().toLowerCase();
    const existing = users.find(u => u.email.toLowerCase() === trimmedEmail);
    if (existing) {
      return { success: false, message: 'Cet email est déjà associé à un compte. Veuillez vous connecter.' };
    }

    const newUser: UserProfile = {
      id: `usr-${Date.now()}`,
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      email: trimmedEmail,
      phone: data.phone?.trim() || '+227 90 00 00 00',
      city: data.city || 'Niamey',
      title: data.title.trim() || 'Développeur / Informaticien',
      bio: `Membre enthousiaste basé à ${data.city || 'Niamey'}.`,
      skills: ['Développement', 'Open Source', 'Sahel Tech'],
      role: (data.role as any) || 'member',
      status: 'active',
      isInTalentDirectory: true,
      joinedAt: new Date().toISOString().split('T')[0],
      completedSteps: {
        registered: true,
        validated: true,
        firstWorkshopAttended: false,
        firstProjectSubmitted: false,
        mentorRole: false
      }
    };

    const updatedUsers = [newUser, ...users];
    setUsers(updatedUsers);
    localStorage.setItem('lacellule_users', JSON.stringify(updatedUsers));

    setIsAuthenticated(true);
    setCurrentUser(newUser);
    localStorage.setItem('lacellule_auth', 'true');
    localStorage.setItem('lacellule_current_user', JSON.stringify(newUser));
    setActiveTab('home');
    showToast(`Félicitations ${newUser.firstName} ! Votre compte a été créé. Bienvenue sur La Cellule !`);
    return { success: true, message: 'Compte créé avec succès !' };
  };

  const logout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('lacellule_auth');
    localStorage.removeItem('lacellule_current_user');
    setActiveTab('landing');
    showToast('Vous avez été déconnecté.');
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        solarMode,
        toggleSolarMode,
        dataSaver,
        toggleDataSaver,
        isOnline,
        dataSavedKb,
        activeTab,
        setActiveTab,
        isSearchOpen,
        setIsSearchOpen,
        certificateModalData,
        setCertificateModalData,
        events,
        registrations,
        registerForEvent,
        cancelRegistration,
        markAttendance,
        users,
        currentUser,
        setCurrentUser,
        submitMembership,
        approveMember,
        rejectMember,
        toggleTalentDirectoryConsent,
        workshopBudget,
        updateWorkshopBudget,
        projects: INITIAL_PROJECTS,
        partners: INITIAL_PARTNERS,
        news: INITIAL_NEWS,
        trainingResources: INITIAL_TRAINING_RESOURCES,
        forumQuestions,
        addForumQuestion,
        upvoteForumQuestion,
        workshopPoll,
        votePollOption,
        hasVotedPoll,
        isAuthenticated,
        login,
        register,
        logout,
        toastMessage,
        showToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
