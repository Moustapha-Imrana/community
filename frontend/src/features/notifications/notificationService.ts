import { apiClient } from '@/src/shared/lib/apiClient';
import type {
  ApiCommunityNotification,
  ApiPage,
  ApiResponse,
  RequestOptions,
} from '@/src/shared/types';

export const notificationService = {
  getNotificationsPage(
    page: number,
    options?: RequestOptions
  ): Promise<ApiResponse<ApiPage<ApiCommunityNotification>>> {
    return apiClient.getPage<ApiCommunityNotification>(`/notifications/?page=${page}`, options);
  },

  markAsRead(notificationId: string): Promise<ApiResponse<ApiCommunityNotification>> {
    return apiClient.post<ApiCommunityNotification>(
      `/notifications/${encodeURIComponent(notificationId)}/read/`
    );
  },

  markAllAsRead(): Promise<ApiResponse<{ updated: boolean }>> {
    return apiClient.post<{ updated: boolean }>('/notifications/read-all/');
  },
};