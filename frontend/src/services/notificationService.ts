import { apiClient } from '../lib/apiClient';
import type { ApiCommunityNotification, ApiResponse, RequestOptions } from '../types';

export const notificationService = {
  getNotifications(options?: RequestOptions): Promise<ApiResponse<ApiCommunityNotification[]>> {
    return apiClient.getFirstPageList<ApiCommunityNotification>('/notifications/', options);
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
