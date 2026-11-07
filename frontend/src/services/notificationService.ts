import { ApiResponse, apiClient, RequestOptions } from '../lib/apiClient';

export interface CommunityNotification {
  id: string;
  title: string;
  message: string;
  target_tab: 'events' | 'forum' | 'projects';
  created_at: string;
  is_read: boolean;
}

export const notificationService = {
  getNotifications(options?: RequestOptions): Promise<ApiResponse<CommunityNotification[]>> {
    return apiClient.getList<CommunityNotification>('/notifications/', options);
  },

  markAsRead(notificationId: string): Promise<ApiResponse<CommunityNotification>> {
    return apiClient.post<CommunityNotification>(
      `/notifications/${encodeURIComponent(notificationId)}/read/`
    );
  },

  markAllAsRead(): Promise<ApiResponse<{ updated: boolean }>> {
    return apiClient.post<{ updated: boolean }>('/notifications/read-all/');
  },
};
