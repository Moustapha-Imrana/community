import { apiClient, ApiResponse } from '../lib/apiClient';
import { User } from './authService';

export interface UpdateProfilePayload {
  first_name?: string;
  last_name?: string;
  email?: string;
  title?: string;
  city?: string;
  phone?: string;
  bio?: string;
  github_url?: string;
  linkedin_url?: string;
  website?: string;
  skills?: string;
  is_mentor?: boolean;
  talent_directory_consent?: boolean;
}

export interface ChangePasswordPayload {
  old_password: string;
  new_password: string;
}

export interface ChangePasswordResponse {
  message: string;
  access: string;
  refresh: string;
}

export const memberService = {
  /**
   * Récupère le profil de l'utilisateur connecté
   */
  async getProfile(): Promise<ApiResponse<User>> {
    return apiClient.get<User>('/auth/profile/');
  },

  /**
   * Met à jour le profil (JSON)
   */
  async updateProfile(
    data: UpdateProfilePayload
  ): Promise<ApiResponse<User>> {
    return apiClient.patch<User>('/auth/profile/', data);
  },

  /**
   * Met à jour le profil avec avatar (FormData)
   */
  async updateProfileWithAvatar(
    formData: FormData
  ): Promise<ApiResponse<User>> {
    return apiClient.patch<User>('/auth/profile/', formData, true);
  },

  /**
   * Supprime le compte de l'utilisateur connecté
   */
  async deleteAccount(): Promise<ApiResponse<null>> {
    return apiClient.delete<null>('/auth/profile/');
  },

  /**
   * Change le mot de passe (renvoie de nouveaux tokens JWT)
   */
  async changePassword(
    payload: ChangePasswordPayload
  ): Promise<ApiResponse<ChangePasswordResponse>> {
    return apiClient.post<ChangePasswordResponse>('/auth/change-password/', {
      old_password: payload.old_password,
      new_password: payload.new_password,
    });
  },
};