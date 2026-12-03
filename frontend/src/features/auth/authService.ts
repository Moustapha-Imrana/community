import { apiClient } from "@/src/shared/lib/apiClient";
import { ApiPage, ApiResponse, AuthResponse, GoogleLoginResponse, LoginPayload, RegisterPayload, RequestOptions, TalentContactPayload, TalentDirectoryUser, User } from "@/src/shared/types";

/**
 * Choix de la charte fait sur l'écran de connexion (case à cocher), mémorisé en sessionStorage.
 * Il sert de valeur par défaut pour Google et GitHub : il survit à la redirection GitHub
 * et ne demande aucune modification des composants qui appellent ces fonctions.
 */
const rememberedTerms = (): boolean => sessionStorage.getItem('agree_terms') === '1';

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
      refresh: apiClient.getRefreshToken(),
    });
  },

  /**
   * Récupère le profil de l'utilisateur connecté
   */
  async getProfile(): Promise<ApiResponse<User>> {
    return apiClient.get<User>('/auth/profile/');
  },

  async getTalentDirectoryPage(
    page: number,
    options?: RequestOptions
  ): Promise<ApiResponse<ApiPage<TalentDirectoryUser>>> {
    return apiClient.getPage<TalentDirectoryUser>(`/auth/users/?page=${page}`, options);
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
      apiClient.setTokens(res.data.access, res.data.refresh);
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
  ): Promise<ApiResponse<GoogleLoginResponse>> {
    return apiClient.post<GoogleLoginResponse>('/auth/google/', {
      credential,
      agree_terms: agreeTerms,
    });
  },

  async googleSetPassword(
    credential: string,
    newPassword: string
  ): Promise<ApiResponse<AuthResponse>> {
    return apiClient.post<AuthResponse>('/auth/google/set-password/', {
      credential,
      new_password: newPassword,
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