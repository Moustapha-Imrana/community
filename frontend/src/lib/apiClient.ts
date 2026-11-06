const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
const REQUEST_TIMEOUT_MS = 15000;

// Clés de stockage (doivent correspondre à AppContext)
const ACCESS_KEY = 'access_token';
const REFRESH_KEY = 'refresh_token';
const USER_KEY = 'user';

// Route de renouvellement (SimpleJWT TokenRefreshView)
const REFRESH_ENDPOINT = '/auth/token/refresh/';

/** Événement émis quand la session ne peut plus être renouvelée. */
export const SESSION_EXPIRED_EVENT = 'auth:session-expired';

// Routes publiques : pas de token d'accès envoyé (un token périmé ferait
// rejeter même une route ouverte, DRF authentifiant avant de vérifier les permissions).
const PUBLIC_ENDPOINTS = [
  '/auth/login/',
  '/auth/register/',
  '/auth/google/',
  '/auth/github/',
  '/auth/password-reset/',
  '/auth/token/',
  '/membership/requests/',
  '/partners/',
  '/news/',
  '/trainings/',
  REFRESH_ENDPOINT,
];
const isPublicEndpoint = (endpoint: string) =>
  PUBLIC_ENDPOINTS.some((route) => endpoint.startsWith(route));

export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T | null;
}

interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

/**
 * Levée quand la requête n'a jamais atteint le serveur
 * (backend arrêté, mauvaise URL, CORS, timeout, hors-ligne).
 */
export class NetworkError extends Error {
  readonly url: string;

  constructor(message: string, url: string) {
    super(message);
    this.name = 'NetworkError';
    this.url = url;
  }
}

type RefreshResult = 'ok' | 'invalid' | 'unreachable';

class ApiClient {
  private baseUrl: string;
  // Un seul renouvellement à la fois, même si plusieurs requêtes reçoivent un 401 en même temps.
  private refreshing: Promise<RefreshResult> | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private getHeaders(endpoint: string, hasJsonBody: boolean): Record<string, string> {
    const headers: Record<string, string> = { Accept: 'application/json' };

    if (hasJsonBody) {
      headers['Content-Type'] = 'application/json';
    }

    if (!isPublicEndpoint(endpoint)) {
      const accessToken = localStorage.getItem(ACCESS_KEY);
      if (accessToken) {
        // JWT : schéma 'Bearer' (et non 'Token')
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

  /** Renouvelle l'access token avec le refresh token (appels concurrents fusionnés). */
  private refreshAccessToken(): Promise<RefreshResult> {
    if (!this.refreshing) {
      this.refreshing = this.doRefresh().finally(() => {
        this.refreshing = null;
      });
    }
    return this.refreshing;
  }

  private async doRefresh(): Promise<RefreshResult> {
    const refresh = localStorage.getItem(REFRESH_KEY);
    if (!refresh) {
      this.expireSession();
      return 'invalid';
    }

    let res: Response;
    try {
      res = await fetch(`${this.baseUrl}${REFRESH_ENDPOINT}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ refresh }),
      });
    } catch {
      // Panne réseau : ce n'est pas la preuve d'un refresh token invalide.
      return 'unreachable';
    }

    // Une erreur serveur ou un throttling ne prouve pas que le jeton est invalide.
    if (res.status >= 500 || (res.status !== 400 && res.status !== 401 && !res.ok)) {
      return 'unreachable';
    }

    if (res.ok) {
      try {
        const json = await res.json();
        const payload = json?.data ?? json; // avec ou sans enveloppe {code, message, data}
        if (payload?.access) {
          localStorage.setItem(ACCESS_KEY, payload.access);
          // Si ROTATE_REFRESH_TOKENS est activé, un nouveau refresh est renvoyé.
          if (payload.refresh) localStorage.setItem(REFRESH_KEY, payload.refresh);
          return 'ok';
        }
      } catch {
        return 'unreachable';
      }
      return 'unreachable';
    }

    // 400/401 : refresh token expiré, révoqué ou invalide.
    this.expireSession();
    return 'invalid';
  }

  private expireSession() {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_KEY);
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
  }

  private async request<T>(
    method: string,
    endpoint: string,
    body?: any,
    isFormData = false,
    isRetry = false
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

    // Access token expiré : on le renouvelle une fois, puis on rejoue la requête.
    if (response.status === 401 && !isRetry && !isPublicEndpoint(endpoint)) {
      const result = await this.refreshAccessToken();
      if (result === 'ok') {
        return this.request<T>(method, endpoint, body, isFormData, true);
      }
      if (result === 'unreachable') {
        throw new NetworkError('Impossible de renouveler la session : serveur injoignable.', url);
      }
      // 'invalid' : session expirée, déjà nettoyée et signalée à l'application.
    }

    return this.handleResponse<T>(response);
  }

  get<T = any>(endpoint: string) {
    return this.request<T>('GET', endpoint);
  }

  async getList<T>(endpoint: string): Promise<ApiResponse<T[]>> {
    const visited = new Set<string>();
    const results: T[] = [];
    let currentEndpoint = endpoint;
    let firstResponse: ApiResponse<T[] | PaginatedResponse<T>> | null = null;

    while (true) {
      if (visited.has(currentEndpoint)) {
        throw new Error(`Pagination API cyclique détectée pour ${endpoint}.`);
      }
      visited.add(currentEndpoint);

      const response = await this.get<T[] | PaginatedResponse<T>>(currentEndpoint);
      firstResponse ??= response;
      if (response.code < 200 || response.code >= 300 || response.data === null) {
        if (currentEndpoint === endpoint) {
          return { ...response, data: null };
        }
        throw new Error(
          `Impossible de charger une page supplémentaire de ${endpoint} : ${response.message}`
        );
      }

      if (Array.isArray(response.data)) {
        results.push(...response.data);
        break;
      }

      if (!Array.isArray(response.data.results)) {
        throw new Error(`Format de pagination invalide pour ${endpoint}.`);
      }
      results.push(...response.data.results);

      if (!response.data.next) {
        break;
      }

      const currentUrl = new URL(
        `${this.baseUrl}${currentEndpoint}`,
        window.location.origin
      );
      const nextUrl = new URL(response.data.next, currentUrl);
      if (
        nextUrl.origin !== currentUrl.origin ||
        nextUrl.pathname !== currentUrl.pathname
      ) {
        throw new Error(`Lien de pagination hors endpoint pour ${endpoint}.`);
      }
      const endpointPath = endpoint.split('?')[0] ?? endpoint;
      currentEndpoint = `${endpointPath}${nextUrl.search}`;
    }

    if (!firstResponse) {
      throw new Error(`Aucune réponse reçue pour ${endpoint}.`);
    }
    return { ...firstResponse, data: results };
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