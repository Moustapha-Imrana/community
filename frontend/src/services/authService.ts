import { apiClient, ApiResponse } from '../lib/apiClient';

/**
 * Choix de la charte fait sur l'écran de connexion (case à cocher), mémorisé en sessionStorage.
 * Il sert de valeur par défaut pour Google et GitHub : il survit à la redirection GitHub
 * et ne demande aucune modification des composants qui appellent ces fonctions.
 */
const rememberedTerms = (): boolean => sessionStorage.getItem('agree_terms') === '1';

export interface User {
  id: string;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  title: string;
  city: string;
  phone: string;
  agree_terms: boolean;
  bio: string;
  github_url: string;
  linkedin_url: string;
  website: string;
  skills: string;
  avatar: string | null;
  is_mentor: boolean;
  talent_directory_consent: boolean;
}

export interface TalentDirectoryUser {
  id: string;
  first_name: string;
  last_name: string;
  title: string;
  city: string;
  bio: string;
  github_url: string;
  linkedin_url: string;
  website: string;
  skills: string;
  avatar: string | null;
  is_mentor: boolean;
}

export interface TalentContactPayload {
  subject: string;
  message: string;
}

export interface AuthResponse {
  access: string;
  refresh: string;
  user: User;
  created?: boolean;
}

export interface RegisterPayload {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  title: string;
  city: string;
  phone?: string;
  agree_terms: boolean;
}

export interface LoginPayload {
  email?: string;
  username?: string;
  password: string;
}

export const authService = {
  /**
   * Inscription classique
   */
  async register(payload: RegisterPayload): Promise<ApiResponse<AuthResponse>> {
    return apiClient.post<AuthResponse>('/auth/register/', payload);
  },

  /**
   * Connexion classique (email ou username + password)
   */
  async login(payload: LoginPayload): Promise<ApiResponse<AuthResponse>> {
    return apiClient.post<AuthResponse>('/auth/login/', payload);
  },

  /**
   * Déconnexion : envoie le refresh token pour qu'il soit révoqué côté backend
   * (effectif si l'app token_blacklist est activée).
   */
  async logout(): Promise<ApiResponse<null>> {
    return apiClient.post('/auth/logout/', {
      refresh: localStorage.getItem('refresh_token'),
    });
  },

  /**
   * Récupère le profil de l'utilisateur connecté
   */
  async getProfile(): Promise<ApiResponse<User>> {
    return apiClient.get<User>('/auth/profile/');
  },

  /**
   * Récupère les profils publics de l'annuaire des talents.
   */
  async getTalentDirectory(): Promise<ApiResponse<TalentDirectoryUser[]>> {
    return apiClient.getList<TalentDirectoryUser>('/auth/users/');
  },

  /**
   * Envoie un message à un membre sans exposer son adresse e-mail.
   */
  async contactTalent(
    userId: string,
    payload: TalentContactPayload
  ): Promise<ApiResponse<null>> {
    return apiClient.post<null>(`/auth/users/${userId}/contact/`, payload);
  },

  /**
   * Mise à jour du profil (JSON ou FormData pour l'avatar)
   */
  async updateProfile(data: Partial<User> | FormData): Promise<ApiResponse<User>> {
    const isFormData = data instanceof FormData;
    return apiClient.patch<User>('/auth/profile/', data, isFormData);
  },

  /**
   * Changement de mot de passe. Le backend révoque les anciennes sessions et renvoie
   * une nouvelle paire de tokens, enregistrée ici : l'appelant n'a rien d'autre à faire.
   */
  async changePassword(
    oldPassword: string,
    newPassword: string
  ): Promise<ApiResponse<{ access: string; refresh: string }>> {
    const res = await apiClient.post<{ access: string; refresh: string }>('/auth/change-password/', {
      old_password: oldPassword,
      new_password: newPassword,
    });

    if (res.code === 200 && res.data?.access) {
      localStorage.setItem('access_token', res.data.access);
      if (res.data.refresh) localStorage.setItem('refresh_token', res.data.refresh);
    }
    return res;
  },

  /**
   * Connexion / Inscription via Google (ID token).
   * `agreeTerms` n'est pris en compte que pour créer un nouveau compte.
   */
  async googleLogin(
    credential: string,
    agreeTerms: boolean = rememberedTerms()
  ): Promise<ApiResponse<AuthResponse>> {
    return apiClient.post<AuthResponse>('/auth/google/', {
      credential,
      agree_terms: agreeTerms,
    });
  },

  /**
   * Connexion / Inscription via GitHub (code d'autorisation, à usage unique).
   * `agreeTerms` reprend la case cochée sur l'écran de connexion : la charte n'est jamais
   * acceptée à l'insu de l'utilisateur.
   */
  async githubLogin(
    code: string,
    agreeTerms: boolean = rememberedTerms()
  ): Promise<ApiResponse<AuthResponse>> {
    return apiClient.post<AuthResponse>('/auth/github/', {
      code,
      agree_terms: agreeTerms,
    });
  },

  // ======================================================
  // MOT DE PASSE OUBLIÉ (3 étapes)
  // ======================================================

  async requestPasswordReset(email: string): Promise<ApiResponse<null>> {
    return apiClient.post('/auth/password-reset/request/', { email });
  },

  async verifyOTP(
    email: string,
    code: string
  ): Promise<ApiResponse<{ valid: boolean }>> {
    return apiClient.post('/auth/password-reset/verify/', { email, code });
  },

  async resetPassword(
    email: string,
    code: string,
    newPassword: string
  ): Promise<ApiResponse<null>> {
    return apiClient.post('/auth/password-reset/confirm/', {
      email,
      code,
      new_password: newPassword,
    });
  },
};