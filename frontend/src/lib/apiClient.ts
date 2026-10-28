const API_BASE_URL = import.meta.env.VITE_API_URL || '';

export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T | null;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private getHeaders(endpoint: string, isFormData = false): HeadersInit {
    const headers: HeadersInit = {};

    if (!isFormData) {
      headers['Content-Type'] = 'application/json';
    }

    // Liste des routes publiques ne nécessitant pas de token d'authentification
    const publicEndpoints = ['/login/', '/register/', '/google/', '/github/', '/password-reset/'];
    const isPublic = publicEndpoints.some((route) => endpoint.includes(route));

    // N'ajoute le token que si la route n'est pas publique
    if (!isPublic) {
      const token = localStorage.getItem('token');
      if (token) {
        headers['Authorization'] = `Token ${token}`;
      }
    }

    return headers;
  }

  private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
    if (response.status === 204) {
      return {
        code: 204,
        message: 'Suppression effectuée',
        data: null,
      };
    }

    const json = await response.json();
    return json as ApiResponse<T>;
  }

  async get<T = any>(endpoint: string): Promise<ApiResponse<T>> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'GET',
      headers: this.getHeaders(endpoint),
    });
    return this.handleResponse<T>(response);
  }

  async post<T = any>(endpoint: string, body?: any, isFormData = false): Promise<ApiResponse<T>> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'POST',
      headers: this.getHeaders(endpoint, isFormData),
      body: isFormData ? body : JSON.stringify(body),
    });
    return this.handleResponse<T>(response);
  }

  async put<T = any>(endpoint: string, body?: any, isFormData = false): Promise<ApiResponse<T>> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'PUT',
      headers: this.getHeaders(endpoint, isFormData),
      body: isFormData ? body : JSON.stringify(body),
    });
    return this.handleResponse<T>(response);
  }

  async patch<T = any>(endpoint: string, body?: any, isFormData = false): Promise<ApiResponse<T>> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'PATCH',
      headers: this.getHeaders(endpoint, isFormData),
      body: isFormData ? body : JSON.stringify(body),
    });
    return this.handleResponse<T>(response);
  }

  async delete<T = any>(endpoint: string): Promise<ApiResponse<T>> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'DELETE',
      headers: this.getHeaders(endpoint),
    });
    return this.handleResponse<T>(response);
  }
}

export const apiClient = new ApiClient(API_BASE_URL);