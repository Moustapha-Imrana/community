import { apiClient, ApiResponse } from '../lib/apiClient';

export interface Speaker {
  name: string;
  role: string;
}

export interface CommunityEvent {
  id: string; // UUID de l'événement
  title: string;
  poleId: number;
  poleName: string;
  category: string;
  summary: string;
  description: string;
  location: string;
  city: string;
  date: string;
  time: string;
  duration: string;
  maxAttendees: number;
  currentAttendees: number;
  waitingListCount: number;
  isOnline: boolean;
  meetingLink?: string;
  isFeatured: boolean;
  speakers?: Speaker[];
  prerequisites?: string[];
  materialsProvided?: string[];
}

export interface EventRegistrationPayload {
  name: string;
  email: string;
  phone: string;
}

export interface EventRegistrationResponse {
  id: string;
  event: string;
  name: string;
  email: string;
  phone: string;
  created_at: string;
}

export const eventService = {
  /**
   * Récupérer la liste de tous les événements
   */
  async getEvents(): Promise<ApiResponse<CommunityEvent[]>> {
    return apiClient.get<CommunityEvent[]>('/events/');
  },

  /**
   * Récupérer les détails d'un événement spécifique par son ID (UUID)
   */
  async getEventDetail(id: string): Promise<ApiResponse<CommunityEvent>> {
    return apiClient.get<CommunityEvent>(`/events/${id}/`);
  },

  /**
   * Créer un nouvel événement (réservé aux administrateurs)
   */
  async createEvent(payload: Partial<CommunityEvent>): Promise<ApiResponse<CommunityEvent>> {
    return apiClient.post<CommunityEvent>('/events/create/', payload);
  },

  /**
   * Enregistrer une participation à un événement (Stockage BDD backend)
   */
  async registerToEvent(
    eventId: string,
    payload: EventRegistrationPayload
  ): Promise<ApiResponse<EventRegistrationResponse>> {
    return apiClient.post<EventRegistrationResponse>('/events/register/', {
      event: eventId,
      ...payload,
    });
  },
};