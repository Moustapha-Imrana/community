import { apiClient, ApiResponse, RequestOptions } from '../lib/apiClient';

export interface CommunityProject {
  id: string; // UUID
  created_by?: string; // ID de l'utilisateur créateur
  created_by_username?: string;
  title: string;
  slug: string;
  tagline: string;
  description: string;
  category: string; // ex: OpenSource, AgriTech, Santé
  status: string; // ex: En cours, Prototype, Idée
  githubUrl?: string;
  demoUrl?: string;
  techStack: string[];
  leads: string[];
  seekingSkills: string[];
  contributorsCount: number;
  needsContributors: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ProjectPayload {
  title: string;
  slug: string;
  tagline: string;
  description: string;
  category: string;
  status: string;
  githubUrl?: string;
  demoUrl?: string;
  techStack?: string[];
  leads?: string[];
  seekingSkills?: string[];
  contributorsCount?: number;
  needsContributors?: boolean;
}

export interface ProjectFilters {
  category?: string;
  status?: string;
  search?: string;
  needsContributors?: boolean;
}

export interface ProjectContribution {
  id: string;
  project: string;
  project_title?: string;
  user?: string;
  username?: string;
  status: 'pending' | 'accepted' | 'rejected';
  message?: string;
  created_at?: string;
}

export const projectService = {
  /**
   * Récupère la liste de tous les projets communautaires avec des filtres optionnels
   */
  async getProjects(
    filters?: ProjectFilters,
    options?: RequestOptions
  ): Promise<ApiResponse<CommunityProject[]>> {
    const params = new URLSearchParams();
    if (filters?.category) params.set('category', filters.category);
    if (filters?.status) params.set('status', filters.status);
    if (filters?.search) params.set('search', filters.search);
    if (filters?.needsContributors !== undefined) {
      params.set('needsContributors', String(filters.needsContributors));
    }

    const query = params.toString();
    return apiClient.getList<CommunityProject>(
      `/projects/${query ? `?${query}` : ''}`,
      options
    );
  },

  /**
   * Récupère le détail d'un projet spécifique par son identifiant (UUID)
   */
  async getProjectDetail(id: string): Promise<ApiResponse<CommunityProject>> {
    return apiClient.get<CommunityProject>(`/projects/${id}/`);
  },

  /**
   * Crée un nouveau projet communautaire (nécessite d'être authentifié)
   */
  async createProject(payload: ProjectPayload): Promise<ApiResponse<CommunityProject>> {
    return apiClient.post<CommunityProject>('/projects/create/', payload);
  },

  /**
   * Met à jour un projet existant (partiellement ou totalement)
   */
  async updateProject(id: string, payload: Partial<ProjectPayload>): Promise<ApiResponse<CommunityProject>> {
    return apiClient.patch<CommunityProject>(`/projects/${id}/`, payload);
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
    return apiClient.getList<ProjectContribution>(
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
    return apiClient.getList<ProjectContribution>('/my-contributions/', options);
  },
};