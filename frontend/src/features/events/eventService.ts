import { apiClient } from '@/src/shared/lib/apiClient';
import type {
  ApiCommunityEvent,
  ApiPage,
  ApiResponse,
  EventRegistrationPayload,
  MyEventRegistration,
  RequestOptions,
} from '@/src/shared/types';

export const eventService = {
  async getEventsPage(
    page: number,
    options?: RequestOptions
  ): Promise<ApiResponse<ApiPage<ApiCommunityEvent>>> {
    return apiClient.getPage<ApiCommunityEvent>(`/events/?page=${page}`, options);
  },

  /**
   * Détail d'un événement (UUID = id_event)
   */
  async getEventDetail(id: string): Promise<ApiResponse<ApiCommunityEvent>> {
    return apiClient.get<ApiCommunityEvent>(`/events/${id}/`);
  },

  /**
   * Créer un événement (authentifié)
   */
  async createEvent(
    payload: Partial<ApiCommunityEvent>
  ): Promise<ApiResponse<ApiCommunityEvent>> {
    return apiClient.post<ApiCommunityEvent>('/events/create/', payload);
  },

  /**
   * S'inscrire à un événement
   */
  async registerToEvent(
    eventId: string,
    payload: EventRegistrationPayload
  ): Promise<ApiResponse<MyEventRegistration>> {
    return apiClient.post<MyEventRegistration>('/events/register/', {
      event: eventId,
      ...payload,
    });
  },

  /**
   * Mes inscriptions (utilisateur connecté)
   */
  async getMyRegistrations(options?: RequestOptions): Promise<ApiResponse<MyEventRegistration[]>> {
    return apiClient.getAllPages<MyEventRegistration>('/events/my-registrations/', options);
  },
};