import { apiClient, ApiResponse } from '../lib/apiClient';

export interface User {
  id: number;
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
}

export interface AuthResponse {
  token: string;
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
    return apiClient.post<AuthResponse>('/register/', payload);
  },

  /**
   * Connexion classique (email ou username + password)
   */
  async login(payload: LoginPayload): Promise<ApiResponse<AuthResponse>> {
    return apiClient.post<AuthResponse>('/login/', payload);
  },

  /**
   * Déconnexion (supprime le token côté backend)
   */
  async logout(): Promise<ApiResponse<null>> {
    return apiClient.post('/logout/');
  },

  /**
   * Récupère le profil de l'utilisateur connecté
   */
  async getProfile(): Promise<ApiResponse<User>> {
    return apiClient.get<User>('/profile/');
  },

  /**
   * Mise à jour du profil (JSON ou FormData pour l'avatar)
   */
  async updateProfile(data: Partial<User> | FormData): Promise<ApiResponse<User>> {
    const isFormData = data instanceof FormData;
    return apiClient.patch<User>('/profile/', data, isFormData);
  },

  /**
   * Changement de mot de passe (utilisateur connecté)
   */
  async changePassword(
    oldPassword: string,
    newPassword: string
  ): Promise<ApiResponse<{ token: string }>> {
    return apiClient.post('/change-password/', {
      old_password: oldPassword,
      new_password: newPassword,
    });
  },

  /**
   * Connexion / Inscription via Google (ID Token)
   */
  async googleLogin(credential: string): Promise<ApiResponse<AuthResponse>> {
    return apiClient.post<AuthResponse>('/google/', {
      credential,
    });
  },

  /**
   * Connexion / Inscription via GitHub (code d'autorisation)
   */
  async githubLogin(
    code: string,
    agreeTerms: boolean = true
  ): Promise<ApiResponse<AuthResponse>> {
    return apiClient.post<AuthResponse>('/github/', {
      code,
      agree_terms: agreeTerms,
    });
  },

  // ======================================================
  // MOT DE PASSE OUBLIÉ (3 étapes)
  // ======================================================

  /**
   * Étape 1 : Demande d'envoi du code OTP par email
   */
  async requestPasswordReset(email: string): Promise<ApiResponse<null>> {
    return apiClient.post('/password-reset/request/', { email });
  },

  /**
   * Étape 2 : Vérification du code OTP
   */
  async verifyOTP(
    email: string,
    code: string
  ): Promise<ApiResponse<{ valid: boolean }>> {
    return apiClient.post('/password-reset/verify/', { email, code });
  },

  /**
   * Étape 3 : Réinitialisation du mot de passe avec le code OTP
   */
  async resetPassword(
    email: string,
    code: string,
    newPassword: string
  ): Promise<ApiResponse<null>> {
    return apiClient.post('/password-reset/confirm/', {
      email,
      code,
      new_password: newPassword,
    });
  },
};