import { apiClient } from '../lib/apiClient';
import type {
  ApiCommunityProject,
  ApiResponse,
  ProjectContribution,
  ProjectFilters,
  ProjectPayload,
  RequestOptions,
} from '../types';

export const projectService = {
  /**
   * Récupère la liste de tous les projets communautaires avec des filtres optionnels
   */
  async getProjects(
    filters?: ProjectFilters,
    options?: RequestOptions
  ): Promise<ApiResponse<ApiCommunityProject[]>> {
    const params = new URLSearchParams();
    if (filters?.category) params.set('category', filters.category);
    if (filters?.status) params.set('status', filters.status);
    if (filters?.search) params.set('search', filters.search);
    if (filters?.needsContributors !== undefined) {
      params.set('needsContributors', String(filters.needsContributors));
    }

    const query = params.toString();
    return apiClient.getFirstPageList<ApiCommunityProject>(
      `/projects/${query ? `?${query}` : ''}`,
      options
    );
  },

  /**
   * Récupère le détail d'un projet spécifique par son identifiant (UUID)
   */
  async getProjectDetail(id: string): Promise<ApiResponse<ApiCommunityProject>> {
    return apiClient.get<ApiCommunityProject>(`/projects/${id}/`);
  },

  /**
   * Crée un nouveau projet communautaire (nécessite d'être authentifié)
   */
  async createProject(payload: ProjectPayload): Promise<ApiResponse<ApiCommunityProject>> {
    return apiClient.post<ApiCommunityProject>('/projects/create/', payload);
  },

  /**
   * Met à jour un projet existant (partiellement ou totalement)
   */
  async updateProject(id: string, payload: Partial<ProjectPayload>): Promise<ApiResponse<ApiCommunityProject>> {
    return apiClient.patch<ApiCommunityProject>(`/projects/${id}/`, payload);
  },

  /**
   * Supprime un projet communautaire
   */
  async deleteProject(id: string): Promise<ApiResponse<null>> {
    return apiClient.delete(`/projects/${id}/`);
  },

  /**
   * Envoie une demande pour rejoindre l'équipe d'un projet
   */
  async joinProject(projectId: string, message?: string): Promise<ApiResponse<ProjectContribution>> {
    return apiClient.post<ProjectContribution>(`/projects/${projectId}/join/`, { message });
  },

  /**
   * Récupère la liste des demandes de contribution pour un projet spécifique (réservé au créateur)
   */
  async getProjectContributions(
    projectId: string,
    options?: RequestOptions
  ): Promise<ApiResponse<ProjectContribution[]>> {
    return apiClient.getFirstPageList<ProjectContribution>(
      `/projects/${projectId}/contributions/`,
      options
    );
  },

  /**
   * Met à jour le statut d'une demande de contribution (accepted / rejected)
   */
  async updateContributionStatus(contributionId: string, status: 'accepted' | 'rejected'): Promise<ApiResponse<ProjectContribution>> {
    return apiClient.patch<ProjectContribution>(`/contributions/${contributionId}/status/`, { status });
  },

  /**
   * Récupère la liste des demandes de contribution envoyées par l'utilisateur connecté
   */
  async getUserContributions(options?: RequestOptions): Promise<ApiResponse<ProjectContribution[]>> {
    return apiClient.getFirstPageList<ProjectContribution>('/my-contributions/', options);
  },
};