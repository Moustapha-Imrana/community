import { apiClient } from '@/src/shared/lib/apiClient';
import type { ApiPage, ApiResponse, NewsArticle, RequestOptions } from '@/src/shared/types';

export const newsService = {
  async getArticlesPage(
    page: number,
    options?: RequestOptions
  ): Promise<ApiResponse<ApiPage<NewsArticle>>> {
    return apiClient.getPage<NewsArticle>(`/news/?page=${page}`, options);
  },

  async getArticle(slug: string, options?: RequestOptions): Promise<ApiResponse<NewsArticle>> {
    return apiClient.get<NewsArticle>(`/news/${encodeURIComponent(slug)}/`, options);
  },
};