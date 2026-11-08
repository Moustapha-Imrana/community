import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiClient } from './apiClient';

const createStorage = () => {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
    clear: () => values.clear(),
  };
};

const deferred = <T,>() => {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((settle) => {
    resolve = settle;
  });
  return { promise, resolve };
};

const jsonResponse = (status: number, data: unknown) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('ApiClient token refresh', () => {
  it('shares one refresh request across three simultaneous 401 responses', async () => {
    const storage = createStorage();
    storage.setItem('access_token', 'expired-access');
    storage.setItem('refresh_token', 'valid-refresh');
    const win = new EventTarget();
    const refreshGate = deferred<Response>();
    let protectedCalls = 0;
    let refreshCalls = 0;

    vi.stubGlobal('localStorage', storage);
    vi.stubGlobal('window', win);
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.endsWith('/auth/token/refresh/')) {
          refreshCalls += 1;
          return refreshGate.promise;
        }

        protectedCalls += 1;
        if (new Headers(init?.headers).get('Authorization') === 'Bearer new-access') {
          return jsonResponse(200, { ok: true });
        }
        return jsonResponse(401, { detail: 'Unauthorized' });
      })
    );

    const client = new ApiClient('https://api.example.test');
    const requests = [
      client.get('/protected/one/'),
      client.get('/protected/two/'),
      client.get('/protected/three/'),
    ];

    while (protectedCalls < 3 || refreshCalls < 1) {
      await new Promise((resolve) => setTimeout(resolve, 0));
    }

    expect(refreshCalls).toBe(1);
    refreshGate.resolve(jsonResponse(200, { access: 'new-access', refresh: 'new-refresh' }));

    const responses = await Promise.all(requests);
    expect(responses).toHaveLength(3);
    expect(responses.every((response) => response.code === 200)).toBe(true);
    expect(protectedCalls).toBe(6);
    expect(refreshCalls).toBe(1);
    expect(storage.getItem('access_token')).toBe('new-access');
    expect(storage.getItem('refresh_token')).toBe('new-refresh');
  });

  it('expires the session once when a shared refresh request fails', async () => {
    const storage = createStorage();
    storage.setItem('access_token', 'expired-access');
    storage.setItem('refresh_token', 'invalid-refresh');
    const win = new EventTarget();
    const refreshGate = deferred<Response>();
    const onExpired = vi.fn();
    let protectedCalls = 0;
    let refreshCalls = 0;

    win.addEventListener('auth:session-expired', onExpired);
    vi.stubGlobal('localStorage', storage);
    vi.stubGlobal('window', win);
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        if (String(input).endsWith('/auth/token/refresh/')) {
          refreshCalls += 1;
          return refreshGate.promise;
        }
        protectedCalls += 1;
        return jsonResponse(401, { detail: 'Unauthorized' });
      })
    );

    const client = new ApiClient('https://api.example.test');
    const requests = [
      client.get('/protected/one/'),
      client.get('/protected/two/'),
      client.get('/protected/three/'),
    ];

    while (protectedCalls < 3 || refreshCalls < 1) {
      await new Promise((resolve) => setTimeout(resolve, 0));
    }

    expect(refreshCalls).toBe(1);
    refreshGate.resolve(jsonResponse(401, { detail: 'Invalid refresh token' }));

    const responses = await Promise.all(requests);
    expect(responses.every((response) => response.code === 401)).toBe(true);
    expect(refreshCalls).toBe(1);
    expect(onExpired).toHaveBeenCalledTimes(1);
    expect(storage.getItem('access_token')).toBeNull();
    expect(storage.getItem('refresh_token')).toBeNull();
  });
});

const pagedFetch = (totalPages: number) =>
  vi.fn(async (input: RequestInfo | URL) => {
    const page = Number(new URL(String(input), 'http://x').searchParams.get('page'));
    return jsonResponse(200, {
      count: totalPages * 2,
      next: page < totalPages ? `http://x/items/?page=${page + 1}` : null,
      previous: null,
      results: [{ id: page * 2 - 1 }, { id: page * 2 }],
    });
  });

const stubBrowser = (fetchMock: ReturnType<typeof vi.fn>) => {
  vi.stubGlobal('localStorage', createStorage());
  vi.stubGlobal('window', new EventTarget());
  vi.stubGlobal('fetch', fetchMock);
};

describe('ApiClient.getAllPages', () => {
  it('loads every page of a bounded collection', async () => {
    const fetchMock = pagedFetch(3);
    stubBrowser(fetchMock);

    const res = await new ApiClient('https://api.example.test')
      .getAllPages<{ id: number }>('/partners/');

    expect(res.data?.map((item) => item.id)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('keeps an existing query string', async () => {
    const fetchMock = pagedFetch(1);
    stubBrowser(fetchMock);

    await new ApiClient('https://api.example.test').getAllPages('/items/?kind=a');

    const url = new URL(String(fetchMock.mock.calls[0][0]), 'http://x');
    expect(url.searchParams.get('kind')).toBe('a');
    expect(url.searchParams.get('page')).toBe('1');
  });

  it('stops at the page cap and warns once', async () => {
    const fetchMock = pagedFetch(50);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    stubBrowser(fetchMock);

    const res = await new ApiClient('https://api.example.test').getAllPages('/partners/');

    expect(fetchMock).toHaveBeenCalledTimes(10);
    expect(res.data).toHaveLength(20);
    expect(warn).toHaveBeenCalledTimes(1);
  });
});