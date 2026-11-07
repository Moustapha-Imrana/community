import { apiClient, ApiPage, ApiResponse, RequestOptions } from '../lib/apiClient';

export interface CommunityEvent {
  id_event: string;
  title: string;
  pole_id: number;
  pole_name: string;
  category: string;
  summary: string;
  description: string;
  prerequisites?: string | null;
  materials_provided?: string | null;
  location: string;
  city: string;
  date: string;
  time: string;
  duration: string;
  max_attendees: number;
  current_attendees: number;
  waiting_list_count: number;
  is_online: boolean;
  meeting_link?: string | null;
  is_featured: boolean;
}

export interface EventRegistrationPayload {
  name: string;
  email: string;
  phone?: string;
}

export interface MyEventRegistration {
  id: string;
  event: string;
  event_detail?: CommunityEvent;
  name: string;
  email: string;
  phone: string;
  created_at: string;
}

export const eventService = {
  async getEventsPage(
    page: number,
    options?: RequestOptions
  ): Promise<ApiResponse<ApiPage<CommunityEvent>>> {
    return apiClient.getPage<CommunityEvent>(`/events/?page=${page}`, options);
  },

  /**
   * Détail d'un événement (UUID = id_event)
   */
  async getEventDetail(id: string): Promise<ApiResponse<CommunityEvent>> {
    return apiClient.get<CommunityEvent>(`/events/${id}/`);
  },

  /**
   * Créer un événement (authentifié)
   */
  async createEvent(
    payload: Partial<CommunityEvent>
  ): Promise<ApiResponse<CommunityEvent>> {
    return apiClient.post<CommunityEvent>('/events/create/', payload);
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
    return apiClient.getList<MyEventRegistration>('/events/my-registrations/', options);
  },
};