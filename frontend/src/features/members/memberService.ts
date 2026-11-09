import { apiClient } from '@/src/shared/lib/apiClient';
import type {
  ApiResponse,
  ChangePasswordPayload,
  ChangePasswordResponse,
  UpdateProfilePayload,
  User,
} from '@/src/shared/types';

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