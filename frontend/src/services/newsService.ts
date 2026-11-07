import { apiClient } from '../lib/apiClient';
import type { ApiResponse, NewsArticle, RequestOptions } from '../types';

export const newsService = {
  async getArticles(options?: RequestOptions): Promise<ApiResponse<NewsArticle[]>> {
    return apiClient.getFirstPageList<NewsArticle>('/news/', options);
  },

  async getArticle(slug: string, options?: RequestOptions): Promise<ApiResponse<NewsArticle>> {
    return apiClient.get<NewsArticle>(`/news/${encodeURIComponent(slug)}/`, options);
  },
};
