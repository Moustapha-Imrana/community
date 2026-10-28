import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import { ApiResponse } from '../lib/apiClient';
import { authService, User } from '../services/authService';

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
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  loginWithTokens: (access: string, refresh: string, user: User) => void;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;

  // Navigation
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;

  // Toast
  toast: Toast | null;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  hideToast: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('landing');
  const [toast, setToast] = useState<Toast | null>(null);

  const clearSession = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    setAccessToken(null);
    setUser(null);
  };

  // Charger l'état d'authentification au démarrage
  useEffect(() => {
    let cancelled = false;

    const savedAccess = localStorage.getItem('access_token');
    if (!savedAccess) {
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
    if (savedUser) setIsLoading(false);

    const validate = async () => {
      try {
        const res = await authService.getProfile();
        if (cancelled) return;

        if (res.code === 200 && res.data) {
          setUser(res.data);
          localStorage.setItem('user', JSON.stringify(res.data));
        } else if (res.code === 401) {
          clearSession();
        }
      } catch (error) {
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

  const loginWithTokens = (access: string, refresh: string, newUser: User) => {
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
    localStorage.setItem('user', JSON.stringify(newUser));
    setAccessToken(access);
    setUser(newUser);
  };

  const logout = async () => {
    try {
      if (accessToken) {
        await authService.logout();
      }
    } catch (error) {
      console.error('Erreur lors du logout backend:', error);
    } finally {
      clearSession();
      setActiveTab('landing');
      showToast('Déconnexion réussie', 'success');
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
        accessToken,
        isAuthenticated: !!accessToken && !!user,
        isLoading,
        loginWithTokens,
        logout,
        refreshProfile,
        activeTab,
        setActiveTab,
        toast,
        showToast,
        hideToast,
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