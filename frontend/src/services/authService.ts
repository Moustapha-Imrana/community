import { apiClient, ApiResponse } from '../lib/apiClient';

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
   * Déconnexion
   */
  async logout(): Promise<ApiResponse<null>> {
    return apiClient.post('/auth/logout/');
  },

  /**
   * Récupère le profil de l'utilisateur connecté
   */
  async getProfile(): Promise<ApiResponse<User>> {
    return apiClient.get<User>('/auth/profile/');
  },

  /**
   * Mise à jour du profil (JSON ou FormData pour l'avatar)
   */
  async updateProfile(data: Partial<User> | FormData): Promise<ApiResponse<User>> {
    const isFormData = data instanceof FormData;
    return apiClient.patch<User>('/auth/profile/', data, isFormData);
  },

  /**
   * Changement de mot de passe (renvoie de nouveaux tokens JWT)
   */
  async changePassword(
    oldPassword: string,
    newPassword: string
  ): Promise<ApiResponse<{ message: string; access: string; refresh: string }>> {
    return apiClient.post('/auth/change-password/', {
      old_password: oldPassword,
      new_password: newPassword,
    });
  },

  /**
   * Connexion / Inscription via Google
   */
  async googleLogin(
    credential: string,
    agreeTerms = false
  ): Promise<ApiResponse<AuthResponse>> {
    return apiClient.post<AuthResponse>('/auth/google/', {
      credential,
      agree_terms: agreeTerms,
    });
  },

  /**
   * Connexion / Inscription via GitHub
   */
  async githubLogin(
    code: string,
    agreeTerms: boolean = true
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