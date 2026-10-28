const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
const REQUEST_TIMEOUT_MS = 15000;

// Routes publiques : pas de token d'accès envoyé
const PUBLIC_ENDPOINTS = [
  '/auth/login/',
  '/auth/register/',
  '/auth/google/',
  '/auth/github/',
  '/auth/password-reset/',
  '/auth/token/',
  '/auth/token/refresh/',
];

export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T | null;
}

export class NetworkError extends Error {
  readonly url: string;

  constructor(message: string, url: string) {
    super(message);
    this.name = 'NetworkError';
    this.url = url;
  }
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private getHeaders(endpoint: string, hasJsonBody: boolean): Record<string, string> {
    const headers: Record<string, string> = { Accept: 'application/json' };

    if (hasJsonBody) {
      headers['Content-Type'] = 'application/json';
    }

    const isPublic = PUBLIC_ENDPOINTS.some((route) => endpoint.includes(route));
    if (!isPublic) {
      const accessToken = localStorage.getItem('access_token');
      if (accessToken) {
        // Changement de 'Token' à 'Bearer' pour JWT
        headers['Authorization'] = `Bearer ${accessToken}`;
      }
    }

    return headers;
  }

  private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
    if (response.status === 204) {
      return { code: 204, message: 'Suppression effectuée', data: null };
    }

    let json: any;
    try {
      json = await response.json();
    } catch {
      return {
        code: response.status,
        message: `Réponse invalide du serveur (HTTP ${response.status}).`,
        data: null,
      };
    }

    if (
      json &&
      typeof json === 'object' &&
      'code' in json &&
      'message' in json &&
      'data' in json
    ) {
      return json as ApiResponse<T>;
    }

    return {
      code: response.status,
      message: response.ok ? 'Succès' : 'Erreur de requête',
      data: json as T,
    };
  }

  private async request<T>(
    method: string,
    endpoint: string,
    body?: any,
    isFormData = false
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    let response: Response;
    try {
      response = await fetch(url, {
        method,
        headers: this.getHeaders(endpoint, body !== undefined && !isFormData),
        body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
        signal: controller.signal,
      });
    } catch (err) {
      const reason =
        (err as Error)?.name === 'AbortError'
          ? `délai dépassé (${REQUEST_TIMEOUT_MS / 1000} s)`
          : 'serveur injoignable ou requête bloquée (CORS)';
      console.error(`[API] ${method} ${url} : ${reason}`, err);
      throw new NetworkError(`Impossible de joindre le serveur : ${reason}.`, url);
    } finally {
      clearTimeout(timer);
    }

    return this.handleResponse<T>(response);
  }

  get<T = any>(endpoint: string) {
    return this.request<T>('GET', endpoint);
  }

  post<T = any>(endpoint: string, body?: any, isFormData = false) {
    return this.request<T>('POST', endpoint, body, isFormData);
  }

  put<T = any>(endpoint: string, body?: any, isFormData = false) {
    return this.request<T>('PUT', endpoint, body, isFormData);
  }

  patch<T = any>(endpoint: string, body?: any, isFormData = false) {
    return this.request<T>('PATCH', endpoint, body, isFormData);
  }

  delete<T = any>(endpoint: string) {
    return this.request<T>('DELETE', endpoint);
  }
}

export const apiClient = new ApiClient(API_BASE_URL);