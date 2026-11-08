import { afterEach, describe, expect, it, vi } from 'vitest';
import { InfiniteQueryObserver, QueryClient } from '@tanstack/react-query';
import { requireApiData } from './apiClient';
import { getNextPageParam } from './pagination';
import { newsService } from '../services/newsService';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('getNextPageParam', () => {
  const page = (next: string | null) => ({ count: 0, next, previous: null, results: [] });

  it('returns the next page number', () => {
    expect(getNextPageParam(page('http://x/news/?page=3'))).toBe(3);
  });

  it('returns undefined on the last page', () => {
    expect(getNextPageParam(page(null))).toBeUndefined();
  });
});

describe('growing collections', () => {
  it('exposes later pages through fetchNextPage', async () => {
    vi.stubGlobal('localStorage', { getItem: () => null, setItem() {}, removeItem() {} });
    vi.stubGlobal('window', new EventTarget());
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const page = Number(new URL(String(input), 'http://x').searchParams.get('page'));
        return new Response(
          JSON.stringify({
            count: 4,
            next: page < 2 ? 'http://x/news/?page=2' : null,
            previous: null,
            results: [{ id: `a${page}1` }, { id: `a${page}2` }],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      })
    );

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const observer = new InfiniteQueryObserver(client, {
      queryKey: ['news-test'],
      initialPageParam: 1,
      queryFn: async ({ pageParam }) =>
        requireApiData(await newsService.getArticlesPage(pageParam as number)),
      getNextPageParam,
    });
    const unsubscribe = observer.subscribe(() => {});

    await observer.refetch();
    expect(observer.getCurrentResult().hasNextPage).toBe(true);
    expect(observer.getCurrentResult().data?.pages).toHaveLength(1);

    await observer.fetchNextPage();
    const result = observer.getCurrentResult();
    expect(result.data?.pages).toHaveLength(2);
    expect(result.data?.pages.flatMap((p) => p.results)).toHaveLength(4);
    expect(result.hasNextPage).toBe(false);

    unsubscribe();
  });
});