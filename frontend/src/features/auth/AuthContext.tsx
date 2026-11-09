import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import { ApiResponse, User, UserProfile } from '@/src/shared/types';
import { useToast } from '@/src/shared/context/ToastContext';
import { apiClient, SESSION_EXPIRED_EVENT } from '@/src/shared/lib/apiClient';
import { authService } from './authService';

interface AuthContextValue {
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
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [hasSession, setHasSession] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const clearSession = useCallback(() => {
    queryClient.clear();
    apiClient.clearTokens();
    localStorage.removeItem('user');
    setAccessToken(null);
    setHasSession(false);
    setUser(null);
  }, [queryClient]);

  useEffect(() => {
    const onExpired = () => {
      clearSession();
      navigate('/login', { replace: true });
      showToast('Session expirée, veuillez vous reconnecter.', 'info');
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, [clearSession, navigate, showToast]);

  useEffect(() => {
    let cancelled = false;
    const savedAccess = apiClient.getAccessToken();
    const savedRefresh = apiClient.getRefreshToken();
    setHasSession(Boolean(savedAccess || savedRefresh));

    if (!savedAccess && !savedRefresh) {
      setIsLoading(false);
      return;
    }

    let savedUser: User | null = null;
    try {
      savedUser = JSON.parse(localStorage.getItem('user') || 'null') as User | null;
    } catch {
      savedUser = null;
    }
    setAccessToken(savedAccess);
    setUser(savedUser);

    const validate = async () => {
      try {
        const response = await authService.getProfile();
        if (cancelled) return;
        if (response.code === 200 && response.data) {
          setUser(response.data);
          setAccessToken(apiClient.getAccessToken());
          localStorage.setItem('user', JSON.stringify(response.data));
        } else if (response.code === 401) {
          clearSession();
        }
      } catch (error) {
        console.warn('Serveur injoignable, session conservée.', error);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void validate();
    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  const loginWithTokens = useCallback(
    (access: string, refresh: string, newUser: User, redirectToHome = true) => {
      if (user?.id !== newUser.id) queryClient.clear();
      apiClient.setTokens(access, refresh);
      localStorage.setItem('user', JSON.stringify(newUser));
      setAccessToken(access);
      setHasSession(true);
      setUser(newUser);

      if (!redirectToHome) return;
      let destination = '/home';
      const state = location.state as {
        from?: { pathname?: string; search?: string; hash?: string };
      } | null;
      const requestedPath = state?.from?.pathname;

      if (location.pathname === '/auth/github/callback') {
        const savedPath = sessionStorage.getItem('auth_return_to');
        sessionStorage.removeItem('auth_return_to');
        if (savedPath?.startsWith('/') && !savedPath.startsWith('//')) {
          destination = savedPath;
        }
      } else if (requestedPath?.startsWith('/') && !requestedPath.startsWith('//')) {
        destination = `${requestedPath}${state?.from?.search ?? ''}${state?.from?.hash ?? ''}`;
      }
      navigate(destination, { replace: true });
    },
    [location.pathname, location.state, navigate, queryClient, user?.id]
  );

  const logout = useCallback(
    async (revokeToken = true) => {
      const logoutRequest =
        revokeToken && apiClient.getAccessToken() ? authService.logout() : null;
      clearSession();
      navigate('/', { replace: true });
      showToast('Déconnexion réussie', 'success');

      if (logoutRequest) {
        try {
          await logoutRequest;
        } catch (error) {
          console.error('Erreur lors du logout backend:', error);
        }
      }
    },
    [clearSession, navigate, showToast]
  );

  const refreshProfile = useCallback(async () => {
    try {
      const response: ApiResponse<User> = await authService.getProfile();
      if (response.code === 200 && response.data) {
        setUser(response.data);
        localStorage.setItem('user', JSON.stringify(response.data));
      }
    } catch (error) {
      console.error('Impossible de rafraîchir le profil', error);
    }
  }, []);

  const updateUser = useCallback((newUser: User) => {
    setUser(newUser);
    localStorage.setItem('user', JSON.stringify(newUser));
  }, []);

  const currentUser = useMemo<UserProfile>(
    () => ({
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
      isInTalentDirectory: user?.talent_directory_consent ?? false,
      joinedAt: '',
      avatarUrl: user?.avatar || undefined,
      completedSteps: {
        registered: true,
        validated: true,
        firstWorkshopAttended: false,
        firstProjectSubmitted: false,
        mentorRole: Boolean(user?.is_mentor),
      },
    }),
    [user]
  );

  const value = useMemo(
    () => ({
      user,
      currentUser,
      accessToken,
      isAuthenticated: hasSession && !!user,
      isLoading,
      loginWithTokens,
      logout,
      refreshProfile,
      updateUser,
    }),
    [
      accessToken,
      currentUser,
      hasSession,
      isLoading,
      loginWithTokens,
      logout,
      refreshProfile,
      updateUser,
      user,
    ]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth doit être utilisé dans <AuthProvider>');
  return context;
};
